/**
 * Remove Background provider core (pure helpers).
 *
 * Providers (verified docs 2026-12-12):
 *  - Cutout Labs  POST https://api.cutoutlabs.com/v1.0/removebg  header X-Api-Key
 *  - useknockout  POST https://useknockout--api.modal.run/remove header Authorization: Bearer
 *
 * Both accept multipart/form-data with an image file and return image bytes.
 * Cutout Labs also answers JSON (`data.result_b64`) when Accept: application/json.
 */

export class RemoveBgInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RemoveBgInputError";
  }
}

export class RemoveBgProviderError extends Error {
  constructor(public status: number, public code: string, message: string, public failover = false) {
    super(message);
    this.name = "RemoveBgProviderError";
  }
}

const IMAGE_MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp"
};

function mimeFromName(name: string | undefined): string | undefined {
  if (!name) return undefined;
  const ext = name.toLowerCase().split(".").pop();
  return ext ? IMAGE_MIME[ext] : undefined;
}

/** Accepts a data URL or bare base64. Enforces a decoded byte cap. */
export function decodeImagePayload(
  image: string,
  filename: string | undefined,
  maxBytes: number
): { bytes: Buffer; mime: string; filename: string } {
  if (typeof image !== "string" || image.trim().length === 0) {
    throw new RemoveBgInputError("Gambar belum dikirim.");
  }

  let mime = mimeFromName(filename);
  let base64 = image.trim();

  const dataUrl = /^data:([a-z0-9.+/-]+);base64,(.+)$/i.exec(base64);
  if (dataUrl) {
    const declared = dataUrl[1].toLowerCase();
    if (!Object.values(IMAGE_MIME).includes(declared)) {
      throw new RemoveBgInputError("Format gambar harus PNG, JPG, atau WebP.");
    }
    mime = declared;
    base64 = dataUrl[2];
  }
  if (!mime) mime = "image/jpeg";

  if (!/^[A-Za-z0-9+/=\s]+$/.test(base64)) throw new RemoveBgInputError("Data gambar tidak valid.");
  const bytes = Buffer.from(base64.replace(/\s+/g, ""), "base64");
  if (bytes.length === 0) throw new RemoveBgInputError("Data gambar kosong.");
  if (bytes.length > maxBytes) {
    throw new RemoveBgInputError(`Ukuran gambar melebihi batas ${Math.round(maxBytes / 1024 / 1024)} MB.`);
  }

  const safeName = (filename ?? "gambar").replace(/[^A-Za-z0-9._-]/g, "_").slice(-80) || "gambar";
  return { bytes, mime, filename: safeName };
}

function base64Of(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64");
}

/** Parses a provider response into PNG base64. */
export function readPngResponse(contentType: string | null, bodyBytes: Uint8Array): string {
  const type = (contentType ?? "").toLowerCase();
  if (type.includes("application/json")) {
    const text = Buffer.from(bodyBytes).toString("utf8");
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new RemoveBgProviderError(502, "BAD_RESPONSE", "Respons provider tidak valid.", true);
    }
    const record = (parsed ?? {}) as Record<string, unknown>;
    const data = (record.data ?? {}) as Record<string, unknown>;
    const b64 = data.result_b64 ?? data.image_base64 ?? record.result_b64 ?? record.image_base64;
    if (typeof b64 !== "string" || !b64) {
      throw new RemoveBgProviderError(502, "NO_RESULT", "Provider tidak mengembalikan gambar.", true);
    }
    return b64;
  }
  if (!type.startsWith("image/")) {
    throw new RemoveBgProviderError(502, "BAD_RESPONSE", "Provider mengembalikan tipe yang tidak dikenal.", true);
  }
  return base64Of(bodyBytes);
}

/** Maps an HTTP failure to a controlled error and decides failover eligibility. */
export function mapRemoveBgFailure(status: number): RemoveBgProviderError {
  if (status === 401 || status === 403) {
    return new RemoveBgProviderError(502, "PROVIDER_AUTH", "Kredensial penyedia remove background ditolak.", false);
  }
  if (status === 402 || status === 429) {
    return new RemoveBgProviderError(503, "PROVIDER_LIMIT", "Kuota penyedia remove background habis.", true);
  }
  if (status >= 500) {
    return new RemoveBgProviderError(502, "PROVIDER_UNAVAILABLE", "Penyedia remove background sedang gangguan.", true);
  }
  if (status === 400 || status === 413 || status === 422) {
    return new RemoveBgProviderError(422, "IMAGE_REJECTED", "Gambar tidak dapat diproses. Coba gambar lain.", false);
  }
  return new RemoveBgProviderError(502, "PROVIDER_ERROR", "Penyedia remove background gagal memproses.", false);
}

export function buildCutoutLabsForm(bytes: Buffer, mime: string, filename: string): FormData {
  const form = new FormData();
  form.append("image_file", new Blob([new Uint8Array(bytes)], { type: mime }), filename);
  form.append("size", "auto");
  form.append("format", "png");
  return form;
}

export function buildKnockoutForm(bytes: Buffer, mime: string, filename: string): FormData {
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(bytes)], { type: mime }), filename);
  form.append("format", "png");
  return form;
}
