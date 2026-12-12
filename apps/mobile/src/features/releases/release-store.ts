import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { fetchLatestRelease, isUpdateAvailable, type ReleaseInfo } from "./release-client";

type ReleaseState = {
  latest: ReleaseInfo | null;
  loading: boolean;
  error: string | null;
  lastCheckedAt: number | null;
  /** Build yang sudah ditutup pengguna (tidak berlaku untuk update wajib). */
  dismissedBuild: number | null;
  refresh: (options?: { force?: boolean }) => Promise<void>;
  dismiss: (build: number) => void;
  clearError: () => void;
};

export const useReleaseStore = create<ReleaseState>()(
  persist(
    (set, get) => ({
      latest: null,
      loading: false,
      error: null,
      lastCheckedAt: null,
      dismissedBuild: null,
      refresh: async () => {
        if (get().loading) return;
        set({ loading: true, error: null });
        try {
          const release = await fetchLatestRelease();
          set({ latest: release, loading: false, error: null, lastCheckedAt: Date.now() });
        } catch (error) {
          set({
            loading: false,
            error: error instanceof Error ? error.message : "Gagal memeriksa pembaruan."
          });
        }
      },
      dismiss: (build) => set({ dismissedBuild: build }),
      clearError: () => set({ error: null })
    }),
    {
      name: "dockkey:release:v1",
      storage: createJSONStorage(() => AsyncStorage),
      // Hanya simpan preferensi ringan; data rilis selalu diambil ulang.
      partialize: (state) => ({ lastCheckedAt: state.lastCheckedAt, dismissedBuild: state.dismissedBuild })
    }
  )
);

export function hasUpdateAvailable(): boolean {
  const { latest } = useReleaseStore.getState();
  return latest ? isUpdateAvailable(latest) : false;
}
