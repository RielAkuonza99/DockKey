/**
 * CloudConvert client used for document compression and Office/PDF conversion.
 *
 * One job per request: import/upload → task → export/url. The file bytes never
 * leave our server except to CloudConvert, and the API key stays here.
 */
import { getConfig, type AppConfig } from "./config.js";

export class CloudConvertError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public failover: boolean
  ) {
    super(message);
    this.name = "CloudConvertError";
  }
}

type JobTask = {
  id: string;
  name: string;
  status: string;
  result?: {
    form?: { url: string; parameters: Record<string, string> };
    files?: Array<{ filename: string; url: string }>;
    message?: string;
  };
  message?: string;
};

type Job = { id: string; status: string; tasks?: JobTask[] };

export type CloudConvertTaskSpec = Record<string, Record<string, unknown>>;

function apiBase(config: AppConfig): string {
  return config.CLOUDCONVERT_API_URL.replace(/\/+$/, "");
}

function authHeaders(config: AppConfig): Record<string, string> {
  return { Authorization: `Bearer ${config.CLOUDCONVERT_API.trim()}`, Accept: "application/json" };
}

export function cloudConvertConfigured(config: AppConfig): boolean {
  return Boolean(config.CLOUDCONVERT_API.trim());
}

function mapStatus(status: number, detail?: string): CloudConvertError {
  if (status === 401 || status === 403) {
    const message = /email address is not verified/i.test(detail ?? "")
      ? "CloudConvert menolak: verifikasi email akun CloudConvert lebih dulu."
      : "Kredensial CloudConvert ditolak.";
    return new CloudConvertError(502, "CLOUDCONVERT_AUTH", message, false);
  }
  if (status === 402 || status === 429) {
    return new CloudConvertError(503, "CLOUDCONVERT_CREDITS", "Kuota CloudConvert habis atau sedang sibuk.", true);
  }
  if (status >= 500) {
    return new CloudConvertError(502, "CLOUDCONVERT_UNAVAILABLE", "CloudConvert sedang gangguan.", true);
  }
  return new CloudConvertError(422, "CLOUDCONVERT_REJECTED", "Berkas tidak dapat diproses CloudConvert.", false);
}

async function request<T>(config: AppConfig, path: string, init: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.ILOVE_TIMEOUT_MS);
  try {
    const response = await fetch(`${apiBase(config)}${path}`, {
      ...init,
      headers: { ...authHeaders(config), ...init.headers },
      signal: controller.signal,
      redirect: "error"
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw mapStatus(response.status, detail);
    }
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof CloudConvertError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new CloudConvertError(504, "CLOUDCONVERT_TIMEOUT", "CloudConvert melebihi batas waktu.", true);
    }
    throw new CloudConvertError(502, "CLOUDCONVERT_NETWORK", "Tidak dapat terhubung ke CloudConvert.", true);
  } finally {
    clearTimeout(timer);
  }
}

async function waitForJob(config: AppConfig, job: Job): Promise<Job> {
  const deadline = Date.now() + config.ILOVE_TIMEOUT_MS;
  let current = job;
  while (current.status === "processing" || current.status === "waiting") {
    if (Date.now() > deadline) {
      throw new CloudConvertError(504, "CLOUDCONVERT_TIMEOUT", "CloudConvert melebihi batas waktu.", true);
    }
    await new Promise((resolve) => setTimeout(resolve, 1200));
    current = await request<{ data: Job }>(config, `/jobs/${current.id}?include=tasks`).then((body) => body.data);
  }
  if (current.status === "error") {
    const failed = current.tasks?.find((task) => task.status === "error");
    throw new CloudConvertError(422, "CLOUDCONVERT_TASK_FAILED", failed?.message ?? "CloudConvert gagal memproses berkas.", false);
  }
  return current;
}

/**
 * Runs a single-task job and returns the exported file. `tasks` must include
 * `import-1` (import/upload) and `export-1` (export/url).
 */
async function runJob(
  bytes: Buffer,
  filename: string,
  mime: string,
  tasks: CloudConvertTaskSpec
): Promise<{ bytes: Buffer; filename: string; provider: string }> {
  const config = getConfig();
  if (!cloudConvertConfigured(config)) {
    throw new CloudConvertError(503, "CLOUDCONVERT_NOT_CONFIGURED", "CloudConvert belum dikonfigurasi.", true);
  }

  const created = await request<{ data: Job }>(config, "/jobs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tasks })
  });

  const importTask = created.data.tasks?.find((task) => task.name === "import-1");
  const form = importTask?.result?.form;
  if (!form?.url || !form.parameters) {
    throw new CloudConvertError(502, "CLOUDCONVERT_BAD_JOB", "CloudConvert tidak memberi URL unggah.", true);
  }

  const upload = new FormData();
  for (const [key, value] of Object.entries(form.parameters)) upload.append(key, value);
  upload.append("file", new Blob([new Uint8Array(bytes)], { type: mime }), filename);
  const uploadResponse = await fetch(form.url, { method: "POST", body: upload, redirect: "error" });
  if (!uploadResponse.ok) throw mapStatus(uploadResponse.status);

  const finished = await waitForJob(config, created.data);
  const exported = finished.tasks?.find((task) => task.name === "export-1")?.result?.files?.[0];
  if (!exported?.url) throw new CloudConvertError(502, "CLOUDCONVERT_NO_OUTPUT", "CloudConvert tidak menghasilkan berkas.", true);

  const download = await fetch(exported.url, { redirect: "follow" });
  if (!download.ok) throw new CloudConvertError(502, "CLOUDCONVERT_DOWNLOAD", "Gagal mengunduh hasil CloudConvert.", true);
  return {
    bytes: Buffer.from(await download.arrayBuffer()),
    filename: exported.filename || filename,
    provider: "CloudConvert"
  };
}

/** Compresses a PDF. `input_format` must be "pdf". */
export async function cloudConvertCompressPdf(bytes: Buffer, filename: string): Promise<{ bytes: Buffer; provider: string }> {
  const result = await runJob(bytes, filename, "application/pdf", {
    "import-1": { operation: "import/upload" },
    "task-1": { operation: "optimize", input: "import-1", input_format: "pdf", profile: "web" },
    "export-1": { operation: "export/url", input: "task-1" }
  });
  return { bytes: result.bytes, provider: result.provider };
}

/** Converts between document formats (PDF ↔ Word/Excel/PowerPoint). */
export async function cloudConvertConvert(
  bytes: Buffer,
  filename: string,
  mime: string,
  inputFormat: string,
  outputFormat: string
): Promise<{ bytes: Buffer; filename: string; provider: string }> {
  return runJob(bytes, filename, mime, {
    "import-1": { operation: "import/upload" },
    "task-1": { operation: "convert", input: "import-1", input_format: inputFormat, output_format: outputFormat },
    "export-1": { operation: "export/url", input: "task-1" }
  });
}
