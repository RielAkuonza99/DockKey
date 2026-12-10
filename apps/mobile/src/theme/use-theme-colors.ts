import { useColorScheme } from "nativewind";
import { palette } from "./tokens";

/**
 * Skema aktif yang dipakai bersama oleh class `dark:` dan style inline.
 * Memakai hook NativeWind (bukan Appearance langsung) agar keduanya berubah
 * pada render yang sama ketika pengguna mengganti tema.
 */
export function useResolvedColorScheme(): "light" | "dark" {
  const { colorScheme } = useColorScheme();
  return colorScheme === "dark" ? "dark" : "light";
}

/**
 * Warna runtime untuk komponen yang butuh nilai nyata (ikon, style inline).
 * Kelas Tailwind tetap dipakai untuk permukaan; hook ini melengkapinya.
 */
export function useThemeColors() {
  const isDark = useResolvedColorScheme() === "dark";

  return {
    isDark,
    background: isDark ? palette.dark.background : palette.light.background,
    surface: isDark ? palette.dark.surface : palette.light.surface,
    elevated: isDark ? palette.dark.elevated : palette.light.elevated,
    text: isDark ? palette.dark.text : palette.light.text,
    muted: isDark ? palette.dark.muted : palette.light.muted,
    faint: isDark ? palette.dark.faint : palette.light.faint,
    border: isDark ? palette.dark.border : palette.light.border,
    /** Warna aksen untuk teks/ikon kecil. */
    accent: isDark ? palette.accent : palette.accentInk,
    /** Warna aksen untuk isian tombol/badge besar. */
    accentFill: palette.accent,
    onAccent: palette.onAccent,
    success: isDark ? palette.success : "#177A3A",
    danger: isDark ? palette.danger : "#C0281C",
    info: isDark ? palette.info : "#0A6E8A",
    warning: isDark ? palette.warning : "#8A5B00"
  } as const;
}

/** Ubah hex 6 digit menjadi rgba 8 digit agar tint aman di light & dark. */
export function withAlpha(hex: string, alpha: string) {
  return `${hex}${alpha}`;
}
