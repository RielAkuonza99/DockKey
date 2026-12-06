import { Text, View } from "react-native";
import { Music2 } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { AppHeader } from "../../components/ui/AppHeader";
import { MediaDownloader } from "../../features/tools/MediaDownloader";
import { palette } from "../../theme/tokens";

export default function TikTokToolScreen() {
  return (
    <Screen>
      <AppHeader title="TikTok" subtitle="Video & MP3 dari tautan publik" />
      <View className="flex-row items-start rounded-hero bg-brand-lavenderSoft p-4">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/70">
          <Music2 color="#5A4BA8" size={23} />
        </View>
        <View className="ml-3 flex-1">
          <Text className="text-[15px] font-extrabold text-brand-burgundy">Video atau audio, satu alur</Text>
          <Text className="mt-1 text-[11px] leading-5 text-[#5A4A6E]">
            Tempel tautan video TikTok publik. Simpan MP4 tanpa lapisan tambahan atau ekstrak audio menjadi MP3.
          </Text>
        </View>
      </View>

      <MediaDownloader platform="tiktok" />

      <View className="mt-6 rounded-card border border-light-border p-4 dark:border-dark-border">
        <Text className="text-[11px] font-extrabold uppercase tracking-[2px] text-light-muted dark:text-dark-muted">
          Catatan penting
        </Text>
        <Text className="mt-2 text-[11px] leading-5 text-light-muted dark:text-dark-muted">
          Hormati pembuat konten dan ketentuan TikTok. Fitur ini hanya untuk konten yang kamu miliki haknya, konten
          berlisensi, atau yang kamu punya izin untuk simpan. Tautan profil, LIVE, dan konten privat tidak diproses.
        </Text>
        <View className="mt-3 flex-row items-center">
          <View className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: palette.green }} />
          <Text className="ml-2 text-[10px] font-semibold text-light-muted dark:text-dark-muted">
            DockKey tidak memakai login atau cookie pribadimu.
          </Text>
        </View>
      </View>
    </Screen>
  );
}
