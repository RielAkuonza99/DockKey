import { useEffect } from "react";
import { AppState } from "react-native";
import { canCheckAgain } from "./release-client";
import { useReleaseStore } from "./release-store";

/**
 * Cek rilis terbaru dari DockWeb sekali setelah aplikasi siap, lalu saat kembali
 * ke foreground, dengan jeda minimal 6 jam. Non-blocking: kegagalan jaringan
 * tidak pernah mengganggu UI.
 */
export function useReleaseCheck(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    const run = () => {
      if (!canCheckAgain(useReleaseStore.getState().lastCheckedAt)) return;
      void useReleaseStore.getState().refresh();
    };

    const timer = setTimeout(run, 2500);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") run();
    });

    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [enabled]);
}
