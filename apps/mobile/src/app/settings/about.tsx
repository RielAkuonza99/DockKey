import { Image, Text, View } from "react-native";
import Constants from "expo-constants";
import { Copyright, Heart, ShieldCheck, Sparkles, UserRound } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppHeader } from "../../components/ui/AppHeader";
import { RillkuLogo } from "../../components/branding/Logo";
import { palette } from "../../theme/tokens";

export default function AboutScreen() {
  const version = Constants.expoConfig?.version ?? "2.0.0";

  return (
    <Screen>
      <AppHeader title="Tentang DockKey" subtitle={`Versi ${version}`} />

      <Card className="items-center py-7">
        <Image
          source={require("../../../assets/icon.png")}
          style={{ width: 76, height: 76, borderRadius: 22 }}
          resizeMode="cover"
          accessibilityLabel="Ikon DockKey"
        />
        <Text className="mt-4 text-xl font-extrabold text-light-text dark:text-dark-text">DockKey</Text>
        <Text className="mt-1 text-xs text-light-muted dark:text-dark-muted">Versi {version}</Text>
        <View className="mt-3">
          <RillkuLogo width={92} />
        </View>
      </Card>

      <Card className="mt-4">
        <View className="flex-row items-center">
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-coralSoft">
            <Sparkles color={palette.coral} size={19} />
          </View>
          <Text className="ml-3 text-sm font-extrabold text-light-text dark:text-dark-text">Apa itu DockKey?</Text>
        </View>
        <Text className="mt-3 text-sm leading-6 text-light-muted dark:text-dark-muted">
          DockKey menyatukan tool kecil yang sering dibutuhkan dalam satu aplikasi ringan. Fokusnya sederhana: alur yang
          jelas, tampilan yang nyaman, dan hasil yang bisa langsung dipakai.
        </Text>
      </Card>

      <Card className="mt-4">
        <View className="flex-row items-center">
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-greenSoft">
            <UserRound color={palette.green} size={19} />
          </View>
          <Text className="ml-3 text-sm font-extrabold text-light-text dark:text-dark-text">Pengembang</Text>
        </View>
        <Text className="mt-3 text-sm leading-6 text-light-muted dark:text-dark-muted">
          DockKey dikembangkan oleh <Text className="font-bold text-light-text dark:text-dark-text">Riel Akuonza</Text> di
          bawah identitas <Text className="font-bold text-light-text dark:text-dark-text">RillKU</Text>.
        </Text>
      </Card>

      <Card className="mt-4">
        <View className="flex-row items-center">
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-amberSoft">
            <Copyright color="#9A6A18" size={19} />
          </View>
          <Text className="ml-3 text-sm font-extrabold text-light-text dark:text-dark-text">Lisensi</Text>
        </View>
        <Text className="mt-3 text-sm leading-6 text-light-muted dark:text-dark-muted">
          DockKey boleh digunakan untuk keperluan pribadi. Menjual ulang, mendistribusikan secara komersial, atau
          memaketkan DockKey ke produk lain memerlukan izin tertulis dari pengembang. Karya turunan tidak boleh dipakai
          untuk menghindari ketentuan ini.
        </Text>
        <Text className="mt-2 text-xs leading-5 text-light-muted dark:text-dark-muted">
          © {new Date().getFullYear()} Riel Akuonza / RillKU. Seluruh hak dilindungi.
        </Text>
      </Card>

      <Card className="mt-4">
        <View className="flex-row items-center">
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-blueSoft">
            <ShieldCheck color={palette.blue} size={19} />
          </View>
          <Text className="ml-3 text-sm font-extrabold text-light-text dark:text-dark-text">Privasi</Text>
        </View>
        <Text className="mt-3 text-sm leading-6 text-light-muted dark:text-dark-muted">
          DockKey tidak memiliki akun pengguna, tidak menampilkan iklan, dan tidak menjual data. Riwayat aktivitas hanya
          tersimpan di perangkatmu.
        </Text>
      </Card>

      <View className="mt-7 flex-row items-center justify-center">
        <Heart color={palette.coral} size={13} />
        <Text className="ml-1.5 text-[11px] font-semibold text-light-muted dark:text-dark-muted">
          Dibuat dengan teliti oleh RillKU
        </Text>
      </View>
    </Screen>
  );
}
