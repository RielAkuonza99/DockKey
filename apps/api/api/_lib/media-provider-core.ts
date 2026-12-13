/**
 * Pure mappers for the two media providers:
 *   - FastSaver  (https://api.fastsaver.io)
 *   - InterAPI   (https://api.interapi.dev)
 *
 * Schemas are taken from their official docs (verified live 2026-12-05):
 *   FastSaver GET /v1/fetch  → { ok, id, source, type, download_url, thumbnail_url, duration, caption }
 *   FastSaver POST /v1/youtube/download → { ok, video_id, filename, download_url, thumbnails: { low, max }, duration }
 *   InterAPI GET /api/v1/tiktok | /youtube → { status, title, author, media: [{ type, url, quality, ext, height }],
 *                                             video_url, video_hd_url, music_url, thumbnail, duration_sec }
 *
 * Every provider response is narrowed to DockKey's strict MediaInfo contract
 * before it reaches the mobile app. No provider key or raw URL is passed through.
 */

import type { MediaInfo, MediaFormat } from "./media-core.js";

export type MediaPlatform = "youtube" | "tiktok" | "instagram";

export class ProviderResponseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProviderResponseError";
  }
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function num(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function https(value: unknown): string | undefined {
  const v = str(value);
  return /^https:\/\//i.test(v) ? v : undefined;
}

function parseHeight(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string") return undefined;
  const match = /(?:^|\D)(\d{3,4})p(?:\D|$)/i.exec(value);
  return match ? Number(match[1]) : undefined;
}

function addFormat(list: MediaFormat[], format: MediaFormat) {
  if (!format.url || !/^https:\/\//i.test(format.url)) return;
  if (list.some((f) => f.id === format.id || f.url === format.url)) return;
  list.push(format);
}

/** FastSaver: single video (TikTok via /fetch). */
export function mapFastSaverFetch(raw: unknown, platform: MediaPlatform): MediaInfo {
  const r = record(raw);
  if (r.ok === false) throw new ProviderResponseError(str(r.detail) || "Provider menolak tautan ini.");
  const url = https(r.download_url);
  if (!url) throw new ProviderResponseError("Provider tidak mengembalikan tautan unduhan.");
  if (r.type === "album") throw new ProviderResponseError("Album/photo post belum didukung. Gunakan satu video.");

  const formats: MediaFormat[] = [];
  addFormat(formats, { id: "video-hd", kind: "video", label: "Video", ext: "mp4", url, height: num(r.height) });
  const audio = https(r.music_url);
  if (audio) addFormat(formats, { id: "audio-mp3", kind: "audio", label: "MP3", ext: "mp3", url: audio });

  return {
    platform,
    title: (str(r.caption) || str(r.id) || "Video").slice(0, 200),
    author: (str(r.author) || "Tidak diketahui").slice(0, 120),
    durationSeconds: num(r.duration) ?? 0,
    sourceId: str(r.id) || undefined,
    description: str(r.caption) || undefined,
    thumbnail: https(r.thumbnail_url),
    formats: formats.slice(0, 12)
  };
}

/** FastSaver: YouTube via POST /v1/youtube/download. */
export function mapFastSaverYoutube(raw: unknown): MediaInfo {
  const r = record(raw);
  if (r.ok === false) throw new ProviderResponseError(str(r.detail) || "Provider menolak tautan YouTube ini.");
  const url = https(r.download_url);
  if (!url) throw new ProviderResponseError("Provider tidak mengembalikan tautan unduhan YouTube.");

  const thumbs = record(r.thumbnails);
  const formats: MediaFormat[] = [];
  const height = parseHeight(str(r.filename)) ?? parseHeight(str(r.resolution)) ?? parseHeight(str(r.quality));
  addFormat(formats, { id: "video", kind: "video", label: height ? `${height}p` : str(r.filename) || "Video", ext: "mp4", url, height });
  const audio = https(r.audio_url) ?? https(r.mp3_url);
  if (audio) addFormat(formats, { id: "audio-mp3", kind: "audio", label: "MP3", ext: "mp3", url: audio });

  return {
    platform: "youtube",
    title: (str(r.filename) || str(r.video_id) || "Video YouTube").replace(/\s*\([^)]*\)/g, "").replace(/\.(mp4|webm|m4a|mp3)$/i, "").trim().slice(0, 200),
    author: "Tidak diketahui",
    durationSeconds: num(r.duration) ?? 0,
    sourceId: str(r.video_id) || undefined,
    thumbnail: https(thumbs.max) ?? https(thumbs.low),
    formats
  };
}

/** InterAPI: unified mapper for TikTok & YouTube. */
export function mapInterAPI(raw: unknown, platform: MediaPlatform): MediaInfo {
  const r = record(raw);
  if (str(r.status).toLowerCase() !== "success") {
    throw new ProviderResponseError(str(r.detail) || str(r.message) || "Provider menolak tautan ini.");
  }

  const formats: MediaFormat[] = [];
  const media = Array.isArray(r.media) ? r.media : [];
  for (const item of media) {
    const m = record(item);
    const url = https(m.url) ?? https(m.download_url);
    if (!url) continue;
    const type = str(m.type);
    const isAudio = type === "audio" || /m4a|mp3|audio/i.test(str(m.format_id) + str(m.quality) + str(m.ext));
    addFormat(formats, {
      id: str(m.format_id) || `${isAudio ? "a" : "v"}-${formats.length + 1}`,
      kind: isAudio ? "audio" : "video",
      label: str(m.quality) || (isAudio ? "Audio" : "Video"),
      ext: str(m.ext) || (isAudio ? "m4a" : "mp4"),
      height: num(m.height),
      url
    });
  }
  // Top-level convenience URLs (InterAPI always includes these).
  for (const [key, id, label, kind, ext] of [
    ["video_hd_url", "video-hd", "HD", "video", "mp4"],
    ["video_url", "video", "Video", "video", "mp4"],
    ["music_url", "audio", "MP3", "audio", "mp3"]
  ] as const) {
    const url = https(r[key]);
    if (url) addFormat(formats, { id, kind, label, ext, url });
  }
  if (formats.length === 0) throw new ProviderResponseError("Provider tidak mengembalikan format yang bisa diunduh.");

  return {
    platform,
    title: (str(r.title) || "Video").slice(0, 200),
    author: (str(r.author) || "Tidak diketahui").slice(0, 120),
    durationSeconds: Math.round((num(r.duration_sec) ?? 0)),
    sourceId: str(r.id) || str(r.video_id) || undefined,
    description: str(r.description) || str(r.caption) || undefined,
    thumbnail: https(r.thumbnail),
    formats: formats.slice(0, 12)
  };
}

/** APIPedia: media downloader (POST /v1/dl/:platform/fetch). */
export function mapAPIPedia(raw: unknown, fallbackPlatform: MediaPlatform): MediaInfo {
  const r = record(raw);
  if (r.is_success === false) {
    throw new ProviderResponseError("Konten belum bisa diambil saat ini. Coba lagi nanti.");
  }
  const data = record(r.data);
  const platformValue = str(data.platform);
  const platform: MediaPlatform =
    platformValue === "youtube" || platformValue === "tiktok" || platformValue === "instagram"
      ? platformValue
      : fallbackPlatform;
  const formats: MediaFormat[] = [];
  const source = Array.isArray(data.formats) ? data.formats : [];
  for (const item of source) {
    const format = record(item);
    const url = https(format.url);
    if (!url) continue;
    const hasVideo = format.has_video === true;
    const hasAudio = format.has_audio === true;
    const kind = hasVideo ? "video" : hasAudio ? "audio" : null;
    if (!kind) continue;
    const height = num(format.height);
    addFormat(formats, {
      id: str(format.format_id) || `${kind}-${formats.length + 1}`,
      kind,
      label: str(format.quality_label) || (height ? `${height}p` : kind === "audio" ? "Audio" : "Video"),
      ext: str(format.ext) || (kind === "audio" ? "m4a" : "mp4"),
      height,
      sizeBytes: num(format.filesize_bytes),
      url
    });
  }
  if (formats.length === 0) throw new ProviderResponseError("Tidak ada format unduhan yang tersedia untuk konten ini.");

  return {
    platform,
    title: (str(data.title) || str(data.id) || "Video").slice(0, 200),
    description: str(data.description) || undefined,
    author: (str(data.uploader) || "Tidak diketahui").slice(0, 120),
    durationSeconds: num(data.duration_seconds) ?? 0,
    sourceId: str(data.id) || undefined,
    thumbnail: https(data.thumbnail),
    formats: formats.slice(0, 12)
  };
}

/** True when the error means "out of credits / rate limited" → switch provider. */
export function shouldFailover(status: number, detail = ""): boolean {
  if (status === 402 || status === 429) return true;
  return /insufficient credits|no credits|balance|limit|quota|rate.?limit|top.?up/i.test(detail);
}
