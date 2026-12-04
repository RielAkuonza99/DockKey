export const palette = {
  coral: "#F2705B",
  coralSoft: "#FBE3DE",
  burgundy: "#4E0D16",
  burgundySoft: "#F4E1E4",
  cream: "#FFF8EC",
  green: "#2E8B78",
  greenSoft: "#DDF2EB",
  blue: "#5B8DEF",
  blueSoft: "#E3ECFB",
  lavender: "#A79BF2",
  lavenderSoft: "#EDE9FC",
  amber: "#F3B24B",
  amberSoft: "#FDF0D9",
  pink: "#F2A7C3",
  pinkSoft: "#FCE4ED",
  ink: "#2A2024",
  // Compatibility aliases for screens added after 2.0.0 (OTA, updates, tools).
  accent: "#F2705B",       // == coral
  accentInk: "#4E0D16",    // == burgundy
  accentSoft: "#FBE3DE",   // == coralSoft
  accentBorder: "#F0C9C1",
  onAccent: "#FFF8EC",     // == cream
  danger: "#C0432F",
  dangerSoft: "#FBE3DE",
  success: "#2E8B78",
  successSoft: "#DDF2EB",
  info: "#5B8DEF",
  infoSoft: "#E3ECFB",
  warning: "#B47A16",
  warningSoft: "#FDF0D9",
  light: {
    background: "#FFF8EC",
    surface: "#FFFFFF",
    elevated: "#FFFDF7",
    text: "#2A2024",
    muted: "#7A7076",
    faint: "#A69A9F",
    border: "#EFE6D8"
  },
  dark: {
    background: "#1A1418",
    surface: "#241C21",
    elevated: "#2E242A",
    text: "#F7F1EA",
    muted: "#B9AEB4",
    faint: "#8A7F85",
    border: "#3B2F35"
  }
} as const;

export const radius = { card: 24, hero: 30, control: 18, pill: 999 } as const;

/** Category colours pulled from the RillKU brand, used for tool cards. */
export const categoryColors = {
  activation: { bg: "#FBE3DE", fg: "#C0432F", icon: "#F2705B" },
  media: { bg: "#E3ECFB", fg: "#31579E", icon: "#5B8DEF" },
  convert: { bg: "#EDE9FC", fg: "#5A4BA8", icon: "#A79BF2" },
  preset: { bg: "#DDF2EB", fg: "#1F6B5C", icon: "#2E8B78" },
  document: { bg: "#FDF0D9", fg: "#9A6A18", icon: "#F3B24B" }
} as const;

export type CategoryKey = keyof typeof categoryColors;
