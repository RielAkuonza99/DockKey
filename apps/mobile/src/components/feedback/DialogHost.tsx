import { useEffect, useState } from "react";
import { ActivityIndicator, Modal, Pressable, Text, View } from "react-native";
import { AlertTriangle, CheckCircle2, HelpCircle, Info, XCircle } from "lucide-react-native";
import { useDialogStore, type DialogKind } from "./dialog-store";
import { useThemeColors, withAlpha } from "../../theme/use-theme-colors";

const meta: Record<DialogKind, { icon: typeof Info; tone: "success" | "danger" | "warning" | "info" | "accent" }> = {
  success: { icon: CheckCircle2, tone: "success" },
  error: { icon: XCircle, tone: "danger" },
  warning: { icon: AlertTriangle, tone: "warning" },
  info: { icon: Info, tone: "info" },
  confirm: { icon: HelpCircle, tone: "accent" }
};

export function DialogHost() {
  const current = useDialogStore((s) => s.current);
  const close = useDialogStore((s) => s.close);
  const [busy, setBusy] = useState(false);
  const c = useThemeColors();

  useEffect(() => {
    setBusy(false);
  }, [current?.id]);

  const kind: DialogKind = current?.kind ?? "info";
  const appearance = meta[kind];
  const Icon = appearance.icon;
  const isConfirm = kind === "confirm";
  const tint =
    appearance.tone === "success"
      ? c.success
      : appearance.tone === "danger"
        ? c.danger
        : appearance.tone === "warning"
          ? c.warning
          : appearance.tone === "info"
            ? c.info
            : c.accent;
  const tintFill = appearance.tone === "accent" ? c.accentFill : tint;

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
      <View className="flex-1 items-center justify-center bg-black/60 px-6">
        <View
          className="w-full rounded-[28px] border border-light-border bg-light-surface p-6 dark:border-dark-border dark:bg-dark-surface"
          style={{ elevation: 24, shadowColor: "#000", shadowOpacity: 0.35, shadowRadius: 24, shadowOffset: { width: 0, height: 12 } }}
        >
          <View className="items-center">
            <View
              className="mb-4 h-16 w-16 items-center justify-center rounded-3xl"
              style={{ backgroundColor: withAlpha(tintFill, "1F") }}
            >
              <Icon color={tint} size={30} />
            </View>
            <Text className="text-center text-xl font-extrabold text-light-text dark:text-dark-text">{current?.title}</Text>
            {current?.message ? (
              <Text className="mt-2 text-center text-sm leading-6 text-light-muted dark:text-dark-muted">{current.message}</Text>
            ) : null}
          </View>

          <View className="mt-6 flex-row gap-3">
            {isConfirm ? (
              <Pressable
                accessibilityRole="button"
                disabled={busy}
                onPress={handleCancel}
                className="h-12 flex-1 items-center justify-center rounded-control border border-light-border dark:border-dark-border"
              >
                <Text className="font-bold text-light-text dark:text-dark-text">{current?.cancelLabel ?? "Batal"}</Text>
              </Pressable>
            ) : null}
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void handleConfirm()}
              className="h-12 flex-1 flex-row items-center justify-center rounded-control"
              style={{
                backgroundColor: current?.destructive ? c.danger : c.accentFill,
                opacity: busy ? 0.7 : 1
              }}
            >
              {busy ? (
                <ActivityIndicator color={current?.destructive ? "#FFFFFF" : c.onAccent} />
              ) : (
                <Text
                  className="font-extrabold"
                  style={{ color: current?.destructive ? "#FFFFFF" : c.onAccent }}
                >
                  {current?.confirmLabel ?? (isConfirm ? "Lanjutkan" : "OK")}
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
