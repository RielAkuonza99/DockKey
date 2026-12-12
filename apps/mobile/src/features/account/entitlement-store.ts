import { create } from "zustand";
import { getUsage, type Entitlement } from "../../lib/api";

type State = {
  entitlement: Entitlement | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  clear: () => void;
};

/** Cached daily entitlement for the signed-in account (profile + billing). */
export const useEntitlementStore = create<State>((set, get) => ({
  entitlement: null,
  loading: false,
  error: null,

  refresh: async () => {
    if (get().loading) return;
    set({ loading: true, error: null });
    try {
      const entitlement = await getUsage();
      set({ entitlement, loading: false });
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error ? error.message : "Gagal memuat kuota harian."
      });
    }
  },

  clear: () => set({ entitlement: null, loading: false, error: null })
}));
