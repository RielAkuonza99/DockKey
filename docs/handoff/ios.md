# Sesi DockKey · iOS

## Fokus
Rencana versi iOS yang saat ini berstatus **coming soon**. Sesi ini menjaga rencananya jujur dan
tidak mengganggu jalur rilis Android.

## Kondisi sekarang
- Belum ada target iOS di repo. `apps/mobile` masih Android-only secara praktik (build EAS
  hanya profil Android).
- Butuh Apple Developer Program sebelum ada build yang bisa diuji atau didistribusikan.
- Tool yang bergantung pada penyimpanan galeri dan unduhan perlu penyesuaian izin iOS.

## Batasan
- Jangan menampilkan tombol unduh iOS di web atau aplikasi sebelum build tersedia.
- Status "coming soon" harus konsisten di katalog tool, web, dan FAQ.
- Jangan menambah dependensi yang tidak mendukung iOS tanpa catatan.

## Langkah berikutnya
1. Daftar kebutuhan Apple Developer (akun, biaya, waktu review) dan tulis di `docs/`.
2. Audit dependensi: mana yang Android-only, mana yang perlu pengganti di iOS.
3. Siapkan `eas.json` profil iOS di cabang terpisah, jangan di `main` sebelum ada akun.
4. Susun daftar fitur minimum untuk rilis iOS pertama.

## File kunci
- `apps/mobile/app.json`, `apps/mobile/eas.json`
- `docs/ANDROID.md` (rujukan izin dan kompatibilitas)
- `web/src/data/faq.js` (janji ke pengguna soal iOS)
