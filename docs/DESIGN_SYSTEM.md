# DockKey design system

## Direction
Close to the supplied reference: playful, rounded, colorful, mobile-first, editorial dashboard composition. Preserve DockKey's own brand and avoid copying any reference screen exactly.

## Palette
- Coral: `#F2705B` (primary)
- Coral soft: `#FBE3DE`
- Burgundy: `#4E0D16`
- Cream: `#FFF8EC`
- Green: `#2E8B78`
- Blue: `#5B8DEF`
- Lavender: `#A79BF2`
- Amber: `#F3B24B`
- Ink: `#2A2024`

Light surfaces: background `#FFF8EC`, surface `#FFFFFF`, elevated `#FFFDF7`, text `#2A2024`, muted `#7A7076`, border `#EFE6D8`.
Dark surfaces: background `#1A1418`, surface `#241C21`, elevated `#2E242A`, text `#F7F1EA`, muted `#B9AEB4`, border `#3B2F35`.

## Typography
Prefer Plus Jakarta Sans with system fallback. Display 32/800, H1 28/800, H2 23/700, H3 19/700, body 14–16, caption 12.

## Geometry
Spacing scale: 4, 8, 12, 16, 20, 24, 32, 40. Radius: 12 small controls, 16 inputs, 20 small cards, 24 main cards, 28 hero cards. Use soft shadows sparingly.

## Navigation
No bottom navigation. A compact top bar exposes three destinations: Home, Tools, and Settings (gear icon). Detail screens are pushed on the stack, not added as tabs.

## Core components
Button, Card, Badge, ToolCard, ListRow, AppHeader, TopNav, DialogHost (global popup system), EmptyState, ThemeToggle.

## UX rules
- Provide loading, empty, error, disabled, and success states.
- Respect safe areas and minimum touch target 44 pt.
- Use accessible labels and sufficient contrast.
- Do not rely on color alone to communicate request status.
