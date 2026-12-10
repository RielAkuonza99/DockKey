import { Linking, Pressable, Text, View } from "react-native";
import { ExternalLink, Heart, ShieldCheck } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppHeader } from "../../components/ui/AppHeader";
import { ListRow } from "../../components/ui/ListRow";
import { RillkuBadge } from "../../components/branding/Logo";
import { palette } from "../../theme/tokens";
import { getAppVersion } from "../../lib/app-version";
import { useRouter } from "expo-router";

const GITHUB_URL = "https://github.com/RielAkuonza99/DockKey";

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="mt-4">
      <Text className="text-[15px] font-extrabold text-light-text dark:text-dark-text">{title}</Text>
      <View className="mt-2">{children}</View>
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
      <AppHeader title="Tentang DockKey" subtitle={`Versi ${version} · Build ${build}`} />

      <View className="mt-1">
        <RillkuBadge width={62} />
      </View>

      <InfoCard title="Apa itu DockKey?">
        <Text className="text-sm leading-6 text-light-muted dark:text-dark-muted">
          DockKey menyatukan tool kecil yang sering dibutuhkan dalam satu aplikasi ringan. Fokusnya sederhana: alur
          yang jelas, tampilan yang nyaman, dan hasil yang bisa langsung dipakai.
        </Text>
      </InfoCard>

      <InfoCard title="Pengembang">
        <Text className="text-sm leading-6 text-light-muted dark:text-dark-muted">
          Riel Akuonza di bawah identitas RillKU. Kode sumber dan pembaruan proyek tersedia di GitHub.
        </Text>
        <Pressable accessibilityRole="link" onPress={() => void openSource()} className="mt-3 flex-row items-center">
          <ExternalLink color={palette.coral} size={15} />
          <Text className="ml-2 text-[13px] font-bold text-brand-coral">github.com/RielAkuonza99</Text>
        </Pressable>
      </InfoCard>

      <InfoCard title="Lisensi">
        <Text className="text-sm leading-6 text-light-muted dark:text-dark-muted">
          DockKey menggunakan Lisensi MIT. Kamu boleh memakai, menyalin, mengubah, dan mendistribusikan perangkat lunak
          ini, termasuk untuk keperluan komersial, dengan menyertakan pemberitahuan hak cipta dan lisensi.
        </Text>
        <Text className="mt-2 text-xs leading-5 text-light-muted dark:text-dark-muted">
          © {new Date().getFullYear()} RielAkuonza99. Disediakan tanpa jaminan.
        </Text>
      </InfoCard>

      <Card className="mt-4 overflow-hidden p-0">
        <ListRow
          icon={ShieldCheck}
          title="Privasi & keamanan"
          subtitle="Jenis data, tujuan, dan hak kamu"
          onPress={() => router.push("/settings/privacy" as never)}
        />
      </Card>

      <Card className="mt-4 overflow-hidden p-0">
        <ListRow
          icon={Heart}
          title="Dukung pengembangan"
          subtitle="Beri masukan atau dukungan"
          onPress={() => router.push("/settings/support" as never)}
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
