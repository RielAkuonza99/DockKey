import { Text } from "react-native";
import { Screen } from "../../components/ui/Screen";
import { AppHeader } from "../../components/ui/AppHeader";
import { MediaDownloader } from "../../features/tools/MediaDownloader";

export default function TikTokToolScreen() {
  return (
    <Screen>
      <AppHeader title="TikTok" subtitle="Video publik tanpa watermark & MP3" />
      <MediaDownloader platform="tiktok" />
      <Text className="mt-6 px-1 text-[11px] leading-5 text-light-muted dark:text-dark-muted">
        Hormati pembuat konten dan ketentuan TikTok. Fitur ini hanya untuk konten yang kamu miliki haknya, konten
        berlisensi, atau yang kamu punya izin simpan. Tautan profil, LIVE, dan konten privat tidak diproses. DockKey
        tidak memakai login atau cookie pribadimu.
      </Text>
    </Screen>
  );
}
