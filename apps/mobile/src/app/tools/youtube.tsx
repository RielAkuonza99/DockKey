import { Text } from "react-native";
import { Screen } from "../../components/ui/Screen";
import { AppHeader } from "../../components/ui/AppHeader";
import { MediaDownloader } from "../../features/tools/MediaDownloader";

export default function YouTubeToolScreen() {
  return (
    <Screen>
      <AppHeader title="YouTube" subtitle="MP4 hingga 1080p & audio MP3" />
      <MediaDownloader platform="youtube" />
      <Text className="mt-6 px-1 text-[11px] leading-5 text-light-muted dark:text-dark-muted">
        Gunakan hanya untuk video milikmu, video berlisensi terbuka, atau konten yang kamu punya izinnya. DockKey tidak
        menyediakan login, cookie, atau cara melewati pembatasan usia dan DRM. Berkas sementara dihapus setelah dikirim
        ke perangkatmu.
      </Text>
    </Screen>
  );
}
