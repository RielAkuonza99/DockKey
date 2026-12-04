/**
 * Pure helpers for mapping Apify Actor dataset items into DockKey's MediaInfo.
 *
 * Actor IDs (final):
 *   YouTube — C1Jifz903cNFbFNt
 *   TikTok  — yqgy7BPN7FIFvkSOW
 *
 * The Actors are private to the DockKey Apify account, so their exact input /
 * output schema cannot be fetched anonymously. The mapping below is therefore
 * deliberately schema-tolerant: it reads the most common field names used by
 * Apifyscrapers and normalises them into the strict MediaInfo contract that
 * `sanitizeWorkerInfo` already enforces. Field aliases can be extended here
 * without touching the network layer.
 */

import type { MediaInfo, MediaFormat } from "./media-core.js";

/** Terminal run statuses documented by the Apify API. */
export const APIFY_TERMINAL_STATUSES = ["SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"] as const;
export type ApifyRunStatus = (typeof APIFY_TERMINAL_STATUSES)[number] | "READY" | "RUNNING";

export function isTerminalStatus(status: string): status is ApifyRunStatus {
  return (APIFY_TERMINAL_STATUSES as readonly string[]).includes(status);
}

/** Build the standard `startUrls` input for a single public video URL. */
export function buildActorInput(platform: "youtube" | "tiktok", url: string): Record<string, unknown> {
  // Both scraper families consume `startUrls`. Keeping it generic avoids
  // inventing actor-specific fields we cannot verify.
  return { startUrls: [{ url }], platform };
}

function firstString(record: Record<string, unknown>, keys: string[]): string | undefined {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
  }
  return undefined;
}

function firstNumber(record: Record<string, unknown>, keys: string[]): number | undefined {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value);
  }
  return undefined;
}

function firstHttpsUrl(record: Record<string, unknown>, keys: string[]): string | undefined {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && /^https:\/\//i.test(value.trim())) return value.trim();
  }
  return undefined;
}

function extractFormats(item: Record<string, unknown>, platform: "youtube" | "tiktok"): MediaFormat[] {
  const formats: MediaFormat[] = [];
  const seen = new Set<string>();

  function add(id: string, kind: "video" | "audio", label: string, ext: string, url: string, height?: number, sizeBytes?: number) {
    if (!id || !url || !/^https:\/\//i.test(url) || seen.has(id)) return;
    seen.add(id);
    formats.push({ id: id.slice(0, 40), kind, label: label.slice(0, 40), ext: ext.slice(0, 8), height, sizeBytes, url });
  }

  // Common shape: an array of format/quality objects.
  const candidates = [item.formats, item.media, item.videos, item.downloads, item.qualities, item.results];
  for (const candidate of candidates) {
    if (!Array.isArray(candidate)) continue;
    for (const raw of candidate) {
      if (!raw || typeof raw !== "object") continue;
      const f = raw as Record<string, unknown>;
      const url = firstHttpsUrl(f, ["url", "downloadUrl", "mediaUrl", "link", "src", "fileUrl", "directUrl"]);
      if (!url) continue;
      const isAudio = f.kind === "audio" || f.type === "audio" || f.audio === true || /audio|mp3|m4a/i.test(String(f.ext ?? f.format ?? ""));
      const label = firstString(f, ["label", "quality", "format", "qualityLabel", "name", "title"]) ?? (isAudio ? "Audio" : "Video");
      const ext = firstString(f, ["ext", "extension", "fileExtension", "container"]) ?? (isAudio ? "mp3" : "mp4");
      const id = firstString(f, ["id", "formatId", "itag", "quality", "label"]) ?? `${isAudio ? "a" : "v"}-${formats.length + 1}`;
      add(id, isAudio ? "audio" : "video", label, ext, url, firstNumber(f, ["height", "resolution", "videoHeight"]), firstNumber(f, ["sizeBytes", "fileSize", "bytes"]));
    }
  }

  // Flat shape: a single video URL and/or a single audio URL at the top level.
  const videoUrl = firstHttpsUrl(item, ["videoUrl", "downloadUrl", "mediaUrl", "url", " mp4", "mp4Url", "fileUrl", "directUrl"]);
  if (videoUrl) add("video-best", "video", "Video", "mp4", videoUrl, firstNumber(item, ["height", "videoHeight"]), firstNumber(item, ["sizeBytes", "fileSize"]));
  const audioUrl = firstHttpsUrl(item, ["audioUrl", "mp3Url", "audioDownloadUrl"]);
  if (audioUrl) add("audio-mp3", "audio", "MP3", "mp3", audioUrl, undefined, firstNumber(item, ["audioSizeBytes"]));

  // Thumbnail-only items are not useful; the strict validator below rejects them.
  return formats.slice(0, 12);
}

/**
 * Map the first usable Apify dataset item to MediaInfo. Throws when the actor
 * returned an explicit error or no usable download URL, so the caller can
 * surface a controlled message instead of a blank screen.
 */
export function mapActorItems(raw: unknown, platform: "youtube" | "tiktok", requestedUrl: string): MediaInfo {
  if (Array.isArray(raw) && raw.length === 0) throw new Error("Actor tidak mengembalikan hasil untuk tautan ini.");

  const items = Array.isArray(raw) ? raw : [raw];
  const errors: string[] = [];

  for (const candidate of items) {
    if (!candidate || typeof candidate !== "object") continue;
    const item = candidate as Record<string, unknown>;

    const explicitError = firstString(item, ["error", "errorMessage", "failure", "statusMessage"]);
    const status = firstString(item, ["status", "result", "processingStatus"])?.toLowerCase();
    if (explicitError && !/^(ok|success|succeeded|done)$/.test(status ?? "")) {
      errors.push(explicitError);
      continue;
    }

    const formats = extractFormats(item, platform);
    if (formats.length === 0) continue;

    const title = firstString(item, ["title", "videoTitle", "titleText", "desc", "description", "caption"]) ?? "Video";
    const author = firstString(item, ["author", "authorName", "channelName", "channel", "nickname", "uploader", "creator", "owner"]) ?? "Tidak diketahui";
    const durationSeconds = firstNumber(item, ["durationSeconds", "duration", "lengthSeconds", "length", "videoDuration"]) ?? 0;
    const thumbnail = firstHttpsUrl(item, ["thumbnail", "thumbnailUrl", "cover", "preview", "thumb", "image"]);

    return {
      platform,
      title: title.slice(0, 200),
      author: author.slice(0, 120),
      durationSeconds,
      thumbnail,
      formats
    };
  }

  throw new Error(errors[0] ?? "Tidak ada format unduhan yang tersedia untuk tautan ini.");
}
