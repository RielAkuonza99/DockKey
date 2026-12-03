import express from "express";
import { spawn } from "node:child_process";
import { createReadStream } from "node:fs";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  assertAllowedUrl,
  formatById,
  MAX_DURATION_SECONDS,
  MAX_FILESIZE,
  platformFor,
  publicInfo,
  safeFilename,
  verifyToken,
  WorkerInputError
} from "./core.mjs";

const PORT = Number(process.env.PORT ?? 8080);
const YTDLP = process.env.YTDLP_PATH ?? "yt-dlp";
const FFMPEG = process.env.FFMPEG_PATH ?? "ffmpeg";
const WORKER_TOKEN = process.env.WORKER_TOKEN ?? (process.env.NODE_ENV === "production" ? "" : "dev-secret");
const PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL ?? "";
const MAX_CONCURRENT = Number(process.env.MAX_CONCURRENT ?? 2);
const QUEUE_LIMIT = Number(process.env.QUEUE_LIMIT ?? 12);
const RESOLVE_TIMEOUT_MS = Number(process.env.RESOLVE_TIMEOUT_MS ?? 30000);
const DOWNLOAD_TIMEOUT_MS = Number(process.env.DOWNLOAD_TIMEOUT_MS ?? 10 * 60 * 1000);

if (process.env.NODE_ENV === "production" && !WORKER_TOKEN) {
  console.error("WORKER_TOKEN wajib diatur di production.");
  process.exit(1);
}

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Cache-Control", "no-store");
  next();
});

let active = 0;
const waiting = [];

async function withSlot(task) {
  if (active >= MAX_CONCURRENT) {
    if (waiting.length >= QUEUE_LIMIT) throw new WorkerInputError("Layanan media sedang penuh. Coba lagi sebentar.", 429);
    await new Promise((resolve) => waiting.push(resolve));
  }
  active += 1;
  try {
    return await task();
  } finally {
    active -= 1;
    waiting.shift()?.();
  }
}

function run(command, args, timeoutMs) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new WorkerInputError("Proses media melebihi batas waktu.", 504));
    }, timeoutMs);

    child.stdout.on("data", (chunk) => {
      stdout += chunk;
      if (stdout.length > 25 * 1024 * 1024) child.kill("SIGKILL");
    });
    child.stderr.on("data", (chunk) => {
      stderr = (stderr + chunk).slice(-4000);
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(new WorkerInputError(`Tidak dapat menjalankan ${command}: ${error.message}`, 500));
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve({ stdout, stderr });
      else reject(new WorkerInputError("Konten tidak dapat diunduh. Pastikan tautan publik dan masih tersedia.", 422));
    });
  });
}

function requireAuth(req, res, next) {
  if (!WORKER_TOKEN) return next();
  const header = req.get("authorization") ?? "";
  if (header !== `Bearer ${WORKER_TOKEN}`) return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Unauthorized" } });
  next();
}

const resolveHits = new Map();
function resolveRateLimit(req, res, next) {
  const key = req.ip ?? "unknown";
  const now = Date.now();
  const bucket = resolveHits.get(key);
  if (!bucket || bucket.resetAt <= now) {
    resolveHits.set(key, { count: 1, resetAt: now + 60_000 });
    return next();
  }
  if (bucket.count >= 20) return res.status(429).json({ error: { code: "RATE_LIMITED", message: "Terlalu banyak permintaan." } });
  bucket.count += 1;
  next();
}

function assertPlayable(info) {
  if (!info || typeof info !== "object") throw new WorkerInputError("Metadata media tidak valid.");
  if (info._type === "playlist" || Array.isArray(info.entries)) throw new WorkerInputError("Playlist tidak didukung. Gunakan satu tautan video.");
  if (info.is_live === true || ["is_live", "is_upcoming"].includes(info.live_status)) {
    throw new WorkerInputError("Siaran langsung tidak dapat diunduh.");
  }
  const availability = String(info.availability ?? "public");
  if (["private", "premium", "subscriber_only", "needs_auth", "unavailable"].includes(availability)) {
    throw new WorkerInputError("Konten tidak publik atau memerlukan autentikasi.");
  }
  const duration = Number(info.duration ?? 0);
  if (Number.isFinite(duration) && duration > MAX_DURATION_SECONDS) {
    throw new WorkerInputError("Durasi video melebihi batas 30 menit.");
  }
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "dockkey-media-worker", version: "1.0.0" });
});

app.post("/resolve", requireAuth, resolveRateLimit, async (req, res) => {
  try {
    const parsed = assertAllowedUrl(req.body?.url);
    const sourceUrl = parsed.toString();
    const { stdout } = await withSlot(() =>
      run(
        YTDLP,
        ["-J", "--no-playlist", "--no-warnings", "--skip-download", "--no-call-home", "--socket-timeout", "15", sourceUrl],
        RESOLVE_TIMEOUT_MS
      )
    );
    let info;
    try {
      info = JSON.parse(stdout);
    } catch {
      throw new WorkerInputError("Metadata media tidak dapat dibaca.");
    }
    assertPlayable(info);
    const baseUrl = PUBLIC_BASE_URL || `${req.protocol}://${req.get("host")}`;
    res.json(publicInfo(info, platformFor(sourceUrl), sourceUrl, baseUrl, WORKER_TOKEN || "dev-secret"));
  } catch (error) {
    const status = error instanceof WorkerInputError ? error.status : 500;
    res.status(status).json({ error: { code: status === 422 ? "MEDIA_UNSUPPORTED" : "MEDIA_ERROR", message: error.message } });
  }
});

app.get("/download", async (req, res) => {
  let tempDir;
  try {
    const payload = verifyToken(String(req.query.token ?? ""), WORKER_TOKEN || "dev-secret");
    const format = formatById(payload.f);
    if (!format) throw new WorkerInputError("Format tidak dikenal.", 400);

    await withSlot(async () => {
      tempDir = await mkdtemp(join(tmpdir(), "dockkey-media-"));
      const outputTemplate = join(tempDir, "media.%(ext)s");
      const args = [
        "--no-playlist",
        "--no-warnings",
        "--no-progress",
        "--no-call-home",
        "--socket-timeout",
        "20",
        "--max-filesize",
        MAX_FILESIZE,
        "--match-filter",
        `duration < ${MAX_DURATION_SECONDS + 1}`,
        "-f",
        format.selector,
        "--ffmpeg-location",
        FFMPEG
      ];
      if (format.audio) args.push("-x", "--audio-format", "mp3", "--audio-quality", "192K");
      else args.push("--merge-output-format", "mp4");
      args.push("-o", outputTemplate, payload.u);

      await run(YTDLP, args, DOWNLOAD_TIMEOUT_MS);
      const files = await readdir(tempDir);
      const file = files.find((name) => name.startsWith("media."));
      if (!file) throw new WorkerInputError("Berkas hasil unduhan tidak ditemukan.", 502);

      const ext = format.audio ? "mp3" : "mp4";
      const filename = `${safeFilename(payload.n, "dockkey")}.${ext}`;
      res.setHeader("Content-Type", format.audio ? "audio/mpeg" : "video/mp4");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.setHeader("Cache-Control", "no-store");
      const stream = createReadStream(join(tempDir, file));
      stream.on("error", () => {
        if (!res.headersSent) res.status(500).end();
        else res.destroy();
      });
      stream.pipe(res);
      await new Promise((resolve) => res.on("close", resolve));
    });
  } catch (error) {
    const status = error instanceof WorkerInputError ? error.status : 500;
    if (!res.headersSent) res.status(status).json({ error: { code: "DOWNLOAD_FAILED", message: error.message } });
    else res.destroy();
  } finally {
    if (tempDir) await rm(tempDir, { recursive: true, force: true }).catch(() => undefined);
  }
});

app.use((_req, res) => res.status(404).json({ error: { code: "NOT_FOUND", message: "Not found" } }));

app.listen(PORT, () => {
  console.log(`dockkey-media-worker listening on :${PORT}`);
});
