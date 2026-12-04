import { Image } from "react-native";
import { useColorScheme } from "nativewind";
import { palette } from "../../theme/tokens";

export function RillkuLogo({ width = 96, tint }: { width?: number; tint?: string }) {
  const { colorScheme } = useColorScheme();
  const color = tint ?? (colorScheme === "dark" ? palette.cream : palette.burgundy);

  return (
    <Image
      source={require("../../../assets/rillku-logo.png")}
      style={{ width, height: width * (218 / 690), tintColor: color }}
      resizeMode="contain"
      accessibilityLabel="RillKU"
    />
  );
}
