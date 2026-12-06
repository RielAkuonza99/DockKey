import { Image, Linking, Text, View } from "react-native";
import { Copyright, ExternalLink, Heart, Info, ShieldCheck, Sparkles, UserRound } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppHeader } from "../../components/ui/AppHeader";
import { ListRow } from "../../components/ui/ListRow";
import { RillkuLogo } from "../../components/branding/Logo";
import { palette } from "../../theme/tokens";
import { getAppVersion } from "../../lib/app-version";
import { useRouter } from "expo-router";

const GITHUB_URL = "https://github.com/RielAkuonza99/DockKey";

function Section({
  icon,
  color,
  title,
  children
}: {
  icon: React.ReactNode;
  color: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="mt-4">
      <View className="flex-row items-center">
        <View className="h-10 w-10 items-center justify-center rounded-2xl" style={{ backgroundColor: color }}>
          {icon}
        </View>
        <Text className="ml-3 flex-1 text-sm font-extrabold text-light-text dark:text-dark-text">{title}</Text>
      </View>
      <View className="mt-3">{children}</View>
    </Card>
  );
}

export default function AboutScreen() {
  const router = useRouter();
  const { version, build } = getAppVersion();

  async function openSource() {
    try {
      if (!(await Linking.canOpenURL(GITHUB_URL))) return;
      await Linking.openURL(GITHUB_URL);
    } catch {
      // Opening a public profile is optional — never block the screen.
    }
  }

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
        <Text className="mt-1 text-xs text-light-muted dark:text-dark-muted">
          Versi {version} · Build {build}
        </Text>
        <View className="mt-3">
          <RillkuLogo width={92} />
        </View>
      </Card>

      <Section icon={<Sparkles color={palette.coral} size={19} />} color={palette.coralSoft} title="Apa itu DockKey?">
        <Text className="text-sm leading-6 text-light-muted dark:text-dark-muted">
          DockKey menyatukan tool kecil yang sering dibutuhkan dalam satu aplikasi ringan. Fokusnya sederhana: alur
          yang jelas, tampilan yang nyaman, dan hasil yang bisa langsung dipakai.
        </Text>
      </Section>

      <Section icon={<UserRound color={palette.green} size={19} />} color={palette.greenSoft} title="Pengembang">
        <Text className="text-sm leading-6 text-light-muted dark:text-dark-muted">
          DockKey dikembangkan oleh Riel Akuonza di bawah identitas RillKU. Kode sumber dan pembaruan proyek tersedia
          di GitHub.
        </Text>
        <ListRow title="Lihat profil pengembang" subtitle="github.com/RielAkuonza99" onPress={() => void openSource()} />
      </Section>

      <Section icon={<Copyright color="#9A6A18" size={19} />} color={palette.amberSoft} title="Lisensi">
        <Text className="text-sm leading-6 text-light-muted dark:text-dark-muted">
          DockKey menggunakan Lisensi MIT. Kamu boleh memakai, menyalin, mengubah, dan mendistribusikan perangkat
          lunak ini, termasuk untuk keperluan komersial, dengan menyertakan pemberitahuan hak cipta dan lisensi.
        </Text>
        <Text className="mt-2 text-xs leading-5 text-light-muted dark:text-dark-muted">
          © {new Date().getFullYear()} RielAkuonza99. Disediakan tanpa jaminan.
        </Text>
      </Section>

      <Section icon={<ShieldCheck color={palette.blue} size={19} />} color={palette.blueSoft} title="Privasi">
        <Text className="text-sm leading-6 text-light-muted dark:text-dark-muted">
          DockKey tidak memakai akun pengguna atau iklan. Riwayat aktivitas dan preferensi tersimpan di perangkatmu.
          Baca halaman Privasi &amp; keamanan untuk detail lengkap.
        </Text>
        <View className="mt-3">
          <ListRow
            icon={Info}
            title="Privasi & keamanan"
            subtitle="Jenis data, tujuan, dan hak kamu"
            onPress={() => router.push("/settings/privacy" as never)}
          />
        </View>
      </Section>

      <Card className="mt-4">
        <ListRow
          icon={Heart}
          title="Dukung pengembangan"
          subtitle="Beri masukan atau dukungan"
          onPress={() => router.push("/settings/support" as never)}
        />
        <View className="ml-[68px] h-px bg-light-border dark:bg-dark-border" />
        <ListRow
          icon={ExternalLink}
          title="Riwayat pembaruan"
          subtitle="Catatan rilis versi terbaru"
          onPress={() => router.push("/settings/updates" as never)}
        />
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
