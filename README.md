# DockKey 2.0.0

**Tool kecil, kerja lebih ringan.** DockKey adalah aplikasi Android ringan dari **RillKU** yang menyatukan tool praktis dalam satu tempat: aktivasi Alight Motion lewat email, serta deretan tool lain yang sedang disiapkan untuk rilis mendatang.

Dikembangkan oleh **Riel Akuonza** di bawah identitas **RillKU**.

---

## 1. Project Overview

DockKey adalah aplikasi Android berbasis Expo dan React Native yang menyediakan alur aktivasi Alight Motion melalui email verifikasi dan magic link. Pengguna memasukkan alamat email, menerima tautan verifikasi dari email, lalu menyalin kembali magic link ke aplikasi untuk diproses oleh backend. DockKey tidak meminta password email, tidak menyimpan API key penyedia layanan di dalam APK, dan tidak menampilkan token sesi dari penyedia layanan kepada pengguna.

Aplikasi ini dirancang sebagai produk source-available (bukan open-source permisif) dengan identitas visual RillKU: permukaan near-black, satu aksen kuning sinyal, sudut membulat, dan tipografi bersih.

## 2. Key Features

Fitur yang benar-benar tersedia dalam DockKey 2.0.0:

| Fitur | Deskripsi |
|-------|-----------|
| **Navigasi 3 Tab** | Beranda, Tools, dan Pengaturan lewat bottom navigation; filter kategori memakai underline tab |
| **Alight Motion Generator** | Alur aktivasi dua langkah: kirim email verifikasi, lalu tempel magic link HTTPS untuk diproses |
| **Sistem Popup Global** | Dialog konfirmasi, sukses, error, peringatan, dan informasi yang digunakan ulang di seluruh aplikasi |
| **Tema Aplikasi** | Pilihan tema Terang, Gelap, atau Ikuti Sistem (default Gelap); disimpan secara lokal di perangkat |
| **Riwayat Lokal** | Riwayat aktivitas generator disimpan di perangkat (maksimal 100 entri), dapat dihapus kapan saja |
| **Halaman Segera Hadir** | Katalog tool yang akan datang (Media Downloader, Konversi, Preset, Dokumen) tanpa output palsu |
| **Splash Screen** | Identitas DockKey + RillKU dengan transisi ringan, tanpa animasi berat |
| **Support & Donate** | Tautan ke halaman donasi resmi pengembang |

Tool yang tersedia dalam kategori "Segera Hadir" (belum aktif): Media Downloader (TikTok video/audio, YouTube video/audio, Instagram), Vector IMG → SVG, TikTok URL → Preset Alight Motion, Image → XML Generator, dan Document Compressor (PDF/DOCX/TXT/MD).

## 3. Application Architecture

DockKey terdiri dari tiga komponen utama:

```text
Expo Android APK (apps/mobile)
    |
    | HTTPS /api/v1/generate, /api/v1/verify
    v
Vercel Serverless Functions (apps/api)
    |-- Validasi request dengan Zod
    |-- Rate limit berbasis IP (Upstash Redis)
    |-- Adapter penyedia layanan (header x-api-key)
    |-- Kredensial tersimpan di environment server
    |
    v
AM API Service
    |-- Kirim email verifikasi
    |-- Verifikasi magic link
    |-- Token sesi penyedia layanan dibuang oleh DockKey, tidak dikirim ke APK
```

### Detail komponen

- **Mobile (`apps/mobile`):** Expo Router dengan stack dan bottom navigation tiga tujuan. Semua layar diatur di `src/app/`, komponen UI di `src/components/`, dan logika state di `src/features/`.
- **Backend (`apps/api`):** Vercel Functions dengan rute `/api/v1/generate` dan `/api/v1/verify`. Rate limit menggunakan Upstash Redis; tanpa Upstash di produksi, API gagal tertutup (fail closed).
- **Kontrak bersama (`packages/contracts`):** Tipe TypeScript yang dibagikan antara mobile dan backend.
- **Dokumentasi (`docs/`):** Catatan arsitektur, API, deployment, desain, dan instalasi.

## 4. Technology Stack

Teknologi yang benar-benar digunakan dalam DockKey 2.0.0:

| Kategori | Teknologi | Versi |
|----------|-----------|-------|
| Framework mobile | Expo | SDK 56 |
| UI library | React Native | 0.85.3 |
| Bahasa | TypeScript | 6.0.3 (mobile), 5.9.0 (API) |
| Styling | NativeWind (Tailwind CSS) | 4.2.7 |
| Navigasi | Expo Router | ~56.2.22 |
| Manajemen state | Zustand | 5.0.0 |
| Penyimpanan lokal | @react-native-async-storage/async-storage | 2.2.0 |
| Ikon | lucide-react-native | ^0.468.0 |
| SVG | react-native-svg | 15.15.4 |
| Backend | Vercel Functions | Node.js |
| Rate limit | @upstash/ratelimit + @upstash/redis | Terbaru |
| Validasi | Zod | ^4.1.0 |
| Build APK | EAS Build | Terbaru |

## 5. Project Structure

```text
dockkey/
├── .github/
│   ├── check-secrets.sh              # Pemeriksaan kebocoran rahasia saat CI
│   └── workflows/
│       ├── bootstrap-deps.yml         # Align dependensi Expo SDK 56
│       ├── ci.yml                     # Typecheck, tes, expo-doctor, export Android
│       └── eas-build.yml              # Build APK melalui EAS
├── LICENSE                            # Lisensi kustom Riel Akuonza / RillKU
├── README.md                          # Dokumentasi utama (file ini)
├── package.json                       # Monorepo root (workspaces)
├── package-lock.json                  # Lockfile untuk instalasi deterministik
├── .npmrc                             # Konfigurasi npm (legacy-peer-deps, save-exact)
├── .gitignore                         # Menyimpan node_modules, .env, build artifacts, dll.
├── CLAUDE_HANDOFF.md                  # Catatan handoff proyek
├── apps/
│   ├── mobile/
│   │   ├── app.json                   # Konfigurasi Expo dan EAS
│   │   ├── eas.json                   # Profil build EAS
│   │   ├── metro.config.js            # Konfigurasi Metro dengan fallback NativeWind
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── tailwind.config.js
│   │   ├── global.css
│   │   ├── nativewind-env.d.ts
│   │   ├── .env.example               # Template variabel environment mobile
│   │   ├── assets/                    # Ikon, splash, logo, maskot, avatar
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── _layout.tsx        # Root layout + splash + DialogHost
│   │   │   │   ├── (tabs)/            # Home, Tools, Settings
│   │   │   │   ├── generator/[slug].tsx
│   │   │   │   ├── history.tsx
│   │   │   │   ├── coming-soon/[slug].tsx
│   │   │   │   └── settings/          # Tema, FAQ, Feedback, Tentang, Dukungan
│   │   │   ├── components/            # UI dasar, popup, navigasi, branding
│   │   │   ├── features/              # Katalog tool, riwayat
│   │   │   ├── lib/                   # Klien API
│   │   │   └── theme/                 # Token warna, penyimpanan tema
│   │   └── node_modules/
│   └── api/
│       ├── api/
│       │   ├── _lib/                  # Konfigurasi, handler, rate limit, adapter penyedia
│       │   └── v1/                    # generate.ts, verify.ts, health.ts
│       ├── tests/                     # Uji unit backend (17 tes)
│       ├── package.json
│       ├── tsconfig.json
│       ├── vercel.json                # Konfigurasi Vercel (outputDirectory: public)
│       └── .env.example               # Template variabel environment backend
├── packages/
│   └── contracts/
│       ├── package.json
│       └── src/index.ts               # Tipe API bersama
└── docs/
    ├── API.md                         # Referensi endpoint API
    ├── ARCHITECTURE.md                # Arsitektur sistem
    ├── BUILDS.md                      # Registry build dan update OTA
    ├── DEPLOYMENT.md                  # Panduan deployment
    ├── DESIGN_SYSTEM.md               # Sistem desain dan branding
    ├── INSTALLATION.md                # Panduan instalasi dan self-hosting
    └── OTA.md                         # Panduan EAS Update dan rollback
```

## 6. Installation Guide

### Persyaratan sistem

- Node.js 20.19 atau lebih baru
- npm dengan dukungan workspaces
- Akun Expo dan EAS CLI (untuk build APK)
- Akun Vercel (untuk deployment backend)
- API key AM API Service (khusus operator backend)
- Upstash Redis REST database (untuk rate limit produksi)

### Instalasi dependensi

```bash
# Dari root repository
npm install
```

Pastikan `package-lock.json` tersedia untuk instalasi deterministik. Jika belum tersedia, jalankan workflow **Bootstrap dependencies** di GitHub Actions.

## 7. Environment Variables

### Mobile (`apps/mobile/.env.example`)

```bash
# Hanya URL backend publik. Jangan pernah menaruh secret di EXPO_PUBLIC_*.
EXPO_PUBLIC_API_BASE_URL=https://your-dockkey-backend.vercel.app
```

Salin `.env.example` menjadi `.env` dan isi dengan URL backend Anda. Nilai ini ditanam saat build APK melalui EAS. Backend wajib menggunakan HTTPS; HTTP hanya ditoleransi untuk host lokal saat development.

### Backend (`apps/api/.env.example`)

```bash
APP_MODE=central          # central | selfhost

# Kredensial penyedia layanan (server-side only, tidak pernah masuk APK)
AM_API_KEY=
AM_API_BASE_URL=https://am-api-service.vercel.app
AM_API_TIMEOUT_MS=20000

# Rate limit produksi (Upstash Redis REST). Wajib di produksi.
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
RATE_LIMIT_REQUESTS=5
RATE_LIMIT_WINDOW_SECONDS=60

# Opsional: origin browser yang diizinkan oleh CORS (aplikasi native tidak perlu).
DOCKKEY_ALLOWED_ORIGINS=
```

Perhatikan:
- `AM_API_KEY` hanya boleh diisi di environment server (Vercel Project Settings), tidak di git, tidak di Expo.
- `UPSTASH_*` wajib di produksi. Tanpa konfigurasi ini, backend menolak permintaan (fail closed).
- `DOCKKEY_ALLOWED_ORIGINS` hanya diperlukan jika ada klien web; aplikasi native tidak menggunakannya.

## 8. Development Guide

### Menjalankan backend secara lokal

```bash
cd apps/api
cp .env.example .env
# Isi AM_API_KEY dan Upstash sesuai kebutuhan pengujian
npx vercel dev
```

### Menjalankan aplikasi mobile

```bash
cd apps/mobile
cp .env.example .env
# Set EXPO_PUBLIC_API_BASE_URL ke URL backend yang dapat dijangkau perangkat
npx expo start
```

Untuk perangkat Android fisik, jangan gunakan `localhost` sebagai host API. Gunakan IP LAN komputer atau URL HTTPS backend yang sudah dideploy.

### Struktur alur generator

Pengguna memasukkan email → sistem mengirim email verifikasi → pengguna menyalin magic link dari email → magic link ditempel kembali di DockKey → diproses oleh backend. DockKey tidak menyimpan atau menampilkan token sesi penyedia layanan.

## 9. Testing

Berikut perintah pengujian yang dapat diverifikasi berdasarkan hasil audit sebelumnya:

```bash
# Typecheck seluruh workspaces (mobile + API)
npm run typecheck

# Uji unit backend (handler dan adapter penyedia)
npm test

# Pemeriksaan kompatibilitas Expo (SDK 56, Hermes V1)
cd apps/mobile && npx expo-doctor@1.20.0

# Ekspor bundle Android untuk validasi build
cd apps/mobile && npx expo export --platform android
```

**Hasil audit teknis sebelumnya (dari laporan audit yang dilakukan):**

| Pemeriksaan | Hasil |
|-------------|-------|
| Status audit | PASSED |
| Typecheck mobile | Exit 0 |
| Typecheck API | Exit 0 |
| Uji unit backend | 17/17 passed |
| Total ukuran aset | Sekitar 164 KB |
| Ukuran APK final | 34 MB |
| Navigasi aplikasi | 3 tab |
| Kebocoran kredensial | Tidak ditemukan di kode sumber yang diperiksa |
| Build ID APK | 3696cda1-5309-4349-a0ea-7dbbfd03bd54 |

Angka di atas berasal dari laporan audit teknis yang telah dilakukan sebelumnya. Pengujian ulang tidak dilakukan sebagai bagian dari tugas ini.

Area yang perlu diuji sebelum rilis produksi: navigasi tiga tab, semua popup (konfirmasi, sukses, error, peringatan, informasi), alur generator (kirim email, magic link valid/tidak valid, timeout), tema terang/gelap, penghapusan riwayat, pembukaan halaman Segera Hadir, dan build APK di perangkat Android.

## 10. Build & Release

### Build APK produksi

```bash
cd apps/mobile

# Inisialisasi atau tautkan proyek EAS
npx eas-cli init

# Setel URL backend sebagai environment variabel EAS
npx eas-cli env:create --name EXPO_PUBLIC_API_BASE_URL \
  --value https://YOUR-BACKEND.vercel.app --environment production --visibility plaintext

# Build APK produksi
npx eas-cli build --platform android --profile production
```

Profil produksi di `eas.json` dikonfigurasi untuk:
- Output APK (`android.buildType = apk`)
- Arsitektur arm64-only (`-PreactNativeArchitectures=arm64-v8a`)
- R8/minify dan shrink resources melalui `expo-build-properties`

Jangan menaruh `AM_API_KEY` di Expo atau variabel `EXPO_PUBLIC_*`. Hanya URL backend publik yang termasuk dalam build mobile.

### OTA Update (EAS Update)

DockKey memakai EAS Update untuk mengirim perubahan frontend tanpa membuat APK baru. Panduan lengkap, termasuk troubleshooting dan prosedur rollback, ada di [docs/OTA.md](docs/OTA.md). Artefak build dan update uji tercatat di [docs/BUILDS.md](docs/BUILDS.md).

**Penting:** APK lama (versionCode ≤ 5) belum memuat `expo-updates`. Diperlukan satu **migration build** sebelum OTA bisa digunakan.

Channel dan runtime:

| Channel | Profil build | Package Android | Runtime |
|---------|--------------|-----------------|---------|
| `production` | `production` | `com.dockkey.app` | `2.0.0` |
| `preview` | `preview` | `com.dockkey.app.preview` | `2.0.0` |
| `development` | `development` | `com.dockkey.app.preview` | `2.0.0` |

`runtimeVersion` memakai policy `appVersion`, sehingga runtime mengikuti `expo.version`. Perubahan JS/aset cukup dikirim lewat OTA. Perubahan native (modul, izin, SDK, ikon, splash, `applicationId`) wajib bump `version` dan build APK baru.

`EXPO_PUBLIC_*` di-inline ke bundle JS saat publish, jadi perubahan nilainya bisa dikirim lewat OTA. Pengecualian: jika nilai itu dipakai untuk konfigurasi native (misalnya `applicationId` atau plugin di `app.config.js`), build APK baru tetap diperlukan. Jangan pernah menaruh secret di `EXPO_PUBLIC_*`.

Deploy OTA:

```bash
cd apps/mobile

# Pengguna umum
APP_VARIANT=production eas update --channel production --environment production --platform android --message "fix: perbaikan tampilan generator"

# Pengujian
APP_VARIANT=preview eas update --channel preview --environment preview --platform android --message "test: banner pembaruan"
```

`APP_VARIANT` membuat `app.config.js` memakai identitas yang sesuai (production atau preview). Channel tetap ditentukan oleh flag `--channel`.

Jika publish dijalankan dari Termux/ARM dan `hermesc` crash dengan `SIGILL`, tambahkan `--no-bytecode` (bundle JS biasa tetap didukung `expo-updates`) untuk pengujian. Untuk production, publish dari CI/mesin x86_64 agar bundle tetap memakai Hermes bytecode dan startup lebih cepat.

Rollback:

```bash
eas update:list --branch production --platform android --limit 10
eas update:rollback <GROUP_ID> --platform android --message "Rollback ke versi stabil" --non-interactive
```

Build migration (sekali):

```bash
cd apps/mobile
eas build --profile preview --platform android
eas build --profile production --platform android
```

Aplikasi mengecek update saat dibuka dan saat kembali ke foreground (jeda minimal 15 menit), mengunduh di latar belakang, lalu menampilkan banner non-modal. Reload hanya terjadi setelah pengguna menekan **Terapkan** dan menyetujui konfirmasi. Status lengkap ada di **Pengaturan → Pembaruan**. Backend tetap dideploy terpisah ke Vercel; deploy backend yang backward-compatible lebih dulu, lalu publikasikan OTA.

## 11. Deployment Guide

### Deployment backend ke Vercel

1. Push repositori ke GitHub.
2. Impor repositori ke Vercel.
3. Setel **Root Directory** proyek Vercel ke `apps/api`.
4. Tambahkan variabel environment dari `apps/api/.env.example` di Project Settings Vercel:
   - `AM_API_KEY`
   - `AM_API_BASE_URL`
   - `AM_API_TIMEOUT_MS`
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   - `RATE_LIMIT_REQUESTS`
   - `RATE_LIMIT_WINDOW_SECONDS`
   - `APP_MODE` (`central` untuk resmi, `selfhost` untuk deployment sendiri)
5. Buat database Upstash Redis dan konfigurasikan REST URL/token.
6. Deploy dan periksa kesehatan backend di `GET /api/v1/health`.

### Catatan operasional backend

- Tidak ada *keep-alive* buatan atau ping berkala.
- Tidak ada cron atau panggilan terjadwal yang tidak perlu.
- *Cold start* ditangani dengan inisialisasi lazy: koneksi Redis dan konfigurasi dibuat saat pertama kali dibutuhkan.
- Health check ringan: hanya membaca boolean konfigurasi, tidak memanggil layanan eksternal.
- Tidak ada penyimpanan payload: email dan magic link tidak ditulis ke database atau log aplikasi.
- Log monitoring mengikuti platform hosting dan bersifat sementara. Jika operator menambahkan log eksternal, retensi harus dibatasi maksimum 12 jam dengan pembersihan otomatis; isi payload sensitif tidak boleh dicatat.

## 12. Security

### Penanganan kredensial

- Kredensial penyedia layanan hanya tersimpan di environment server (Vercel), tidak pernah dimasukkan ke APK atau repositori publik.
- Semua komunikasi aplikasi ke backend menggunakan HTTPS.
- Rate limit berbasis IP menggunakan Upstash Redis; API gagal tertutup jika penyimpanan tidak tersedia.
- Backend tidak menyimpan email, magic link, atau token sesi penyedia layanan.
- Riwayat aktivitas hanya disimpan lokal di perangkat pengguna dan dapat dihapus kapan saja.
- Pesan error yang ditampilkan kepada pengguna dibuat generik untuk tidak membocorkan detail infrastruktur.
- Magic link bersifat sensitif; aplikasi memberi peringatan kepada pengguna untuk tidak membagikannya.

### Pencegahan kebocoran rahasia

Workflow CI memeriksa secara otomatis:
- File `.env` yang tidak sengaja di-commit (kecuali `.env.example`)
- File signing material (`.keystore`, `.jks`, `.p8`, `.p12`, `.mobileprovision`)
- Pola token GitHub (`ghp_`, `github_pat_`), AWS Access Key (`AKIA`), dan private key PEM

Jika menemukan masalah keamanan, laporkan secara privat ke pengembang, bukan melalui issue publik yang memuat data sensitif.

## 13. Audit Report

Ringkasan hasil audit DockKey 2.0.0 (berdasarkan laporan audit teknis sebelumnya):

| Aspek | Status | Detail |
|-------|--------|--------|
| Status audit | **PASSED** | Semua komponen utama telah diperiksa |
| Typecheck mobile | Exit 0 | `tsc --noEmit` lolos |
| Typecheck API | Exit 0 | `tsc --noEmit` lolos |
| Uji unit backend | 17/17 passed | Handler, adapter penyedia, rate limit |
| Ukuran aset total | ~164 KB | Ikon, splash, logo, maskot, avatar dioptimalkan |
| Ukuran APK final | 34 MB | arm64-only, R8/minify, shrink resources |
| Navigasi | 3 tab | Beranda, Tools, Pengaturan (bottom nav) |
| Kebocoran kredensial | Tidak ditemukan | Tidak ada secret di kode sumber yang diperiksa |
| Build APK | Selesai | Build ID: `3696cda1-5309-4349-a0ea-7dbbfd03bd54` |

Catatan: Angka di atas berasal dari laporan audit teknis yang dilakukan sebelumnya. Pengujian ulang tidak dilakukan sebagai bagian dari tugas dokumentasi ini.

## 14. Known Limitations

- **SDK 56 Hermes V1 advisory:** Expo SDK 56 menggunakan Hermes V1 versi yang memiliki masalah memori dikenal. Perbaikan tersedia di Expo SDK 57 / React Native 0.86.2, tetapi peningkatan SDK dilakukan terpisah setelah seluruh tool 2.0 stabil. CI menggunakan `expo-doctor@1.20.0` agar advisory upstream tidak memblokir pemeriksaan kompatibilitas lainnya.
- **AM API Service API key:** Harus diklaim secara manual melalui saluran WhatsApp penyedia layanan dan diatur di Vercel Project Settings sebelum generator dapat berfungsi di produksi.
- **Upstash Redis wajib di produksi:** Tanpa Upstash, backend menolak semua permintaan di lingkungan produksi (fail closed).
- **Build APK memerlukan EAS:** Tidak ada opsi build APK lokal tanpa EAS CLI dan akun Expo.
- **OTA hanya untuk JS/aset:** Perubahan native seperti modul baru, izin, SDK, ikon, splash, dan `applicationId` tetap memerlukan APK baru.
- **APK lama belum mendukung OTA:** Build dengan versionCode ≤ 5 belum memuat `expo-updates`; pengguna perlu memasang APK migration satu kali.
- **Semua tool "Segera Hadir" belum aktif:** Hanya Alight Motion Generator yang tersedia untuk digunakan saat ini.
- **Aplikasi hanya Android:** Tidak ada build iOS dalam konfigurasi saat ini.

## 15. License

DockKey adalah proyek **source-available**, bukan open-source permisif.

DockKey **boleh digunakan** untuk keperluan pribadi. Menjual ulang, mendistribusikan secara komersial, atau memaketkan DockKey ke produk lain memerlukan izin tertulis dari pengembang. Hanya pengembang dan pihak yang diberi izin tertulis yang boleh menjual atau mendistribusikan DockKey secara komersial. Karya turunan tidak boleh dipakai untuk menghindari ketentuan ini.

Teks lengkap lisensi tersedia di [LICENSE](LICENSE).

© 2026 Riel Akuonza / RillKU. Seluruh hak dilindungi.
