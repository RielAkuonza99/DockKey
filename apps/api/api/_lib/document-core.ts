/** Input validation for the document endpoints. */

export class DocumentInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DocumentInputError";
  }
}

export type DecodedDocument = { bytes: Buffer; mime: string; filename: string; extension: string };

const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

/** Strips a possible data URL prefix and validates a base64 payload. */
export function decodeBase64Payload(payload: string, filename: string, maxBytes: number): DecodedDocument {
  if (typeof payload !== "string" || payload.length === 0) throw new DocumentInputError("Berkas tidak boleh kosong.");
  const cleaned = payload.includes(",") && payload.startsWith("data:") ? payload.slice(payload.indexOf(",") + 1) : payload;
  const compact = cleaned.replace(/\s+/g, "");
  if (!BASE64.test(compact.slice(0, 512))) throw new DocumentInputError("Format berkas tidak valid.");
  const bytes = Buffer.from(compact, "base64");
  if (bytes.byteLength === 0) throw new DocumentInputError("Format berkas tidak valid.");
  if (bytes.byteLength > maxBytes) {
    const mb = (maxBytes / 1_000_000).toFixed(1).replace(".", ",");
    throw new DocumentInputError(`Berkas terlalu besar. Maksimal ${mb} MB per berkas.`);
  }
  const extension = normalizeExtension(filename);
  if (extension !== "pdf") throw new DocumentInputError("Saat ini hanya berkas PDF yang didukung.");
  if (bytes.subarray(0, 4).toString("latin1") !== "%PDF") throw new DocumentInputError("Berkas bukan PDF yang valid.");
  return { bytes, mime: "application/pdf", filename: safeFilename(filename), extension };
}

function normalizeExtension(filename: string): string {
  const match = /\.([A-Za-z0-9]{1,5})$/.exec(filename.trim());
  return match ? match[1].toLowerCase() : "bin";
}

export function safeFilename(value: string): string {
  const base = value.replace(/[\\/]/g, "_").replace(/[\u0000-\u001f]/g, "").trim();
  const withoutExt = base.replace(/\.[A-Za-z0-9]{1,5}$/, "");
  return `${withoutExt.slice(0, 80) || "dockkey"}.pdf`;
}

export type CompressionLevel = "low" | "recommended" | "extreme";

export function normalizeLevel(value: unknown): CompressionLevel {
  return value === "low" || value === "extreme" ? value : "recommended";
}
