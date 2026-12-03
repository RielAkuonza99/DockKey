import { Image, Pressable, Text, View } from "react-native";
import {
  BookOpen,
  Heart,
  History,
  Info,
  MessageSquare,
  Palette,
  RefreshCw,
  ShieldCheck
} from "lucide-react-native";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { ListRow } from "../../components/ui/ListRow";
import { TopNav } from "../../components/navigation/TopNav";
import { RillkuLogo } from "../../components/branding/Logo";
import { useThemeStore } from "../../theme/theme-store";
import { useHistoryStore } from "../../features/history/history-store";
import { useUpdateStatus, type UpdatePhase } from "../../features/updates/use-update-status";
import { useThemeColors } from "../../theme/use-theme-colors";

const modeLabel = { light: "Terang", dark: "Gelap", system: "Ikuti sistem" } as const;

function updateSubtitle(phase: UpdatePhase, progress: number | null, version: string) {
  switch (phase) {
    case "checking":
      return "Memeriksa pembaruan…";
    case "downloading":
      return progress == null ? "Mengunduh pembaruan…" : `Mengunduh ${Math.round(progress * 100)}%`;
    case "available":
      return "Pembaruan ditemukan";
    case "ready":
      return "Pembaruan siap diterapkan";
    case "upToDate":
      return `Versi ${version} • Terbaru`;
    case "error":
      return "Gagal memeriksa pembaruan";
    case "disabled":
      return "OTA tidak tersedia di build ini";
    case "restarting":
      return "Memuat ulang…";
    default:
      return `Versi ${version} • Ketuk untuk memeriksa`;
  }
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mt-6">
      <Text className="mb-2 px-1 text-[10px] font-extrabold uppercase tracking-[2.5px] text-light-muted dark:text-dark-muted">
        {title}
      </Text>
      <Card padded={false} className="overflow-hidden">{children}</Card>
    </View>
  );
}

function Divider() {
  return <View className="ml-[68px] h-px bg-light-border dark:bg-dark-border" />;
}

export default function SettingsScreen() {
  const router = useRouter();
  const c = useThemeColors();
  const mode = useThemeStore((state) => state.mode);
  const historyCount = useHistoryStore((state) => state.items.length);
  const version = Constants.expoConfig?.version ?? "2.0.0";
  const update = useUpdateStatus();

  return (
    <Screen header={<TopNav />} padBottom={128}>
      <View className="mt-3">
        <View className="flex-row items-center">
          <View className="mr-2 h-1.5 w-1.5 rounded-full bg-brand-accent" />
          <Text className="text-[10px] font-extrabold uppercase tracking-[2.5px] text-light-muted dark:text-dark-muted">
            Pengaturan
          </Text>
        </View>
        <Text className="mt-3 text-[34px] font-extrabold leading-[38px] tracking-[-1px] text-light-text dark:text-dark-text">
          Pengaturan
        </Text>
        <Text className="mt-2 text-sm leading-6 text-light-muted dark:text-dark-muted">
          Atur tampilan, kelola riwayat lokal, dan kenali DockKey lebih dekat.
        </Text>
      </View>

      <Card className="mt-6 flex-row items-center">
        <View className="h-[60px] w-[60px] overflow-hidden rounded-[20px] border border-light-border dark:border-dark-border">
          <Image
            source={require("../../../assets/avatar.png")}
            style={{ width: 60, height: 60 }}
            resizeMode="cover"
            accessibilityLabel="Riel Akuonza"
          />
        </View>
        <View className="ml-3 flex-1">
          <Text className="text-base font-extrabold text-light-text dark:text-dark-text">Riel Akuonza</Text>
          <Text className="mt-0.5 text-xs text-light-muted dark:text-dark-muted">Pengembang DockKey</Text>
          <View className="mt-1.5 self-start rounded-pill bg-brand-accent/10 px-2 py-0.5">
            <Text className="text-[9px] font-extrabold uppercase tracking-[1.5px] text-brand-accentInk dark:text-brand-accent">
              RillKU
            </Text>
          </View>
        </View>
        <RillkuLogo width={58} />
      </Card>

      <Group title="Preferensi">
        <ListRow
          icon={Palette}
          title="Tema"
          subtitle={modeLabel[mode]}
          iconTone="accent"
          onPress={() => router.push("/settings/theme" as never)}
        />
        <Divider />
        <ListRow
          icon={History}
          title="Riwayat"
          subtitle={historyCount > 0 ? `${historyCount} aktivitas tersimpan di perangkat` : "Belum ada aktivitas"}
          iconTone="neutral"
          onPress={() => router.push("/history" as never)}
        />
      </Group>

      <Group title="Aplikasi">
        <ListRow
          icon={RefreshCw}
          title="Pembaruan"
          subtitle={updateSubtitle(update.phase, update.progress, version)}
          iconTone="accent"
          onPress={() => router.push("/settings/updates" as never)}
        />
      </Group>

      <Group title="Bantuan">
        <ListRow
          icon={BookOpen}
          title="FAQ"
          subtitle="Pertanyaan yang sering diajukan"
          iconTone="info"
          onPress={() => router.push("/settings/faq" as never)}
        />
        <Divider />
        <ListRow
          icon={MessageSquare}
          title="Feedback"
          subtitle="Kirim masukan atau laporan bug"
          iconTone="accent"
          onPress={() => router.push("/settings/feedback" as never)}
        />
        <Divider />
        <ListRow
          icon={Heart}
          title="Dukung DockKey"
          subtitle="Support & Donate untuk pengembangan"
          iconTone="danger"
          onPress={() => router.push("/settings/support" as never)}
        />
      </Group>

      <Group title="Tentang">
        <ListRow
          icon={Info}
          title="Tentang DockKey"
          subtitle={`Versi ${version} • RillKU`}
          iconTone="neutral"
          onPress={() => router.push("/settings/about" as never)}
        />
      </Group>

      <Card className="mt-6">
        <View className="flex-row items-center">
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-green/10">
            <ShieldCheck color={c.success} size={20} />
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
