import { useState } from "react";
import { Text, View } from "react-native";
import { Screen } from "../../components/ui/Screen";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { ToolCard } from "../../components/ui/ToolCard";
import { PressableScale } from "../../components/ui/PressableScale";
import { TopNav } from "../../components/navigation/TopNav";
import { categoryMeta, categoryOrder, toneFor, toolsByCategory, type Tool } from "../../features/tools/catalog";
import { useToolLaunch } from "../../features/tools/use-tool-launch";
import { useToolUsageStore } from "../../features/usage/tool-usage-store";
import { isPersonalPick, selectFeaturedTool } from "../../features/usage/select-featured-tool";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";

type Filter = "all" | "active" | "soon";
const filters: { key: Filter; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "active", label: "Aktif" },
  { key: "soon", label: "Segera" }
];

function rows<T>(items: T[]): T[][] {
  const result: T[][] = [];
  for (let index = 0; index < items.length; index += 2) result.push(items.slice(index, index + 2));
  return result;
}

function matches(tool: Tool, filter: Filter) {
  return filter === "all" || (filter === "active" ? tool.status === "active" : tool.status === "soon");
}

export default function ToolsScreen() {
  const [filter, setFilter] = useState<Filter>("all");
  const launch = useToolLaunch();
  const c = useThemeColors();
  const counts = useToolUsageStore((state) => state.counts);
  const lastUsedAt = useToolUsageStore((state) => state.lastUsedAt);
  const featured = selectFeaturedTool(counts, lastUsedAt);

  return (
    <Screen header={<TopNav />}>
      <View className="mt-3">
        <Text className="text-[11px] font-extrabold uppercase tracking-[2px] text-brand-coral">Katalog DockKey</Text>
        <Text className="mt-2 text-[32px] font-extrabold leading-9 text-light-text dark:text-dark-text">Semua tools</Text>
        <Text className="mt-3 text-sm leading-6 text-light-muted dark:text-dark-muted">
          Pilih alat yang langsung bisa dipakai. Status Segera menandakan fitur masih disiapkan.
        </Text>
      </View>

      <View className="mt-5 flex-row gap-2">
        {filters.map((item) => {
          const active = filter === item.key;
          return (
            <PressableScale
              key={item.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setFilter(item.key)}
              className="rounded-pill px-4 py-2"
              style={{ backgroundColor: active ? palette.coral : c.elevated }}
            >
              <Text
                className="text-[11px] font-extrabold"
                style={{ color: active ? palette.burgundy : c.muted }}
              >
                {item.label}
              </Text>
            </PressableScale>
          );
        })}
      </View>

      {filter !== "soon" && matches(featured, filter) ? (
        <View className="mt-5">
          <Text className="mb-2 px-1 text-[11px] font-extrabold uppercase tracking-[2px] text-brand-coral">
            {isPersonalPick(featured, counts) ? "Favoritmu" : "Mulai dari sini"}
          </Text>
          <ToolCard
            title={featured.title}
            subtitle={featured.subtitle}
            icon={featured.icon}
            tone={toneFor(featured)}
            featured
            onPress={() => launch(featured)}
          />
        </View>
      ) : null}

      {categoryOrder.map((category) => {
        const items = toolsByCategory(category).filter((tool) => matches(tool, filter));
        if (items.length === 0) return null;
        const meta = categoryMeta[category];
        return (
          <View key={category}>
            <SectionTitle title={meta.title} hint={`${items.length} tool`} />
            <Text className="-mt-2 mb-3 text-xs text-light-muted dark:text-dark-muted">{meta.description}</Text>
            <View className="gap-3">
              {rows(items).map((row, rowIndex) => (
                <View key={`${category}-${rowIndex}`} className="flex-row gap-3">
                  {row.map((tool) => (
                    <ToolCard
                      key={tool.slug}
                      title={tool.title}
                      subtitle={tool.subtitle}
                      icon={tool.icon}
                      tone={toneFor(tool)}
                      status={tool.status}
                      onPress={() => launch(tool)}
                    />
                  ))}
                  {row.length === 1 ? <View className="flex-1" /> : null}
                </View>
              ))}
            </View>
          </View>
        );
      })}

      <Text className="mt-8 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
        Punya ide tool baru? Kirim masukan lewat Settings → Feedback.
      </Text>
    </Screen>
  );
}
