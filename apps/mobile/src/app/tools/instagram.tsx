import { Text } from "react-native";
import { Screen } from "../../components/ui/Screen";
import { AppHeader } from "../../components/ui/AppHeader";
import { MediaDownloader } from "../../features/tools/MediaDownloader";

export default function InstagramToolScreen() {
  return (
    <Screen>
      <AppHeader title="Instagram" subtitle="Video & audio dari post publik" />
      <MediaDownloader platform="instagram" />
      <Text className="mt-6 px-1 text-[11px] leading-5 text-light-muted dark:text-dark-muted">
        Hormati pembuat konten dan ketentuan Instagram. Fitur ini hanya untuk konten publik yang kamu miliki haknya
        atau punya izin simpan. Post foto, profil, Story, dan konten privat tidak diproses. DockKey tidak memakai login
        atau cookie pribadimu.
      </Text>
    </Screen>
  );
}
