/**
 * Audius music client (official public API).
 *
 * Audius is a free, licensed-for-streaming catalogue, which fits DockKey's
 * rules: no scraping, no DRM bypass, no login sharing. The optional bearer
 * token only raises the rate limit; it never leaves the server.
 */
import { getConfig } from "./config.js";

export class MusicError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string
  ) {
    super(message);
    this.name = "MusicError";
  }
}

export type MusicTrack = {
  id: string;
  title: string;
  artist: string;
  durationSeconds: number;
  artwork?: string;
  genre?: string;
  playCount: number;
  streamable: boolean;
};

type AudiusTrack = Record<string, unknown>;

const FALLBACK_HOSTS = ["https://api.audius.co", "https://discoveryprovider.audius.co"];

function hosts(): string[] {
  const configured = getConfig().AUDIUS_API_URL.replace(/\/+$/, "");
  return [...new Set([configured, ...FALLBACK_HOSTS])];
}

function headers(): Record<string, string> {
  const config = getConfig();
  const token = config.AUDIUS_BEARER_TOKEN.trim();
  return {
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function number(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

/** Picks the largest artwork under the key names Audius uses. */
function artwork(track: AudiusTrack): string | undefined {
  const art = track.artwork && typeof track.artwork === "object" ? (track.artwork as Record<string, unknown>) : null;
  for (const key of ["1000x1000", "480x480", "150x150"]) {
    const url = art ? text(art[key]) : "";
    if (/^https:\/\//i.test(url)) return url;
  }
  return undefined;
}

function toTrack(raw: unknown): MusicTrack | null {
  if (!raw || typeof raw !== "object") return null;
  const track = raw as AudiusTrack;
  const id = text(track.id);
  const title = text(track.title);
  if (!id || !title) return null;
  const user = track.user && typeof track.user === "object" ? (track.user as Record<string, unknown>) : {};
  const artist = text(user.name) || text(user.handle) || "Audius";
  const duration = number(track.duration);
  return {
    id: id.slice(0, 64),
    title: title.slice(0, 160),
    artist: artist.slice(0, 120),
    durationSeconds: Math.max(0, Math.min(Math.round(duration), 60 * 60)),
    artwork: artwork(track),
    genre: text(track.genre).slice(0, 40) || undefined,
    playCount: number(track.play_count),
    streamable: track.is_streamable !== false && track.is_delete !== true
  };
}

async function request(path: string, timeoutMs: number): Promise<Record<string, unknown>> {
  let lastError: unknown;
  for (const host of hosts()) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(`${host}${path}`, {
        headers: headers(),
        signal: controller.signal,
        redirect: "follow"
      });
      if (response.status === 404) throw new MusicError(404, "MUSIC_NOT_FOUND", "Lagu tidak ditemukan.");
      if (!response.ok) throw new MusicError(502, "MUSIC_UNAVAILABLE", "Katalog musik sedang tidak tersedia.");
      const body = (await response.json().catch(() => null)) as Record<string, unknown> | null;
      if (!body) throw new MusicError(502, "MUSIC_BAD_RESPONSE", "Respons katalog musik tidak valid.");
      return body;
    } catch (error) {
      lastError = error;
      if (error instanceof MusicError && error.status === 404) throw error;
    } finally {
      clearTimeout(timer);
    }
  }
  if (lastError instanceof MusicError) throw lastError;
  throw new MusicError(502, "MUSIC_UNAVAILABLE", "Katalog musik tidak dapat dihubungi.");
}

function pickList(body: Record<string, unknown>, limit: number): MusicTrack[] {
  const data = Array.isArray(body.data) ? body.data : [];
  const tracks: MusicTrack[] = [];
  for (const raw of data) {
    const track = toTrack(raw);
    if (track) tracks.push(track);
    if (tracks.length >= limit) break;
  }
  return tracks;
}

export async function searchTracks(query: string, limit = 20): Promise<MusicTrack[]> {
  const trimmed = query.trim().slice(0, 120);
  if (trimmed.length < 2) throw new MusicError(422, "MUSIC_QUERY", "Kata kunci minimal 2 karakter.");
  const body = await request(
    `/v1/tracks/search?query=${encodeURIComponent(trimmed)}&limit=${limit}&app_name=DockKey`,
    getConfig().AUDIUS_TIMEOUT_MS
  );
  return pickList(body, limit);
}

export async function trendingTracks(limit = 20): Promise<MusicTrack[]> {
  const body = await request(`/v1/tracks/trending?limit=${limit}&app_name=DockKey`, getConfig().AUDIUS_TIMEOUT_MS);
  return pickList(body, limit);
}

export async function getTrack(id: string): Promise<MusicTrack> {
  const clean = id.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
  if (!clean) throw new MusicError(422, "MUSIC_ID", "ID lagu tidak valid.");
  const body = await request(`/v1/tracks/${clean}?app_name=DockKey`, getConfig().AUDIUS_TIMEOUT_MS);
  const track = toTrack(body.data);
  if (!track) throw new MusicError(404, "MUSIC_NOT_FOUND", "Lagu tidak ditemukan.");
  return track;
}

/**
 * Resolves the short-lived signed stream URL. Audius answers the stream
 * endpoint with a 302 to a CDN; following it here would stream the whole file
 * through the function, so only the redirect target is returned.
 */
export async function resolveStreamUrl(id: string): Promise<{ track: MusicTrack; url: string }> {
  const track = await getTrack(id);
  if (!track.streamable) {
    throw new MusicError(422, "MUSIC_GATED", "Lagu ini tidak dapat diputar tanpa akun Audius.");
  }

  let lastError: unknown;
  for (const host of hosts()) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), getConfig().AUDIUS_TIMEOUT_MS);
    try {
      const response = await fetch(`${host}/v1/tracks/${track.id}/stream?app_name=DockKey`, {
        headers: headers(),
        signal: controller.signal,
        redirect: "manual"
      });
      const location = response.headers.get("location") ?? "";
      if (response.status >= 300 && response.status < 400 && /^https:\/\//i.test(location)) {
        return { track, url: location };
      }
      if (response.status === 404) throw new MusicError(404, "MUSIC_NOT_FOUND", "Lagu tidak ditemukan.");
    } catch (error) {
      lastError = error;
      if (error instanceof MusicError && error.status === 404) throw error;
    } finally {
      clearTimeout(timer);
    }
  }
  if (lastError instanceof MusicError) throw lastError;
  throw new MusicError(502, "MUSIC_UNAVAILABLE", "Streaming musik tidak dapat dihubungi.");
}
