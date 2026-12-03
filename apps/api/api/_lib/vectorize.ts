import { ConfigError, getConfig } from "./config.js";
import { decodeImagePayload, extractSvg, normalizeVectorizeMode, VectorizeInputError, type VectorizeMode } from "./vectorize-core.js";

export class VectorizerError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
    this.name = "VectorizerError";
  }
}

export type VectorizeResult = { svg: string; bytes: number; mode: VectorizeMode };

function basicAuth(id: string, secret: string) {
  return `Basic ${Buffer.from(`${id}:${secret}`, "utf8").toString("base64")}`;
}

function mapStatus(status: number): { status: number; code: string; message: string } {
  if (status === 401 || status === 403) {
    return { status: 502, code: "VECTORIZER_AUTH", message: "Kredensial layanan vektor ditolak. Periksa konfigurasi server." };
  }
  if (status === 402 || status === 403) {
    return { status: 503, code: "VECTORIZER_CREDITS", message: "Kredit layanan vektor tidak mencukupi." };
  }
  if (status === 429) {
    return { status: 429, code: "VECTORIZER_BUSY", message: "Layanan vektor sedang sibuk. Coba lagi beberapa saat." };
  }
  if (status === 413) {
    return { status: 413, code: "IMAGE_TOO_LARGE", message: "Gambar terlalu besar untuk diproses." };
  }
  if (status >= 400 && status < 500) {
    return { status: 422, code: "VECTORIZER_REJECTED", message: "Gambar tidak dapat divektorkan. Coba gambar lain." };
  }
  return { status: 502, code: "VECTORIZER_UNAVAILABLE", message: "Layanan vektor tidak dapat dihubungi." };
}

export async function vectorizeImage(input: {
  image: string;
  filename?: string;
  mode?: unknown;
}): Promise<VectorizeResult> {
  const config = getConfig();
  if (!config.VECTORIZER_API_ID || !config.VECTORIZER_API_SECRET) {
    throw new ConfigError("Vectorizer.AI belum dikonfigurasi.");
  }

  const mode = normalizeVectorizeMode(input.mode);
  const decoded = decodeImagePayload(input.image, input.filename, config.VECTORIZER_MAX_IMAGE_BYTES);

  const form = new FormData();
  form.append("image", new Blob([new Uint8Array(decoded.bytes)], { type: decoded.mime }), decoded.filename);
  form.append("mode", mode);
  form.append("output.file_format", "svg");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.VECTORIZER_TIMEOUT_MS);
  try {
    const response = await fetch(`${config.VECTORIZER_BASE_URL.replace(/\/+$/, "")}/vectorize`, {
      method: "POST",
      headers: { Authorization: basicAuth(config.VECTORIZER_API_ID, config.VECTORIZER_API_SECRET) },
      body: form,
      signal: controller.signal,
      redirect: "error"
    });

    if (!response.ok) {
      const mapped = mapStatus(response.status);
      throw new VectorizerError(mapped.status, mapped.code, mapped.message);
    }

    const contentType = response.headers.get("content-type");
    const body = await response.text();
    const svg = extractSvg(body, contentType);
    return { svg, bytes: Buffer.byteLength(svg, "utf8"), mode };
  } catch (error) {
    if (error instanceof VectorizerError) throw error;
    if (error instanceof VectorizeInputError) throw error;
    if (error instanceof ConfigError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new VectorizerError(504, "VECTORIZER_TIMEOUT", "Layanan vektor melebihi batas waktu. Coba lagi.");
    }
    throw new VectorizerError(502, "VECTORIZER_UNAVAILABLE", "Tidak dapat terhubung ke layanan vektor.");
  } finally {
    clearTimeout(timeout);
  }
}
