import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/ui/Screen";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { ToolCard } from "../../components/ui/ToolCard";
import { TopNav } from "../../components/navigation/TopNav";
import { categoryMeta, categoryOrder, toneFor, toolsByCategory, type Tool } from "../../features/tools/catalog";

function rows<T>(items: T[]): T[][] {
  const result: T[][] = [];
  for (let index = 0; index < items.length; index += 2) result.push(items.slice(index, index + 2));
  return result;
}

export default function ToolsScreen() {
  const router = useRouter();

  function open(tool: Tool) {
    if (tool.status === "active" && tool.href) {
      router.push(tool.href as never);
      return;
    }
    router.push({ pathname: "/coming-soon/[slug]", params: { slug: tool.slug } } as never);
  }

  return (
    <Screen header={<TopNav />}>
      <View className="mt-3">
        <Text className="text-[11px] font-extrabold uppercase tracking-[2px] text-brand-coral">Katalog DockKey</Text>
        <Text className="mt-2 text-[32px] font-extrabold leading-9 text-light-text dark:text-dark-text">Semua tools</Text>
        <Text className="mt-3 text-sm leading-6 text-light-muted dark:text-dark-muted">
          Pilih tool yang ingin dipakai. Tool bertanda Segera Hadir belum aktif dan tidak menampilkan hasil palsu.
        </Text>
      </View>

      {categoryOrder.map((category) => {
        const items = toolsByCategory(category);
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
                      badge={tool.status === "soon" ? "Segera hadir" : "Aktif"}
                      badgeTone={tool.status === "soon" ? "soon" : "active"}
                      onPress={() => open(tool)}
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
