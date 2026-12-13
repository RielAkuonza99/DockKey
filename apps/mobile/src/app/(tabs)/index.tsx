import { useEffect } from "react";
import { Linking, Pressable, Text, View } from "react-native";
import { Download, Heart } from "lucide-react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { HeroCard } from "../../components/ui/HeroCard";
import { GridToolCard, type GridTone } from "../../components/ui/GridToolCard";
import { SectionLabel } from "../../components/ui/SectionLabel";
import { PressableScale } from "../../components/ui/PressableScale";
import { LogoHeader } from "../../components/navigation/LogoHeader";
import { RillkuLogo } from "../../components/branding/Logo";
import { ProfileCard } from "../../components/account/ProfileCard";
import { notifyError } from "../../components/feedback/dialog-store";
import { palette } from "../../theme/tokens";
import { tools, type Tool } from "../../features/tools/catalog";
import { useToolLaunch } from "../../features/tools/use-tool-launch";
import { useToolUsageStore } from "../../features/usage/tool-usage-store";
import { isPersonalPick, selectFeaturedTool } from "../../features/usage/select-featured-tool";
import { useAccountStore } from "../../features/account/account-store";
import { useEntitlementStore } from "../../features/account/entitlement-store";

const DONATE_URL = "https://teer.id/riel_akuonza";

/** Warna kartu grid mengikuti komposisi pada desain Figma. */
const gridTone: Record<string, GridTone> = {
  "am-generator": "dark",
  tiktok: "coral",
  youtube: "light",
  instagram: "light",
  vectorize: "light",
  "img-to-svg": "light",
  "image-to-xml": "light",
  "document-compressor": "light",
  "tiktok-to-preset": "light"
};

function rows<T>(items: T[]): T[][] {
  const result: T[][] = [];
  for (let index = 0; index < items.length; index += 2) result.push(items.slice(index, index + 2));
  return result;
}

export default function HomeScreen() {
  const router = useRouter();
  const launch = useToolLaunch();
  const counts = useToolUsageStore((state) => state.counts);
  const lastUsedAt = useToolUsageStore((state) => state.lastUsedAt);
  const user = useAccountStore((state) => state.user);
  const refreshEntitlement = useEntitlementStore((state) => state.refresh);

  useEffect(() => {
    if (user) void refreshEntitlement();
  }, [user, refreshEntitlement]);

  const featured = selectFeaturedTool(counts, lastUsedAt);
  const personal = isPersonalPick(featured, counts);
  const gridTools: Tool[] = tools.filter((tool) => tool.status === "active" && tool.slug !== featured.slug);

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
    <Screen header={<LogoHeader title="DockKey" subtitle="by RillKU" right={
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Buka riwayat aktivitas"
        onPress={() => router.push("/history" as never)}
        className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-coralSoft"
      >
        <Download color={palette.coral} size={18} />
      </Pressable>
    } />}>
      <Text className="mt-2 text-[30px] font-extrabold leading-[36px] text-brand-burgundy dark:text-dark-text">
        Tool kecil,{"\n"}kerja lebih ringan.
      </Text>

      <View className="mt-5">
        <HeroCard
          label={personal ? "Paling sering dipakai" : "Rekomendasi hari ini"}
          title={featured.title}
          subtitle={featured.subtitle}
          onPress={() => launch(featured)}
        />
      </View>

      <View className="mt-3 gap-3">
        {rows(gridTools).map((row, rowIndex) => (
          <View key={`grid-${rowIndex}`} className="flex-row gap-3">
            {row.map((tool) => (
              <GridToolCard
                key={tool.slug}
                title={tool.title}
                subtitle={tool.subtitle}
                icon={tool.icon}
                tone={gridTone[tool.slug] ?? "light"}
                onPress={() => launch(tool)}
              />
            ))}
            {row.length === 1 ? <View className="flex-1" /> : null}
          </View>
        ))}
      </View>

      <SectionLabel>Dukungan</SectionLabel>
      <PressableScale accessibilityRole="button" onPress={() => void openDonate()}>
        <Card className="flex-row items-center">
          <Heart color={palette.coral} size={22} />
          <View className="ml-3.5 flex-1">
            <Text className="text-[15px] font-bold text-light-text dark:text-dark-text">Support &amp; Donate</Text>
            <Text className="mt-0.5 text-[12px] text-light-muted dark:text-dark-muted">
              Bantu DockKey terus berkembang.
            </Text>
          </View>
        </Card>
      </PressableScale>

      <View className="mt-6">
        <SectionLabel>Profil</SectionLabel>
        <ProfileCard />
      </View>

      <View className="mt-8 items-center">
        <RillkuLogo width={96} />
      </View>
    </Screen>
  );
}
