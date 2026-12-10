import { Image, Linking, Text, View } from "react-native";
import { ExternalLink, Heart, QrCode } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppHeader } from "../../components/ui/AppHeader";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { confirmDialog, notifyError } from "../../components/feedback/dialog-store";
import { palette } from "../../theme/tokens";

const DONATE_URL = "https://teer.id/riel_akuonza";

export default function SupportScreen() {
  function open() {
    confirmDialog({
      title: "Buka halaman donasi?",
      message: "Kamu akan diarahkan ke halaman Support & Donate milik RillKU di aplikasi browser.",
      confirmLabel: "Buka",
      cancelLabel: "Batal",
      onConfirm: async () => {
        try {
          const supported = await Linking.canOpenURL(DONATE_URL);
          if (!supported) throw new Error("Tautan tidak dapat dibuka.");
          await Linking.openURL(DONATE_URL);
        } catch {
          notifyError("Tautan tidak bisa dibuka", "Periksa koneksi internet lalu coba lagi.");
        }
      }
    });
  }

  return (
    <Screen>
      <AppHeader title="Dukung DockKey" subtitle="Support & Donate" />

      <Card className="items-center py-8">
        <View className="h-16 w-16 items-center justify-center rounded-full bg-brand-coralSoft">
          <Heart color={palette.coral} size={30} />
        </View>
        <Text className="mt-4 text-lg font-extrabold text-light-text dark:text-dark-text">Terima kasih sudah mampir</Text>
        <Text className="mt-2 text-center text-sm leading-6 text-light-muted dark:text-dark-muted">
          DockKey tetap gratis untuk dipakai. Dukunganmu membantu biaya layanan, pengujian perangkat, dan pengembangan
          tool berikutnya.
        </Text>

        <View className="mt-6 rounded-card border border-light-border bg-white p-3">
          <Image
            source={require("../../../assets/donate-qr.png")}
            style={{ width: 208, height: 208 }}
            resizeMode="contain"
            accessibilityLabel="QR code donasi DockKey"
          />
        </View>

        <View className="mt-3 flex-row items-center">
          <QrCode color={palette.coral} size={15} />
          <Text className="ml-1.5 text-[11px] font-semibold text-light-muted dark:text-dark-muted">
            Pindai QR untuk mendukung
          </Text>
        </View>

        <View className="mt-6 w-full">
          <PrimaryButton title="Buka halaman donasi" icon={ExternalLink} onPress={open} />
        </View>
      </Card>

      <Card className="mt-4">
        <Text className="text-[15px] font-extrabold text-light-text dark:text-dark-text">Dukungan bersifat opsional</Text>
        <Text className="mt-2 text-sm leading-6 text-light-muted dark:text-dark-muted">
          Tidak ada fitur yang dikunci di balik donasi. Semua tool yang sudah aktif bisa dipakai tanpa membayar, dan
          donasi tidak mengubah cara kerja aplikasi.
        </Text>
      </Card>

      <Text className="mt-6 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
        QR dan halaman donasi dikelola oleh penyedia layanan pembayaran pihak ketiga.
      </Text>
    </Screen>
  );
}