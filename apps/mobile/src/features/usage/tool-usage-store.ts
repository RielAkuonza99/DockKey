import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type ToolUsageState = {
  counts: Record<string, number>;
  lastUsedAt: Record<string, number>;
  record: (slug: string) => void;
  reset: () => void;
};

/** Local-only counters used to personalise the Home featured tool. */
export const useToolUsageStore = create<ToolUsageState>()(
  persist(
    (set) => ({
      counts: {},
      lastUsedAt: {},
      record: (slug) =>
        set((state) => ({
          counts: { ...state.counts, [slug]: (state.counts[slug] ?? 0) + 1 },
          lastUsedAt: { ...state.lastUsedAt, [slug]: Date.now() }
        })),
      reset: () => set({ counts: {}, lastUsedAt: {} })
    }),
    { name: "dockkey:tool-usage:v1", storage: createJSONStorage(() => AsyncStorage) }
  )
);
