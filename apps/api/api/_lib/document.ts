/**
 * Document tools with provider failover.
 *
 * Compression order: iLoveAPI (primary) → CloudConvert (fallback). Failover
 * happens on quota/rate-limit/outage/network errors, never on invalid input or
 * rejected credentials, so a misconfiguration surfaces instead of silently
 * burning another provider's quota.
 */
import { getConfig } from "./config.js";
import { cloudConvertCompressPdf, CloudConvertError, cloudConvertConfigured } from "./cloudconvert.js";
import { decodeBase64Payload, normalizeLevel, type CompressionLevel } from "./document-core.js";
import { IloveError, iloveConfigured, runIloveTask } from "./ilove.js";

export { DocumentInputError } from "./document-core.js";

export class DocumentProviderError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public provider?: string
  ) {
    super(message);
    this.name = "DocumentProviderError";
  }
}

export type CompressResult = {
  data: string; // base64 PDF
  format: "pdf";
  inputBytes: number;
  outputBytes: number;
  provider: string;
  level: CompressionLevel;
};

type ProviderResult = { bytes: Buffer; provider: string };

async function tryIlove(file: { bytes: Buffer; filename: string; mime: string }, level: CompressionLevel): Promise<ProviderResult> {
  const config = getConfig();
  if (!iloveConfigured(config)) throw new IloveError(503, "ILOVE_NOT_CONFIGURED", "iLoveAPI belum dikonfigurasi.", true);
  return runIloveTask("compress", file, { compression_level: level });
}

async function tryCloudConvert(file: { bytes: Buffer; filename: string }): Promise<ProviderResult> {
  if (!cloudConvertConfigured(getConfig())) {
    throw new CloudConvertError(503, "CLOUDCONVERT_NOT_CONFIGURED", "CloudConvert belum dikonfigurasi.", true);
  }
  return cloudConvertCompressPdf(file.bytes, file.filename);
}

/** Compresses a PDF, charging at most once per request regardless of failover. */
export async function compressDocument(input: {
  file: string;
  filename?: string;
  level?: unknown;
}): Promise<CompressResult> {
  const config = getConfig();
  const level = normalizeLevel(input.level);
  const decoded = decodeBase64Payload(input.file, input.filename ?? "dokumen.pdf", config.DOCUMENT_MAX_BYTES);

  const chain: Array<{ name: string; run: () => Promise<ProviderResult> }> = [
    { name: "iLoveAPI", run: () => tryIlove(decoded, level) },
    { name: "CloudConvert", run: () => tryCloudConvert(decoded) }
  ];

  const failures: string[] = [];
  for (const provider of chain) {
    try {
      const result = await provider.run();
      return {
        data: result.bytes.toString("base64"),
        format: "pdf",
        inputBytes: decoded.bytes.byteLength,
        outputBytes: result.bytes.byteLength,
        provider: result.provider,
        level
      };
    } catch (error) {
      const failover = error instanceof IloveError || error instanceof CloudConvertError ? error.failover : false;
      const status = error instanceof IloveError || error instanceof CloudConvertError ? error.status : 502;
      const code = error instanceof IloveError || error instanceof CloudConvertError ? error.code : "DOCUMENT_FAILED";
      const message = error instanceof Error ? error.message : "Penyedia dokumen gagal.";
      failures.push(`${provider.name}: ${message}`);
      if (!failover) {
        throw new DocumentProviderError(status, code, message, provider.name);
      }
    }
  }

  console.warn(`[document] semua penyedia gagal: ${failures.join(" | ")}`);
  throw new DocumentProviderError(502, "ALL_PROVIDERS_FAILED", "Dokumen belum bisa diproses saat ini. Coba lagi nanti.", "chain");
}
