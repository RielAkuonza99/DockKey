import { Text, View } from "react-native";
import { Youtube } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { AppHeader } from "../../components/ui/AppHeader";
import { MediaDownloader } from "../../features/tools/MediaDownloader";
import { palette } from "../../theme/tokens";

export default function YouTubeToolScreen() {
  return (
    <Screen>
      <AppHeader title="YouTube" subtitle="MP4 & MP3 dari tautan publik" />
      <View className="flex-row items-start rounded-hero bg-brand-coralSoft p-4">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/70">
          <Youtube color="#C4302B" size={23} />
        </View>
        <View className="ml-3 flex-1">
          <Text className="text-[15px] font-extrabold text-brand-burgundy">Simpan untuk ditonton offline</Text>
          <Text className="mt-1 text-[11px] leading-5 text-[#7A4A44]">
            Tempel satu tautan video atau Shorts. Pilih MP4 hingga 1080p atau ekstrak audio MP3 192 kbps.
          </Text>
        </View>
      </View>

      <MediaDownloader platform="youtube" />

      <View className="mt-6 rounded-card border border-light-border p-4 dark:border-dark-border">
        <Text className="text-[11px] font-extrabold uppercase tracking-[2px] text-light-muted dark:text-dark-muted">
          Catatan penting
        </Text>
        <Text className="mt-2 text-[11px] leading-5 text-light-muted dark:text-dark-muted">
          Gunakan hanya untuk video milikmu, video berlisensi terbuka, atau konten yang kamu punya izinnya. YouTube
          melarang unduhan tanpa izin pada banyak kasus. DockKey tidak menyediakan login, cookie, atau cara melewati
          pembatasan usia dan DRM.
        </Text>
        <View className="mt-3 flex-row items-center">
          <View className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: palette.green }} />
          <Text className="ml-2 text-[10px] font-semibold text-light-muted dark:text-dark-muted">
            Berkas sementara dihapus setelah dikirim ke perangkatmu.
          </Text>
        </View>
      </View>
    </Screen>
  );
}
