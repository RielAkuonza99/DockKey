import { Pressable, Text, View } from "react-native";
import { ChevronRight, type LucideIcon } from "lucide-react-native";
import { Badge } from "./Badge";
import { useThemeColors, withAlpha } from "../../theme/use-theme-colors";

export type ToolTone = { bg: string; fg: string; icon: string };

export function ToolCard({
  title,
  subtitle,
  icon: Icon,
  tone,
  badge,
  badgeTone = "active",
  disabled = false,
  onPress
}: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  tone: ToolTone;
  badge?: string;
  badgeTone?: "soon" | "active" | "neutral";
  disabled?: boolean;
  onPress?: () => void;
}) {
  const c = useThemeColors();
  const isActive = badgeTone === "active";
  const tile = c.isDark ? withAlpha(tone.icon, "24") : withAlpha(tone.icon, "1C");

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className="flex-row items-center rounded-card border bg-light-surface p-3.5 active:opacity-90 dark:bg-dark-surface"
      style={{
        borderColor: isActive ? withAlpha(c.accentFill, c.isDark ? "59" : "66") : c.border,
        opacity: disabled ? 0.65 : 1
      }}
    >
      <View className="h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: tile }}>
        <Icon color={tone.icon} size={22} />
      </View>
      <View className="ml-3 flex-1 pr-2">
        <Text className="text-[15px] font-extrabold leading-5 text-light-text dark:text-dark-text">{title}</Text>
        <Text className="mt-0.5 text-[11px] leading-4 text-light-muted dark:text-dark-muted" numberOfLines={2}>
          {subtitle}
        </Text>
      </View>
      {badge ? <Badge label={badge} tone={badgeTone} /> : null}
      <ChevronRight color={c.faint} size={18} style={{ marginLeft: 6 }} />
    </Pressable>
  );
}
