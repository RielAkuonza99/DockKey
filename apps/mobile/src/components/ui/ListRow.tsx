import { Text, View } from "react-native";
import { ChevronRight, type LucideIcon } from "lucide-react-native";
import { PressableScale } from "./PressableScale";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";

export function ListRow({
  icon: Icon,
  title,
  subtitle,
  onPress,
  right,
  danger = false,
  showChevron = true
}: {
  icon?: LucideIcon;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  danger?: boolean;
  showChevron?: boolean;
}) {
  const c = useThemeColors();
  return (
    <PressableScale
      accessibilityRole="button"
      onPress={onPress}
      disabled={!onPress}
      className="flex-row items-center px-4 py-3.5"
    >
      {Icon ? (
        <View
          className="mr-3 h-10 w-10 items-center justify-center rounded-2xl"
          style={{ backgroundColor: danger ? palette.coralSoft : palette.burgundySoft }}
        >
          <Icon color={danger ? "#C0432F" : palette.burgundy} size={19} />
        </View>
      ) : null}
      <View className="flex-1">
        <Text className="text-sm font-bold" style={{ color: danger ? "#C0432F" : undefined }}>
          <Text className={danger ? "" : "text-light-text dark:text-dark-text"}>{title}</Text>
        </Text>
        {subtitle ? (
          <Text className="mt-0.5 text-xs text-light-muted dark:text-dark-muted">{subtitle}</Text>
        ) : null}
      </View>
      {right ?? null}
      {showChevron && onPress ? <ChevronRight color={c.faint} size={18} /> : null}
    </PressableScale>
  );
}
