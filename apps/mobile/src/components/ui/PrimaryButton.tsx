import { ActivityIndicator, Text, View } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { PressableScale } from "./PressableScale";
import { palette } from "../../theme/tokens";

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
  const inactive = disabled || loading;
  const surface =
    variant === "primary" ? palette.coral : variant === "secondary" ? palette.burgundy : "transparent";
  const label = variant === "primary" ? "#3A2020" : variant === "secondary" ? palette.cream : palette.coral;

  return (
    <PressableScale
      accessibilityRole="button"
      disabled={inactive}
      onPress={onPress}
      className={`h-[52px] flex-row items-center justify-center rounded-control px-5 ${
        variant === "ghost" ? "border border-brand-coral/40" : ""
      }`}
      style={{ backgroundColor: surface, opacity: inactive ? 0.65 : 1 }}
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
    </PressableScale>
  );
}
