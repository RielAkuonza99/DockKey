/** Input validation for the document endpoints. */

export class DocumentInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DocumentInputError";
  }
}

export type DecodedDocument = { bytes: Buffer; mime: string; filename: string; extension: string };

const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

function decodeBase64(payload: string, maxBytes: number): Buffer {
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
  return bytes;
}

/** Strips a possible data URL prefix and validates a base64 payload. */
export function decodeBase64Payload(payload: string, filename: string, maxBytes: number): DecodedDocument {
  const bytes = decodeBase64(payload, maxBytes);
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

/** Filename without its extension, safe to re-use with a new one. */
export function safeBaseName(value: string | undefined): string {
  const base = (value ?? "").replace(/[\\/]/g, "_").replace(/[\u0000-\u001f]/g, "").trim();
  const withoutExt = base.replace(/\.[A-Za-z0-9]{1,5}$/, "");
  return withoutExt.slice(0, 80) || "dockkey";
}

export type CompressionLevel = "low" | "recommended" | "extreme";

export function normalizeLevel(value: unknown): CompressionLevel {
  return value === "low" || value === "extreme" ? value : "recommended";
}

/* ------------------------------------------------------------------ */
/* Document conversion                                                 */
/* ------------------------------------------------------------------ */

const MIME: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  doc: "application/msword",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  xls: "application/vnd.ms-excel",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ppt: "application/vnd.ms-powerpoint",
  jpg: "image/jpeg",
  png: "image/png",
  zip: "application/zip"
};

export function mimeForExtension(extension: string): string {
  return MIME[extension] ?? "application/octet-stream";
}

const ZIP = Buffer.from([0x50, 0x4b, 0x03, 0x04]);
const OLE = Buffer.from([0xd0, 0xcf, 0x11, 0xe0]);

/** Checks the file signature so a renamed .exe is never forwarded upstream. */
export function hasSignature(bytes: Buffer, extension: string): boolean {
  if (bytes.byteLength < 8) return false;
  switch (extension) {
    case "pdf":
      return bytes.subarray(0, 4).toString("latin1") === "%PDF";
    case "docx":
    case "xlsx":
    case "pptx":
      return bytes.subarray(0, 4).equals(ZIP);
    case "doc":
    case "xls":
    case "ppt":
      return bytes.subarray(0, 4).equals(OLE);
    case "jpg":
    case "jpeg":
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case "png":
      return bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case "zip":
      return bytes.subarray(0, 4).equals(ZIP);
    default:
      return false;
  }
}

export type ConversionId =
  | "pdf-to-word"
  | "word-to-pdf"
  | "excel-to-pdf"
  | "ppt-to-pdf"
  | "pdf-to-jpg"
  | "jpg-to-pdf";

export type ConversionPreset = {
  id: ConversionId;
  label: string;
  /** Accepted input extensions. */
  inputs: string[];
  /** Format the result is delivered in. */
  output: string;
  engine: "cloudconvert" | "ilove";
  /** CloudConvert format names. */
  inputFormat?: string;
  outputFormat?: string;
  /** iLoveAPI task name. */
  iloveTool?: string;
};

export const CONVERSIONS: Record<ConversionId, ConversionPreset> = {
  "pdf-to-word": {
    id: "pdf-to-word",
    label: "PDF → Word",
    inputs: ["pdf"],
    output: "docx",
    engine: "cloudconvert",
    inputFormat: "pdf",
    outputFormat: "docx"
  },
  "word-to-pdf": {
    id: "word-to-pdf",
    label: "Word → PDF",
    inputs: ["docx", "doc"],
    output: "pdf",
    engine: "cloudconvert",
    inputFormat: "docx",
    outputFormat: "pdf"
  },
  "excel-to-pdf": {
    id: "excel-to-pdf",
    label: "Excel → PDF",
    inputs: ["xlsx", "xls"],
    output: "pdf",
    engine: "cloudconvert",
    inputFormat: "xlsx",
    outputFormat: "pdf"
  },
  "ppt-to-pdf": {
    id: "ppt-to-pdf",
    label: "PowerPoint → PDF",
    inputs: ["pptx", "ppt"],
    output: "pdf",
    engine: "cloudconvert",
    inputFormat: "pptx",
    outputFormat: "pdf"
  },
  "pdf-to-jpg": {
    id: "pdf-to-jpg",
    label: "PDF → JPG",
    inputs: ["pdf"],
    output: "zip",
    engine: "ilove",
    iloveTool: "pdfjpg"
  },
  "jpg-to-pdf": {
    id: "jpg-to-pdf",
    label: "JPG → PDF",
    inputs: ["jpg", "jpeg", "png"],
    output: "pdf",
    engine: "ilove",
    iloveTool: "imagepdf"
  }
};

export function normalizeConversionId(value: unknown): ConversionId {
  if (typeof value === "string" && value in CONVERSIONS) return value as ConversionId;
  throw new DocumentInputError("Pilih jenis konversi yang tersedia.");
}

export type DecodedConversion = {
  bytes: Buffer;
  mime: string;
  filename: string;
  extension: string;
  preset: ConversionPreset;
};

/** Validates a conversion upload against the signature its preset expects. */
export function decodeConversionPayload(
  payload: string,
  filename: string | undefined,
  maxBytes: number,
  preset: ConversionPreset
): DecodedConversion {
  const bytes = decodeBase64(payload, maxBytes);
  const extension = normalizeExtension(filename ?? "berkas");
  if (!preset.inputs.includes(extension)) {
    const expected = preset.inputs.map((item) => item.toUpperCase()).join("/");
    throw new DocumentInputError(`Format tidak cocok. ${preset.label} menerima berkas ${expected}.`);
  }
  if (!hasSignature(bytes, extension)) {
    throw new DocumentInputError("Isi berkas tidak sesuai dengan ekstensinya.");
  }
  return {
    bytes,
    mime: mimeForExtension(extension),
    filename: `${safeBaseName(filename)}.${extension}`,
    extension,
    preset
  };
}
