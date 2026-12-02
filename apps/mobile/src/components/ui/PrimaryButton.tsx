import { ActivityIndicator, Pressable, Text, View } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { useThemeColors } from "../../theme/use-theme-colors";

type Variant = "primary" | "secondary" | "ghost";

export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = "primary",
  icon: Icon
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: Variant;
  icon?: LucideIcon;
}) {
  const c = useThemeColors();
  const inactive = disabled || loading;

  const surface =
    variant === "primary" ? c.accentFill : variant === "secondary" ? c.surface : "transparent";
  const label = variant === "primary" ? c.onAccent : variant === "secondary" ? c.text : c.accent;
  const border = variant === "secondary" ? c.border : variant === "ghost" ? `${c.accentFill}66` : "transparent";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      className="h-[52px] flex-row items-center justify-center rounded-control border px-5"
      style={{
        backgroundColor: surface,
        borderColor: border,
        opacity: inactive ? 0.55 : 1
      }}
    >
      {loading ? (
        <ActivityIndicator color={label} />
      ) : (
        <View className="flex-row items-center">
          {Icon ? <Icon color={label} size={18} style={{ marginRight: 8 }} /> : null}
          <Text className="text-[15px] font-extrabold" style={{ color: label }}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
