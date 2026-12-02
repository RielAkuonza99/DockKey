import { Text, View } from "react-native";
import { Sparkles, Code2, Image, Wrench } from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { useThemeColors, withAlpha } from "../../theme/use-theme-colors";

const iconMap: Record<string, LucideIcon> = { sparkles: Sparkles, code: Code2, image: Image, wrench: Wrench };

export function CategoryCard({
  title,
  subtitle,
  color,
  icon
}: {
  title: string;
  subtitle: string;
  color: string;
  icon: string;
}) {
  const c = useThemeColors();
  const Icon = iconMap[icon] ?? Sparkles;
  const tint = color || c.accentFill;

  return (
    <View className="min-h-[142px] flex-1 justify-between rounded-card border border-light-border bg-light-surface p-4 dark:border-dark-border dark:bg-dark-surface">
      <View
        className="h-10 w-10 items-center justify-center rounded-2xl"
        style={{ backgroundColor: withAlpha(tint, "1F") }}
      >
        <Icon size={22} color={tint} />
      </View>
      <View>
        <Text className="text-base font-extrabold text-light-text dark:text-dark-text">{title}</Text>
        <Text className="mt-1 text-xs font-medium text-light-muted dark:text-dark-muted">{subtitle}</Text>
      </View>
    </View>
  );
}
