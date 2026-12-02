# DockKey design system

## Direction — "Night / Signal"
Near-black surfaces, a single signal-yellow accent, and calm editorial spacing. The interface should feel like a precision tool, not a colorful template: one accent per screen, generous type, thin borders, and no full-card rainbow backgrounds.

Reference points: dark studio dashboards, underlined filter tabs, pill search fields, compact bottom navigation.

## Palette
- Accent (fill): `#FFD60A`
- On accent: `#111113`
- Accent ink (text on light surfaces): `#8A6A00`
- Accent soft (dark tint): `#2A2410`
- Accent border: `#3D3512`

Status:
- Danger `#FF453A` / soft `#3A1512`
- Success `#30D158` / soft `#0F2E1B`
- Info `#64D2FF` / soft `#0F2430`

Dark surfaces: background `#0B0B0C`, surface `#151517`, elevated `#1E1E21`, text `#F5F5F7`, muted `#8E8E93`, faint `#5A5A5F`, border `#2C2C30`.
Light surfaces: background `#F5F5F7`, surface `#FFFFFF`, elevated `#ECECEF`, text `#111113`, muted `#6B6B70`, faint `#9A9AA0`, border `#E2E2E6`.

Category colours (`activation`, `media`, `convert`, `preset`, `document`) are used **only** for icon glyphs and low-opacity icon tiles — never for full card backgrounds.

New installs default to **Gelap** (dark); Terang and Ikuti Sistem remain available in Pengaturan → Tema.

## Typography
System font. Display 30–34 / 800 with tight tracking (-1 px), section labels 10 / 800 uppercase with 2.5 px tracking, body 14 / 400 at 24 px line height, captions 11–12. Avoid more than three type sizes per screen.

## Geometry
Spacing scale: 4, 8, 12, 16, 20, 24, 32. Radius: 16 controls/inputs, 20 cards, 28 hero surfaces, 999 pills. Borders are 1 px hairlines; shadows are reserved for dialogs only.

## Navigation
- **Top bar:** mascot tile + DockKey wordmark, one history action on the right. No destination tabs in the header.
- **Bottom navigation:** three destinations — Beranda, Tools, Pengaturan. The active item gets a yellow icon pill; labels stay neutral.
- **Underline tabs:** used inside a screen for filters (for example the Tools category filter). Active tab = bold label + 3 px yellow underline.
- Detail screens (generator, history, settings sub-pages) are pushed on the stack and do not show the bottom nav.

## Core components
Card, PrimaryButton (primary / secondary / ghost), Badge (dot + label), ToolCard (row), ListRow, AppHeader, TopNav, BottomNav, Screen, SectionTitle, DialogHost.

- Primary button: yellow fill, dark label, 52 px height.
- Badge: tinted pill with a status dot; never colour-only signalling.
- ToolCard: surface row with tinted icon tile, title, subtitle, status badge, chevron.
- DialogHost: global modal with tinted icon, one yellow or red confirm action.

## UX rules
- Provide loading, empty, error, disabled, and success states.
- Respect safe areas and a minimum 44 pt touch target.
- Use accessible labels and keep contrast safe in both light and dark mode.
- Search and filters must always be resettable.
- No fake results or dead buttons for unreleased tools.
