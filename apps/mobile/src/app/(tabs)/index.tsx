import { Image, Linking, Text, View } from "react-native";
import { ArrowRight, ExternalLink, Heart, Sparkles } from "lucide-react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { TopNav } from "../../components/navigation/TopNav";
import { RillkuLogo } from "../../components/branding/Logo";
import { PressableScale } from "../../components/ui/PressableScale";
import { notifyError } from "../../components/feedback/dialog-store";
import { palette, categoryColors } from "../../theme/tokens";
import { tools } from "../../features/tools/catalog";
import { useToolLaunch } from "../../features/tools/use-tool-launch";
import { useToolUsageStore } from "../../features/usage/tool-usage-store";
import { isPersonalPick, selectFeaturedTool } from "../../features/usage/select-featured-tool";
import { useRecentUpdateBadge } from "../../features/updates/use-recent-update-badge";

const DONATE_URL = "https://teer.id/riel_akuonza";

function relativeTime(timestamp: number, now = Date.now()): string {
  const minutes = Math.floor((now - timestamp) / 60000);
  if (minutes < 1) return "baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} hari lalu`;
  try {
    return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(new Date(timestamp));
  } catch {
    return "sebelumnya";
  }
}

export default function HomeScreen() {
  const router = useRouter();
  const launch = useToolLaunch();
  const counts = useToolUsageStore((state) => state.counts);
  const lastUsedAt = useToolUsageStore((state) => state.lastUsedAt);
  const updateBadge = useRecentUpdateBadge();

  const featured = selectFeaturedTool(counts, lastUsedAt);
  const personal = isPersonalPick(featured, counts);
  const quickTools = tools.filter((tool) => tool.status === "active" && tool.slug !== featured.slug).slice(0, 3);
  const recentSlug = Object.keys(lastUsedAt).sort((a, b) => lastUsedAt[b] - lastUsedAt[a])[0];
  const recentTool = recentSlug ? tools.find((tool) => tool.slug === recentSlug) : undefined;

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
        <Text className="text-[11px] font-extrabold uppercase tracking-[2px] text-brand-coral">
          Ruang kerja kamu
        </Text>
        <Text className="mt-2 text-[31px] font-extrabold leading-[38px] text-light-text dark:text-dark-text">
          Tool kecil,{"\n"}kerja lebih ringan.
        </Text>
        <Text className="mt-3 text-sm leading-6 text-light-muted dark:text-dark-muted">
          Mulai dari yang paling sering kamu pakai. Semua alat ada dalam satu tempat.
        </Text>
      </View>

      {updateBadge ? (
        <PressableScale
          accessibilityRole="button"
          onPress={() => router.push("/settings/updates" as never)}
          className="mt-4 flex-row items-center rounded-2xl border border-brand-coral/30 bg-brand-coralSoft px-3.5 py-2.5 dark:border-brand-coral/40 dark:bg-brand-coral/10"
        >
          <View className="h-2 w-2 rounded-full bg-brand-coral" />
          <Text className="ml-2 flex-1 text-xs font-bold text-brand-burgundy dark:text-brand-coral">
            {updateBadge.title}
          </Text>
          <ArrowRight color={palette.burgundy} size={15} />
        </PressableScale>
      ) : null}

      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`Buka ${featured.title}`}
        onPress={() => launch(featured)}
        className="mt-5 overflow-hidden rounded-hero bg-brand-coral p-5"
      >
        <View className="flex-row items-start">
          <View className="flex-1 pr-2">
            <View className="self-start rounded-pill bg-white/35 px-2.5 py-1">
              <Text className="text-[10px] font-extrabold uppercase tracking-wide text-[#3A2020]">
                {personal ? "Paling sering dipakai" : "Rekomendasi hari ini"}
              </Text>
            </View>
            <Text className="mt-3 text-[23px] font-extrabold leading-7 text-[#3A2020]" numberOfLines={2}>
              {featured.title}
            </Text>
            <Text className="mt-2 text-xs leading-5 text-[#5C3230]" numberOfLines={2}>
              {featured.subtitle}
            </Text>
          </View>
          <Image
            source={require("../../../assets/mascot.png")}
            style={{ width: 92, height: 92 }}
            resizeMode="contain"
            accessibilityLabel="Maskot DockKey"
          />
        </View>

        <View className="mt-4 h-12 flex-row items-center justify-center rounded-control bg-[#3A2020]">
          <Sparkles color={palette.cream} size={17} />
          <Text className="ml-2 text-[15px] font-extrabold text-brand-cream">Buka tool</Text>
          <ArrowRight color={palette.cream} size={17} style={{ marginLeft: 6 }} />
        </View>
      </PressableScale>

      <View className="mt-2 flex-row items-center px-1">
        <View className="h-1.5 w-1.5 rounded-full bg-brand-green" />
        <Text className="ml-2 text-[11px] font-semibold text-light-muted dark:text-dark-muted">
          {recentTool
            ? `Terakhir dipakai: ${recentTool.title} · ${relativeTime(lastUsedAt[recentTool.slug])}`
            : "Belum ada riwayat pemakaian. Mulai dari rekomendasi di atas."}
        </Text>
      </View>

      <SectionTitle title="Akses cepat" hint="Tool aktif" />
      <View className="flex-row gap-3">
        {quickTools.map((tool) => {
          const tone = categoryColors[tool.category];
          return (
            <PressableScale
              key={tool.slug}
              accessibilityRole="button"
              accessibilityLabel={`Buka ${tool.title}`}
              onPress={() => launch(tool)}
              className="flex-1 rounded-card border border-light-border bg-light-surface p-3.5 dark:border-dark-border dark:bg-dark-surface"
            >
              <View className="h-10 w-10 items-center justify-center rounded-2xl" style={{ backgroundColor: tone.bg }}>
                <tool.icon color={tone.icon} size={20} />
              </View>
              <Text className="mt-3 text-[12px] font-extrabold leading-4 text-light-text dark:text-dark-text" numberOfLines={2}>
                {tool.title}
              </Text>
              <Text className="mt-1 text-[10px] font-medium text-light-muted dark:text-dark-muted" numberOfLines={1}>
                {tool.subtitle}
              </Text>
            </PressableScale>
          );
        })}
      </View>

      <SectionTitle title="Dukungan" hint="Opsional" />
      <PressableScale accessibilityRole="button" onPress={() => void openDonate()}>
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
      </PressableScale>

      <View className="mt-8 items-center">
        <RillkuLogo width={84} />
      </View>
    </Screen>
  );
}
