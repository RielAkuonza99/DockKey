import { create } from "zustand";

type ExitConfirmState = {
  visible: boolean;
  show: () => void;
  hide: () => void;
};

export const useExitConfirmStore = create<ExitConfirmState>((set, get) => ({
  visible: false,
  show: () => {
    if (get().visible) return;
    set({ visible: true });
  },
  hide: () => set({ visible: false })
}));
