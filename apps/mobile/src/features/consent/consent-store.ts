import { create } from "zustand";
import * as SecureStore from "expo-secure-store";

const KEY = "dockkey-consent";

interface ConsentState {
  /** null = belum diketahui (masih hidrasi), true = sudah setuju, false = belum. */
  accepted: boolean | null;
  hydrate: () => Promise<void>;
  accept: () => Promise<void>;
}

export const useConsentStore = create<ConsentState>((set) => ({
  accepted: null,
  hydrate: async () => {
    try {
      const value = await SecureStore.getItemAsync(KEY);
      set({ accepted: value === "granted" });
    } catch {
      // Keystore rusak tidak boleh memblokir aplikasi; anggap belum setuju.
      set({ accepted: false });
    }
  },
  accept: async () => {
    set({ accepted: true });
    try {
      await SecureStore.setItemAsync(KEY, "granted");
    } catch {
      // Pertahankan status di memori walaupun penyimpanan gagal.
    }
  }
}));