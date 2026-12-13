import { SITE } from "../utils/constants";
import { getAppLaunchUrl, isOlderVersion } from "../utils/app-link";
import { useInstalledApp } from "./use-installed-app";

/**
 * Satu keputusan UI untuk Hero dan bagian unduhan. Halaman web hanya menawarkan
 * unduhan — membuka aplikasi tetap tanggung jawab aplikasi itu sendiri:
 * - terpasang & versi lama -> "Perbarui aplikasi"
 * - selainnya -> "Unduh APK" (tanpa versi di label; versi ada di informasi aplikasi)
 */
export function useInstallAction() {
  const { app } = useInstalledApp();
  const installed = Boolean(app);
  const outdated = installed && isOlderVersion(app.version, SITE.apkVersion);

  const downloadUrl = SITE.apkUrl || "https://dockkeybackend.vercel.app/api/v2/releases/download/DockKey.apk";

  return {
    installed,
    outdated,
    version: app?.version ?? null,
    primaryLabel: outdated ? "Perbarui aplikasi" : "Unduh APK",
    primaryHref: downloadUrl,
    primaryDownload: SITE.apkFile,
    note: outdated
      ? `Versi ${app.version} terdeteksi. Pasang versi terbaru ${SITE.apkVersion}.`
      : installed
        ? "DockKey sudah terpasang di perangkat ini."
        : "Unduh APK resmi. Tanpa akun, tanpa iklan.",
    openApp: () => {
      window.location.href = getAppLaunchUrl();
    },
  };
}
