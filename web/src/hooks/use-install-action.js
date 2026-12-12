import { SITE } from "../utils/constants";
import { getAppLaunchUrl, isOlderVersion } from "../utils/app-link";
import { useInstalledApp } from "./use-installed-app";

/**
 * Satu keputusan UI untuk Hero dan bagian unduhan:
 * - terpasang & versi sesuai -> buka aplikasi (OTA dicek aplikasi saat dibuka)
 * - terpasang & versi lama -> unduh APK terbaru
 * - belum terdeteksi -> unduh APK, dengan tombol buka aplikasi sebagai fallback
 */
export function useInstallAction() {
  const { checked, app } = useInstalledApp();
  const installed = Boolean(app);
  const outdated = installed && isOlderVersion(app.version, SITE.apkVersion);

  function openApp() {
    window.location.href = getAppLaunchUrl();
  }

  const downloadUrl = SITE.apkUrl || "https://dockkeybackend.vercel.app/api/v2/releases/download/DockKey.apk";

  return {
    ready: checked,
    installed,
    outdated,
    version: app?.version ?? null,
    primaryLabel: outdated
      ? `Perbarui ke ${SITE.apkVersion}`
      : installed
        ? "Buka DockKey"
        : `Unduh APK ${SITE.apkVersion}`,
    primaryHref: !installed || outdated ? downloadUrl : null,
    primaryDownload: !installed || outdated ? SITE.apkFile : null,
    onPrimary: installed && !outdated ? openApp : null,
    openApp,
    note: outdated
      ? `Versi ${app.version} terdeteksi. Pasang APK ${SITE.apkVersion} untuk mendapatkan versi terbaru.`
      : installed
        ? "DockKey terpasang. Versi terbaru selalu tersedia di halaman ini; buka aplikasi untuk mulai memakai fitur."
        : "DockKey belum terdeteksi di browser ini. Unduh APK resmi, atau buka aplikasi bila sudah terpasang.",
  };
}
