import { createHmac, timingSafeEqual } from "node:crypto";

export const MAX_DURATION_SECONDS = 30 * 60;
export const MAX_FILESIZE = "200M";

/** Fixed format catalog. Selectors are passed to yt-dlp as a single argv item. */
export const FORMAT_CATALOG = [
  {
    id: "video-best",
    kind: "video",
    label: "Video terbaik",
    ext: "mp4",
    selector: "bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b",
    minHeight: 0
  },
  {
    id: "video-1080",
    kind: "video",
    label: "MP4 1080p",
    ext: "mp4",
    selector: "bv*[height<=1080][ext=mp4]+ba[ext=m4a]/b[height<=1080][ext=mp4]/b[height<=1080]",
    minHeight: 1080
  },
  {
    id: "video-720",
    kind: "video",
    label: "MP4 720p",
    ext: "mp4",
    selector: "bv*[height<=720][ext=mp4]+ba[ext=m4a]/b[height<=720][ext=mp4]/b[height<=720]",
    minHeight: 720
  },
  {
    id: "video-480",
    kind: "video",
    label: "MP4 480p",
    ext: "mp4",
    selector: "bv*[height<=480][ext=mp4]+ba[ext=m4a]/b[height<=480][ext=mp4]/b[height<=480]",
    minHeight: 480
  },
  {
    id: "audio-mp3",
    kind: "audio",
    label: "MP3 192 kbps",
    ext: "mp3",
    selector: "bestaudio/best",
    minHeight: 0,
    audio: true
  }
];

export function formatById(id) {
  return FORMAT_CATALOG.find((format) => format.id === id);
}

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "www.youtu.be"
]);
const TIKTOK_HOSTS = new Set(["tiktok.com", "www.tiktok.com", "m.tiktok.com", "vm.tiktok.com", "vt.tiktok.com"]);

export class WorkerInputError extends Error {
  constructor(message, status = 422) {
    super(message);
    this.name = "WorkerInputError";
    this.status = status;
  }
}

export function assertAllowedUrl(raw) {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 2048) {
    throw new WorkerInputError("Tautan tidak valid.", 400);
  }
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw new WorkerInputError("Tautan tidak valid.", 400);
  }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.port) {
    throw new WorkerInputError("Hanya tautan HTTPS publik yang didukung.", 400);
  }
  const host = parsed.hostname.toLowerCase();
  if (!YOUTUBE_HOSTS.has(host) && !TIKTOK_HOSTS.has(host)) {
    throw new WorkerInputError("Hanya tautan YouTube dan TikTok yang didukung.", 400);
  }
  return parsed;
}

export function platformFor(url) {
  const host = new URL(url).hostname.toLowerCase();
  return YOUTUBE_HOSTS.has(host) ? "youtube" : "tiktok";
}

export function availableFormats(info) {
  const heights = (Array.isArray(info.formats) ? info.formats : [])
    .filter((format) => format && format.vcodec && format.vcodec !== "none" && Number.isFinite(format.height))
    .map((format) => format.height);
  const maxHeight = heights.length > 0 ? Math.max(...heights) : 0;
  return FORMAT_CATALOG.filter((format) => format.kind === "audio" || maxHeight === 0 || format.minHeight <= maxHeight);
}

function b64url(input) {
  return Buffer.from(input, "utf8").toString("base64url");
}

export function signToken(payload, secret, now = Date.now()) {
  const body = b64url(JSON.stringify({ ...payload, e: now + 15 * 60 * 1000 }));
  const signature = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${signature}`;
}

export function verifyToken(token, secret, now = Date.now()) {
  if (typeof token !== "string" || token.length > 4096) throw new WorkerInputError("Token tidak valid.", 400);
  const [body, signature] = token.split(".");
  if (!body || !signature) throw new WorkerInputError("Token tidak valid.", 400);
  const expected = createHmac("sha256", secret).update(body).digest("base64url");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new WorkerInputError("Token tidak valid.", 403);
  let payload;
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    throw new WorkerInputError("Token tidak valid.", 400);
  }
  if (!payload || typeof payload.u !== "string" || typeof payload.f !== "string" || typeof payload.e !== "number") {
    throw new WorkerInputError("Token tidak valid.", 400);
  }
  if (payload.e < now) throw new WorkerInputError("Tautan unduhan kedaluwarsa. Muat ulang tautan.", 410);
  assertAllowedUrl(payload.u);
  if (!formatById(payload.f)) throw new WorkerInputError("Format tidak dikenal.", 400);
  return payload;
}

export function safeFilename(value, fallback = "dockkey") {
  const base = String(value ?? "")
    .normalize("NFKD")
    .replace(/[\\/]+/g, "-")
    .replace(/[^\w\s.-]/g, "")
    .replace(/\.{2,}/g, ".")
    .replace(/^[.\s-]+/, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
  return base || fallback;
}

export function publicInfo(info, platform, sourceUrl, baseUrl, secret, now = Date.now()) {
  const formats = availableFormats(info).map((format) => {
    const token = signToken({ u: sourceUrl, f: format.id, n: safeFilename(info.title) }, secret, now);
    return {
      id: format.id,
      kind: format.kind,
      label: format.label,
      ext: format.ext,
      height: format.minHeight || undefined,
      url: `${baseUrl.replace(/\/+$/, "")}/download?token=${encodeURIComponent(token)}`
    };
  });
  return {
    platform,
    title: String(info.title ?? "Tanpa judul"),
    author: String(info.uploader ?? info.channel ?? info.creator ?? "Tidak diketahui"),
    durationSeconds: Number(info.duration ?? 0),
    thumbnail: typeof info.thumbnail === "string" && info.thumbnail.startsWith("https://") ? info.thumbnail : undefined,
    formats
  };
}
