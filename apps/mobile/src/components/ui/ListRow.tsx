import { Pressable, Text, View } from "react-native";
import { ChevronRight, type LucideIcon } from "lucide-react-native";
import { useThemeColors, withAlpha } from "../../theme/use-theme-colors";

export type IconTone = "accent" | "neutral" | "success" | "info" | "danger";

export function ListRow({
  icon: Icon,
  title,
  subtitle,
  onPress,
  right,
  danger = false,
  iconTone,
  showChevron = true
}: {
  icon?: LucideIcon;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  danger?: boolean;
  iconTone?: IconTone;
  showChevron?: boolean;
}) {
  const c = useThemeColors();
  const tone: IconTone = danger ? "danger" : (iconTone ?? "accent");
  const toneColor =
    tone === "danger" ? c.danger : tone === "success" ? c.success : tone === "info" ? c.info : tone === "neutral" ? c.muted : c.accent;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={!onPress}
      className="flex-row items-center px-4 py-3.5 active:bg-light-elevated dark:active:bg-dark-elevated"
    >
      {Icon ? (
        <View
          className="mr-3 h-10 w-10 items-center justify-center rounded-2xl"
          style={{ backgroundColor: withAlpha(tone === "accent" ? c.accentFill : toneColor, "1F") }}
        >
          <Icon color={toneColor} size={19} />
        </View>
      ) : null}
      <View className="flex-1">
        <Text
          className={danger ? "text-sm font-bold" : "text-sm font-bold text-light-text dark:text-dark-text"}
          style={danger ? { color: c.danger } : undefined}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text className="mt-0.5 text-xs text-light-muted dark:text-dark-muted">{subtitle}</Text>
        ) : null}
      </View>
      {right ?? null}
      {showChevron && onPress ? <ChevronRight color={c.faint} size={18} /> : null}
    </Pressable>
  );
}
