# Sesi DockKey · Web

## Fokus
Situs publik `https://www.dockkey.web.id` dan halaman tool yang bisa dipakai tanpa aplikasi.

## Kondisi sekarang
- Kode: `web/` (Vite + React, paket `dockweb` versi 2.0.0).
- Halaman: `web/src/pages/AdminLogin.jsx`, `AdminPage.jsx`, `AdminDashboard.jsx`, `ToolPage.jsx`.
- Data statis: `web/src/data/` (termasuk `faq.js`).
- Deploy Vercel project `dockkey-web` (`prj_pqhVhYdLZgD3zuVXxr4Ke5WTATz`).
- Desain web baru sudah dibuat di repo tetapi **belum ter-deploy** karena kuota deploy Hobby
  (100/hari) sempat habis.

## Batasan
- Web publik **tidak** menampilkan halaman langganan. Pembelian hanya di aplikasi Android.
- Akun Google hanya untuk membeli paket di aplikasi, bukan pendaftaran web.
- Jangan menaruh kunci penyedia atau token di bundle web.
- CORS backend hanya mengizinkan origin resmi; origin baru harus ditambahkan di server.

## Langkah berikutnya
1. Cek status deploy terakhir, lalu deploy desain baru saat kuota harian sudah pulih.
2. Pastikan halaman unduh menunjuk build terbaru dari manifest rilis.
3. Audit aksesibilitas dan metadata (judul, deskripsi, Open Graph) tiap halaman.
4. Rapikan `faq.js` agar konsisten dengan alur beli di aplikasi.

## File kunci
- `web/src/App.jsx`, `web/src/pages/*`, `web/src/data/*`
- `web/release.json`, `web/public/releases.json`
- `docs/DOCKWEB.md`
