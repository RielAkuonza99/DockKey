import { ConfigError } from "./config.js";
import { MediaInputError, normalizeMediaUrl, type MediaInfo } from "./media-core.js";
import { MediaProviderError, resolveWithProviders, type ResolvedMedia } from "./media-provider.js";

export { MediaProviderError };

/**
 * Resolve a public YouTube/TikTok/Instagram URL through the configured
 * provider chain (FastSaver → APIPedia → InterAPI; Instagram: APIPedia).
 * The URL is validated first so no provider receives an open-ended job.
 */
export async function resolveMedia(rawUrl: string, options: { quality?: string } = {}): Promise<ResolvedMedia> {
  const { platform, url } = normalizeMediaUrl(rawUrl);
  try {
    return await resolveWithProviders(platform, url, options);
  } catch (error) {
    if (error instanceof MediaInputError || error instanceof MediaProviderError || error instanceof ConfigError) throw error;
    throw new MediaProviderError(502, "MEDIA_UNAVAILABLE", "Layanan media tidak dapat dihubungi.");
  }
}

export type { MediaInfo };
