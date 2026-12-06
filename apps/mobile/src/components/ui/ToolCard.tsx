import { Text, View } from "react-native";
import { ArrowUpRight, Clock3 } from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { Badge } from "./Badge";
import { PressableScale } from "./PressableScale";
import { useThemeColors } from "../../theme/use-theme-colors";

export type ToolTone = { bg: string; fg: string; icon: string };

export function ToolCard({
  title,
  subtitle,
  icon: Icon,
  tone,
  status = "active",
  featured = false,
  disabled = false,
  onPress
}: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  tone: ToolTone;
  status?: "active" | "soon";
  featured?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}) {
  const c = useThemeColors();
  const soon = status === "soon";
  const size = featured ? 52 : 42;

  return (
    <PressableScale accessibilityRole="button" disabled={disabled} onPress={onPress} className="flex-1">
      <View
        className={`justify-between rounded-card p-4 ${featured ? "min-h-[168px]" : "min-h-[148px]"}`}
        style={
          soon
            ? {
                backgroundColor: c.surface,
                borderWidth: 1,
                borderStyle: "dashed",
                borderColor: c.border,
                opacity: disabled ? 0.7 : 1
              }
            : { backgroundColor: tone.bg, opacity: disabled ? 0.72 : 1 }
        }
      >
        <View className="flex-row items-start justify-between">
          <View
            className="items-center justify-center rounded-2xl"
            style={{ width: size, height: size, backgroundColor: soon ? c.elevated : "rgba(255,255,255,0.72)" }}
          >
            <Icon color={soon ? c.muted : tone.icon} size={featured ? 25 : 21} />
          </View>
          <Badge label={soon ? "Segera" : "Aktif"} tone={soon ? "soon" : "active"} />
        </View>

        <View className="mt-4">
          <Text
            className={`font-extrabold leading-5 ${featured ? "text-[18px]" : "text-[15px]"}`}
            style={{ color: soon ? c.text : tone.fg }}
            numberOfLines={2}
          >
            {title}
          </Text>
          <Text
            className="mt-1 text-[11px] font-medium leading-4"
            style={{ color: soon ? c.muted : tone.fg, opacity: soon ? 1 : 0.78 }}
            numberOfLines={2}
          >
            {subtitle}
          </Text>
          <View className="mt-3 flex-row items-center">
            {soon ? <Clock3 color={c.faint} size={13} /> : <ArrowUpRight color={tone.icon} size={14} />}
            <Text
              className="ml-1 text-[10px] font-bold uppercase tracking-[1px]"
              style={{ color: soon ? c.faint : tone.fg }}
            >
              {soon ? "Dalam perencanaan" : "Buka tool"}
            </Text>
          </View>
        </View>
      </View>
    </PressableScale>
  );
}
