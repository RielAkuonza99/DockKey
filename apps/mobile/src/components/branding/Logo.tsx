import { Image } from "react-native";
import { useThemeColors } from "../../theme/use-theme-colors";

export function RillkuLogo({ width = 96, tint }: { width?: number; tint?: string }) {
  const c = useThemeColors();
  const color = tint ?? c.text;

  return (
    <Image
      source={require("../../../assets/rillku-logo.png")}
      style={{ width, height: width * (218 / 690), tintColor: color }}
      resizeMode="contain"
      accessibilityLabel="RillKU"
    />
  );
}
