import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import type { MediaFormat } from "./api";

export type DownloadProgress = { bytesWritten: number; totalBytes: number };

function downloadsDir() {
  const dir = new Directory(Paths.cache, "dockkey-downloads");
  dir.create({ intermediates: true, idempotent: true });
  return dir;
}

export function safeName(value: string, fallback = "dockkey") {
  const base = value
    .normalize("NFKD")
    .replace(/[^\w\s.-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 70);
  return base || fallback;
}

export async function downloadMedia(
  format: MediaFormat,
  title: string,
  onProgress?: (progress: DownloadProgress) => void,
  signal?: AbortSignal
): Promise<File> {
  const extension = format.ext.replace(/[^a-z0-9]/gi, "").slice(0, 5) || (format.kind === "audio" ? "mp3" : "mp4");
  const destination = new File(downloadsDir(), `${safeName(title)}-${Date.now()}.${extension}`);
  const task = File.createDownloadTask(format.url, destination, { onProgress, signal });
  const file = await task.downloadAsync();
  if (!file) throw new Error("Unduhan dibatalkan.");
  return file;
}

export async function saveVideoOrAudio(file: File): Promise<void> {
  // Native module dimuat lazily agar layar tool tetap bisa dibuka di Expo Go
  // (yang tidak menyertakan modul galeri). Pada APK resmi perilakunya sama.
  let MediaLibrary: typeof import("expo-media-library");
  try {
    MediaLibrary = await import("expo-media-library");
  } catch {
    throw new Error("Penyimpanan ke galeri tidak tersedia di mode ini. Gunakan APK DockKey resmi.");
  }
  const permission = await MediaLibrary.requestPermissionsAsync(true);
  if (!permission.granted) {
    throw new Error("Izin galeri ditolak. Aktifkan izin penyimpanan untuk DockKey di pengaturan Android.");
  }
  await MediaLibrary.Asset.create(file.uri);
}

/** Saves an image (e.g. a transparent PNG) straight to the device gallery. */
export async function saveImageToGallery(file: File): Promise<void> {
  return saveVideoOrAudio(file);
}

export async function shareFile(file: File, mimeType: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) throw new Error("Berbagi berkas tidak tersedia di perangkat ini.");
  await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: "Simpan atau bagikan hasil DockKey" });
}

export async function writeSvgFile(svg: string, title: string): Promise<File> {
  const file = new File(downloadsDir(), `${safeName(title, "vektor")}-${Date.now()}.svg`);
  file.create({ overwrite: true, intermediates: true });
  file.write(svg);
  return file;
}

/** Writes a base64 payload (e.g. a PNG from the API) to a cache file. */
export async function writeBase64File(base64: string, extension: string, title: string): Promise<File> {
  const ext = extension.replace(/[^a-z0-9]/gi, "").slice(0, 5) || "png";
  const file = new File(downloadsDir(), `${safeName(title, "dockkey")}-${Date.now()}.${ext}`);
  file.create({ overwrite: true, intermediates: true });
  file.write(base64, { encoding: "base64" });
  return file;
}

export function cleanupFile(file: File | null | undefined) {
  try {
    if (file?.exists) file.delete();
  } catch {
    // Cache cleanup is best-effort; the OS may remove the file later.
  }
}

export function formatBytes(bytes?: number) {
  if (!bytes || bytes <= 0) return null;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  const total = Math.round(seconds);
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    return `${hours}:${String(minutes % 60).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  }
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}
