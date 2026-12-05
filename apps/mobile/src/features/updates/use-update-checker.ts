import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import * as Updates from "expo-updates";
import { checkForUpdatePrompt } from "./update-service";

const CHECK_THROTTLE_MS = 15 * 60 * 1000;

/**
 * Cek update sekali setelah aplikasi siap, lalu saat kembali ke foreground
 * dengan jeda minimal 15 menit. Tidak pernah memblokir UI, dan popup
 * hanya muncul sekali per update (anti-spam di update-prompt-store).
 */
export function useUpdateChecker(enabled: boolean) {
  const lastCheck = useRef(0);

  useEffect(() => {
    if (!enabled || !Updates.isEnabled || __DEV__) return;

    const run = () => {
      const now = Date.now();
      if (now - lastCheck.current < CHECK_THROTTLE_MS) return;
      lastCheck.current = now;
      void checkForUpdatePrompt();
    };

    const timer = setTimeout(run, 1500);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") run();
    });

    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [enabled]);
}
