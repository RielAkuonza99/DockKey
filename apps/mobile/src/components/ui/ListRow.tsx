import { Text, View } from "react-native";
import { ChevronRight, type LucideIcon } from "lucide-react-native";
import { PressableScale } from "./PressableScale";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";

/** Baris navigasi bergaya editorial: ikon garis polos, judul, subjudul, chevron. */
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
      className="flex-row items-center px-4 py-4"
    >
      {Icon ? <Icon color={danger ? "#C0432F" : palette.burgundy} size={22} /> : null}
      <View className={`flex-1 ${Icon ? "ml-3.5" : ""}`}>
        <Text
          className={`text-[15px] font-bold ${danger ? "" : "text-light-text dark:text-dark-text"}`}
          style={danger ? { color: "#C0432F" } : undefined}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text className="mt-0.5 text-[12px] leading-4 text-light-muted dark:text-dark-muted">{subtitle}</Text>
        ) : null}
      </View>
      {right ?? null}
      {showChevron && onPress ? <ChevronRight color={c.faint} size={18} /> : null}
    </PressableScale>
  );
}
