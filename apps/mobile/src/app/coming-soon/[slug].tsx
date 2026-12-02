import { Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowRight, Clock3 } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppHeader } from "../../components/ui/AppHeader";
import { Badge } from "../../components/ui/Badge";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { findTool, toneFor } from "../../features/tools/catalog";
import { useThemeColors, withAlpha } from "../../theme/use-theme-colors";

export default function ComingSoonScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const c = useThemeColors();
  const tool = findTool(String(slug));

  if (!tool) {
    return (
      <Screen>
        <AppHeader title="Tool tidak ditemukan" subtitle="Segera hadir" />
        <Card padded={false} className="items-center px-4 py-10">
          <Text className="text-center text-sm leading-6 text-light-muted dark:text-dark-muted">
            Tool yang kamu cari tidak ada di katalog DockKey.
          </Text>
          <View className="mt-5 w-full">
            <PrimaryButton title="Kembali ke Tools" onPress={() => router.replace("/tools" as never)} />
          </View>
        </Card>
      </Screen>
    );
  }

  const tone = toneFor(tool);
  const Icon = tool.icon;

  return (
    <Screen>
      <AppHeader title={tool.title} subtitle="Segera hadir" />

      <Card padded={false} className="items-center px-4 py-7">
        <View
          className="h-16 w-16 items-center justify-center rounded-[22px]"
          style={{ backgroundColor: withAlpha(tone.icon, "22") }}
        >
          <Icon color={tone.icon} size={30} />
        </View>
        <View className="mt-4">
          <Badge label="Segera hadir" tone="soon" />
        </View>
        <Text className="mt-3 text-center text-base font-extrabold text-light-text dark:text-dark-text">
          {tool.title}
        </Text>
        <Text className="mt-1 text-center text-xs text-light-muted dark:text-dark-muted">{tool.subtitle}</Text>
      </Card>

      <Card className="mt-4">
        <Text className="text-sm leading-6 text-light-muted dark:text-dark-muted">{tool.description}</Text>
      </Card>

      {tool.planned && tool.planned.length > 0 ? (
        <Card className="mt-4">
          <Text className="text-sm font-extrabold text-light-text dark:text-dark-text">Rencana alur</Text>
          <View className="mt-4 gap-3.5">
            {tool.planned.map((step, index) => (
              <View key={step} className="flex-row items-start">
                <View className="mt-0.5 h-6 w-6 items-center justify-center rounded-full bg-brand-accent/15">
                  <Text className="text-[10px] font-extrabold text-brand-accentInk dark:text-brand-accent">
                    {index + 1}
                  </Text>
                </View>
                <Text className="ml-3 flex-1 text-sm leading-6 text-light-muted dark:text-dark-muted">{step}</Text>
              </View>
            ))}
          </View>
        </Card>
      ) : null}

      <View className="mt-4 flex-row items-start rounded-card border border-light-border bg-light-surface p-4 dark:border-dark-border dark:bg-dark-surface">
        <Clock3 color={c.accent} size={18} />
        <Text className="ml-3 flex-1 text-xs leading-5 text-light-muted dark:text-dark-muted">
          Tool ini belum aktif. DockKey tidak menampilkan hasil palsu atau tombol yang seolah-olah berfungsi. Halaman ini
          hanya menjelaskan rencana fitur.
        </Text>
      </View>

      <View className="mt-6">
        <PrimaryButton
          title="Lihat tool lain"
          icon={ArrowRight}
          onPress={() => router.replace("/tools" as never)}
        />
      </View>

      <Text className="mt-4 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
        Ikuti perkembangan DockKey lewat menu Feedback.
      </Text>
    </Screen>
  );
}
