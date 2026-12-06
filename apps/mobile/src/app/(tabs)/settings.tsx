import { Text, View } from "react-native";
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
import { PressableScale } from "../../components/ui/PressableScale";
import { useThemeStore } from "../../theme/theme-store";
import { useHistoryStore } from "../../features/history/history-store";
import { useRecentUpdateBadge } from "../../features/updates/use-recent-update-badge";
import { formatAppVersion } from "../../lib/app-version";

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
  const mode = useThemeStore((state) => state.mode);
  const historyCount = useHistoryStore((state) => state.items.length);
  const updateBadge = useRecentUpdateBadge();

  return (
    <Screen header={<TopNav />}>
      <View className="mt-3">
        <Text className="text-[11px] font-extrabold uppercase tracking-[2px] text-brand-coral">Pengaturan</Text>
        <Text className="mt-2 text-[32px] font-extrabold leading-9 text-light-text dark:text-dark-text">Settings</Text>
        <Text className="mt-3 text-sm leading-6 text-light-muted dark:text-dark-muted">
          Atur tampilan, kelola riwayat, dan temukan bantuan di sini.
        </Text>
      </View>

      <Group title="Preferensi">
        <ListRow
          icon={Palette}
          title="Tema"
          subtitle={modeLabel[mode]}
          onPress={() => router.push("/settings/theme" as never)}
        />
        <Divider />
        <ListRow
          icon={ShieldCheck}
          title="Privasi & keamanan"
          subtitle="Data yang dipakai dan hak kamu"
          onPress={() => router.push("/settings/privacy" as never)}
        />
      </Group>

      <Group title="Riwayat">
        <ListRow
          icon={History}
          title="Riwayat aktivitas"
          subtitle={historyCount > 0 ? `${historyCount} aktivitas tersimpan di perangkat` : "Belum ada aktivitas"}
          onPress={() => router.push("/history" as never)}
        />
        <Divider />
        <ListRow
          icon={DownloadCloud}
          title="Pembaruan"
          subtitle={updateBadge ? updateBadge.title : "Cek versi dan riwayat rilis"}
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

      <Group title="Aplikasi">
        <ListRow
          icon={Info}
          title="Tentang DockKey"
          subtitle={formatAppVersion()}
          onPress={() => router.push("/settings/about" as never)}
        />
      </Group>

      <PressableScale
        accessibilityRole="button"
        onPress={() => router.push("/settings/about" as never)}
        className="mt-8 items-center"
      >
        <Text className="text-[11px] font-semibold text-light-muted dark:text-dark-muted">
          DockKey {formatAppVersion()}
        </Text>
      </PressableScale>
    </Screen>
  );
}
