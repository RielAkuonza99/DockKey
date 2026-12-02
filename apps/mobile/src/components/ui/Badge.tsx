import { Text, View } from "react-native";
import { useThemeColors, withAlpha } from "../../theme/use-theme-colors";

type Tone = "soon" | "active" | "neutral";

export function Badge({ label, tone = "neutral" }: { label: string; tone?: Tone }) {
  const c = useThemeColors();
  const fg = tone === "soon" ? c.warning : tone === "active" ? c.success : c.muted;

  return (
    <View
      className="flex-row items-center rounded-pill px-2.5 py-1"
      style={{ backgroundColor: withAlpha(tone === "soon" ? c.accentFill : fg, "22") }}
    >
      <View className="mr-1.5 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: fg }} />
      <Text className="text-[9px] font-extrabold uppercase tracking-[1px]" style={{ color: fg }}>
        {label}
      </Text>
    </View>
  );
}
