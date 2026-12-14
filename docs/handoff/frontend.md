# Sesi DockKey · Frontend

## Fokus
Bahasa visual dan komponen bersama: token warna, tipografi, komponen UI, aksesibilitas, dan
konsistensi antara aplikasi Android dan situs web. Bukan alur bisnis.

## Kondisi sekarang
- Token: `apps/mobile/src/theme/tokens.ts` (`palette`), `use-theme-colors.ts`,
  `theme-store.ts`. Tema terang/gelap aktif, warna merek coral + burgundy + krem.
- Komponen: `apps/mobile/src/components/ui/` (Card, PrimaryButton, HeroCard, ToolCard,
  GridToolCard, ListRow, Badge, Screen, AppHeader, SectionLabel/Title, PressableScale).
- Gaya memakai NativeWind (`className`) dengan `tailwind.config.js` khusus.
- Animasi memakai `Animated` bawaan React Native. Reanimated sudah dilepas dari build.
- Web memakai komponen React biasa di `web/src/components/`.

## Batasan
- Jangan menghidupkan kembali Reanimated/Worklets tanpa alasan ukuran yang jelas.
- Kontras teks harus lolos WCAG AA di kedua tema.
- Target sentuh minimal 44×44 dp; jangan ada teks terpotong di layar kecil.
- Ikuti aturan antislop sebelum mengubah UI.

## Langkah berikutnya
1. Audit kontras dan ukuran sentuh di semua layar utama.
2. Samakan skala tipografi dan jarak antara aplikasi dan web.
3. Kurangi variasi komponen yang mirip (mis. dua kartu tool) bila bisa disatukan.
4. Dokumentasikan token dan komponen di `docs/UI-UX.md`.

## File kunci
- `apps/mobile/src/theme/*`, `apps/mobile/src/components/ui/*`
- `apps/mobile/tailwind.config.js`, `apps/mobile/global.css`
- `web/src/components/*`, `web/src/index.css`
- `docs/UI-UX.md`
