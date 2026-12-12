# Panduan Alur Patch Update & Otomasi DockWeb

Dokumen ini menjelaskan SOP (Standard Operating Procedure) dan instruksi khusus untuk AI Agent / pengembang yang bertugas mengembangkan DockKey ketika melakukan **Patch Update**.

---

## 0. Peran & Fungsi Utama DockWeb

> **PENTING (Prinsip Arsitektur DockWeb):**
> **DockWeb BUKAN tempat/ranah fitur eksekusi (seperti web downloader, konverter, atau runner generator).**
> 
> DockWeb murni difungsikan sebagai:
> 1. **Pusat Akses Download Aplikasi:** Informasi rilis versi terbaru APK Android DockKey dan tautan unduhan langsung.
> 2. **Pusat Dokumentasi Lengkap:** Penjelasan fitur, panduan penggunaan, arsitektur, dan FAQ aplikasi DockKey.
> 3. **Pernyataan Hak Cipta & Lisensi Pemilik:** Informasi lisensi (MIT/RillKU), syarat penggunaan, kebijakan privasi, serta perlindungan hak cipta pencipta konten.
>
> **Seluruh fitur interaktif eksekusi (downloader media, generator, dll.) berjalan di aplikasi mobile Android DockKey.**

---

## 1. Definisi & Aturan Patch Update

Ketika pengguna atau pengembang memberikan instruksi dengan kata kunci **"Update Patch"** atau merilis versi terbaru (contoh: `1.0.0` → `2.0.0` → `2.5.0` → `2.6.0` dan seterusnya), AI Agent **WAJIB** menjalankan prosedur berikut secara berurutan:

1. **Pembaruan Versi di Metadata Mobile & App:**
   - Ubah versi di `apps/mobile/app.json` (`version` dan `versionCode`).
   - Ubah versi di `apps/mobile/src/lib/app-version.ts` jika ada fallback lokal.
   - Tambahkan catatan rilis baru di `apps/mobile/src/features/updates/release-notes.ts`.

2. **Pembaruan Informasi Rilis & Dokumentasi di DockWeb:**
   - Update `SITE.version`, `SITE.apkVersion`, dan `SITE.apkBuild` di `DockWeb/src/utils/constants.js`.
   - Pastikan informasi rilis, changelog, dan dokumentasi di DockWeb merefleksikan perubahan versi terbaru.
   - Jangan menambahkan fitur eksekusi downloader di web.

3. **Sinkronisasi APK di DockWeb:**
   - Apabila build APK Android baru telah dihasilkan (atau di-build via EAS), gantikan file APK lama di DockWeb (`public/downloads/` atau asset rilis DockWeb) dengan APK versi terbaru.
   - Perbarui hash SHA-256 dan ukuran file APK di konstanta DockWeb (`SITE.apkSize`, `SITE.apkSha256`, `SITE.apkUrl`).
   - Jangan menyisakan APK versi lama di landing page DockWeb; APK lama langsung digantikan oleh APK versi terbaru.

4. **Deploy & Push Otomatis:**
   - Commit & push perubahan di repository `DockKey`.
   - Commit & push perubahan di repository `DockWeb`.
   - DockKey 3.0 tidak memakai EAS Update. Untuk rilis, build APK baru lalu sinkronkan ke DockWeb:
     ```bash
     cd apps/mobile && eas build --platform android --profile production --non-interactive
     cd ../.. && node scripts/release.mjs --apk <file.apk> --version <VERSION> --apk-version <VERSION> --build <BUILD> --notes "<DESKRIPSI>" --dockweb <DockWeb> --push
     ```

---

## 2. Riwayat Versi & Patch Log (Version Patch History)

Berikut adalah riwayat patch versi utama dari aplikasi DockKey dan DockWeb:

### Versi 2.5.0 (Rilis Terbaru - UI/UX Refinement & Provider Failover)
- **Mobile (DockKey):**
  - **Dynamic Home:** Tool unggulan (Featured Tool) dipilih secara dinamis berdasarkan frekuensi penggunaan lokal.
  - **Filter Tools Grid:** Tab penyaringan ("Semua", "Aktif", "Segera") dengan visual status yang kontras.
  - **Single Source of Version:** Versi diambil langsung dari metadata native (`Constants.nativeAppVersion` / `nativeBuildVersion`).
  - **Pemeriksaan Versi:** Pembaruan diperiksa dari situs resmi DockWeb (`/releases.json`); banner dapat ditutup per build (kecuali update wajib).
  - **Navigasi & Exit Confirm:** Konfirmasi keluar (Exit Dialog) hanya muncul pada halaman utama (root layout) saat tombol Back Android ditekan.
  - **Settings & Privacy:** Restrukturisasi menu (Preferensi, Riwayat, Bantuan, Tentang) dan penambahan Halaman Kebijakan Privasi (`/settings/privacy`).
  - **Media Engine:** Integrasi FastSaver + InterAPI auto-failover untuk YouTube & TikTok.
- **DockWeb:**
  - Redesain editorial landing page & dokumentasi dengan skema warna Coral (`#F2705B`), Cream (`#FFF8EC`), dan Burgundy (`#4E0D16`).
  - Menampilkan katalog fitur mobile, dokumentasi lisensi RillKU, serta tautan unduhan APK 2.5.0.

### Versi 2.0.0 (Migration Build & EAS Update Setup)
- Integrasi SDK `expo-updates` untuk mendukung OTA (Over-The-Air Update).
- Penambahan channel `production` dan `preview`.
- Perbaikan layout dasar, dukungan tema Gelap/Terang, dan integrasi backend Vercel (`https://dockkeybackend.vercel.app`).

### Versi 1.0.0 (Initial Release)
- Rilis perdana aplikasi mobile DockKey dengan fitur dasar generator dan downloader media.
- Landing page & dokumentasi dasar DockWeb.

---

## 3. Instruksi Khusus untuk AI / Developer Agent

Saat pengguna mengatakan:
> *"Lakukan Update Patch ke vX.Y.Z"* atau *"Update ke versi terbaru"*

Agent harus langsung menjalankan tindakan berikut tanpa menunda:

1. **Bump Version:** Update seluruh file konfigurasi versi (`app.json`, `package.json`, `release-notes.ts`, `constants.js`).
2. **Build / OTA:** Jalankan `eas update` untuk patch JS atau `eas build` jika ada perubahan native.
3. **Update DockWeb:** Gantikan data versi, dokumentasi, & tautan APK lama di DockWeb dengan versi baru `vX.Y.Z` (tanpa membuat fitur downloader interaktif di web).
4. **Git Push:** Push kedua repo (`DockKey` dan `DockWeb`) dan laporkan statusnya secara ringkas dan lugas dalam Bahasa Indonesia.
