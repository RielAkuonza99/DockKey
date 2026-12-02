import { Image, Pressable, Text, View } from "react-native";
import { ArrowRight, Heart, History, LayoutGrid, Sparkles } from "lucide-react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { ListRow } from "../../components/ui/ListRow";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { TopNav } from "../../components/navigation/TopNav";
import { RillkuLogo } from "../../components/branding/Logo";
import { useHistoryStore } from "../../features/history/history-store";
import { tools } from "../../features/tools/catalog";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";

export default function HomeScreen() {
  const router = useRouter();
  const c = useThemeColors();
  const historyCount = useHistoryStore((state) => state.items.length);
  const activeCount = tools.filter((tool) => tool.status === "active").length;

  return (
    <Screen header={<TopNav />} padBottom={128}>
      <View className="mt-3">
        <View className="flex-row items-center">
          <View className="mr-2 h-1.5 w-1.5 rounded-full bg-brand-accent" />
          <Text className="text-[10px] font-extrabold uppercase tracking-[2.5px] text-light-muted dark:text-dark-muted">
            Selamat datang
          </Text>
        </View>
        <Text className="mt-3 text-[34px] font-extrabold leading-[38px] tracking-[-1px] text-light-text dark:text-dark-text">
          Tool kecil,{"\n"}kerja lebih ringan.
        </Text>
        <Text className="mt-3 text-sm leading-6 text-light-muted dark:text-dark-muted">
          DockKey adalah kumpulan tool praktis dari RillKU. Semua dalam satu tempat, tanpa langkah yang bertele-tele.
        </Text>
      </View>

      <View className="mt-6 overflow-hidden rounded-hero border border-light-border bg-light-surface p-0 dark:border-dark-border dark:bg-dark-surface">
        <View className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-brand-accent/10" />
        <View className="p-5">
          <View className="flex-row items-start">
            <View className="flex-1 pr-3">
              <View className="self-start flex-row items-center rounded-pill bg-brand-accent px-3 py-1">
                <Sparkles color={palette.onAccent} size={11} />
                <Text className="ml-1.5 text-[9px] font-extrabold uppercase tracking-[1px] text-brand-onAccent">
                  Siap dipakai
                </Text>
              </View>
              <Text className="mt-4 text-[24px] font-extrabold leading-7 tracking-[-0.4px] text-light-text dark:text-dark-text">
                Alight Motion{"\n"}Generator
              </Text>
              <Text className="mt-2 text-xs leading-5 text-light-muted dark:text-dark-muted">
                Aktivasi lewat email dan magic link, langsung dari DockKey.
              </Text>
            </View>
            <View className="h-[92px] w-[92px] items-center justify-center rounded-[28px] bg-brand-accent/10 dark:bg-brand-accent/15">
              <Image
                source={require("../../../assets/mascot.png")}
                style={{ width: 78, height: 78 }}
                resizeMode="contain"
                accessibilityLabel="Maskot DockKey"
              />
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/generator/am-generator" as never)}
            className="mt-5 h-[52px] flex-row items-center justify-center rounded-control bg-brand-accent active:opacity-90"
          >
            <Text className="text-[15px] font-extrabold text-brand-onAccent">Buka generator</Text>
            <ArrowRight color={palette.onAccent} size={18} style={{ marginLeft: 8 }} />
          </Pressable>
        </View>

        <View className="flex-row border-t border-light-border dark:border-dark-border">
          <View className="flex-1 items-center py-3">
            <Text className="text-base font-extrabold text-light-text dark:text-dark-text">{tools.length}</Text>
            <Text className="mt-0.5 text-[10px] font-semibold uppercase tracking-[1px] text-light-muted dark:text-dark-muted">
              Tools
            </Text>
          </View>
          <View className="w-px bg-light-border dark:bg-dark-border" />
          <View className="flex-1 items-center py-3">
            <Text className="text-base font-extrabold text-light-text dark:text-dark-text">{activeCount}</Text>
            <Text className="mt-0.5 text-[10px] font-semibold uppercase tracking-[1px] text-light-muted dark:text-dark-muted">
              Aktif
            </Text>
          </View>
          <View className="w-px bg-light-border dark:bg-dark-border" />
          <View className="flex-1 items-center py-3">
            <Text className="text-base font-extrabold text-light-text dark:text-dark-text">Gratis</Text>
            <Text className="mt-0.5 text-[10px] font-semibold uppercase tracking-[1px] text-light-muted dark:text-dark-muted">
              Tanpa iklan
            </Text>
          </View>
        </View>
      </View>

      <SectionTitle title="Akses cepat" />
      <Card padded={false} className="overflow-hidden">
        <ListRow
          icon={LayoutGrid}
          title="Semua tools"
          subtitle={`${tools.length} tool dalam 5 kategori`}
          onPress={() => router.push("/tools" as never)}
        />
        <View className="ml-[68px] h-px bg-light-border dark:bg-dark-border" />
        <ListRow
          icon={History}
          title="Riwayat"
          subtitle={historyCount > 0 ? `${historyCount} aktivitas tersimpan` : "Belum ada aktivitas"}
          iconTone="neutral"
          onPress={() => router.push("/history" as never)}
        />
        <View className="ml-[68px] h-px bg-light-border dark:bg-dark-border" />
        <ListRow
          icon={Heart}
          title="Dukung DockKey"
          subtitle="Bantu biaya server & pengembangan"
          iconTone="danger"
          onPress={() => router.push("/settings/support" as never)}
        />
      </Card>

      <View className="mt-10 items-center">
        <RillkuLogo width={82} tint={c.muted} />
        <Text className="mt-2 text-[11px] font-semibold text-light-muted dark:text-dark-muted">
          DockKey 2.0.0 • dibuat oleh Riel Akuonza
        </Text>
      </View>
    </Screen>
  );
}
