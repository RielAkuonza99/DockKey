# Panduan Alur Patch Update & Otomasi Rilis

Dokumen ini menjelaskan SOP (Standard Operating Procedure) untuk pengembang/AI agent yang
mengerjakan **Patch Update** DockKey.

---

## 0. Peran Situs Web (dulu "DockWeb")

> **PENTING (Prinsip Arsitektur):**
> **Situs web BUKAN tempat fitur eksekusi (web downloader, konverter, atau runner generator).**
>
> Situs web murni difungsikan sebagai:
> 1. **Pusat Akses Download Aplikasi:** informasi rilis APK Android terbaru dan tautan unduhannya.
> 2. **Pusat Dokumentasi Lengkap:** penjelasan fitur, panduan, arsitektur, dan FAQ.
> 3. **Pernyataan Hak Cipta & Lisensi Pemilik:** lisensi (MIT/RillKU), syarat penggunaan, privasi.
>
> Seluruh fitur interaktif berjalan di aplikasi Android DockKey.

Situs itu kini ada di folder [`web/`](../web) pada repositori ini; repo `DockWeb` terpisah sudah
tidak dipakai. Vercel project `dockkey-web` men-deploy folder `web/` otomatis dari branch `main`.

---

## 1. Definisi & Aturan Patch Update

Saat pengguna memberikan instruksi **"Update Patch"** atau merilis versi baru
(contoh: `2.5.0` → `3.0.0` → `3.1.0`), prosedur berikut dijalankan berurutan:

1. **Pembaruan Versi Mobile & App:**
   - Ubah versi di `apps/mobile/app.json` (`version`). `versionCode` dikelola EAS
     (`appVersionSource: remote`), jadi jangan disetel manual.
   - Perbarui catatan rilis di aplikasi bila ada.
   - Ikuti aturan versi rilis: `docs/BUILDS.md`.

2. **Pembaruan Metadata Rilis di Situs:**
   - Situs membaca `GET /api/v2/releases/latest` saat dibuka, dengan cadangan statis
     `web/release.json` dan `web/public/releases.json`.
   - Jadi sumber kebenaran nomor versi, ukuran, dan SHA-256 adalah backend, bukan konstanta di
     `web/src/utils/constants.js` (nilai di sana hanya default sebelum manifest dimuat).
   - Jangan menambahkan fitur eksekusi downloader di web.

3. **Publikasi APK:**
   - Build APK lewat EAS, lalu unggah + daftarkan rilis dengan `scripts/release.mjs`
     (unggah ke DBbyte → daftar di backend → verifikasi tautan).
   - Perbarui `web/release.json` dan `web/public/releases.json` agar cadangan statis cocok.
   - Jangan menyisakan tautan APK versi lama di landing page.

4. **Deploy & Push:**
   - Cukup commit & push di repositori **DockKey**. Vercel men-deploy `dockkey-web` (root `web`)
     dan `dockkey_backend` (root `apps/api`) otomatis dari branch `main`.
   - Tidak ada lagi repo kedua yang perlu di-push.
   - Deploy manual bila perlu:

     ```bash
     cd apps/mobile && eas build --platform android --profile production --non-interactive
     cd ../.. && node scripts/release.mjs --apk <file.apk> --version <VERSION> --build <BUILD> --notes "<DESKRIPSI>"
     npm run deploy:all   # web + backend
     ```

---

## 2. Riwayat Versi & Patch Log (Version Patch History)

### Versi 3.0.0 (Rilis stabil saat ini)
- **Mobile (DockKey):**
  - Tool **Musik** (katalog Audius: cari, putar, simpan), **Dokumen & Konversi**
    (PDF↔Word/Excel/PowerPoint, PDF→JPG, JPG→PDF) berdampingan dengan kompres PDF.
  - Preset AM membaca komentar dan balasan TikTok, bukan hanya caption; asal tautan ditandai.
  - Login Google di aplikasi; email OTP hanya untuk admin web.
  - Downloader: resolusi sampai 1080p urut dari kualitas sumber dan pemilih kualitas audio.
  - Vector IMG → SVG masuk mode maintenance sampai penyedia pengganti terpasang.
  - APK build 28 turun ke 57,18 MB: modul animasi tak terpakai, font bawaan, dan locale resource
    yang tidak diperlukan dilepas.
- **Situs web (`web/`):**
  - Landing page dirombak, katalog tool aktual, dan tautan unduhan mengikuti manifest rilis.

### Versi 2.5.0 (UI/UX Refinement & Provider Failover)
- **Mobile (DockKey):**
  - **Dynamic Home:** tool unggulan dipilih dari frekuensi penggunaan lokal.
  - **Filter Tools Grid:** tab "Semua", "Aktif", "Segera" dengan status kontras.
  - **Single Source of Version:** versi diambil dari metadata native.
  - **Pemeriksaan Versi:** pembaruan diperiksa dari manifest rilis situs; banner bisa ditutup per
    build (kecuali update wajib).
  - **Navigasi & Exit Confirm:** dialog keluar hanya di halaman utama saat tombol Back ditekan.
  - **Settings & Privacy:** menu Preferensi/Riwayat/Bantuan/Tentang dan halaman Privasi.
  - **Media Engine:** FastSaver + InterAPI dengan failover otomatis untuk YouTube & TikTok.
- **Situs web:**
  - Redesain landing page dengan skema warna Coral (`#F2705B`), Cream (`#FFF8EC`),
    Burgundy (`#4E0D16`).

### Versi 2.0.0 (Migration Build & EAS Update Setup)
- Integrasi `expo-updates` untuk OTA (sudah dilepas di 3.0.0).
- Channel `production` dan `preview`.
- Perbaikan layout dasar, tema Gelap/Terang, dan integrasi backend Vercel.

### Versi 1.0.0 (Initial Release)
- Rilis perdana aplikasi dengan fitur dasar generator dan downloader media.
- Landing page dan dokumentasi dasar.

---

## 3. Instruksi Khusus untuk AI / Developer Agent

Saat pengguna mengatakan:
> *"Lakukan Update Patch ke vX.Y.Z"* atau *"Update ke versi terbaru"*

Agent menjalankan tindakan berikut tanpa menunda:

1. **Bump Version:** perbarui `apps/mobile/app.json` dan `package.json` bila perlu.
2. **Build:** `eas build` untuk perubahan native; tidak ada `eas update` karena OTA sudah dihapus.
3. **Publikasi:** jalankan `scripts/release.mjs`, lalu perbarui manifest statis di `web/`.
4. **Git Push:** push satu repositori (`DockKey`) dan laporkan statusnya singkat dan lugas dalam
   Bahasa Indonesia. Vercel men-deploy web dan backend otomatis.
