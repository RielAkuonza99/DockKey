import { Text, View } from "react-native";
import {
  BookOpen,
  CreditCard,
  DownloadCloud,
  Heart,
  History,
  Info,
  MessageSquare,
  Palette,
  ShieldCheck,
  type LucideIcon
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { ListRow } from "../../components/ui/ListRow";
import { SectionLabel } from "../../components/ui/SectionLabel";
import { LogoHeader } from "../../components/navigation/LogoHeader";
import { useThemeStore } from "../../theme/theme-store";
import { useHistoryStore } from "../../features/history/history-store";
import { formatAppVersion } from "../../lib/app-version";

const modeLabel = { light: "Terang", dark: "Gelap", system: "Ikuti sistem" } as const;

type Row = {
  key: string;
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  href: string;
};

function RowGroup({ label, rows, onPress }: { label: string; rows: Row[]; onPress: (href: string) => void }) {
  return (
    <View>
      <SectionLabel>{label}</SectionLabel>
      <View className="gap-3">
        {rows.map((row) => (
          <Card key={row.key} className="overflow-hidden p-0">
            <ListRow icon={row.icon} title={row.title} subtitle={row.subtitle} onPress={() => onPress(row.href)} />
          </Card>
        ))}
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const mode = useThemeStore((state) => state.mode);
  const historyCount = useHistoryStore((state) => state.items.length);

  const go = (href: string) => router.push(href as never);

  const preferences: Row[] = [
    { key: "theme", icon: Palette, title: "Tema", subtitle: modeLabel[mode], href: "/settings/theme" },
    {
      key: "privacy",
      icon: ShieldCheck,
      title: "Privasi & keamanan",
      subtitle: "Data yang dipakai dan hak kamu",
      href: "/settings/privacy"
    }
  ];

  const account: Row[] = [
    {
      key: "billing",
      icon: CreditCard,
      title: "Langganan",
      subtitle: "Paket dan riwayat pembayaran",
      href: "/billing"
    }
  ];

  const history: Row[] = [
    {
      key: "history",
      icon: History,
      title: "Riwayat aktivitas",
      subtitle: historyCount > 0 ? `${historyCount} aktivitas tersimpan` : "Belum ada aktivitas",
      href: "/history"
    },
    {
      key: "updates",
      icon: DownloadCloud,
      title: "Pembaruan",
      subtitle: "Update lewat web DockKey",
      href: "/settings/updates"
    }
  ];

  const help: Row[] = [
    { key: "faq", icon: BookOpen, title: "FAQ", subtitle: "Pertanyaan yang sering diajukan", href: "/settings/faq" },
    { key: "feedback", icon: MessageSquare, title: "Feedback", subtitle: "Kirim masukan atau laporan bug", href: "/settings/feedback" },
    { key: "support", icon: Heart, title: "Dukung DockKey", subtitle: "Support & Donate", href: "/settings/support" },
    { key: "about", icon: Info, title: "Tentang DockKey", subtitle: formatAppVersion(), href: "/settings/about" }
  ];

  return (
    <Screen header={<LogoHeader title="Settings" subtitle="Pengaturan" />}>
      <View className="mt-2" />
      <RowGroup label="Preferensi" rows={preferences} onPress={go} />
      <RowGroup label="Akun" rows={account} onPress={go} />
      <RowGroup label="Riwayat" rows={history} onPress={go} />
      <RowGroup label="Bantuan & aplikasi" rows={help} onPress={go} />

      <Text className="mt-8 text-center text-[11px] font-semibold text-light-muted dark:text-dark-muted">
        DockKey {formatAppVersion()}
      </Text>
    </Screen>
  );
}
