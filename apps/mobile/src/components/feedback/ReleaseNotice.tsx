import { useState } from "react";
import { Linking, Pressable, Text, View } from "react-native";
import { ArrowDownToLine, Sparkles, X } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { notifyError } from "./dialog-store";
import { downloadPageUrl, isUpdateAvailable } from "../../features/releases/release-client";
import { useReleaseStore } from "../../features/releases/release-store";
import { palette } from "../../theme/tokens";

/**
 * Banner non-modal ketika situs resmi DockWeb mengumumkan build yang lebih baru.
 * Update wajib tidak bisa ditutup; update opsional dapat ditutup per build.
 */
export function ReleaseNotice() {
  const latest = useReleaseStore((state) => state.latest);
  const dismissedBuild = useReleaseStore((state) => state.dismissedBuild);
  const dismiss = useReleaseStore((state) => state.dismiss);
  const insets = useSafeAreaInsets();
  const [opening, setOpening] = useState(false);

  if (!latest || !isUpdateAvailable(latest)) return null;
  if (!latest.mandatory && dismissedBuild === latest.apkBuild) return null;

  async function openDownload() {
    if (opening) return;
    setOpening(true);
    try {
      const supported = await Linking.canOpenURL(downloadPageUrl());
      if (!supported) throw new Error("Tautan tidak dapat dibuka.");
      await Linking.openURL(downloadPageUrl());
      // Jangan tampilkan banner yang sama berulang kali setelah pengguna
      // membuka halaman unduh.
      if (latest && !latest.mandatory) dismiss(latest.apkBuild);
    } catch {
      notifyError("Tidak bisa membuka halaman unduh", "Periksa koneksi internet lalu coba lagi.");
    } finally {
      setOpening(false);
    }
  }

  return (
    <View style={{ position: "absolute", left: 12, right: 12, top: insets.top + 8 }}>
      <View className="rounded-card border border-light-border bg-light-surface p-4 dark:border-dark-border dark:bg-dark-surface">
        <View className="flex-row items-center">
          <View className="h-9 w-9 items-center justify-center rounded-2xl bg-brand-coralSoft">
            <Sparkles color={palette.coral} size={18} />
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-[13px] font-extrabold text-light-text dark:text-dark-text">
              {latest.mandatory ? "Pembaruan wajib tersedia" : "Versi terbaru tersedia"}
            </Text>
            <Text className="mt-0.5 text-[11px] text-light-muted dark:text-dark-muted">
              v{latest.apkVersion} · build {latest.apkBuild}
              {latest.apkSize ? ` · ${latest.apkSize}` : ""}
            </Text>
          </View>
          {latest.mandatory ? null : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tutup pemberitahuan"
              onPress={() => dismiss(latest.apkBuild)}
              className="p-1.5"
            >
              <X color={palette.light.muted} size={16} />
            </Pressable>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => void openDownload()}
          className="mt-3 h-10 flex-row items-center justify-center rounded-control bg-brand-coral"
        >
          <ArrowDownToLine color={palette.burgundy} size={16} />
          <Text className="ml-1.5 text-[12.5px] font-extrabold text-brand-burgundy">Buka halaman unduh</Text>
        </Pressable>
      </View>
    </View>
  );
}
