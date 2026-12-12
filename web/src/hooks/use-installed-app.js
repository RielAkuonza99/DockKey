import { useEffect, useState } from "react";
import { APP_PACKAGE } from "../utils/app-link";

/**
 * Deteksi aplikasi Android yang terpasang bila browser mendukung
 * `getInstalledRelatedApps()`. Browser lain jatuh ke alur "belum terdeteksi"
 * sehingga tetap menawarkan unduhan APK dan tombol buka aplikasi.
 */
export function useInstalledApp() {
  const [state, setState] = useState({ checked: false, app: null });

  useEffect(() => {
    let active = true;
    const api = typeof navigator !== "undefined" ? navigator.getInstalledRelatedApps : undefined;

    if (typeof api !== "function") {
      setState({ checked: true, app: null });
      return undefined;
    }

    Promise.resolve(api.call(navigator))
      .then((apps) => {
        if (!active) return;
        const app = (apps ?? []).find(
          (item) => item?.id === APP_PACKAGE || String(item?.url ?? "").includes("dockkey.web.id")
        );
        setState({ checked: true, app: app ?? null });
      })
      .catch(() => {
        if (active) setState({ checked: true, app: null });
      });

    return () => {
      active = false;
    };
  }, []);

  return state;
}
