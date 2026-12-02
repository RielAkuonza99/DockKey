import { create } from "zustand";
import type { ColorSchemeName } from "react-native";
import * as SecureStore from "expo-secure-store";

export type ThemeMode = "light" | "dark" | "system";

interface ThemeState {
  mode: ThemeMode;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setMode: (mode: ThemeMode) => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set) => ({
  mode: "dark",
  hydrated: false,
  hydrate: async () => {
    try {
      const saved = await SecureStore.getItemAsync("dockkey-theme");
      const mode: ThemeMode = saved === "light" || saved === "dark" || saved === "system" ? saved : "dark";
      set({ mode });
    } catch {
      // A broken keystore must never block the app on the splash screen.
      set({ mode: "dark" });
    } finally {
      set({ hydrated: true });
    }
  },
  setMode: async (mode) => {
    set({ mode });
    try {
      await SecureStore.setItemAsync("dockkey-theme", mode);
    } catch {
      // Keep the in-memory choice even if persistence is unavailable.
    }
  }
}));

export function resolveTheme(mode: ThemeMode, system: ColorSchemeName): "light" | "dark" {
  return mode === "system" ? (system === "dark" ? "dark" : "light") : mode;
}
