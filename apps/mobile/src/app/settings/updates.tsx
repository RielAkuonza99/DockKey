import { Linking, Text, View } from "react-native";
import { ExternalLink, Globe, ShieldCheck } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppHeader } from "../../components/ui/AppHeader";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { notifyError } from "../../components/feedback/dialog-store";
import { formatAppVersion } from "../../lib/app-version";
import { palette } from "../../theme/tokens";

const SITE_URL = "https://www.dockkey.web.id";

export default function UpdatesScreen() {
  async function openSite() {
    try {
      const supported = await Linking.canOpenURL(SITE_URL);
      if (!supported) throw new Error("Tautan tidak dapat dibuka.");
      await Linking.openURL(SITE_URL);
    } catch {
      notifyError("Tidak bisa membuka web", "Periksa koneksi internet lalu coba lagi.");
    }
  }

  return (
    <Screen>
      <AppHeader title="Pembaruan" subtitle="Update lewat web DockKey" />

      <Card className="items-center py-7">
        <View className="h-16 w-16 items-center justify-center rounded-3xl bg-brand-coralSoft">
          <Globe color={palette.coral} size={30} />
        </View>
        <Text className="mt-4 text-center text-xl font-extrabold text-light-text dark:text-dark-text">
          Pembaruan lewat web
        </Text>
        <Text className="mt-2 text-center text-sm leading-6 text-light-muted dark:text-dark-muted">
          Versi terbaru DockKey dipasang dari situs resmi. Buka DockKey.web.id — web akan mendeteksi apakah DockKey
          sudah terpasang. Jika sudah, tombol akan membuka aplikasi; jika ada versi baru, web meminta izin untuk
          memperbarui tanpa memasang aplikasi baru.
        </Text>
        <View className="mt-5 w-full">
          <PrimaryButton title="Buka DockKey.web.id" icon={ExternalLink} onPress={() => void openSite()} />
        </View>
      </Card>

      <Card className="mt-4">
        <Text className="text-[15px] font-extrabold text-light-text dark:text-dark-text">Versi terpasang</Text>
        <Text className="mt-2 text-2xl font-extrabold text-brand-coral">{formatAppVersion()}</Text>
        <Text className="mt-1 text-xs leading-5 text-light-muted dark:text-dark-muted">
          Versi dan build dibaca langsung dari metadata aplikasi.
        </Text>
      </Card>

      <Card className="mt-4">
        <View className="flex-row items-center">
          <ShieldCheck color={palette.coral} size={18} />
          <Text className="ml-2 flex-1 text-sm font-extrabold text-light-text dark:text-dark-text">
            Kenapa lewat web?
          </Text>
        </View>
        <Text className="mt-3 text-xs leading-5 text-light-muted dark:text-dark-muted">
          Supaya kamu selalu memakai versi resmi dan otentik. Aplikasi tidak akan mengunduh atau memuat ulang dirinya
          tanpa izin. Perubahan yang menyangkut sistem perangkat tetap memerlukan APK terbaru dari web.
        </Text>
      </Card>

      <Text className="mt-6 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
        Halaman unduhan dikelola langsung oleh RillKU di {SITE_URL.replace("https://", "")}.
      </Text>
    </Screen>
  );
}