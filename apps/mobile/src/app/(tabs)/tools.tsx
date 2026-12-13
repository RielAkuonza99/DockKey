import { useState, Fragment } from "react";
import { Text, View } from "react-native";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { ListRow } from "../../components/ui/ListRow";
import { SectionLabel } from "../../components/ui/SectionLabel";
import { PressableScale } from "../../components/ui/PressableScale";
import { LogoHeader } from "../../components/navigation/LogoHeader";
import { type CategoryKey } from "../../theme/tokens";
import { tools, type Tool } from "../../features/tools/catalog";
import { useToolLaunch } from "../../features/tools/use-tool-launch";

type Filter = "all" | "active" | "maintenance" | "soon";
const filters: { key: Filter; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "active", label: "Aktif" },
  { key: "maintenance", label: "Maintenance" },
  { key: "soon", label: "Segera" }
];

const groups: { key: string; label: string; categories: CategoryKey[] }[] = [
  { key: "activation", label: "Aktivasi", categories: ["activation"] },
  { key: "download", label: "Downloader & Musik", categories: ["media"] },
  { key: "document", label: "Dokumen & Preset", categories: ["preset", "document"] },
  { key: "vector", label: "Vector Tools", categories: ["convert"] }
];

function matches(tool: Tool, filter: Filter) {
  return filter === "all" || tool.status === filter;
}

export default function ToolsScreen() {
  const [filter, setFilter] = useState<Filter>("all");
  const launch = useToolLaunch();

  return (
    <Screen header={<LogoHeader title="Semua tools" subtitle="Katalog DockKey" />}>
      <View className="mt-4 flex-row items-center px-1">
        {filters.map((item, index) => {
          const active = filter === item.key;
          return (
            <Fragment key={item.key}>
              {index > 0 ? (
                <Text className="mx-3 text-[14px] font-bold text-light-muted dark:text-dark-muted">·</Text>
              ) : null}
              <PressableScale
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setFilter(item.key)}
              >
                <Text
                  className={
                    active
                      ? "text-[14px] font-extrabold text-brand-burgundy dark:text-dark-text"
                      : "text-[14px] font-semibold text-light-muted dark:text-dark-muted"
                  }
                >
                  {item.label}
                </Text>
              </PressableScale>
            </Fragment>
          );
        })}
      </View>

      {groups.map((group) => {
        const items = tools.filter((tool) => group.categories.includes(tool.category) && matches(tool, filter));
        if (items.length === 0) return null;
        return (
          <View key={group.key}>
            <SectionLabel>{group.label}</SectionLabel>
            <View className="gap-3">
              {items.map((tool) => (
                <Card key={tool.slug} className="overflow-hidden p-0">
                  <ListRow
                    icon={tool.icon}
                    title={tool.title}
                    subtitle={tool.subtitle}
                    onPress={() => launch(tool)}
                    showChevron={tool.status === "active"}
                    right={
                      tool.status === "soon" ? (
                        <Text className="text-[13px] font-semibold text-light-muted dark:text-dark-muted">Segera</Text>
                      ) : tool.status === "maintenance" ? (
                        <Text className="text-[12px] font-bold" style={{ color: "#B47A16" }}>Maintenance</Text>
                      ) : null
                    }
                  />
                </Card>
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
