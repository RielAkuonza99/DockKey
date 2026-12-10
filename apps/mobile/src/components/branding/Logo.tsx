import { Image, View } from "react-native";
import { useResolvedColorScheme } from "../../theme/use-theme-colors";
import { palette } from "../../theme/tokens";

/** Wordmark RillKU (outline) yang bisa diwarnai sesuai tema. */
export function RillkuLogo({ width = 96, tint }: { width?: number; tint?: string }) {
  const isDark = useResolvedColorScheme() === "dark";
  const color = tint ?? (isDark ? palette.cream : palette.burgundy);

  return (
    <Image
      source={require("../../../assets/rillku-logo.png")}
      style={{ width, height: width * (218 / 690), tintColor: color }}
      resizeMode="contain"
      accessibilityLabel="RillKU"
    />
  );
}

/**
 * Logo aplikasi DockKey: ikon resmi yang sudah ada (anjing + kunci di atas
 * burgundy) dibulatkan sebagai tanda aplikasi. Aset tidak diubah.
 */
export function DockKeyMark({ size = 40, radius, className = "" }: { size?: number; radius?: number; className?: string }) {
  return (
    <Image
      source={require("../../../assets/icon.png")}
      style={{ width: size, height: size, borderRadius: radius ?? size * 0.3 }}
      resizeMode="cover"
      accessibilityLabel="Logo DockKey"
      className={className}
    />
  );
}

/** Lencana wordmark RillKU di atas pil burgundy, seperti pada splash & Tentang. */
export function RillkuBadge({ width = 54, className = "" }: { width?: number; className?: string }) {
  return (
    <View className={`items-center justify-center rounded-pill bg-brand-burgundy px-2.5 py-1.5 ${className}`}>
      <Image
        source={require("../../../assets/rillku-logo.png")}
        style={{ width, height: width * (218 / 690), tintColor: palette.cream }}
        resizeMode="contain"
        accessibilityLabel="RillKU"
      />
    </View>
  );
}
