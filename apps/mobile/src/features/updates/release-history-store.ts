import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ReleaseHistoryItem = {
  /** Internal update identity — never rendered in the UI. */
  id: string;
  version: string;
  title: string;
  notes: string[];
  publishedAt: number | null;
  recordedAt: number;
};

type ReleaseHistoryState = {
  items: ReleaseHistoryItem[];
  record: (item: ReleaseHistoryItem) => void;
  clear: () => void;
};

/** Permanent log of published updates. Independent from the 5-day badge. */
export const useReleaseHistoryStore = create<ReleaseHistoryState>()(
  persist(
    (set) => ({
      items: [],
      record: (item) =>
        set((state) => {
          if (state.items.some((existing) => existing.id === item.id)) return state;
          return { items: [item, ...state.items].slice(0, 24) };
        }),
      clear: () => set({ items: [] })
    }),
    { name: "dockkey:release-history:v1", storage: createJSONStorage(() => AsyncStorage) }
  )
);
