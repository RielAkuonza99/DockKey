/** Extraction of Alight Motion preset share links from TikTok captions. */

/** Hosts Alight Motion actually uses for shared presets. Exact match only. */
export const ALIGHT_HOSTS = new Set([
  "alightcreative.com",
  "www.alightcreative.com",
  "alight.page.link",
  "alightcreative.page.link",
  "alight-creative.firebaseapp.com",
  "alight-creative-staging.firebaseapp.com",
  "alight.to",
  "www.alight.to"
]);

const URL_CANDIDATE = /(?<![A-Za-z0-9-])(?:https?:\/\/)?(?:www\.)?(?:alightcreative\.com|alightcreative\.page\.link|alight\.page\.link|alight\.to|alight-creative(?:-staging)?\.firebaseapp\.com)\/[^\s<>"'`}\])]+/gi;

export type PresetLink = { url: string; host: string; kind: "share" | "short" };

/**
 * Pulls preset links from a caption/description. Trailing punctuation commonly
 * added in TikTok captions (`,`, `.`, `)`) is trimmed, duplicates removed, and
 * only known Alight hosts with a real path are returned.
 */
export function findAlightPresetLinks(text: string | null | undefined, max = 10): PresetLink[] {
  if (typeof text !== "string" || text.length === 0) return [];
  const found: PresetLink[] = [];
  const seen = new Set<string>();

  for (const match of text.matchAll(URL_CANDIDATE)) {
    const raw = match[0].replace(/[.,;:!?)\]}]+$/g, "");
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    let parsed: URL;
    try {
      parsed = new URL(normalized);
    } catch {
      continue;
    }
    const host = parsed.hostname.toLowerCase();
    if (!ALIGHT_HOSTS.has(host)) continue;
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") continue;
    if (parsed.username || parsed.password || parsed.port) continue;

    const path = parsed.pathname.replace(/\/+$/, "");
    const isShareHost = host === "alightcreative.com" || host === "www.alightcreative.com";
    if (isShareHost && !path.startsWith("/am/share/")) continue;
    if (path.length < 2) continue;

    const url = `https://${host}${path}${parsed.search}`;
    if (seen.has(url)) continue;
    seen.add(url);
    found.push({ url, host, kind: isShareHost ? "share" : "short" });
    if (found.length >= max) break;
  }

  return found;
}
