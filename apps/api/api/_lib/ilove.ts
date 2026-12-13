/**
 * iLoveAPI client (PDF & Image REST API).
 *
 * Flow per task: start → upload → process → download. Tokens are short-lived
 * JWTs obtained from `/v1/auth` with the project public key; the secret key is
 * never sent to clients. All calls stay server-side.
 *
 * The console copy of the public key sometimes carries a trailing dot, so the
 * value is normalized before use.
 */
import { getConfig, normalizeProjectKey, type AppConfig } from "./config.js";

export class IloveError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public failover: boolean
  ) {
    super(message);
    this.name = "IloveError";
  }
}

export type IloveFile = { bytes: Buffer; filename: string; mime: string };

type StartedTask = { server: string; task: string };

let cachedToken: { value: string; expiresAt: number } | null = null;

function apiBase(config: AppConfig): string {
  return config.ILOVE_API_URL.replace(/\/+$/, "");
}

function projectKey(config: AppConfig): string {
  return normalizeProjectKey(config.ILOVE_ID);
}

export function iloveConfigured(config: AppConfig): boolean {
  return Boolean(projectKey(config) && config.ILOVE_TOKEN);
}

/** Maps an HTTP status to a controlled error, deciding whether to fail over. */
function mapStatus(status: number): IloveError {
  if (status === 401 || status === 403) {
    return new IloveError(502, "ILOVE_AUTH", "Kredensial iLoveAPI ditolak. Periksa konfigurasi server.", false);
  }
  if (status === 402 || status === 429) {
    return new IloveError(503, "ILOVE_CREDITS", "Kuota iLoveAPI habis atau sedang sibuk.", true);
  }
  if (status >= 500) {
    return new IloveError(502, "ILOVE_UNAVAILABLE", "iLoveAPI sedang gangguan.", true);
  }
  return new IloveError(422, "ILOVE_REJECTED", "Berkas tidak dapat diproses oleh iLoveAPI.", false);
}

async function withTimeout<T>(timeoutMs: number, run: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await run(controller.signal);
  } catch (error) {
    if (error instanceof IloveError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new IloveError(504, "ILOVE_TIMEOUT", "iLoveAPI melebihi batas waktu.", true);
    }
    throw new IloveError(502, "ILOVE_NETWORK", "Tidak dapat terhubung ke iLoveAPI.", true);
  } finally {
    clearTimeout(timer);
  }
}

/** Returns a cached bearer token, refreshing it shortly before expiry. */
async function getToken(config: AppConfig): Promise<string> {
  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt > now + 60_000) return cachedToken.value;

  const publicKey = projectKey(config);
  if (!publicKey) throw new IloveError(503, "ILOVE_NOT_CONFIGURED", "iLoveAPI belum dikonfigurasi.", false);

  const token = await withTimeout(config.ILOVE_TIMEOUT_MS, async (signal) => {
    const response = await fetch(`${apiBase(config)}/v1/auth`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ public_key: publicKey }),
      signal,
      redirect: "error"
    });
    if (!response.ok) throw mapStatus(response.status);
    const body = (await response.json().catch(() => null)) as { token?: string } | null;
    if (!body?.token) throw new IloveError(502, "ILOVE_BAD_AUTH", "Respons autentikasi iLoveAPI tidak valid.", true);
    return body.token;
  });

  // Tokens live for one hour; refresh after 45 minutes.
  cachedToken = { value: token, expiresAt: now + 45 * 60 * 1000 };
  return token;
}

async function startTask(config: AppConfig, tool: string, token: string): Promise<StartedTask> {
  return withTimeout(config.ILOVE_TIMEOUT_MS, async (signal) => {
    const response = await fetch(`${apiBase(config)}/v1/start/${encodeURIComponent(tool)}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      signal,
      redirect: "error"
    });
    if (!response.ok) throw mapStatus(response.status);
    const body = (await response.json().catch(() => null)) as StartedTask | null;
    if (!body?.server || !body?.task) throw new IloveError(502, "ILOVE_BAD_START", "iLoveAPI tidak memberi server/task.", true);
    return body;
  });
}

async function uploadFile(config: AppConfig, task: StartedTask, token: string, file: IloveFile): Promise<string> {
  return withTimeout(config.ILOVE_TIMEOUT_MS, async (signal) => {
    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(file.bytes)], { type: file.mime }), file.filename);
    form.append("task", task.task);
    form.append("v", "dockkey.1.0.0");
    const response = await fetch(`https://${task.server}/v1/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      body: form,
      signal,
      redirect: "error"
    });
    if (!response.ok) throw mapStatus(response.status);
    const body = (await response.json().catch(() => null)) as { server_filename?: string } | null;
    if (!body?.server_filename) throw new IloveError(502, "ILOVE_BAD_UPLOAD", "Unggahan ke iLoveAPI gagal.", true);
    return body.server_filename;
  });
}

async function processTask(
  config: AppConfig,
  task: StartedTask,
  token: string,
  tool: string,
  files: Array<{ serverFilename: string; filename: string }>,
  params: Record<string, string> = {}
): Promise<void> {
  await withTimeout(config.ILOVE_TIMEOUT_MS, async (signal) => {
    const body = new URLSearchParams();
    body.append("task", task.task);
    body.append("tool", tool);
    files.forEach((file, index) => {
      body.append(`files[${index}][server_filename]`, file.serverFilename);
      body.append(`files[${index}][filename]`, file.filename);
    });
    for (const [key, value] of Object.entries(params)) body.append(key, value);
    body.append("v", "dockkey.1.0.0");

    const response = await fetch(`https://${task.server}/v1/process`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body,
      signal,
      redirect: "error"
    });
    if (!response.ok) throw mapStatus(response.status);
    const parsed = (await response.json().catch(() => null)) as { status?: string } | null;
    if (parsed?.status && parsed.status !== "TaskSuccess") {
      throw new IloveError(422, "ILOVE_TASK_FAILED", "iLoveAPI gagal memproses berkas.", false);
    }
  });
}

async function downloadResult(config: AppConfig, task: StartedTask, token: string): Promise<Buffer> {
  return withTimeout(config.ILOVE_TIMEOUT_MS, async (signal) => {
    const response = await fetch(`https://${task.server}/v1/download/${task.task}?v=dockkey.1.0.0`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "*/*" },
      signal,
      redirect: "error"
    });
    if (!response.ok) throw mapStatus(response.status);
    return Buffer.from(await response.arrayBuffer());
  });
}

/** Runs a single-file iLoveAPI task end to end. */
export async function runIloveTask(
  tool: string,
  file: IloveFile,
  params: Record<string, string> = {}
): Promise<{ bytes: Buffer; provider: string }> {
  const config = getConfig();
  if (!iloveConfigured(config)) {
    throw new IloveError(503, "ILOVE_NOT_CONFIGURED", "iLoveAPI belum dikonfigurasi.", true);
  }
  const token = await getToken(config);
  const task = await startTask(config, tool, token);
  const serverFilename = await uploadFile(config, task, token, file);
  await processTask(config, task, token, tool, [{ serverFilename, filename: file.filename }], params);
  const bytes = await downloadResult(config, task, token);
  return { bytes, provider: "iLoveAPI" };
}
