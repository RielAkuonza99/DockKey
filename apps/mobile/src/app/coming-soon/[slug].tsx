import { Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowRight, Clock3 } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppHeader } from "../../components/ui/AppHeader";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { findTool } from "../../features/tools/catalog";
import { palette } from "../../theme/tokens";

export default function ComingSoonScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const tool = findTool(String(slug));

  if (!tool) {
    return (
      <Screen>
        <AppHeader title="Tool tidak ditemukan" subtitle="Segera hadir" />
        <Card className="items-center py-10">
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

  const Icon = tool.icon;

  return (
    <Screen>
      <AppHeader title={tool.title} subtitle="Segera hadir" />

      <Card className="items-center py-7">
        <View className="h-16 w-16 items-center justify-center rounded-3xl bg-brand-coralSoft">
          <Icon color={palette.coral} size={30} />
        </View>
        <Text className="mt-4 text-center text-base font-extrabold text-light-text dark:text-dark-text">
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
          <View className="mt-3 gap-3">
            {tool.planned.map((step, index) => (
              <View key={step} className="flex-row items-start">
                <View className="mt-0.5 h-6 w-6 items-center justify-center rounded-full bg-brand-burgundySoft">
                  <Text className="text-[10px] font-extrabold text-brand-burgundy">{index + 1}</Text>
                </View>
                <Text className="ml-3 flex-1 text-sm leading-6 text-light-muted dark:text-dark-muted">{step}</Text>
              </View>
            ))}
          </View>
        </Card>
      ) : null}

      <Card className="mt-4 flex-row items-start">
        <Clock3 color="#9A6A18" size={18} />
        <Text className="ml-3 flex-1 text-[12px] leading-5 text-light-muted dark:text-dark-muted">
          Tool ini belum aktif. DockKey tidak menampilkan hasil palsu atau tombol yang seolah-olah berfungsi. Halaman ini
          hanya menjelaskan rencana fitur.
        </Text>
      </Card>

      <View className="mt-6">
        <PrimaryButton title="Lihat tool lain" icon={ArrowRight} onPress={() => router.replace("/tools" as never)} />
      </View>

      <Text className="mt-4 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
        Ikuti perkembangan DockKey lewat menu Feedback.
      </Text>
    </Screen>
  );
}
