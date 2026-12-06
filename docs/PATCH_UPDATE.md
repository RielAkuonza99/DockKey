# Panduan Alur Patch Update & Otomasi DockWeb

Dokumen ini menjelaskan SOP (Standard Operating Procedure) dan instruksi khusus untuk AI Agent / pengembang yang bertugas mengembangkan DockKey ketika melakukan **Patch Update**.

---

## 1. Definisi & Aturan Patch Update

Ketika pengguna atau pengembang memberikan instruksi dengan kata kunci **"Update Patch"** atau merilis versi terbaru (contoh: `1.0.0` → `2.0.0` → `2.5.0` → `2.6.0` dan seterusnya), AI Agent **WAJIB** menjalankan prosedur berikut secara berurutan:

1. **Pembaruan Versi di Metadata Mobile & App:**
   - Ubah versi di `apps/mobile/app.json` (`version` dan `versionCode`).
   - Ubah versi di `apps/mobile/src/lib/app-version.ts` jika ada fallback lokal.
   - Tambahkan catatan rilis baru di `apps/mobile/src/features/updates/release-notes.ts`.

2. **Perbaruan Versi & Landing Page di DockWeb:**
   - Update `SITE.version`, `SITE.apkVersion`, dan `SITE.apkBuild` di `DockWeb/src/utils/constants.js`.
   - Pastikan landing page DockWeb merefleksikan fitur/perubahan versi terbaru.

3. **Sinkronisasi APK di DockWeb:**
   - Apabila build APK Android baru telah dihasilkan (atau di-build via EAS), gantikan file APK lama di DockWeb (`public/downloads/` atau asset rilis DockWeb) dengan APK versi terbaru.
   - Perbarui hash SHA-256 dan ukuran file APK di konstanta DockWeb (`SITE.apkSize`, `SITE.apkSha256`, `SITE.apkUrl`).
   - Jangan menyisakan APK versi lama di landing page DockWeb; APK lama langsung digantikan oleh APK versi terbaru.

4. **Deploy & Push Otomatis:**
   - Commit & push perubahan di repository `DockKey`.
   - Commit & push perubahan di repository `DockWeb`.
   - Jika perbaikan hanya pada frontend JS (tanpa perubahan native SDK/permission), publikasikan update via EAS Update:
     ```bash
     APP_VARIANT=production eas update --channel production --environment production --platform android --message "Update Patch <VERSION>: <DESKRIPSI>"
     ```

---

## 2. Riwayat Versi & Patch Log (Version Patch History)

Berikut adalah riwayat patch versi utama dari aplikasi DockKey dan DockWeb:

### Versi 2.5.0 (Rilis Terbaru - UI/UX Refinement & Provider Failover)
- **Mobile (DockKey):**
  - **Dynamic Home:** Tool unggulan (Featured Tool) dipilih secara dinamis berdasarkan frekuensi penggunaan lokal.
  - **Filter Tools Grid:** Tab penyaringan ("Semua", "Aktif", "Segera") dengan visual status yang kontras.
  - **Single Source of Version:** Versi diambil langsung dari metadata native (`Constants.nativeAppVersion` / `nativeBuildVersion`).
  - **Pop-up Update 5 Hari:** Notifikasi pembaruan OTA akan hilang otomatis setelah 5 hari atau setelah pengguna menerapkan update.
  - **Navigasi & Exit Confirm:** Konfirmasi keluar (Exit Dialog) hanya muncul pada halaman utama (root layout) saat tombol Back Android ditekan.
  - **Settings & Privacy:** Restrukturisasi menu (Preferensi, Riwayat, Bantuan, Tentang) dan penambahan Halaman Kebijakan Privasi (`/settings/privacy`).
  - **Media Engine:** Integrasi FastSaver + InterAPI auto-failover untuk YouTube & TikTok.
- **DockWeb:**
  - Redesain editorial dengan skema warna Coral (`#F2705B`), Cream (`#FFF8EC`), dan Burgundy (`#4E0D16`).
  - Katalog tool disesuaikan dengan versi 2.5.0; status Vectorize disesuaikan menjadi *Maintenance / Soon*.
  - Link unduhan APK otomatis mengarah ke rilis APK 2.5.0 terbaru.

### Versi 2.0.0 (Migration Build & EAS Update Setup)
- Integrasi SDK `expo-updates` untuk mendukung OTA (Over-The-Air Update).
- Penambahan channel `production` dan `preview`.
- Perbaikan layout dasar, dukungan tema Gelap/Terang, dan integrasi backend Vercel (`https://dockkeybackend.vercel.app`).

### Versi 1.0.0 (Initial Release)
- Rilis perdana aplikasi mobile DockKey dengan fitur dasar generator dan downloader media.
- Landing page dasar DockWeb.

---

## 3. Instruksi Khusus untuk AI / Developer Agent

Saat pengguna mengatakan:
> *"Lakukan Update Patch ke vX.Y.Z"* atau *"Update ke versi terbaru"*

Agent harus langsung menjalankan tindakan berikut tanpa menunda:

1. **Bump Version:** Update seluruh file konfigurasi versi (`app.json`, `package.json`, `release-notes.ts`, `constants.js`).
2. **Build / OTA:** Jalankan `eas update` untuk patch JS atau `eas build` jika ada perubahan native.
3. **Update DockWeb:** Gantikan data versi & tautan APK lama di DockWeb dengan versi baru `vX.Y.Z`.
4. **Git Push:** Push kedua repo (`DockKey` dan `DockWeb`) dan laporkan statusnya secara ringkas dan lugas dalam Bahasa Indonesia.
