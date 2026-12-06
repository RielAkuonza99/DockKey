import * as Updates from "expo-updates";
import type { UpdateCheckResultAvailable } from "expo-updates";
import { notifyError, notifyInfo } from "../../components/feedback/dialog-store";
import { getAppVersion } from "../../lib/app-version";
import { notesForVersion } from "./release-notes";
import { useReleaseHistoryStore } from "./release-history-store";
import { useUpdateBadgeStore } from "./update-badge-store";
import { canShowUpdatePrompt, useUpdatePromptStore } from "./update-prompt-store";

let checkInFlight = false;

export function describeUpdateError(error: unknown) {
  if (error instanceof Error && error.message) {
    if (/network|internet|timeout|failed to fetch|unable to resolve host|econn/i.test(error.message)) {
      return "Tidak dapat terhubung ke server pembaruan. Periksa koneksi internet lalu coba lagi.";
    }
    return error.message;
  }
  return "Terjadi kesalahan yang tidak diketahui. Coba lagi nanti.";
}

/** Stable identity of the available update, used by the anti-spam guard. */
function updateIdFor(result: UpdateCheckResultAvailable | { isRollBackToEmbedded: true }): string {
  if ("manifest" in result && result.manifest && typeof result.manifest.id === "string") return result.manifest.id;
  return "rollback-to-embedded";
}

function publishedAtFor(result: UpdateCheckResultAvailable | { isRollBackToEmbedded: true }): number | null {
  if (!("manifest" in result) || !result.manifest) return null;
  const raw = (result.manifest as { createdAt?: unknown }).createdAt;
  if (typeof raw === "string") {
    const parsed = Date.parse(raw);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (raw instanceof Date) return raw.getTime();
  return null;
}

/**
 * Catatan rilis yang terdeteksi langsung masuk ke Riwayat. Penyimpanan ini
 * terpisah dari notifikasi 5 hari, sehingga tidak ikut hilang saat badge
 * kedaluwarsa.
 */
function registerAvailableUpdate(result: UpdateCheckResultAvailable | { isRollBackToEmbedded: true }) {
  const id = updateIdFor(result);
  const version = getAppVersion().version;
  const note = notesForVersion(version);
  const title = "isRollBackToEmbedded" in result ? "Kembali ke versi bawaan" : note.title;
  const publishedAt = publishedAtFor(result);
  const recordedAt = Date.now();

  useReleaseHistoryStore.getState().record({
    id,
    version,
    title,
    notes: "isRollBackToEmbedded" in result ? ["Pembaruan dibatalkan demi versi stabil."] : note.notes,
    publishedAt,
    recordedAt
  });
  useUpdateBadgeStore.getState().setBadge({ id, version, title, publishedAt, recordedAt });
}

/**
 * Cek update. Jika tersedia, tampilkan popup tengah — jangan langsung unduh.
 * Anti-spam dijaga oleh `canShowUpdatePrompt` di store.
 */
export async function checkForUpdatePrompt(): Promise<void> {
  if (!Updates.isEnabled) return;
  if (checkInFlight) return;
  checkInFlight = true;

  try {
    const result = await Updates.checkForUpdateAsync();
    if (!result.isAvailable && !result.isRollBackToEmbedded) return;

    const id = updateIdFor(result);
    registerAvailableUpdate(result);
    if (!(await canShowUpdatePrompt(id))) return;

    useUpdatePromptStore.getState().show(id);
  } catch {
    // Silent by design — a failed background check must not interrupt the user.
  } finally {
    checkInFlight = false;
  }
}

/** Dipanggil saat user menekan "Perbarui Sekarang" di popup. */
export async function downloadAndApplyUpdate(): Promise<void> {
  const store = useUpdatePromptStore.getState();
  if (store.phase !== "available" && store.phase !== "ready" && store.phase !== "error") return;

  store.downloading();
  try {
    if (store.phase !== "ready") await Updates.fetchUpdateAsync();
    useUpdatePromptStore.getState().ready();
    useUpdateBadgeStore.getState().clearBadge(store.currentId ?? undefined);
    await Updates.reloadAsync();
  } catch (error) {
    useUpdatePromptStore.getState().fail(describeUpdateError(error));
  }
}

/** Kompatibilitas: cek + unduh diam-diam (dipakai pengujian/manual). */
export async function checkAndDownloadUpdate({ silent = false }: { silent?: boolean } = {}) {
  if (!Updates.isEnabled) {
    if (!silent) {
      notifyInfo(
        "Pembaruan OTA tidak aktif",
        "Build ini berjalan di mode development atau Expo Go. Pembaruan OTA hanya aktif pada APK production atau preview."
      );
    }
    return;
  }
  if (checkInFlight) return;
  checkInFlight = true;
  try {
    const result = await Updates.checkForUpdateAsync();
    if (!result.isAvailable && !result.isRollBackToEmbedded) return;
    registerAvailableUpdate(result);
    await Updates.fetchUpdateAsync();
  } catch (error) {
    if (!silent) notifyError("Gagal memeriksa pembaruan", describeUpdateError(error));
  } finally {
    checkInFlight = false;
  }
}

/** Muat ulang aplikasi memakai update yang sudah diunduh. */
export async function applyDownloadedUpdate() {
  try {
    useUpdateBadgeStore.getState().clearBadge();
    await Updates.reloadAsync();
  } catch (error) {
    notifyError("Gagal menerapkan pembaruan", describeUpdateError(error));
  }
}
