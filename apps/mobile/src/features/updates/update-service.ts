import * as Updates from "expo-updates";
import { notifyError, notifyInfo } from "../../components/feedback/dialog-store";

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

/**
 * Cek update, lalu unduh di latar belakang bila tersedia.
 * `silent` dipakai untuk pengecekan otomatis saat aplikasi dibuka agar
 * kegagalan jaringan tidak mengganggu pengguna.
 */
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
    await Updates.fetchUpdateAsync();
  } catch (error) {
    if (!silent) {
      notifyError("Gagal memeriksa pembaruan", describeUpdateError(error));
    }
  } finally {
    checkInFlight = false;
  }
}

/** Muat ulang aplikasi memakai update yang sudah diunduh. */
export async function applyDownloadedUpdate() {
  try {
    await Updates.reloadAsync();
  } catch (error) {
    notifyError("Gagal menerapkan pembaruan", describeUpdateError(error));
  }
}
