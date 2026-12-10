import { useEffect } from "react";
import { BackHandler, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ShieldCheck } from "lucide-react-native";
import { PressableScale } from "../ui/PressableScale";
import { DockKeyMark, RillkuBadge } from "../branding/Logo";
import { useConsentStore } from "../../features/consent/consent-store";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";

/**
 * Ditampilkan sekali saat aplikasi pertama kali dibuka. Setelah disetujui,
 * tombol unduh tidak lagi meminta centang izin di setiap pemakaian.
 */
export function ConsentGate() {
  const accepted = useConsentStore((state) => state.accepted);
  const accept = useConsentStore((state) => state.accept);
  const insets = useSafeAreaInsets();
  const c = useThemeColors();

  useEffect(() => {
    if (accepted !== false) return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => true);
    return () => subscription.remove();
  }, [accepted]);

  if (accepted !== false) return null;

  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        styles.root,
        { backgroundColor: c.background, paddingTop: insets.top + 36, paddingBottom: insets.bottom + 20 }
      ]}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}>
        <View className="items-center">
          <DockKeyMark size={72} radius={20} />
          <Text className="mt-4 text-center text-[24px] font-extrabold text-brand-burgundy dark:text-dark-text">
            Sebelum mulai
          </Text>
          <Text className="mt-2 text-center text-[13px] leading-5 text-light-muted dark:text-dark-muted">
            Baca dan setujui ketentuan pemakaian downloader DockKey.
          </Text>
        </View>

        <View className="mt-7 rounded-card bg-light-surface p-5 dark:bg-dark-surface">
          <View className="flex-row items-center">
            <View className="h-9 w-9 items-center justify-center rounded-2xl bg-brand-coralSoft">
              <ShieldCheck color={palette.coral} size={18} />
            </View>
            <Text className="ml-3 flex-1 text-[15px] font-extrabold text-light-text dark:text-dark-text">
              Izin & ketentuan unduhan
            </Text>
          </View>

          <View className="mt-4 gap-3">
            <Text className="text-[12px] leading-5 text-light-muted dark:text-dark-muted">
              • <Text className="font-bold text-light-text dark:text-dark-text">Saya berhak mengunduh</Text> konten
              yang saya simpan, dan akan mematuhi ketentuan TikTok, YouTube, Instagram, serta platform lain.
            </Text>
            <Text className="text-[12px] leading-5 text-light-muted dark:text-dark-muted">
              • DockKey hanya alat bantu. Aplikasi tidak melewati DRM, login, atau pembatasan usia.
            </Text>
            <Text className="text-[12px] leading-5 text-light-muted dark:text-dark-muted">
              • DockKey tidak menyimpan data akun platform dan tidak menampilkan hasil palsu.
            </Text>
            <Text className="text-[12px] leading-5 text-light-muted dark:text-dark-muted">
              • Riwayat dan preferensi hanya tersimpan di perangkatmu.
            </Text>
          </View>
        </View>
      </ScrollView>

      <View>
        <PressableScale
          accessibilityRole="button"
          onPress={() => void accept()}
          className="h-[52px] items-center justify-center rounded-control"
          style={{ backgroundColor: palette.coral }}
        >
          <Text className="text-[15px] font-extrabold text-[#3A2020]">Saya setuju & lanjut</Text>
        </PressableScale>
        <PressableScale
          accessibilityRole="button"
          onPress={() => BackHandler.exitApp()}
          className="mt-3 items-center justify-center py-2"
        >
          <Text className="text-[13px] font-bold text-light-muted dark:text-dark-muted">Keluar</Text>
        </PressableScale>
        <View className="mt-3 items-center">
          <RillkuBadge width={52} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    paddingHorizontal: 24,
    zIndex: 100,
    elevation: 100
  }
});