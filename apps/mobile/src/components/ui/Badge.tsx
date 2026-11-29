import { Text, View } from "react-native";
import { palette } from "../../theme/tokens";

type Tone = "soon" | "active" | "neutral";

const tones: Record<Tone, { bg: string; fg: string }> = {
  soon: { bg: palette.amberSoft, fg: "#8A5B10" },
  active: { bg: palette.greenSoft, fg: palette.green },
  neutral: { bg: palette.burgundySoft, fg: palette.burgundy }
};

export function Badge({ label, tone = "neutral" }: { label: string; tone?: Tone }) {
  const t = tones[tone];
  return (
    <View className="rounded-pill px-2.5 py-1" style={{ backgroundColor: t.bg }}>
      <Text className="text-[10px] font-extrabold uppercase tracking-wide" style={{ color: t.fg }}>
        {label}
      </Text>
    </View>
  );
}
