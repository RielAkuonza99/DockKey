import { Image, Pressable, Text, View } from "react-native";
import Constants from "expo-constants";
import {
  BookOpen,
  DownloadCloud,
  Heart,
  History,
  Info,
  MessageSquare,
  Palette,
  ShieldCheck
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { ListRow } from "../../components/ui/ListRow";
import { TopNav } from "../../components/navigation/TopNav";
import { RillkuLogo } from "../../components/branding/Logo";
import { useThemeStore } from "../../theme/theme-store";
import { useHistoryStore } from "../../features/history/history-store";
import { palette } from "../../theme/tokens";

const modeLabel = { light: "Terang", dark: "Gelap", system: "Ikuti sistem" } as const;

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mt-6">
      <Text className="mb-2 px-1 text-[11px] font-extrabold uppercase tracking-[2px] text-light-muted dark:text-dark-muted">
        {title}
      </Text>
      <Card className="overflow-hidden p-0">{children}</Card>
    </View>
  );
}

function Divider() {
  return <View className="ml-[68px] h-px bg-light-border dark:bg-dark-border" />;
}

export default function SettingsScreen() {
  const router = useRouter();
  const version = Constants.expoConfig?.version ?? "2.5.0";
  const mode = useThemeStore((state) => state.mode);
  const historyCount = useHistoryStore((state) => state.items.length);

  return (
    <Screen header={<TopNav />}>
      <View className="mt-3">
        <Text className="text-[11px] font-extrabold uppercase tracking-[2px] text-brand-coral">Pengaturan</Text>
        <Text className="mt-2 text-[32px] font-extrabold leading-9 text-light-text dark:text-dark-text">Settings</Text>
        <Text className="mt-3 text-sm leading-6 text-light-muted dark:text-dark-muted">
          Atur tampilan, kelola riwayat lokal, dan kenali DockKey lebih dekat.
        </Text>
      </View>

      <Card className="mt-6 flex-row items-center">
        <Image
          source={require("../../../assets/avatar.png")}
          style={{ width: 56, height: 56, borderRadius: 18 }}
          resizeMode="cover"
          accessibilityLabel="Riel Akuonza"
        />
        <View className="ml-3 flex-1">
          <Text className="text-base font-extrabold text-light-text dark:text-dark-text">Riel Akuonza</Text>
          <Text className="mt-0.5 text-xs text-light-muted dark:text-dark-muted">Pengembang DockKey</Text>
          <Text className="mt-1 text-[10px] font-extrabold uppercase tracking-[2px] text-brand-coral">RillKU</Text>
        </View>
        <RillkuLogo width={64} />
      </Card>

      <Group title="Preferensi">
        <ListRow
          icon={Palette}
          title="Tema"
          subtitle={modeLabel[mode]}
          onPress={() => router.push("/settings/theme" as never)}
        />
        <Divider />
        <ListRow
          icon={History}
          title="Riwayat"
          subtitle={historyCount > 0 ? `${historyCount} aktivitas tersimpan di perangkat` : "Belum ada aktivitas"}
          onPress={() => router.push("/history" as never)}
        />
        <Divider />
        <ListRow
          icon={DownloadCloud}
          title="Pembaruan"
          subtitle="Cek versi terbaru DockKey (OTA)"
          onPress={() => router.push("/settings/updates" as never)}
        />
      </Group>

      <Group title="Bantuan">
        <ListRow
          icon={BookOpen}
          title="FAQ"
          subtitle="Pertanyaan yang sering diajukan"
          onPress={() => router.push("/settings/faq" as never)}
        />
        <Divider />
        <ListRow
          icon={MessageSquare}
          title="Feedback"
          subtitle="Kirim masukan atau laporan bug"
          onPress={() => router.push("/settings/feedback" as never)}
        />
        <Divider />
        <ListRow
          icon={Heart}
          title="Dukung DockKey"
          subtitle="Support & Donate untuk pengembangan"
          onPress={() => router.push("/settings/support" as never)}
        />
      </Group>

      <Group title="Tentang">
        <ListRow
          icon={Info}
          title="Tentang DockKey"
          subtitle={`Versi ${version} • RillKU`}
          onPress={() => router.push("/settings/about" as never)}
        />
      </Group>

      <Card className="mt-6">
        <View className="flex-row items-center">
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-greenSoft">
            <ShieldCheck color={palette.green} size={20} />
          </View>
          <Text className="ml-3 text-sm font-extrabold text-light-text dark:text-dark-text">Privasi &amp; keamanan</Text>
        </View>
        <Text className="mt-3 text-xs leading-5 text-light-muted dark:text-dark-muted">
          DockKey tidak meminta API key layanan. Kredensial hanya tersimpan di server, koneksi memakai HTTPS, dan riwayat
          aktivitas disimpan lokal di perangkat ini. Kamu bisa menghapusnya kapan saja dari menu Riwayat.
        </Text>
      </Card>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push("/settings/about" as never)}
        className="mt-8 items-center"
      >
        <Text className="text-[11px] font-semibold text-light-muted dark:text-dark-muted">
          DockKey {version} • dibuat oleh Riel Akuonza
        </Text>
      </Pressable>
    </Screen>
  );
}
