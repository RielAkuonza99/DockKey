import { ActivityIndicator, Modal, Text, View } from "react-native";
import { DownloadCloud, RefreshCw, Sparkles, X } from "lucide-react-native";
import { PressableScale } from "../ui/PressableScale";
import * as Updates from "expo-updates";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";
import { useUpdatePromptStore } from "../../features/updates/update-prompt-store";
import { downloadAndApplyUpdate } from "../../features/updates/update-service";

/**
 * Popup pembaruan di tengah halaman. Status dan anti-spam dijaga oleh
 * `useUpdatePromptStore` — popup hanya tampil sekali per update dan tidak
 * menumpuk meski pengecekan berjalan berulang.
 */
export function UpdatePrompt() {
  const phase = useUpdatePromptStore((s) => s.phase);
  const progress = useUpdatePromptStore((s) => s.progress);
  const message = useUpdatePromptStore((s) => s.message);
  const dismiss = useUpdatePromptStore((s) => s.dismiss);
  const c = useThemeColors();
  const native = Updates.useUpdates();

  const visible = phase !== "hidden";
  if (!visible) return null;

  const busy = phase === "downloading";
  const ready = phase === "ready";
  const failed = phase === "error";
  const liveProgress = native.isDownloading && native.downloadProgress != null ? native.downloadProgress : progress;
  const pct = liveProgress == null ? null : Math.round(liveProgress * 100);

  async function handleUpdate() {
    if (busy) return;
    await downloadAndApplyUpdate();
  }

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={busy ? undefined : dismiss}>
      <View className="flex-1 items-center justify-center bg-black/60 px-6">
        <View
          className="w-full rounded-[28px] bg-light-surface p-6 dark:bg-dark-surface"
          style={{ elevation: 24, shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 24, shadowOffset: { width: 0, height: 12 } }}
        >
          <View className="items-center">
            <View
              className="mb-4 h-16 w-16 items-center justify-center rounded-3xl"
              style={{ backgroundColor: palette.coralSoft }}
            >
              {ready ? (
                <Sparkles color={palette.coral} size={30} />
              ) : failed ? (
                <RefreshCw color={palette.burgundy} size={28} />
              ) : (
                <DownloadCloud color={palette.coral} size={30} />
              )}
            </View>
            <Text className="text-center text-xl font-extrabold text-light-text dark:text-dark-text">
              {ready ? "Pembaruan siap" : failed ? "Pembaruan gagal" : "Pembaruan tersedia"}
            </Text>
            <Text className="mt-2 text-center text-sm leading-6 text-light-muted dark:text-dark-muted">
              {failed
                ? (message ?? "Gagal mengunduh pembaruan. Periksa koneksi internet lalu coba lagi.")
                : ready
                  ? "Unduhan selesai. Aplikasi akan dimuat ulang untuk memakai versi terbaru."
                  : "Versi baru DockKey sudah tersedia. Unduh sekarang lalu aplikasi akan dimuat ulang otomatis."}
            </Text>
          </View>

          {busy ? (
            <View className="mt-5">
              <View className="h-2 overflow-hidden rounded-pill bg-light-elevated dark:bg-dark-elevated">
                <View
                  className="h-full rounded-pill bg-brand-coral"
                  style={{ width: `${Math.max(6, Math.min(100, pct ?? 8))}%` }}
                />
              </View>
              <Text className="mt-2 text-center text-[11px] font-semibold text-light-muted dark:text-dark-muted">
                {pct == null ? "Menyiapkan unduhan…" : `Mengunduh ${pct}%`}
              </Text>
            </View>
          ) : null}

          <View className="mt-6 flex-row gap-3">
            <PressableScale
              accessibilityRole="button"
              disabled={busy}
              onPress={dismiss}
              className="h-12 flex-1 items-center justify-center rounded-control border border-light-border dark:border-dark-border"
              style={{ opacity: busy ? 0.4 : 1 }}
            >
              <Text className="font-bold text-light-text dark:text-dark-text">{failed ? "Tutup" : "Nanti"}</Text>
            </PressableScale>
            <PressableScale
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void handleUpdate()}
              className="h-12 flex-1 flex-row items-center justify-center rounded-control"
              style={{ backgroundColor: palette.coral, opacity: busy ? 0.7 : 1 }}
            >
              {busy ? (
                <ActivityIndicator color={palette.cream} />
              ) : failed ? (
                <RefreshCw color="#3A2020" size={16} />
              ) : (
                <DownloadCloud color="#3A2020" size={16} />
              )}
              <Text className="ml-2 font-extrabold" style={{ color: "#3A2020" }}>
                {busy ? "Mengunduh" : ready ? "Terapkan" : failed ? "Coba lagi" : "Perbarui"}
              </Text>
            </PressableScale>
          </View>

          {!busy && !ready ? (
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Tutup notifikasi pembaruan"
              onPress={dismiss}
              className="mt-4 flex-row items-center justify-center"
            >
              <X color={c.muted} size={13} />
              <Text className="ml-1 text-[11px] text-light-muted dark:text-dark-muted">Jangan tampilkan lagi untuk versi ini</Text>
            </PressableScale>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}
