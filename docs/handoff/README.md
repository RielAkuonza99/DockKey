# Handoff sesi DockKey

Sesi induk "Cari DockKey project" dipecah menjadi sesi fokus per kategori. Setiap sesi punya
brief sendiri di folder ini. Tujuannya supaya tiap topik punya konteks kecil yang relevan,
bukan satu riwayat raksasa yang harus dibaca ulang.

## Aturan yang berlaku di semua sesi

1. Versi aplikasi tetap **3.0.0**. Android 9–15 (minSdk 28, targetSdk 35).
2. Tier: Free Rp0, Premium Rp5.000/minggu, Member Sultan Rp35.000/bulan,
   Donatur Sultan Rp50.000/bulan (unlimited + akses API web di masa depan).
3. Kuota dihitung per keluarga tool per user per hari. Kuota habis → pesan "coba lagi besok".
   Failover penyedia tidak boleh menagih dua kali; kegagalan penyedia tidak boleh memotong kuota.
4. Hanya penyedia yang ada di `env.txt` yang boleh dipakai. Rahasia tidak boleh muncul di
   frontend, APK, repo, log, atau pesan commit.
5. Login aplikasi hanya Google. Email OTP hanya untuk admin di web. Web publik tidak menampilkan
   halaman langganan.
6. Jangan mengubah keystore. Sertifikat rilis: SHA-1
   `90:3D:CE:88:9A:B1:C1:38:3F:C5:B9:A3:04:F4:6D:16:E0:70:ED:F9`, paket `com.dockkey.app`.

## Kondisi terakhir

- Rilis: **3.0.0 build 28**, 57.185.798 byte, SHA-256
  `84e47990698d379167fb2820cee3422453b8511328a49329c1759b1fc76e686a`.
- Backend: `https://dockkeybackend.vercel.app`. Web: `https://www.dockkey.web.id`.
- Project OpenCode: `/data/data/com.termux/files/home/DockKey` (git, branch `main`).

## Cara memakai tiap sesi

Buka sesi kategorinya, lalu mulai dengan kalimat:

> Baca `docs/handoff/<kategori>.md` dan lanjutkan dari bagian "Langkah berikutnya". Jangan
> sentuh kategori lain.

## Daftar sesi

| Sesi | ID | Brief | Cakupan |
|---|---|---|---|
| DockKey · Web | `ses_d9031c3dcffe…` | `web.md` | Situs publik, halaman tool, SEO, FAQ |
| DockKey · Mobile | `ses_d9031c1aeffe…` | `mobile.md` | Aplikasi Android (Expo), layar dan tool |
| DockKey · iOS | `ses_d9031bfb0ffe…` | `ios.md` | Rencana iOS, status coming soon |
| DockKey · Admin | `ses_d9031bd60ffe…` | `admin.md` | Dashboard admin, OTP, hak akses |
| DockKey · Frontend | `ses_d9031bb4fffe…` | `frontend.md` | Design system, komponen, token, aksesibilitas |
| DockKey · Backend | `ses_d9031b937ffe…` | `backend.md` | Fungsi Vercel, konfigurasi, rate limit |
| DockKey · API | `ses_d9031b735ffe…` | `api.md` | Kontrak endpoint, penyedia, error |
| DockKey · Database | `ses_d9031b504ffe…` | `database.md` | Skema Neon, Drizzle, migrasi |
| DockKey · Transaksi | `ses_d9031b2e1ffe…` | `transaksi.md` | Paket, kuota, pembayaran DOKU |
| DockKey · Deploy | `ses_d9031b09bffe…` | `deploy.md` | Build EAS, rilis APK, Vercel |
