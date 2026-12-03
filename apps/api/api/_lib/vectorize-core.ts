/** Pure helpers for the image → SVG endpoint. */

export const IMAGE_MIME = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp"
} as const;

export type ImageMime = (typeof IMAGE_MIME)[keyof typeof IMAGE_MIME];

export const VECTORIZE_MODES = ["production", "preview", "test"] as const;
export type VectorizeMode = (typeof VECTORIZE_MODES)[number];

export class VectorizeInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "VectorizeInputError";
  }
}

function mimeFromName(name: string | undefined): ImageMime | undefined {
  if (!name) return undefined;
  const ext = name.toLowerCase().split(".").pop();
  if (!ext) return undefined;
  return IMAGE_MIME[ext as keyof typeof IMAGE_MIME];
}

/**
 * Accepts a data URL or a bare base64 string. The client is responsible for
 * downscaling large photos; this guard is the last line of defence so a
 * serverless function never buffers an unreasonable payload.
 */
export function decodeImagePayload(
  image: string,
  filename: string | undefined,
  maxBytes: number
): { bytes: Buffer; mime: ImageMime; filename: string } {
  if (typeof image !== "string" || image.trim().length === 0) {
    throw new VectorizeInputError("Gambar belum dikirim.");
  }

  let mime = mimeFromName(filename);
  let base64 = image.trim();

  const dataUrl = /^data:([a-z0-9.+/-]+);base64,(.+)$/i.exec(base64);
  if (dataUrl) {
    const declared = dataUrl[1].toLowerCase();
    if (!Object.values(IMAGE_MIME).includes(declared as ImageMime)) {
      throw new VectorizeInputError("Format gambar harus PNG, JPG, atau WebP.");
    }
    mime = declared as ImageMime;
    base64 = dataUrl[2];
  }

  if (!mime) mime = "image/png";

  if (!/^[A-Za-z0-9+/=\s]+$/.test(base64)) {
    throw new VectorizeInputError("Data gambar tidak valid.");
  }
  const normalized = base64.replace(/\s+/g, "");
  const bytes = Buffer.from(normalized, "base64");
  if (bytes.length === 0) throw new VectorizeInputError("Data gambar kosong.");
  if (bytes.length > maxBytes) {
    throw new VectorizeInputError(`Ukuran gambar melebihi batas ${Math.round(maxBytes / 1024 / 1024)} MB.`);
  }

  const safeName = (filename ?? "gambar").replace(/[^A-Za-z0-9._-]/g, "_").slice(-80) || "gambar";
  return { bytes, mime, filename: safeName };
}

export function normalizeVectorizeMode(value: unknown): VectorizeMode {
  return typeof value === "string" && (VECTORIZE_MODES as readonly string[]).includes(value)
    ? (value as VectorizeMode)
    : "production";
}

/** Rejects HTML error pages and non-SVG bodies before they reach a client. */
export function extractSvg(body: string, contentType: string | null): string {
  const trimmed = body.trim();
  const looksSvg = trimmed.startsWith("<svg") || (trimmed.startsWith("<?xml") && trimmed.includes("<svg"));
  if (!looksSvg) {
    const isHtml = /^<!doctype html/i.test(trimmed) || /^<html/i.test(trimmed) || (contentType ?? "").includes("text/html");
    throw new VectorizeInputError(isHtml ? "Layanan vektor mengembalikan halaman galat." : "Respons vektor bukan SVG yang valid.");
  }
  return trimmed;
}
