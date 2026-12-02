/**
 * DockKey design tokens — "Night / Signal" direction.
 *
 * Satu aksen (kuning sinyal) di atas permukaan near-black. Warna kategori
 * dipakai sangat terbatas: hanya di ikon dan tint permukaan, bukan di kartu
 * penuh, supaya tampilan tetap tenang dan tidak terasa seperti template.
 */
export const palette = {
  accent: "#FFD60A",
  /** Aksen versi gelap untuk teks di atas permukaan terang (kontras aman). */
  accentInk: "#8A6A00",
  accentSoft: "#2A2410",
  accentBorder: "#3D3512",
  onAccent: "#111113",

  danger: "#FF453A",
  dangerSoft: "#3A1512",
  success: "#30D158",
  successSoft: "#0F2E1B",
  info: "#64D2FF",
  infoSoft: "#0F2430",
  warning: "#FFD60A",
  warningSoft: "#2E2410",

  // Alias lama — dipertahankan agar file yang belum disentuh tidak pecah.
  coral: "#FFD60A",
  coralSoft: "#2A2410",
  burgundy: "#F4F4F5",
  burgundySoft: "#1C1C1F",
  cream: "#FFF8EC",
  green: "#30D158",
  greenSoft: "#0F2E1B",
  blue: "#64D2FF",
  blueSoft: "#0F2430",
  lavender: "#B7A6FF",
  lavenderSoft: "#241F3A",
  amber: "#FFD60A",
  amberSoft: "#2E2410",
  pink: "#FF8FB1",
  pinkSoft: "#3A1622",
  ink: "#F4F4F5",

  light: {
    background: "#F5F5F7",
    surface: "#FFFFFF",
    elevated: "#ECECEF",
    text: "#111113",
    muted: "#6B6B70",
    faint: "#9A9AA0",
    border: "#E2E2E6"
  },
  dark: {
    background: "#0B0B0C",
    surface: "#151517",
    elevated: "#1E1E21",
    text: "#F5F5F7",
    muted: "#8E8E93",
    faint: "#5A5A5F",
    border: "#2C2C30"
  }
} as const;

export const radius = {
  card: 20,
  hero: 28,
  control: 16,
  pill: 999,
  field: 999
} as const;

/** Warna kategori hanya untuk ikon/tint kecil, bukan latar kartu penuh. */
export const categoryColors = {
  activation: { bg: "#2A2410", fg: "#F5F5F7", icon: "#FFD60A" },
  media: { bg: "#2A1717", fg: "#F5F5F7", icon: "#FF6B6B" },
  convert: { bg: "#1E1B2E", fg: "#F5F5F7", icon: "#B7A6FF" },
  preset: { bg: "#12261F", fg: "#F5F5F7", icon: "#32D74B" },
  document: { bg: "#2A2010", fg: "#F5F5F7", icon: "#FF9F0A" }
} as const;

export type CategoryKey = keyof typeof categoryColors;
