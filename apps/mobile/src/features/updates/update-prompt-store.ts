import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

export type UpdatePromptPhase = "hidden" | "available" | "downloading" | "ready" | "error";

const KEY_DISMISSED = "dockkey:update:dismissed-id";
const KEY_DISMISSED_AT = "dockkey:update:dismissed-at";
const KEY_LAST_SHOWN = "dockkey:update:last-shown";
/** Jangan tampilkan popup lagi untuk ID yang sama selama 24 jam setelah "Nanti". */
const DISMISS_COOLDOWN_MS = 24 * 60 * 60 * 1000;
/** Jangan tampilkan popup lebih dari sekali per periode ini, berapapun ID-nya. */
const GLOBAL_COOLDOWN_MS = 30 * 60 * 1000;

type State = {
  phase: UpdatePromptPhase;
  progress: number | null;
  message: string | null;
  currentId: string | null;
  show: (id: string) => void;
  downloading: () => void;
  setProgress: (progress: number | null) => void;
  ready: () => void;
  fail: (message: string) => void;
  dismiss: () => void;
  hide: () => void;
};

let hydrated = false;
let dismissedId: string | null = null;
let dismissedAt = 0;
let lastShownAt = 0;

async function hydrate() {
  if (hydrated) return;
  hydrated = true;
  try {
    const [id, at, shown] = await Promise.all([
      AsyncStorage.getItem(KEY_DISMISSED),
      AsyncStorage.getItem(KEY_DISMISSED_AT),
      AsyncStorage.getItem(KEY_LAST_SHOWN)
    ]);
    dismissedId = id;
    dismissedAt = Number(at ?? 0);
    lastShownAt = Number(shown ?? 0);
  } catch {
    // Storage failure must never block update prompts.
  }
}

/** Returns true when the popup may be shown for this update id. */
export async function canShowUpdatePrompt(id: string): Promise<boolean> {
  await hydrate();
  const now = Date.now();
  if (dismissedId === id && now - dismissedAt < DISMISS_COOLDOWN_MS) return false;
  if (now - lastShownAt < GLOBAL_COOLDOWN_MS) return false;
  return true;
}

export const useUpdatePromptStore = create<State>((set, get) => ({
  phase: "hidden",
  progress: null,
  message: null,
  currentId: null,

  show: (id) => {
    if (get().phase !== "hidden") return; // already visible — no stacking/spam
    void AsyncStorage.setItem(KEY_LAST_SHOWN, String(Date.now())).catch(() => undefined);
    lastShownAt = Date.now();
    set({ phase: "available", progress: null, message: null, currentId: id });
  },

  downloading: () => set({ phase: "downloading", progress: 0, message: null }),
  setProgress: (progress) => set({ progress }),
  ready: () => set({ phase: "ready", progress: 1, message: null }),
  fail: (message) => set({ phase: "error", message }),

  dismiss: () => {
    const id = get().currentId;
    if (id) {
      void AsyncStorage.setItem(KEY_DISMISSED, id).catch(() => undefined);
      void AsyncStorage.setItem(KEY_DISMISSED_AT, String(Date.now())).catch(() => undefined);
      void AsyncStorage.setItem(KEY_LAST_SHOWN, String(Date.now())).catch(() => undefined);
      dismissedId = id;
      dismissedAt = Date.now();
      lastShownAt = Date.now();
    }
    set({ phase: "hidden", progress: null, message: null, currentId: null });
  },

  hide: () => set({ phase: "hidden", progress: null, message: null, currentId: null })
}));
