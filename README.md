# DockKey 2.0.0

**Tool kecil, kerja lebih ringan.** DockKey adalah aplikasi Android ringan dari **RillKU** yang menyatukan tool praktis dalam satu tempat: aktivasi Alight Motion lewat email, dan deretan tool lain yang sedang disiapkan.

Dikembangkan oleh **Riel Akuonza** di bawah identitas **RillKU**.

---

## Identitas

| | |
|---|---|
| Nama aplikasi | DockKey |
| Versi | 2.0.0 |
| Pengembang | Riel Akuonza |
| Studio / brand | RillKU |
| Platform | Android (Expo / React Native) |
| Backend | Vercel Functions |
| Lisensi | Source-available, bukan open-source permisif — lihat [LICENSE](LICENSE) |

Warna utama DockKey adalah coral hangat dengan latar krem, dipadukan burgundy, hijau, biru, dan amber. Karakter visualnya membulat, bersih, dan tidak berlebihan.

## Fitur

### Navigasi tiga tab

Tidak ada bottom navigation. DockKey memakai navigasi atas yang ringkas:

- **Home** — sapaan, identitas DockKey, highlight Alight Motion Generator, dan Support & Donate.
- **Tools** — seluruh tool dikelompokkan per kategori; tool aktif membuka layar kerjanya, tool lain diberi label **Segera Hadir**.
- **Settings** (ikon gear) — tema, riwayat, FAQ, feedback, dukungan, dan informasi aplikasi.

### Tool yang aktif

- **Alight Motion Generator** — alur dua langkah: kirim email verifikasi, lalu tempel magic link HTTPS dari email untuk diproses. DockKey tidak meminta password email dan tidak menampilkan token sesi layanan.

### Segera hadir

Tool berikut sudah terdaftar di katalog, tetapi **belum aktif** dan tidak menampilkan hasil palsu:

- Media Downloader: TikTok video, TikTok audio, YouTube video, YouTube audio, Instagram.
- Vector IMG → SVG.
- TikTok URL → Preset Alight Motion.
- Image → XML Generator.
- Document Compressor: PDF, DOCX, TXT, MD.

Setiap tool baru cukup ditambahkan ke `apps/mobile/src/features/tools/catalog.ts`; halaman Segera Hadir akan otomatis memakai datanya.

### Pengalaman aplikasi

- Splash screen dengan identitas DockKey + RillKU, transisi ringan tanpa animasi berat.
- Sistem popup global: info, sukses, peringatan, error, konfirmasi, dan konfirmasi tindakan destruktif.
- Tema terang, gelap, atau mengikuti sistem; pilihan disimpan di perangkat.
- Riwayat aktivitas lokal (maksimal 100 entri) yang bisa dihapus kapan saja.
- Penanganan error jaringan yang ramah, status loading, dan pencegahan permintaan ganda.

## Instalasi

Kebutuhan:

- Node.js 20.19 atau lebih baru
- npm dengan dukungan workspaces
- Akun Expo + EAS CLI untuk build APK
- Akun Vercel untuk backend
- API key AM API Service (khusus operator backend)
- Upstash Redis REST untuk rate limit produksi

```bash
npm install
```

Jalankan backend lokal:

```bash
cd apps/api
cp .env.example .env
npx vercel dev
```

Jalankan aplikasi:

```bash
cd apps/mobile
cp .env.example .env
npx expo start
```

Untuk perangkat Android fisik, jangan memakai `localhost` sebagai host API. Gunakan IP LAN komputer atau URL HTTPS backend yang sudah dideploy.

## Struktur repositori

```text
apps/mobile/                 Aplikasi Expo Router + konfigurasi EAS
  src/app/(tabs)/            Home, Tools, Settings
  src/app/settings/          Tema, FAQ, Feedback, Tentang, Dukungan
  src/app/generator/         Alur Alight Motion Generator
  src/app/coming-soon/       Halaman informasi tool yang belum aktif
  src/features/tools/        Katalog tool (mudah ditambah)
  src/components/feedback/   Sistem popup global
  src/components/ui/         Komponen dasar (Card, Button, ToolCard, dll.)
  src/theme/                 Token warna, radius, dan penyimpanan tema
apps/api/api/                Vercel serverless functions
packages/contracts/          Kontrak API bersama
docs/                        Catatan arsitektur, API, deployment, desain
```

## Konfigurasi environment

### Mobile (`apps/mobile/.env`)

```bash
# Hanya URL backend publik. Jangan pernah menaruh secret di EXPO_PUBLIC_*.
EXPO_PUBLIC_API_BASE_URL=https://your-dockkey-backend.vercel.app
```

Nilai ini ditanam saat build. Backend wajib HTTPS; HTTP hanya ditoleransi untuk host lokal saat mode development.

### Backend (`apps/api/.env`)

```bash
APP_MODE=central
AM_API_KEY=
AM_API_BASE_URL=https://am-api-service.vercel.app
AM_API_TIMEOUT_MS=20000
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
RATE_LIMIT_REQUESTS=5
RATE_LIMIT_WINDOW_SECONDS=60
DOCKKEY_ALLOWED_ORIGINS=
```

- `AM_API_KEY` hanya boleh ada di environment server.
- `UPSTASH_*` wajib di produksi. Tanpa itu backend menolak permintaan (fail closed).
- `DOCKKEY_ALLOWED_ORIGINS` hanya diperlukan jika ada klien web; aplikasi native tidak membutuhkannya.

## Backend dan deployment

Deploy `apps/api` sebagai proyek Vercel dengan **Root Directory** `apps/api`, lalu isi environment di Project Settings. Health check ringan tersedia di:

```text
GET /api/v1/health
```

Endpoint aplikasi:

```text
POST /api/v1/generate   { "email": "user@example.com" }
POST /api/v1/verify     { "email": "user@example.com", "magicLink": "https://..." }
```

Keduanya mengembalikan status aman dan pesan singkat; token sesi dari layanan aktivasi dibuang di server.

### Catatan operasional

- **Tanpa keep-alive buatan.** Tidak ada ping berkala untuk menjaga function tetap hangat.
- **Tanpa cron atau scheduled call yang tidak perlu.** Function hanya berjalan saat ada permintaan pengguna atau health check.
- **Cold start** ditangani dengan inisialisasi lazy: koneksi Redis dan konfigurasi dibuat saat pertama dibutuhkan, bukan saat modul dimuat.
- **Health check ringan.** Hanya membaca boolean konfigurasi; tidak memanggil layanan eksternal.
- **Tanpa penyimpanan payload.** Email dan magic link tidak ditulis ke database atau log aplikasi.
- **Log monitoring.** DockKey tidak menyimpan log aplikasi sendiri. Log runtime mengikuti platform hosting dan bersifat sementara. Jika operator menambahkan log eksternal, retensi harus dibatasi maksimum 12 jam dengan pembersihan otomatis, dan isi payload sensitif tidak boleh dicatat.

## Build APK

```bash
cd apps/mobile
npx eas-cli init
npx eas-cli env:create --name EXPO_PUBLIC_API_BASE_URL \
  --value https://YOUR-BACKEND.vercel.app --environment production --visibility plaintext
npx eas-cli build --platform android --profile production
```

Profil produksi menghasilkan APK arm64 dengan R8/minify dan shrink resources untuk menekan ukuran unduhan. Jangan menaruh `AM_API_KEY` di Expo atau variabel `EXPO_PUBLIC_*`.

## Pengujian

```bash
npm run check                 # typecheck + unit test backend
cd apps/mobile && npx tsc --noEmit
cd apps/mobile && npx expo-doctor@1.20.0
cd apps/mobile && npx expo export --platform android
```

> **Catatan kompatibilitas:** Expo SDK 56 memakai Hermes V1 `250829098.0.10`, yang memiliki advisory memori dari React Native. Perbaikannya tersedia di SDK 57 / RN 0.86.2. CI memakai `expo-doctor@1.20.0` agar advisory upstream ini tidak memblokir pemeriksaan kompatibilitas lain; peningkatan SDK akan dilakukan terpisah setelah seluruh tool 2.0 stabil.

Yang perlu diuji sebelum rilis: navigasi tiga tab, semua popup, alur generator (kirim email, magic link valid/tidak valid, timeout), tema terang/gelap, hapus riwayat, pembukaan halaman Segera Hadir, serta build APK di perangkat Android.

## Keamanan dan privasi

- Kredensial layanan hanya ada di environment server dan tidak pernah masuk APK.
- Semua komunikasi aplikasi ke backend memakai HTTPS.
- Rate limit berbasis IP memakai Upstash Redis dan gagal tertutup jika penyimpanan tidak tersedia.
- Backend tidak menyimpan email, magic link, atau token sesi.
- Riwayat aktivitas hanya tersimpan lokal di perangkat dan dapat dihapus pengguna.
- Magic link bersifat sensitif; aplikasi mengingatkan pengguna untuk tidak membagikannya.
- Pesan error ke pengguna dibuat generik agar detail infrastruktur tidak terbuka.

Temukan masalah keamanan? Laporkan secara privat ke pengembang, bukan lewat issue publik yang memuat data sensitif.

## Lisensi

DockKey **boleh digunakan** untuk keperluan pribadi. Menjual ulang, mendistribusikan secara komersial, atau memaketkan DockKey ke produk lain memerlukan izin tertulis dari pengembang. Hanya pengembang dan pihak yang diberi izin tertulis yang boleh menjual atau mendistribusikan DockKey secara komersial. Karya turunan tidak boleh dipakai untuk menghindari ketentuan ini.

DockKey adalah proyek **source-available**, bukan open-source permisif. Teks lengkap ada di [LICENSE](LICENSE).

© 2026 Riel Akuonza / RillKU. Seluruh hak dilindungi.
