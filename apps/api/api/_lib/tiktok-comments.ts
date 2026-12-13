/**
 * Public TikTok comment reader.
 *
 * Preset creators often put the Alight Motion link in a comment or in a reply
 * to a comment instead of the caption. This module reads the public comment
 * endpoint (no account, no cookies, no login) and returns plain text so the
 * preset extractor can find links there too.
 *
 * The endpoint caps anonymous reads (currently 64 top-level comments), so the
 * reader walks replies as well and gives up quietly after a small budget.
 */

const MOBILE_UA =
  "Mozilla/5.0 (Linux; Android 13; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36";

export type TikTokComment = {
  id: string;
  author: string;
  text: string;
  isAuthor: boolean;
  likes: number;
  parentId?: string;
};

export type TikTokCommentScan = {
  videoId: string | null;
  comments: TikTokComment[];
  scannedComments: number;
  scannedReplies: number;
};

const MAX_PAGE_COMMENTS = 2;
const MAX_REPLY_THREADS = 16;
const MAX_PAGE_REPLIES = 2;

function digits(value: string | undefined | null): string | null {
  if (!value) return null;
  const match = /(\d{15,25})/.exec(value);
  return match ? match[1] : null;
}

/** Resolves the numeric aweme/video id, following a short link when needed. */
export async function resolveTikTokVideoId(rawUrl: string, sourceId?: string): Promise<string | null> {
  const fromSource = digits(sourceId);
  if (fromSource) return fromSource;

  const fromUrl = /\/video\/(\d{15,25})/.exec(rawUrl);
  if (fromUrl) return fromUrl[1];

  try {
    const response = await fetch(rawUrl, {
      redirect: "follow",
      headers: { "User-Agent": MOBILE_UA, "Accept-Language": "id-ID,id;q=0.9" },
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) return null;
    const finalUrl = response.url || "";
    const fromFinal = /\/video\/(\d{15,25})/.exec(finalUrl);
    if (fromFinal) return fromFinal[1];
    const html = await response.text();
    const fromHtml = /"awemeId":"(\d{15,25})"/.exec(html) ?? /\/video\/(\d{15,25})/.exec(html);
    return fromHtml ? fromHtml[1] : null;
  } catch {
    return null;
  }
}

async function readJson(url: string): Promise<Record<string, unknown> | null> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": MOBILE_UA,
        Accept: "application/json, text/plain, */*",
        "Accept-Language": "id-ID,id;q=0.9",
        Referer: "https://www.tiktok.com/"
      },
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) return null;
    return (await response.json().catch(() => null)) as Record<string, unknown> | null;
  } catch {
    return null;
  }
}

function toComment(raw: unknown, parentId?: string): TikTokComment | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;
  const user = (item.user && typeof item.user === "object" ? item.user : {}) as Record<string, unknown>;
  const text = typeof item.text === "string" ? item.text : "";
  const id = typeof item.cid === "string" ? item.cid : typeof item.cid === "number" ? String(item.cid) : "";
  if (!id || !text) return null;
  const authorId = typeof user.unique_id === "string" ? user.unique_id : "";
  const author = typeof user.nickname === "string" && user.nickname.trim() ? user.nickname : authorId || "TikTok";
  return {
    id,
    author: author.slice(0, 80),
    text: text.slice(0, 1000),
    isAuthor: item.is_author === true || item.author_pin === true,
    likes: typeof item.digg_count === "number" ? item.digg_count : 0,
    parentId
  };
}

/**
 * Reads the public comment list and one page of replies for the busiest
 * threads. Every failure is swallowed: preset lookup falls back to the caption.
 */
export async function fetchTikTokComments(rawUrl: string, sourceId?: string): Promise<TikTokCommentScan> {
  const videoId = await resolveTikTokVideoId(rawUrl, sourceId);
  if (!videoId) return { videoId: null, comments: [], scannedComments: 0, scannedReplies: 0 };

  const comments: TikTokComment[] = [];
  const threads: Array<{ id: string; replies: number }> = [];
  let cursor = 0;

  for (let page = 0; page < MAX_PAGE_COMMENTS; page++) {
    const body = await readJson(
      `https://www.tiktok.com/api/comment/list/?aweme_id=${videoId}&count=50&cursor=${cursor}&aid=1988`
    );
    if (!body) break;
    const batch = Array.isArray(body.comments) ? body.comments : [];
    for (const raw of batch) {
      const comment = toComment(raw);
      if (!comment) continue;
      comments.push(comment);
      const count = typeof (raw as Record<string, unknown>).reply_comment_total === "number"
        ? ((raw as Record<string, unknown>).reply_comment_total as number)
        : 0;
      if (count > 0) threads.push({ id: comment.id, replies: count });
    }
    if (body.has_more !== 1 && body.has_more !== true) break;
    const next = typeof body.cursor === "number" ? body.cursor : cursor + 20;
    if (next === cursor) break;
    cursor = next;
  }

  threads.sort((a, b) => b.replies - a.replies);
  let scannedReplies = 0;
  for (const thread of threads.slice(0, MAX_REPLY_THREADS)) {
    let replyCursor = 0;
    for (let page = 0; page < MAX_PAGE_REPLIES; page++) {
      const body = await readJson(
        `https://www.tiktok.com/api/comment/list/reply/?aweme_id=${videoId}&comment_id=${thread.id}&count=30&cursor=${replyCursor}&aid=1988`
      );
      if (!body) break;
      const batch = Array.isArray(body.comments) ? body.comments : [];
      for (const raw of batch) {
        const reply = toComment(raw, thread.id);
        if (!reply) continue;
        comments.push(reply);
        scannedReplies++;
      }
      if (body.has_more !== 1 && body.has_more !== true) break;
      const next = typeof body.cursor === "number" ? body.cursor : replyCursor + 30;
      if (next === replyCursor) break;
      replyCursor = next;
    }
  }

  return { videoId, comments, scannedComments: comments.length - scannedReplies, scannedReplies };
}
