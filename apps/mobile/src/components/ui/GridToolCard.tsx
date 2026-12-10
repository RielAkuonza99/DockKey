import { Text, View } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { PressableScale } from "./PressableScale";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";

export type GridTone = "dark" | "light" | "coral";

/** Kartu tool grid dua kolom di Home, sesuai desain Figma. */
export function GridToolCard({
  title,
  subtitle,
  icon: Icon,
  tone,
  onPress
}: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  tone: GridTone;
  onPress?: () => void;
}) {
  const c = useThemeColors();

  const surface =
    tone === "dark"
      ? { backgroundColor: palette.burgundy, borderColor: "transparent" }
      : tone === "coral"
        ? { backgroundColor: palette.coral, borderColor: "transparent" }
        : { backgroundColor: c.surface, borderColor: c.border };

  const iconColor = tone === "coral" ? "#3A2020" : palette.coral;
  const titleColor = tone === "dark" ? palette.cream : tone === "coral" ? "#3A2020" : c.text;
  const subtitleColor = tone === "dark" ? "#E7C7CB" : tone === "coral" ? "#5C3230" : c.muted;

  return (
    <PressableScale accessibilityRole="button" onPress={onPress} className="flex-1">
      <View className="min-h-[128px] justify-between rounded-card p-4" style={[surface, { borderWidth: 1 }]}>
        <Icon color={iconColor} size={24} />
        <View className="mt-6">
          <Text className="text-[15px] font-extrabold leading-5" style={{ color: titleColor }} numberOfLines={2}>
            {title}
          </Text>
          <Text className="mt-1 text-[11px] leading-4" style={{ color: subtitleColor }} numberOfLines={2}>
            {subtitle}
          </Text>
        </View>
      </View>
    </PressableScale>
  );
}
