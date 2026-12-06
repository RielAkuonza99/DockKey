import { useEffect, useState } from "react";
import { ActivityIndicator, Modal, Text, View } from "react-native";
import { AlertTriangle, CheckCircle2, HelpCircle, Info, XCircle } from "lucide-react-native";
import { PressableScale } from "../ui/PressableScale";
import { useDialogStore, type DialogKind } from "./dialog-store";
import { palette } from "../../theme/tokens";

const meta: Record<DialogKind, { icon: typeof Info; bg: string; color: string }> = {
  success: { icon: CheckCircle2, bg: palette.greenSoft, color: palette.green },
  error: { icon: XCircle, bg: palette.coralSoft, color: "#C0432F" },
  warning: { icon: AlertTriangle, bg: palette.amberSoft, color: "#9A6A18" },
  info: { icon: Info, bg: palette.blueSoft, color: palette.blue },
  confirm: { icon: HelpCircle, bg: palette.burgundySoft, color: palette.burgundy }
};

export function DialogHost() {
  const current = useDialogStore((s) => s.current);
  const close = useDialogStore((s) => s.close);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setBusy(false);
  }, [current?.id]);

  const kind: DialogKind = current?.kind ?? "info";
  const appearance = meta[kind];
  const Icon = appearance.icon;
  const isConfirm = kind === "confirm";

  async function handleConfirm() {
    if (!current || busy) return;
    if (!current.onConfirm) {
      close();
      return;
    }
    try {
      setBusy(true);
      await current.onConfirm();
    } catch {
      // The caller is responsible for reporting the failure; always release the UI.
    } finally {
      setBusy(false);
      close();
    }
  }

  function handleCancel() {
    if (busy) return;
    current?.onCancel?.();
    close();
  }

  return (
    <Modal visible={Boolean(current)} transparent animationType="fade" statusBarTranslucent onRequestClose={handleCancel}>
      <View className="flex-1 items-center justify-center bg-black/50 px-6">
        <View
          className="w-full rounded-[28px] bg-light-surface p-6 dark:bg-dark-surface"
          style={{ elevation: 24, shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 24, shadowOffset: { width: 0, height: 12 } }}
        >
          <View className="items-center">
            <View className="mb-4 h-16 w-16 items-center justify-center rounded-3xl" style={{ backgroundColor: appearance.bg }}>
              <Icon color={appearance.color} size={30} />
            </View>
            <Text className="text-center text-xl font-extrabold text-light-text dark:text-dark-text">{current?.title}</Text>
            {current?.message ? (
              <Text className="mt-2 text-center text-sm leading-6 text-light-muted dark:text-dark-muted">{current.message}</Text>
            ) : null}
          </View>

          <View className="mt-6 flex-row gap-3">
            {isConfirm ? (
              <PressableScale
                accessibilityRole="button"
                disabled={busy}
                onPress={handleCancel}
                className="h-12 flex-1 items-center justify-center rounded-control border border-light-border dark:border-dark-border"
              >
                <Text className="font-bold text-light-text dark:text-dark-text">{current?.cancelLabel ?? "Batal"}</Text>
              </PressableScale>
            ) : null}
            <PressableScale
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void handleConfirm()}
              className="h-12 flex-1 flex-row items-center justify-center rounded-control"
              style={{ backgroundColor: current?.destructive ? palette.burgundy : palette.coral, opacity: busy ? 0.7 : 1 }}
            >
              {busy ? (
                <ActivityIndicator color={palette.cream} />
              ) : (
                <Text className="font-extrabold" style={{ color: current?.destructive ? palette.cream : "#3A2020" }}>
                  {current?.confirmLabel ?? (isConfirm ? "Lanjutkan" : "OK")}
                </Text>
              )}
            </PressableScale>
          </View>
        </View>
      </View>
    </Modal>
  );
}
