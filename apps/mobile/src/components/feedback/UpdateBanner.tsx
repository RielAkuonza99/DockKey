import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { DownloadCloud, Sparkles, X } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useUpdateStatus } from "../../features/updates/use-update-status";
import { applyDownloadedUpdate } from "../../features/updates/update-service";
import { confirmDialog } from "./dialog-store";
import { useThemeColors } from "../../theme/use-theme-colors";

export function UpdateBanner() {
  const { phase, progress } = useUpdateStatus();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const [dismissed, setDismissed] = useState(false);

  // Notifikasi muncul lagi saat status berubah, misalnya dari mengunduh ke siap.
  useEffect(() => {
    setDismissed(false);
  }, [phase]);

  const visible = phase === "available" || phase === "downloading" || phase === "ready" || phase === "restarting";
  if (!visible || dismissed) return null;

  const ready = phase === "ready";
  const pct = progress == null ? null : Math.round(progress * 100);

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: 16,
        right: 16,
        bottom: insets.bottom + 78,
        zIndex: 40
      }}
    >
      <View
        className="rounded-card border border-light-border bg-light-surface p-3.5 dark:border-dark-border dark:bg-dark-surface"
        style={{
          elevation: 14,
          shadowColor: "#000",
          shadowOpacity: 0.28,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 }
        }}
      >
        <View className="flex-row items-center">
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-accent/10">
            {ready ? <Sparkles color={c.accent} size={19} /> : <DownloadCloud color={c.accent} size={19} />}
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-sm font-extrabold text-light-text dark:text-dark-text">
              {ready ? "Pembaruan siap" : phase === "restarting" ? "Memuat ulang…" : "Mengunduh pembaruan"}
            </Text>
            <Text className="mt-0.5 text-[11px] leading-4 text-light-muted dark:text-dark-muted">
              {ready
                ? "Terapkan untuk memakai versi terbaru."
                : phase === "restarting"
                  ? "DockKey sedang menerapkan pembaruan."
                  : pct != null
                    ? `${pct}% selesai. Kamu bisa tetap memakai DockKey.`
                    : "Menyiapkan unduhan di latar belakang."}
            </Text>
          </View>
          {ready ? (
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                confirmDialog({
                  title: "Terapkan pembaruan?",
                  message:
                    "DockKey akan dimuat ulang sebentar untuk memakai versi terbaru. Simpan dulu pekerjaan yang sedang berjalan.",
                  confirmLabel: "Terapkan",
                  cancelLabel: "Nanti",
                  onConfirm: applyDownloadedUpdate
                })
              }
              className="rounded-pill bg-brand-accent px-3.5 py-2"
            >
              <Text className="text-xs font-extrabold" style={{ color: c.onAccent }}>
                Terapkan
              </Text>
            </Pressable>
          ) : (
            <ActivityIndicator color={c.accent} />
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tutup notifikasi pembaruan"
            onPress={() => setDismissed(true)}
            className="ml-2 h-8 w-8 items-center justify-center"
          >
            <X color={c.muted} size={16} />
          </Pressable>
        </View>

        {!ready && phase !== "restarting" ? (
          <View className="mt-3 h-1 overflow-hidden rounded-pill bg-light-elevated dark:bg-dark-elevated">
            <View
              className="h-full rounded-pill bg-brand-accent"
              style={{ width: `${Math.max(4, Math.min(100, pct ?? 8))}%` }}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}
