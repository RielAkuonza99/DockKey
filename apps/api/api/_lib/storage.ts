/**
 * APK object storage on DBbyte (https://api.dbbyte.com).
 *
 * The API key is server-side only. Files are stored privately and served to
 * users either through a public CDN base URL (when the bucket is public) or
 * through the DockKey download proxy, which never exposes the key.
 */
import { getConfig } from "./config.js";

export class StorageNotConfiguredError extends Error {
  constructor(message = "Penyimpanan APK belum dikonfigurasi (DBBYTE_API_KEY kosong).") {
    super(message);
    this.name = "StorageNotConfiguredError";
  }
}

export class StorageError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "StorageError";
    this.status = status;
  }
}

export type StoredObject = {
  name: string;
  size: number;
  mimeType: string;
  key: string;
};

function settings() {
  const config = getConfig();
  if (!config.DBBYTE_API_KEY) throw new StorageNotConfiguredError();
  return {
    apiKey: config.DBBYTE_API_KEY,
    baseUrl: config.DBBYTE_API_URL.replace(/\/+$/, ""),
    bucket: config.DBBYTE_BUCKET,
    publicBaseUrl: config.DBBYTE_PUBLIC_BASE_URL.replace(/\/+$/, "")
  };
}

async function api(path: string, init: RequestInit = {}): Promise<Response> {
  const { apiKey, baseUrl } = settings();
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${apiKey}`);
  return fetch(`${baseUrl}${path}`, { ...init, headers });
}

/** Uploads (or replaces) an object. Returns the stored object metadata. */
export async function putObject(name: string, bytes: Uint8Array, mimeType: string): Promise<StoredObject> {
  const { bucket } = settings();
  const form = new FormData();
  form.append("file", new Blob([bytes as BlobPart], { type: mimeType }), name);
  const response = await api(`/storage/${encodeURIComponent(bucket)}/upload?overwrite=true`, {
    method: "POST",
    body: form
  });
  if (!response.ok) throw new StorageError(response.status, await errorText(response));
  const body = (await response.json()) as { key?: string; size?: number; mimeType?: string; name?: string };
  return {
    name: body.name ?? name,
    size: body.size ?? bytes.byteLength,
    mimeType: body.mimeType ?? mimeType,
    key: body.key ?? name
  };
}

/** Opens a streaming download so large APKs do not have to fit in memory. */
export async function openObject(name: string): Promise<{ stream: ReadableStream<Uint8Array>; contentType: string; size: number | null }> {
  const { bucket } = settings();
  const response = await api(`/storage/${encodeURIComponent(bucket)}/download/${encodeURIComponent(name)}`);
  if (!response.ok) throw new StorageError(response.status, await errorText(response));
  return {
    stream: response.body as ReadableStream<Uint8Array>,
    contentType: response.headers.get("content-type") ?? "application/octet-stream",
    size: Number(response.headers.get("content-length")) || null
  };
}

/** Deletes every version of an object. Missing objects are treated as success. */
export async function deleteObject(name: string): Promise<boolean> {
  const { bucket } = settings();
  const response = await api(
    `/storage/${encodeURIComponent(bucket)}/delete/${encodeURIComponent(name)}?version=all`,
    { method: "DELETE" }
  );
  if (response.status === 404) return false;
  if (!response.ok) throw new StorageError(response.status, await errorText(response));
  return true;
}

/** True when a public CDN base URL is configured for direct downloads. */
export function hasPublicBaseUrl(): boolean {
  return Boolean(getConfig().DBBYTE_PUBLIC_BASE_URL);
}

/** Public URL for an object, or null when the bucket is not public. */
export function publicObjectUrl(name: string): string | null {
  const { publicBaseUrl } = settings();
  if (!publicBaseUrl) return null;
  return `${publicBaseUrl}/${encodeURIComponent(name)}`;
}

/**
 * URL a client should use to download the object: the public CDN when
 * configured, otherwise the authenticated DockKey proxy.
 */
export function objectDownloadUrl(name: string, proxyOrigin: string): string {
  return publicObjectUrl(name) ?? `${proxyOrigin.replace(/\/+$/, "")}/api/v2/releases/download/${encodeURIComponent(name)}`;
}

async function errorText(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { error?: string };
    return body.error ?? `DBbyte request failed (${response.status})`;
  } catch {
    return `DBbyte request failed (${response.status})`;
  }
}

/** Read-only probe used by the health endpoint. */
export async function storageStatus(): Promise<"configured" | "disabled"> {
  return getConfig().DBBYTE_API_KEY ? "configured" : "disabled";
}
