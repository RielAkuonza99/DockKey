# Sesi DockKey · Mobile

## Fokus
Aplikasi Android di `apps/mobile` (Expo, React Native). Rilis, layar, tool, dan pemakaian kuota
di sisi klien.

## Kondisi sekarang
- Versi 3.0.0, build 28. minSdk 28, targetSdk 35, compileSdk 36.
- Layar: `(tabs)` Home/Tools/Riwayat/Pengaturan, `billing.tsx`, `tools/` (media, music,
  document, preset, vector), `coming-soon/`, `generator/`, `settings/`.
- Login hanya Google. Alur beli ada di `billing.tsx` dengan kartu paket dan tombol "Beli".
- Vector IMG → SVG berstatus maintenance di katalog tool.
- Musik memakai `expo-audio`; daftar lagu sudah `memo` dan status pemutar 1 detik sekali.
- Optimasi ukuran build 28: `react-native-reanimated`, `react-native-worklets`, dan
  `expo-symbols` dikeluarkan dari autolinking; resource Android dibatasi `en`/`in`.

## Batasan
- Jangan menambah dependensi native tanpa mengukur dampak ukuran APK.
- Setiap tool baru harus punya status jujur di katalog (aktif/maintenance/segera).
- Pesan kuota habis memakai kalimat "coba lagi besok", bukan kode error mentah.

## Langkah berikutnya
1. Putuskan ABI rilis berikutnya: dua ABI (~57 MB) atau arm64 saja (~42 MB).
2. Perbaiki login Google (masih gagal kode 10) setelah OAuth client Android dibuat pemilik
   project Google Cloud.
3. Rapikan opsi kualitas audio di Downloader/Musik dan pastikan opsi yang tidak tersedia
   disembunyikan, bukan error.
4. Tambah uji ringan untuk alur beli, kuota, dan pemutar musik.

## File kunci
- `apps/mobile/src/app/*`, `apps/mobile/src/lib/api.ts`, `apps/mobile/src/theme/*`
- `apps/mobile/app.json`, `apps/mobile/eas.json`, `apps/mobile/plugins/with-android-optimizations.js`
- `docs/UI-UX.md`, `docs/BUILDS.md`
