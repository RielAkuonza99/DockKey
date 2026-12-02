import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Search, SlidersHorizontal, X } from "lucide-react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { ToolCard } from "../../components/ui/ToolCard";
import { TopNav } from "../../components/navigation/TopNav";
import {
  categoryMeta,
  categoryOrder,
  toneFor,
  tools,
  type Tool
} from "../../features/tools/catalog";
import type { CategoryKey } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";

type Filter = "all" | CategoryKey;

const filters: { key: Filter; label: string }[] = [
  { key: "all", label: "Semua" },
  ...categoryOrder.map((category) => ({ key: category, label: categoryMeta[category].title }))
];

export default function ToolsScreen() {
  const router = useRouter();
  const c = useThemeColors();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const searching = query.trim().length > 0;

  const groups = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return categoryOrder
      .filter((category) => filter === "all" || category === filter)
      .map((category) => ({
        category,
        items: tools.filter(
          (tool) =>
            tool.category === category &&
            (!normalized || `${tool.title} ${tool.subtitle}`.toLowerCase().includes(normalized))
        )
      }))
      .filter((group) => group.items.length > 0);
  }, [filter, query]);

  const total = groups.reduce((sum, group) => sum + group.items.length, 0);

  function open(tool: Tool) {
    if (tool.status === "active" && tool.href) {
      router.push(tool.href as never);
      return;
    }
    router.push({ pathname: "/coming-soon/[slug]", params: { slug: tool.slug } } as never);
  }

  return (
    <Screen header={<TopNav />} padBottom={128}>
      <View className="mt-3">
        <View className="flex-row items-center">
          <View className="mr-2 h-1.5 w-1.5 rounded-full bg-brand-accent" />
          <Text className="text-[10px] font-extrabold uppercase tracking-[2.5px] text-light-muted dark:text-dark-muted">
            Katalog DockKey
          </Text>
        </View>
        <Text className="mt-3 text-[34px] font-extrabold leading-[38px] tracking-[-1px] text-light-text dark:text-dark-text">
          Semua tools
        </Text>
        <Text className="mt-2 text-sm leading-6 text-light-muted dark:text-dark-muted">
          Cari tool yang kamu butuhkan. Tool bertanda Segera Hadir belum aktif dan tidak menampilkan hasil palsu.
        </Text>
      </View>

      <View className="mt-5 h-[52px] flex-row items-center rounded-field border border-light-border bg-light-surface px-4 dark:border-dark-border dark:bg-dark-surface">
        <Search color={c.muted} size={18} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Cari tool, misalnya video atau preset"
          placeholderTextColor={c.faint}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel="Cari tool"
          className="ml-2.5 flex-1 text-sm text-light-text dark:text-dark-text"
        />
        {searching ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Hapus pencarian" onPress={() => setQuery("")}>
            <X color={c.muted} size={17} />
          </Pressable>
        ) : (
          <SlidersHorizontal color={c.faint} size={17} />
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mt-4"
        contentContainerStyle={{ gap: 22, paddingRight: 20 }}
      >
        {filters.map(({ key, label }) => {
          const active = filter === key;
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setFilter(key)}
              className="pb-2"
            >
              <Text
                className={`text-[13px] ${
                  active
                    ? "font-extrabold text-light-text dark:text-dark-text"
                    : "font-semibold text-light-muted dark:text-dark-muted"
                }`}
              >
                {label}
              </Text>
              <View
                className={`mt-2 h-[3px] rounded-pill ${active ? "bg-brand-accent" : "bg-transparent"}`}
              />
            </Pressable>
          );
        })}
      </ScrollView>

      {total === 0 ? (
        <Card padded={false} className="mt-6 items-center px-4 py-9">
          <View className="h-14 w-14 items-center justify-center rounded-full bg-brand-accent/10">
            <Search color={c.accent} size={24} />
          </View>
          <Text className="mt-4 text-base font-extrabold text-light-text dark:text-dark-text">Tidak ada hasil</Text>
          <Text className="mt-1 text-center text-xs leading-5 text-light-muted dark:text-dark-muted">
            Coba kata kunci lain atau kembalikan filter ke Semua.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setQuery("");
              setFilter("all");
            }}
            className="mt-4 rounded-pill border border-light-border px-4 py-2 dark:border-dark-border"
          >
            <Text className="text-xs font-extrabold text-light-text dark:text-dark-text">Reset filter</Text>
          </Pressable>
        </Card>
      ) : (
        groups.map(({ category, items }) => {
          const meta = categoryMeta[category];
          return (
            <View key={category}>
              <View className="mb-2 mt-7 flex-row items-end justify-between">
                <Text className="text-[10px] font-extrabold uppercase tracking-[2.5px] text-light-muted dark:text-dark-muted">
                  {meta.title}
                </Text>
                <Text className="text-[10px] font-bold text-light-muted dark:text-dark-muted">{items.length} tool</Text>
              </View>
              {filter === "all" && !searching ? (
                <Text className="-mt-1 mb-3 text-xs leading-5 text-light-muted dark:text-dark-muted">
                  {meta.description}
                </Text>
              ) : null}
              <View className="gap-2.5">
                {items.map((tool) => (
                  <ToolCard
                    key={tool.slug}
                    title={tool.title}
                    subtitle={tool.subtitle}
                    icon={tool.icon}
                    tone={toneFor(tool)}
                    badge={tool.status === "soon" ? "Segera" : "Aktif"}
                    badgeTone={tool.status === "soon" ? "soon" : "active"}
                    onPress={() => open(tool)}
                  />
                ))}
              </View>
            </View>
          );
        })
      )}

      <Text className="mt-8 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
        Punya ide tool baru? Kirim masukan lewat Pengaturan → Feedback.
      </Text>
    </Screen>
  );
}
