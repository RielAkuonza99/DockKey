import { create } from "zustand";

export type DialogKind = "info" | "success" | "error" | "warning" | "confirm";

export type DialogOptions = {
  kind?: DialogKind;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
};

type DialogEntry = DialogOptions & { id: number };

type DialogState = {
  current: DialogEntry | null;
  open: (options: DialogOptions) => void;
  close: () => void;
};

let counter = 0;

export const useDialogStore = create<DialogState>((set) => ({
  current: null,
  open: (options) => set({ current: { ...options, id: ++counter } }),
  close: () => set({ current: null })
}));

export function showDialog(options: DialogOptions) {
  useDialogStore.getState().open(options);
}

export function notifySuccess(title: string, message?: string) {
  showDialog({ kind: "success", title, message, confirmLabel: "Selesai" });
}

export function notifyError(title: string, message?: string) {
  showDialog({ kind: "error", title, message, confirmLabel: "Mengerti" });
}

export function notifyWarning(title: string, message?: string) {
  showDialog({ kind: "warning", title, message, confirmLabel: "Mengerti" });
}

export function notifyInfo(title: string, message?: string) {
  showDialog({ kind: "info", title, message, confirmLabel: "OK" });
}

export function confirmDialog(options: {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
}) {
  showDialog({ kind: "confirm", ...options });
}
