# Sesi DockKey · Admin

## Fokus
Dashboard admin di web dan endpoint admin di backend. Bukan halaman pengguna biasa.

## Kondisi sekarang
- Halaman: `web/src/pages/AdminLogin.jsx`, `AdminPage.jsx`, `AdminDashboard.jsx`.
- Endpoint: `apps/api/api/v2/admin/[path].ts` (catch-all, karena kuota 12 fungsi Vercel penuh).
- Login admin memakai email OTP di web. Aplikasi Android tidak lagi punya OTP.
- Pemberian paket manual masih jalur pembayaran utama sampai DOKU aktif.
- Temuan audit: email admin masih ditulis langsung di `apps/mobile/src/app/billing.tsx`
  (`ADMIN_EMAIL`). Seharusnya berasal dari konfigurasi server.

## Batasan
- Endpoint admin wajib memeriksa token dan peran; tanpa token harus 401.
- Jangan menampilkan data pengguna atau transaksi di luar kebutuhan verifikasi.
- Rahasia dan token tidak boleh masuk log admin.

## Langkah berikutnya
1. Pindahkan email/allowlist admin ke variabel lingkungan server.
2. Tambahkan jejak audit untuk setiap pemberian paket manual (siapa, kapan, alasan).
3. Periksa ulang semua route admin terhadap matriks peran (admin, support, user).
4. Pastikan sesi admin kedaluwarsa dan bisa dicabut.

## File kunci
- `web/src/pages/Admin*.jsx`
- `apps/api/api/v2/admin/[path].ts`, `apps/api/api/_lib/auth.ts`
- `apps/api/api/_lib/session.ts`, `apps/api/api/_lib/email.ts`
- `docs/API.md`
