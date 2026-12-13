/** URL allow-listing for the media endpoints. */

export type MediaPlatform = "youtube" | "tiktok" | "instagram";

export class MediaInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MediaInputError";
  }
}

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "www.youtu.be"
]);

const TIKTOK_HOSTS = new Set([
  "tiktok.com",
  "www.tiktok.com",
  "m.tiktok.com",
  "vm.tiktok.com",
  "vt.tiktok.com"
]);

const INSTAGRAM_HOSTS = new Set([
  "instagram.com",
  "www.instagram.com",
  "m.instagram.com"
]);

const YOUTUBE_ID = /^[A-Za-z0-9_-]{6,20}$/;

function parse(url: string): URL {
  if (typeof url !== "string" || url.trim().length === 0) throw new MediaInputError("Tempel tautan terlebih dahulu.");
  if (url.length > 2048) throw new MediaInputError("Tautan terlalu panjang.");
  let candidate = url.trim();
  // People paste "youtu.be/ID" or even a bare 11-character YouTube ID.
  if (/^[A-Za-z0-9_-]{11}$/.test(candidate)) candidate = `https://www.youtube.com/watch?v=${candidate}`;
  else if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(candidate)) candidate = `https://${candidate.replace(/^\/+/, "")}`;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new MediaInputError("Format tautan tidak valid.");
  }
  if (parsed.protocol !== "https:") throw new MediaInputError("Tautan harus menggunakan HTTPS.");
  if (parsed.username || parsed.password) throw new MediaInputError("Tautan tidak boleh memuat kredensial.");
  if (parsed.port) throw new MediaInputError("Tautan dengan port khusus tidak didukung.");
  if (!parsed.hostname.includes(".")) throw new MediaInputError("Domain tautan tidak valid.");
  return parsed;
}

function normalizeYoutube(parsed: URL): string | null {
  const host = parsed.hostname.toLowerCase();
  if (host === "youtu.be" || host === "www.youtu.be") {
    const id = parsed.pathname.split("/").filter(Boolean)[0];
    return id && YOUTUBE_ID.test(id) ? `https://www.youtube.com/watch?v=${id}` : null;
  }
  if (parsed.pathname === "/watch") {
    const id = parsed.searchParams.get("v");
    return id && YOUTUBE_ID.test(id) ? `https://www.youtube.com/watch?v=${id}` : null;
  }
  const shorts = /^\/shorts\/([A-Za-z0-9_-]{6,20})\/?$/.exec(parsed.pathname);
  if (shorts) return `https://www.youtube.com/shorts/${shorts[1]}`;
  const embed = /^\/embed\/([A-Za-z0-9_-]{6,20})\/?$/.exec(parsed.pathname);
  if (embed) return `https://www.youtube.com/watch?v=${embed[1]}`;
  return null;
}

function normalizeTiktok(parsed: URL): string | null {
  const host = parsed.hostname.toLowerCase();
  if (host === "vm.tiktok.com" || host === "vt.tiktok.com") {
    return /^\/[A-Za-z0-9]+\/?$/.test(parsed.pathname) ? `https://${host}${parsed.pathname}` : null;
  }
  if (/^\/@[^/]+\/video\/\d+\/?$/.test(parsed.pathname)) return `https://www.tiktok.com${parsed.pathname}`;
  if (/^\/t\/[A-Za-z0-9]+\/?$/.test(parsed.pathname)) return `https://www.tiktok.com${parsed.pathname}`;
  return null;
}

function normalizeInstagram(parsed: URL): string | null {
  const match = /^\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]{5,30})\/?$/.exec(parsed.pathname);
  return match ? `https://www.instagram.com${parsed.pathname.replace(/\/+$/, "")}/` : null;
}

/**
 * Returns a canonical public URL, or throws. Only public single-post links are
 * accepted; playlists, channels, profiles, and live rooms are rejected so the
 * worker never receives an open-ended job.
 */
export function normalizeMediaUrl(rawUrl: string): { platform: MediaPlatform; url: string } {
  const parsed = parse(rawUrl);
  const host = parsed.hostname.toLowerCase();

  if (YOUTUBE_HOSTS.has(host)) {
    const url = normalizeYoutube(parsed);
    if (url) return { platform: "youtube", url };
    throw new MediaInputError("Gunakan tautan video YouTube, Shorts, atau youtu.be.");
  }

  if (TIKTOK_HOSTS.has(host)) {
    const url = normalizeTiktok(parsed);
    if (url) return { platform: "tiktok", url };
    throw new MediaInputError("Gunakan tautan video TikTok publik (bukan profil atau LIVE).");
  }

  if (INSTAGRAM_HOSTS.has(host)) {
    const url = normalizeInstagram(parsed);
    if (url) return { platform: "instagram", url };
    throw new MediaInputError("Gunakan tautan Reels, video, atau post Instagram publik.");
  }

  throw new MediaInputError("Hanya tautan YouTube, TikTok, dan Instagram yang didukung.");
}

export type MediaFormat = {
  id: string;
  kind: "video" | "audio";
  label: string;
  ext: string;
  height?: number;
  sizeBytes?: number;
  url: string;
};

export type MediaInfo = {
  platform: MediaPlatform;
  title: string;
  author: string;
  durationSeconds: number;
  /** Provider-specific video/post ID, used to read TikTok comments. */
  sourceId?: string;
  /** Caption/description when the provider supplies it (used by preset lookup). */
  description?: string;
  thumbnail?: string;
  formats: MediaFormat[];
};

function asString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

/**
 * The worker is trusted infrastructure, but its output is still narrowed here
 * so a compromised or outdated worker cannot send arbitrary fields or URLs to
 * the mobile app.
 */
export function sanitizeWorkerInfo(raw: unknown): MediaInfo {
  if (!raw || typeof raw !== "object") throw new MediaInputError("Respons layanan media tidak valid.");
  const data = raw as Record<string, unknown>;
  const platform = data.platform;
  if (platform !== "youtube" && platform !== "tiktok" && platform !== "instagram") throw new MediaInputError("Platform media tidak dikenali.");

  const formatsRaw = Array.isArray(data.formats) ? data.formats : [];
  const formats: MediaFormat[] = [];
  for (const item of formatsRaw) {
    if (!item || typeof item !== "object") continue;
    const format = item as Record<string, unknown>;
    const id = asString(format.id);
    const url = asString(format.url);
    const kind = format.kind === "audio" ? "audio" : format.kind === "video" ? "video" : null;
    const label = asString(format.label);
    const ext = asString(format.ext);
    if (!id || !url || !kind || !label || !ext) continue;
    if (!/^https:\/\//i.test(url)) continue;
    formats.push({
      id: id.slice(0, 40),
      kind,
      label: label.slice(0, 40),
      ext: ext.slice(0, 8),
      height: asNumber(format.height),
      sizeBytes: asNumber(format.sizeBytes),
      url
    });
  }
  if (formats.length === 0) throw new MediaInputError("Tidak ada format unduhan yang tersedia untuk tautan ini.");

  const duration = asNumber(data.durationSeconds) ?? 0;
  return finalizeFormats({
    platform,
    title: asString(data.title, "Tanpa judul").slice(0, 200),
    author: asString(data.author, "Tidak diketahui").slice(0, 120),
    durationSeconds: Math.max(0, Math.min(duration, 60 * 60 * 4)),
    sourceId: typeof data.sourceId === "string" ? data.sourceId.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40) || undefined : undefined,
    description: typeof data.description === "string" ? data.description.slice(0, 2000) || undefined : undefined,
    thumbnail: typeof data.thumbnail === "string" && /^https:\/\//i.test(data.thumbnail) ? data.thumbnail : undefined,
    formats: formats.slice(0, 12)
  });
}

/** Highest resolution DockKey will offer, regardless of what the source has. */
export const MAX_VIDEO_HEIGHT = 1080;

/**
 * Applies the app-wide resolution cap and removes duplicate options. Providers
 * return formats in preference order, so the first entry per height wins; video
 * is then sorted from the highest available resolution down, which makes the
 * source maximum the default selection.
 */
export function finalizeFormats(info: MediaInfo): MediaInfo {
  const seen = new Set<string>();
  const video: MediaFormat[] = [];
  const audio: MediaFormat[] = [];
  for (const format of info.formats) {
    if (format.kind === "video") {
      if (format.height && format.height > MAX_VIDEO_HEIGHT) continue;
      const key = format.height ? `v-${format.height}` : `v-${format.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      video.push({ ...format, label: format.height ? `${format.height}p` : format.label });
    } else {
      const key = `a-${format.ext}`;
      if (seen.has(key)) continue;
      seen.add(key);
      audio.push(format);
    }
  }
  video.sort((a, b) => (b.height ?? 0) - (a.height ?? 0));
  return { ...info, formats: [...video, ...audio].slice(0, 12) };
}
