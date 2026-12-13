/**
 * Document tools with provider failover.
 *
 * Compression order: iLoveAPI (primary) → CloudConvert (fallback). Failover
 * happens on quota/rate-limit/outage/network errors, never on invalid input or
 * rejected credentials, so a misconfiguration surfaces instead of silently
 * burning another provider's quota.
 */
import { getConfig } from "./config.js";
import { cloudConvertCompressPdf, cloudConvertConvert, CloudConvertError, cloudConvertConfigured } from "./cloudconvert.js";
import {
  CONVERSIONS,
  decodeBase64Payload,
  decodeConversionPayload,
  mimeForExtension,
  normalizeConversionId,
  normalizeLevel,
  safeBaseName,
  type CompressionLevel,
  type ConversionId,
  type ConversionPreset
} from "./document-core.js";
import { IloveError, iloveConfigured, runIloveTask } from "./ilove.js";

export { CONVERSIONS, DocumentInputError, type ConversionId } from "./document-core.js";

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

export type ConvertResult = {
  data: string; // base64
  format: string;
  mime: string;
  filename: string;
  inputBytes: number;
  outputBytes: number;
  provider: string;
  conversion: ConversionId;
};

/** iLove formats follow the source extension, CloudConvert needs its own names. */
function cloudConvertFormats(preset: ConversionPreset, sourceExtension: string): { input: string; output: string } {
  const input = preset.inputFormat === "docx" && sourceExtension === "doc" ? "doc"
    : preset.inputFormat === "xlsx" && sourceExtension === "xls" ? "xls"
    : preset.inputFormat === "pptx" && sourceExtension === "ppt" ? "ppt"
    : preset.inputFormat ?? sourceExtension;
  return { input, output: preset.outputFormat ?? preset.output };
}

/**
 * Converts a document. Charged once to the `document` family, and the provider
 * chain consumes no quota when it fails before producing a result.
 */
export async function convertDocument(input: {
  file: string;
  filename?: string;
  conversion: unknown;
}): Promise<ConvertResult> {
  const config = getConfig();
  const conversion = normalizeConversionId(input.conversion);
  const preset = CONVERSIONS[conversion];
  const decoded = decodeConversionPayload(input.file, input.filename, config.DOCUMENT_MAX_BYTES, preset);
  const baseName = safeBaseName(input.filename);

  try {
    if (preset.engine === "ilove") {
      if (!iloveConfigured(config)) {
        throw new IloveError(503, "ILOVE_NOT_CONFIGURED", "iLoveAPI belum dikonfigurasi.", true);
      }
      const result = await runIloveTask(preset.iloveTool ?? "compress", {
        bytes: decoded.bytes,
        filename: decoded.filename,
        mime: decoded.mime
      });
      const format = preset.output;
      return {
        data: result.bytes.toString("base64"),
        format,
        mime: mimeForExtension(format),
        filename: `${baseName}.${format}`,
        inputBytes: decoded.bytes.byteLength,
        outputBytes: result.bytes.byteLength,
        provider: result.provider,
        conversion
      };
    }

    const formats = cloudConvertFormats(preset, decoded.extension);
    const result = await cloudConvertConvert(
      decoded.bytes,
      decoded.filename,
      decoded.mime,
      formats.input,
      formats.output
    );
    const format = preset.output;
    return {
      data: result.bytes.toString("base64"),
      format,
      mime: mimeForExtension(format),
      filename: `${baseName}.${format}`,
      inputBytes: decoded.bytes.byteLength,
      outputBytes: result.bytes.byteLength,
      provider: result.provider,
      conversion
    };
  } catch (error) {
    const known = error instanceof IloveError || error instanceof CloudConvertError;
    const status = known ? (error as IloveError | CloudConvertError).status : 502;
    const code = known ? (error as IloveError | CloudConvertError).code : "DOCUMENT_FAILED";
    const message = error instanceof Error ? error.message : "Konversi dokumen gagal.";
    throw new DocumentProviderError(status, code, message);
  }
}
