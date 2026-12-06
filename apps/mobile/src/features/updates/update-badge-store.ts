import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const UPDATE_BADGE_DAYS = 5;
const BADGE_TTL_MS = UPDATE_BADGE_DAYS * 24 * 60 * 60 * 1000;

export type UpdateBadge = {
  id: string;
  version: string;
  title: string;
  publishedAt: number | null;
  recordedAt: number;
};

type UpdateBadgeState = {
  badge: UpdateBadge | null;
  setBadge: (badge: UpdateBadge) => void;
  clearBadge: (id?: string) => void;
};

/**
 * Short-lived "new update" marker. Expiry is derived from the publish time,
 * so it disappears on its own after 5 days without touching the history log.
 */
export const useUpdateBadgeStore = create<UpdateBadgeState>()(
  persist(
    (set) => ({
      badge: null,
      setBadge: (badge) => set({ badge }),
      clearBadge: (id) =>
        set((state) => {
          if (!state.badge) return state;
          if (id && state.badge.id !== id) return state;
          return { badge: null };
        })
    }),
    { name: "dockkey:update-badge:v1", storage: createJSONStorage(() => AsyncStorage) }
  )
);

export function activeUpdateBadge(badge: UpdateBadge | null, now = Date.now()): UpdateBadge | null {
  if (!badge) return null;
  const start = badge.publishedAt ?? badge.recordedAt;
  if (!Number.isFinite(start) || now - start > BADGE_TTL_MS) return null;
  return badge;
}
