import { Pressable, Text, View } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { Badge } from "./Badge";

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
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} className="flex-1">
      <View
        className="min-h-[150px] justify-between rounded-card p-4"
        style={{ backgroundColor: tone.bg, opacity: disabled ? 0.72 : 1 }}
      >
        <View className="flex-row items-start justify-between">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/70">
            <Icon color={tone.icon} size={22} />
          </View>
          {badge ? <Badge label={badge} tone={badgeTone} /> : null}
        </View>
        <View className="mt-4">
          <Text className="text-[15px] font-extrabold leading-5" style={{ color: tone.fg }}>
            {title}
          </Text>
          <Text className="mt-1 text-[11px] font-medium leading-4" style={{ color: tone.fg, opacity: 0.78 }}>
            {subtitle}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
