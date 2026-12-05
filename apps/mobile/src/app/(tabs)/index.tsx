import { Image, Linking, Pressable, Text, View } from "react-native";
import Constants from "expo-constants";
import { ArrowRight, ExternalLink, Heart, ShieldCheck, Sparkles } from "lucide-react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { TopNav } from "../../components/navigation/TopNav";
import { RillkuLogo } from "../../components/branding/Logo";
import { notifyError } from "../../components/feedback/dialog-store";
import { palette } from "../../theme/tokens";

const DONATE_URL = "https://teer.id/riel_akuonza";

export default function HomeScreen() {
  const router = useRouter();
  const version = Constants.expoConfig?.version ?? "2.5.0";

  async function openDonate() {
    try {
      const supported = await Linking.canOpenURL(DONATE_URL);
      if (!supported) throw new Error("Tautan tidak dapat dibuka.");
      await Linking.openURL(DONATE_URL);
    } catch {
      notifyError("Tautan tidak bisa dibuka", "Coba lagi beberapa saat atau periksa koneksi internet.");
    }
  }

  return (
    <Screen header={<TopNav />}>
      <View className="mt-3">
        <Text className="text-[11px] font-extrabold uppercase tracking-[2px] text-brand-coral">Selamat datang</Text>
        <Text className="mt-2 text-[32px] font-extrabold leading-9 text-light-text dark:text-dark-text">
          Tool kecil,{"\n"}kerja lebih ringan.
        </Text>
        <Text className="mt-3 text-sm leading-6 text-light-muted dark:text-dark-muted">
          DockKey adalah kumpulan tool praktis dari RillKU. Semua dalam satu tempat, tanpa langkah yang bertele-tele.
        </Text>
      </View>

      <View className="mt-6 overflow-hidden rounded-hero bg-brand-coral p-5">
        <View className="flex-row items-start">
          <View className="flex-1 pr-2">
            <View className="self-start rounded-pill bg-white/40 px-2.5 py-1">
              <Text className="text-[10px] font-extrabold uppercase tracking-wide text-[#3A2020]">Siap dipakai</Text>
            </View>
            <Text className="mt-3 text-[23px] font-extrabold leading-7 text-[#3A2020]">
              Alight Motion{"\n"}Generator
            </Text>
            <Text className="mt-2 text-xs leading-5 text-[#5C3230]">
              Aktivasi lewat email dan magic link, langsung dari DockKey.
            </Text>
          </View>
          <Image
            source={require("../../../assets/mascot.png")}
            style={{ width: 98, height: 98 }}
            resizeMode="contain"
            accessibilityLabel="Maskot DockKey"
          />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/generator/am-generator")}
          className="mt-4 h-12 flex-row items-center justify-center rounded-control bg-[#3A2020]"
        >
          <Sparkles color={palette.cream} size={17} />
          <Text className="ml-2 text-[15px] font-extrabold text-brand-cream">Buka generator</Text>
          <ArrowRight color={palette.cream} size={17} style={{ marginLeft: 6 }} />
        </Pressable>
      </View>

      <View className="mt-4 flex-row items-start rounded-card border border-light-border bg-light-surface p-4 dark:border-dark-border dark:bg-dark-surface">
        <ShieldCheck color={palette.green} size={20} />
        <Text className="ml-3 flex-1 text-xs leading-5 text-light-muted dark:text-dark-muted">
          Kredensial layanan hanya disimpan di server DockKey. Aplikasi tidak pernah meminta atau menyimpan API key.
        </Text>
      </View>

      <SectionTitle title="Dukungan" hint="Opsional" />
      <Pressable accessibilityRole="button" onPress={() => void openDonate()}>
        <Card className="flex-row items-center">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-brand-coralSoft">
            <Heart color={palette.coral} size={21} />
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-sm font-extrabold text-light-text dark:text-dark-text">Support &amp; Donate</Text>
            <Text className="mt-0.5 text-xs text-light-muted dark:text-dark-muted">
              Bantu DockKey tetap hidup dan terus berkembang.
            </Text>
          </View>
          <ExternalLink color={palette.light.muted} size={18} />
        </Card>
      </Pressable>

      <View className="mt-8 items-center">
        <RillkuLogo width={84} />
        <Text className="mt-2 text-[11px] font-semibold text-light-muted dark:text-dark-muted">
          DockKey {version} • dibuat oleh Riel Akuonza
        </Text>
      </View>
    </Screen>
  );
}
