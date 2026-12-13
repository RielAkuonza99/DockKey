import { ConfigError, getConfig } from "./config.js";
import { IloveError, iloveConfigured, runIloveTask } from "./ilove.js";
import {
  buildCutoutLabsForm,
  buildKnockoutForm,
  decodeImagePayload,
  mapRemoveBgFailure,
  readPngResponse,
  RemoveBgInputError,
  RemoveBgProviderError
} from "./removebg-core.js";

export { RemoveBgInputError, RemoveBgProviderError };

export type RemoveBgResult = {
  image: string; // base64 PNG
  bytes: number;
  format: "png";
  provider: string;
};

type Decoded = { bytes: Buffer; mime: string; filename: string };

async function postForm(
  url: string,
  headers: Record<string, string>,
  form: FormData,
  timeoutMs: number
): Promise<{ contentType: string | null; body: Uint8Array }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { method: "POST", headers, body: form, signal: controller.signal, redirect: "error" });
    const buffer = new Uint8Array(await response.arrayBuffer());
    if (!response.ok) throw mapRemoveBgFailure(response.status);
    return { contentType: response.headers.get("content-type"), body: buffer };
  } catch (error) {
    if (error instanceof RemoveBgProviderError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new RemoveBgProviderError(504, "PROVIDER_TIMEOUT", "Penyedia remove background melebihi batas waktu.", true);
    }
    throw new RemoveBgProviderError(502, "PROVIDER_NETWORK", "Tidak dapat terhubung ke penyedia remove background.", true);
  } finally {
    clearTimeout(timeout);
  }
}

function toResult(base64: string, provider: string): RemoveBgResult {
  return { image: base64, bytes: Buffer.byteLength(base64, "base64"), format: "png", provider };
}

async function tryCutoutLabs(decoded: Decoded, config: ReturnType<typeof getConfig>): Promise<RemoveBgResult> {
  if (!config.CUOUTLABS_API) throw new RemoveBgProviderError(503, "NOT_CONFIGURED", "Cutout Labs belum dikonfigurasi.", true);
  const url = `${config.CUOUTLABS_API_URL.replace(/\/+$/, "")}/v1.0/removebg`;
  const form = buildCutoutLabsForm(decoded.bytes, decoded.mime, decoded.filename);
  const { contentType, body } = await postForm(url, { "X-Api-Key": config.CUOUTLABS_API, Accept: "application/json" }, form, config.REMOVEBG_TIMEOUT_MS);
  return toResult(readPngResponse(contentType, body), "CutoutLabs");
}

async function tryKnockout(decoded: Decoded, config: ReturnType<typeof getConfig>): Promise<RemoveBgResult> {
  if (!config.USEKNOCKOUT_API) throw new RemoveBgProviderError(503, "NOT_CONFIGURED", "useknockout belum dikonfigurasi.", true);
  const url = `${config.USEKNOCKOUT_API_URL.replace(/\/+$/, "")}/remove`;
  const form = buildKnockoutForm(decoded.bytes, decoded.mime, decoded.filename);
  const { contentType, body } = await postForm(url, { Authorization: `Bearer ${config.USEKNOCKOUT_API}` }, form, config.REMOVEBG_TIMEOUT_MS);
  return toResult(readPngResponse(contentType, body), "useknockout");
}

/** iLoveAPI Image `removebackgroundimage` — third provider in the chain. */
async function tryIlove(decoded: Decoded, config: ReturnType<typeof getConfig>): Promise<RemoveBgResult> {
  if (!iloveConfigured(config)) {
    throw new RemoveBgProviderError(503, "NOT_CONFIGURED", "iLoveAPI belum dikonfigurasi.", true);
  }
  try {
    const result = await runIloveTask("removebackgroundimage", {
      bytes: decoded.bytes,
      filename: decoded.filename,
      mime: decoded.mime
    });
    if (result.bytes.byteLength === 0) throw new RemoveBgProviderError(502, "BAD_RESPONSE", "iLoveAPI tidak mengirim gambar.", true);
    return toResult(result.bytes.toString("base64"), "iLoveAPI");
  } catch (error) {
    if (error instanceof RemoveBgProviderError) throw error;
    if (error instanceof IloveError) {
      throw new RemoveBgProviderError(error.status, error.code, error.message, error.failover);
    }
    throw new RemoveBgProviderError(502, "PROVIDER_NETWORK", "Tidak dapat terhubung ke penyedia remove background.", true);
  }
}

/**
 * Remove background with Cutout Labs → useknockout → iLoveAPI.
 * Failover hanya pada kuota/rate-limit/gangguan/jaringan; bukan pada error
 * autentikasi atau gambar tidak valid.
 */
export async function removeBackground(input: { image: string; filename?: string }): Promise<RemoveBgResult> {
  const config = getConfig();
  if (!config.CUOUTLABS_API && !config.USEKNOCKOUT_API && !iloveConfigured(config)) {
    throw new ConfigError("Belum ada penyedia remove background yang dikonfigurasi di server.");
  }

  const decoded = decodeImagePayload(input.image, input.filename, config.REMOVEBG_MAX_IMAGE_BYTES);

  const chain: Array<{ name: string; run: () => Promise<RemoveBgResult> }> = [];
  if (config.CUOUTLABS_API) chain.push({ name: "CutoutLabs", run: () => tryCutoutLabs(decoded, config) });
  if (config.USEKNOCKOUT_API) chain.push({ name: "useknockout", run: () => tryKnockout(decoded, config) });
  if (iloveConfigured(config)) chain.push({ name: "iLoveAPI", run: () => tryIlove(decoded, config) });

  let lastError: unknown;
  for (const provider of chain) {
    try {
      return await provider.run();
    } catch (error) {
      lastError = error;
      if (!(error instanceof RemoveBgProviderError) || !error.failover) throw error;
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new RemoveBgProviderError(502, "ALL_PROVIDERS_FAILED", "Semua penyedia remove background gagal.", false);
}
