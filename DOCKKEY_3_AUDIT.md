# DockKey 3.0 Beta — Full Technical Audit

- **Tanggal audit:** 2026-12-10
- **Scope:** repository lokal DockKey (`/data/data/com.termux/files/home/DockKey`) + repository DockWeb (`/tmp/opencode/DockWeb`)
- **HEAD DockKey:** `265b006` (2.5.0, build 18)
- **HEAD DockWeb:** `d44a1c1`
- **Mode:** READ-ONLY. Tidak ada source code, konfigurasi, commit, push, deploy, atau OTA yang diubah saat audit.
- **Versi aplikasi saat ini:** 2.5.0 (Expo SDK 56, React Native 0.85.3)

> **Peringatan keamanan:** tiga kredensial live (Vercel, GitHub, EAS) dibagikan di chat dan harus dianggap bocor. **Rotasi/revoke ketiganya sekarang.** Laporan ini tidak memuat nilai token apa pun.

---

## 1. Executive Summary

DockKey 2.5.0 adalah aplikasi **single-tenant, stateless, tanpa akun**. Kemampuan hari ini:

- Android: Expo + React Native (Expo Router, NativeWind, Zustand).
- Backend: Vercel Functions (TypeScript, Zod) tanpa database.
- Integrasi: AM API Service (aktivasi Alight Motion), FastSaver + InterAPI (YouTube/TikTok), Vectorizer.AI (SVG, sedang maintenance).
- Distribusi: APK via DockWeb + OTA EAS (akan dihapus di 3.0).

**Kekuatan yang sudah baik**

- Modul backend rapi (`_lib` pure-core + adapter), validasi Zod `.strict()`, envelope JSON konsisten.
- Rahasia hanya di server; tidak ada key di APK/DockWeb.
- Rate limit per IP (Upstash) + fail-closed; allow-list URL YouTube/TikTok; validasi SVG; scan secret di CI.
- Status tool jujur (aktif / maintenance / segera), tidak memalsukan tombol.
- 35 tes API + typecheck lolos; CI menjalankan typecheck, test, expo-doctor, dan `expo export`.

**Celah kritis untuk 3.0**

1. **Tidak ada database, auth, user, atau entitlement.** Semua endpoint publik; kuota hanya per IP (mudah dilewati).
2. **Tidak ada pembayaran/langganan** dan **tidak ada admin dashboard**.
3. **OTA masih terpasang penuh** (`expo-updates`, 3 store + 4 komponen + `settings/updates`), padahal 3.0 tidak memakai OTA. Sebagian copy UI sudah mengarah ke update lewat web, jadi migrasi setengah jalan.
4. **iOS PWA belum ada**: DockWeb statis tanpa service worker; target "iOS via DockWeb" belum bisa jalan.
5. **Redis tidak memadai** untuk per-user limit; perlu tabel usage + tier.
6. **APK 51,70 MB universal** (arm64 + armv7) dan memuat native lib yang kemungkinan tidak terpakai (`reanimated`, `worklets`).
7. **Provider mengembalikan URL unduhan langsung ke klien**, berisiko sharing/hotlink/biaya.
8. **Drift konfigurasi**: `minSdk/targetSdk/compileSdk` tidak dipin di `app.json`; plugin picker/media-library hilang; dokumen menyebut nilai lama.

**Kesimpulan:** 2.5.0 solid sebagai produk tanpa akun. DockKey 3.0 ± **70% backend greenfield** (DB, auth, kuota, pembayaran, admin, storage, job). Fondasi backend harus dikerjakan lebih dulu sebelum fitur AI/konten.

---

## 2. Current Architecture

```
┌───────────────────────────┐        ┌───────────────────────────┐
│ Android (Expo/RN)         │        │ DockWeb (Vite/React,      │
│ - AM Generator            │        │  statis, docs + download) │
│ - YouTube/TikTok download │        └─────────────┬─────────────┘
│ - Vector IMG→SVG (off)    │                      │
│ - History lokal (Async)   │                      │
│ - OTA EAS (akan dihapus)  │                      │
└─────────────┬─────────────┘                      │
              │ HTTPS JSON (envelope {data,meta})  │
              ▼                                    ▼
        ┌───────────────────────────────────────────────────┐
        │ Vercel Functions (apps/api, TS ESM, Zod)           │
        │  /api/v1/{generate,verify,health,vectorize,        │
        │           media/resolve}                           │
        │  Rate limit: Upstash Redis (per IP)                │
        └───┬───────────────┬───────────────┬───────────────┘
            ▼               ▼               ▼
     AM API Service   FastSaver → InterAPI   Vectorizer.AI
     (aktivasi)       (failover media)       (SVG, maintenance)
```

- **Mobile:** Expo SDK 56.0.24, RN 0.85.3, React 19.2.3, Expo Router 56.2.22, NativeWind 4.2.7, Zustand 5, react-native-svg 15.15.4. 31 file route/komponen/feature.
- **API:** 5 endpoint, `_lib` modular. Tes: 13 suite / 35 tes.
- **Data:** tidak ada database. Device-only: AsyncStorage (history, usage, theme, badge) + SecureStore (consent).
- **Update:** `expo-updates` runtime `appVersion` = 2.5.0, `checkAutomatically: ON_LOAD` + cek foreground 15 menit.
- **CI/CD:** GitHub Actions (`ci.yml`, `eas-build.yml` manual, `bootstrap-deps.yml`).

---

## 3. Repository Structure

```
DockKey/
├── .github/
│   ├── check-secrets.sh              # scan ghp_/vcp_/PAT/private key
│   └── workflows/
│       ├── ci.yml                    # typecheck + test + doctor + expo export
│       ├── eas-build.yml             # manual EAS build + health gate
│       └── bootstrap-deps.yml        # expo install --fix → PR
├── apps/
│   ├── api/                          # Vercel Functions (5 endpoint, 5 test file)
│   └── mobile/                       # Expo app (src/app routes, components, features, lib)
├── packages/contracts/               # TIPE SAJA — TIDAK DIPAKAI (dead)
├── services/                         # KOSONG (bekas media-worker)
├── docs/                             # API, ARCHITECTURE, DEPLOYMENT, OTA, ANDROID, DOCKWEB, BUILDS, PATCH_UPDATE, UI-UX
├── .agents/ .opencode/ AGENTS.md     # tooling agent lokal (untracked)
├── CHANGELOG.md README.md LICENSE package.json
```

Fakta kuantitatif:
- 136 file (di luar `node_modules`, `.git`, `dist`, `.expo`) — 6238 baris TS/TSX (mobile + api + tests + contracts).
- Mobile `src` 409 KB; API 149 KB; asset mobile 172 KB.
- `node_modules` 765 MB; lockfile **965 paket**.
- `services/` berisi 0 file; `packages/contracts` tidak diimpor di mana pun.

---

## 4. Existing Features Status

| Fitur | Status | Bukti / catatan |
|---|---|---|
| Alight Motion Generator | **Aktif** | `generator/[slug].tsx` → `POST /api/v1/generate` & `/verify` (AM API Service). |
| YouTube download | **Aktif** | `tools/youtube.tsx` → `/api/v1/media/resolve` → FastSaver/InterAPI. |
| TikTok download | **Aktif** | `tools/tiktok.tsx`, `MediaDownloader.tsx`. |
| Instagram | **Segera** | `/tools/instagram` halaman informatif; tidak ada unduhan. |
| Vector IMG → SVG | **Maintenance** | `VECTORIZE_MAINTENANCE=true` → endpoint balas 503. |
| Image → XML | **Segera/maintenance** | Catalog `soon`. |
| TikTok → Preset AM | **Segera** | Catalog `soon`, belum ada implementasi. |
| Document Compressor | **Segera** | Catalog `soon`. |
| Riwayat (local) | **Aktif** | AsyncStorage `dockkey-history-v1`, maks 100 item. |
| Settings (tema, privasi, FAQ, support, feedback) | **Aktif** | Tema dari warna RN `Appearance`/NativeWind; support via QR/donate. |
| Update (OTA) | **Aktif** | `use-update-checker` + popup; copy `settings/updates` sudah menyebut update lewat web. |
| Auth / akun | **Tidak ada** | Tidak ada login. |
| Cloud sync | **Tidak ada** | Data hanya lokal. |
| Subscription / pembayaran | **Tidak ada** | — |
| Admin dashboard | **Tidak ada** | — |
| Per-user quota | **Tidak ada** | Hanya rate limit per IP. |
| Storage / upload | **Tidak ada** | Tidak ada file server. |

---

## 5. Backend & Database Audit

**Endpoint** (envelope `{ data, meta }` / `{ error: { code, message } }`):

| Endpoint | Method | Rate limit | maxDuration | Upstream |
|---|---|---|---|---|
| `/api/v1/generate` | POST | 5/menit (default) | 30 s | AM API `/api/send-link` |
| `/api/v1/verify` | POST | 5/menit | 30 s | AM API `/api/verify-link` |
| `/api/v1/health` | GET | — | 30 s | — |
| `/api/v1/vectorize` | POST | 4/menit | 60 s | Vectorizer.AI (maintenance) |
| `/api/v1/media/resolve` | POST | 10/menit | **300 s** | FastSaver → InterAPI |

**Provider & fallback:**
- AM API: header `x-api-key`; tidak mengembalikan session token provider ke klien.
- Media: FastSaver primer → InterAPI failover pada 402/429/5xx/timeout/`shouldFailover`/"insufficient credits". URL hasil provider (`download_url`, `music_url`) **diteruskan ke klien**.
- Vectorizer: Basic Auth; timeout 60 s; `decodeImagePayload` batas default 4 MB.

**Database:** **tidak ada.** Tidak ada Postgres/Neon, ORM, migrasi, tabel user/session/subscription/usage/job/audit.
**Storage:** tidak ada (tidak ada Blob/S3). Hasil SVG/media hanya dikembalikan/diunduh saat itu.
**Queue/Job:** tidak ada. Pekerjaan berat berjalan sinkron di Function.

**Env (contoh, tanpa nilai):** `AM_API_KEY`, `AM_API_BASE_URL`, `UPSTASH_REDIS_REST_URL/TOKEN`, `FASTSAVER_API_KEY`, `INTERAPI_API_KEY`, `VECTORIZER_API_ID/SECRET`, `VECTORIZE_MAINTENANCE`, `DOCKKEY_ALLOWED_ORIGINS`.

**Gap 3.0:** `users`, `sessions`, `subscriptions`, `entitlements`, `usage_events`, `usage_counters`, `payments`, `admin_users/roles`, `jobs`, `files`, `audit_logs`, `release_manifest`.

---

## 6. Security Audit

**Sudah baik**
- Rahasia hanya di server (Vercel/EAS), tidak di APK/DockWeb.
- Validasi Zod `.strict()`; allow-list host YouTube/TikTok; tolak credential/port/HTTP.
- CORS allow-list origin (`DOCKKEY_ALLOWED_ORIGINS`), tanpa wildcard; rate limit fail-closed (503 bila Redis error).
- `sanitizeWorkerInfo` menyempitkan respons provider; SVG divalidasi bukan HTML.
- `check-secrets.sh` mencegah `.env`/keystore/token ter-commit.
- Release build tanpa cleartext (HTTPS), tidak ada `MANAGE_EXTERNAL_STORAGE`.

**Risiko (prioritas)**

| # | Risiko | Dampak | Rekomendasi |
|---|---|---|---|
| S1 | Token Vercel/GitHub/EAS dibagikan di chat | Kritis | Rotasi/revoke segera; pakai GitHub Actions secrets/EAS secrets. |
| S2 | URL unduhan provider diberikan ke klien | Sedang | Proxy melalui endpoint bertanda tangan (signed URL) atau CDN + expiry. |
| S3 | Tanpa auth → kuota per IP saja | Tinggi | Auth + quota per user/tier (3.0). |
| S4 | Body base64 hingga 4,5 MB | Sedang | Kompres/limit di klien, streaming, validasi dimensi, atau Storage upload. |
| S5 | `AndroidManifest` default `allowBackup` | Sedang | Set `android.allowBackup=false` + `dataExtractionRules`. |
| S6 | Tanpa certificate pinning | Rendah | Opsional; pertimbangkan untuk API produksi. |
| S7 | Health membocorkan flag konfigurasi | Rendah | Terima (hanya boolean), atau batasi detail. |
| S8 | CORS `connect-src https://*.vercel.app` di DockWeb | Rendah | Perketat ke origin API spesifik bila pakai domain kustom. |
| S9 | Admin (masa depan) tanpa RBAC/CSRF/audit | Tinggi | Sesi httpOnly + CSRF + RBAC + audit log + rate limit. |
| S10 | Pembayaran (masa depan) | Tinggi | Verifikasi signature webhook DOKU, idempotency, replay protection. |
| S11 | `.vercel/.env.production.local` (OIDC token) di working dir | Rendah | Sudah gitignored; pastikan tidak pernah ter-commit; rotasi bila ragu. |

---

## 7. Performance Audit

**Metrik terukur**

| Item | Nilai |
|---|---|
| APK build 18 | **51.700.477 byte** (51,70 MB), 1268 entri, ~61,87 MB uncompressed |
| ABI | `arm64-v8a` + `armeabi-v7a` (universal, satu APK) |
| JS bundle Android | **4.444.103 byte** (4,44 MB, non-Hermes) |
| Source map | 13,6 MB (tidak dikirim) |
| `node_modules` | 765 MB |
| Ukuran source mobile | 409 KB |

**Native lib terbesar (arm64):** `libreactnative.so` 6,76 MB; `libhermesvm.so` 2,46 MB; `libappmodules.so` 1,50 MB; `libexpo-modules-core.so` 1,46 MB; **`libreanimated.so` 1,38 MB**; `libc++_shared.so` 1,29 MB; `libreact_codegen_rnscreens.so` 1,20 MB; **`libworklets.so` 1,05 MB**; `libreact_codegen_rnsvg.so` 0,79 MB; `libzstd-kmp.so` 0,73 MB.

**Analisis**
- **Cold start:** splash dipegang ±620 ms + hidrasi Zustand + cek OTA (`ON_LOAD` + foreground) + `ConsentGate`. Menghapus OTA dan menunda cek versi ke background akan memperbaiki start.
- **Warm start:** `AppState` listener cek OTA tiap foreground (throttle 15 menit) — akan diganti cek versi web.
- **RAM:** vektorisasi memuat base64 (4 MB → string ±5,3 MB) + decode + SVG; risiko di perangkat 2 GB / armv7. Media di-stream ke file cache (baik). Progres unduhan `setState` per chunk → pertimbangkan throttle.
- **Render:** tidak ada list besar; `history` maks 100. Zustand selector sudah granular. `MediaDownloader` re-render per progres.
- **API:** provider latency mendominasi (chain 2 × 60 s); mobile timeout media 180 s; tidak ada cache; health tanpa rate limit.
- **Bottleneck backend:** pemrosesan sinkron, tanpa queue/DB; cold start Functions; Upstash untuk rate limit.

**Rekomendasi:** ABI split atau AAB, hapus native lib tak terpakai, Hermes bytecode (build dari CI x86_64), turunkan gambar lebih awal, throttle progres, pindahkan kerja berat ke queue/container, tambah cache health.

---

## 8. Dependency Audit

**Dipakai**
`expo`, `expo-router`, `expo-constants`, `expo-file-system`, `expo-clipboard`, `expo-image-picker`, `expo-image-manipulator`, `expo-media-library`, `expo-sharing`, `expo-splash-screen`, `expo-status-bar`, `expo-secure-store`, `nativewind`, `tailwindcss`, `react`, `react-native`, `react-native-safe-area-context`, `react-native-screens`, `react-native-svg`, `zustand`, `@react-native-async-storage/async-storage`, `lucide-react-native`.

**Kemungkinan tidak terpakai / perlu verifikasi**
| Paket | Catatan |
|---|---|
| `react-native-reanimated` | Tidak ada import; mengirim `libreanimated.so` (±1,38 MB arm64). |
| `react-native-worklets` | Peer reanimated; `libworklets.so` (±1,05 MB). |
| `expo-font` | Tidak ada import langsung. |
| `expo-asset` | Tidak ada import langsung. |
| `expo-system-ui` | Tidak ada import langsung. |
| `expo-linking` | Dipakai `settings/updates` (Linking) — tapi `Linking` dari RN, bukan harus `expo-linking`; cek dependensi router. |
| `expo-updates` | **Akan dihapus di 3.0.** |

**Utang dependency**
- Lockfile 965 paket; dedupe/`npm ls` audit belum dijalankan di CI.
- Belum ada paket 3.0: auth, DB/ORM, migrasi, payments, admin, PWA, queue, observability.
- `packages/contracts` tidak dipakai — hapus atau jadikan satu sumber tipe bersama.

---

## 9. EAS & Release Audit

**`app.json` (mobile)**
- `version: 2.5.0`, `versionCode: 7` (remote source → EAS jadi 18), `runtimeVersion: { policy: appVersion }`.
- `updates.checkAutomatically: ON_LOAD`, `fallbackToCacheTimeout: 0` (**OTA aktif**).
- `plugins`: `expo-router`, `expo-secure-store`, `expo-build-properties` (hanya Proguard+shrink), `expo-splash-screen`.
  - **Hilang:** plugin `expo-image-picker` dan `expo-media-library` (pesan izin kustom tidak terdefinisi).
- **Tidak dipin:** `minSdkVersion`, `targetSdkVersion`, `compileSdkVersion` (docs menyebut 24/35/36 — belum dijamin di config).
- **Tidak ada:** `intentFilters`/`assetLinks` (screenshot "6 link terverifikasi" kemungkinan milik aplikasi Alight Motion, bukan DockKey).

**`eas.json`**
- Profil `development`, `preview`, `production`, plus `preview-x86_64` di riwayat. Kini profile `preview`/`production` memakai `-PreactNativeArchitectures=arm64-v8a,armeabi-v7a` (universal).
- `appVersionSource: "remote"`, `autoIncrement: true`; `channel` masih ada (harus dihapus bersama OTA).

**CI/CD**
- `ci.yml`: lockfile wajib, secret scan, `npm ci`, typecheck, test, `expo-doctor@1.20.0` (dipin karena advisory Hermes V1 SDK 56), `expo export` (non-bytecode).
- `eas-build.yml`: manual (`workflow_dispatch`), validasi lockfile/token/variabel, health gate ke `API_BASE_URL`, build APK, verifikasi URL artefak. **Tidak** mengunggah ke DockWeb, **tidak** memvalidasi SHA/versionCode/signature, **tidak** membuat release.
- Tidak ada workflow deploy DockWeb (Vercel auto-build dari Git).

**Gap rilis 3.0**
- Signing key management, reproducibility, SBOM, validasi APK, distribusi otomatis, manifest rilis terpusat.
- OTA harus dihapus: `expo-updates`, `channel`/`updates` config, 3 store (`update-prompt-store`, `update-badge-store`, `release-history-store`), 4+ komponen (`UpdateBanner`, `UpdatePrompt`, `use-update-checker`, `use-update-status`, `use-recent-update-badge`), `settings/updates`, `docs/OTA.md`.
- Ganti dengan **cek versi web** (GET manifest rilis dari API/DockWeb) + arahkan unduh APK.

---

## 10. DockWeb Integration Audit

Path: `/tmp/opencode/DockWeb` (repo `RielAkuonza99/DockWeb`, HEAD `d44a1c1`, clean).

| Area | Temuan |
|---|---|
| Stack | Vite 5 + React 18 + Tailwind 3 + lucide-react; hash router manual; 22 file `src`. |
| Versi | `SITE.version 2.5.0`, `apkVersion 2.5.0`, `apkBuild 18`, `apkFile DockKey-v2.5.0.apk`, `apkSize 51,70 MB`, `apkBytes 51700477`, `sha256 f6433847…31c79`. |
| APK | `assets/source/dockkey.apk` = **51.700.477 byte**, SHA `f6433847…31c79` ✅ cocok. |
| Hosting | Vercel (project `dockweb`, org `team_rHufoV91FLC4vZ0ikKdIZNSK`); `vercel.json` header keamanan + CSP; auto-build via Git. |
| PWA | `public/manifest.json` ada (`display: standalone`), **tidak ada service worker** → belum PWA installable/offline. |
| SEO | meta/OG/Twitter + JSON-LD (WebSite, SoftwareApplication, FAQPage) dengan placeholder `__SITE_*`; `og-image.png` 92.612 byte. |
| API | `src/lib/api.js` masih menunjuk `/api/v1/media/resolve` & `/api/v1/vectorize`, tetapi hanya dipakai komponen mati. |
| Deploy | Tanpa GitHub Actions; deploy = push ke `main` → Vercel. |

**Bug & kekurangan**
1. 🔴 `constants.js` membaca `process.env.VITE_APP_*` (undefined di browser) → override runtime tidak pernah sampai client; hanya injeksi `index.html` sisi Node yang jalan. Harus `import.meta.env`/define.
2. Dead code: `components/tools/MediaTool.jsx`, `VectorizeTool.jsx` tidak diimpor.
3. Produksi tanpa `Content-Disposition` untuk APK → tersimpan sebagai `dockkey.apk`.
4. `manifest.json` mendeklarasikan `icon-maskable-512.png` `512x512`, file asli 614×614.
5. `package.json` version `2.0.0` (kosmetik) vs katalog 2.5.0.
6. Tidak ada workflow validasi APK sebelum publish.

**Rencana otomatis `EAS build → validasi → DockWeb`**
1. GitHub Actions (manual/tag) → `eas build --json`.
2. Validasi: `versionCode` naik, `SHA-256` dihitung, ukuran, package `com.dockkey.app`, signature cocok dengan cert lama, scan malware dasar, `apksigner verify` di runner.
3. Unggah APK ke penyimpanan rilis (Vercel Blob / release asset) + update `releases.json`/DB (`version, build, size, sha256, url, releaseNotes, minSdk`).
4. Trigger redeploy DockWeb (API hook) dengan `VITE_APP_*` yang benar, atau ambil metadata dari `releases.json` saat build.
5. Jangan menyisakan APK lama di landing; simpan hanya rilis terbaru + tautan arsip opsional.

---

## 11. Missing Features (kompatibilitas 3.0)

| # | Fitur | Status kini | Kelayakan | Risiko utama | Perkiraan |
|---|---|---|---|---|---|
| 1 | Instagram Downloader | Belum | Sulit (API resmi terbatas) | ToS/kepatuhan, bypass | Tinggi; tunda / hanya akun sendiri |
| 2 | TikTok → AM Preset | Belum | Sedang–Sulit | Reverse-engineering format preset | Tinggi |
| 3 | Document Converter (PDF/DOCX/TXT/MD) | Belum | Sedang | Butuh worker/LibreOffice; PII | Sedang, butuh container/queue |
| 4 | Image → SVG | Maintenance | Sedang | Biaya kredit Vectorizer | Sedang |
| 5 | Image → Android VectorDrawable XML | Belum | **Mudah–Sedang** (lokal/server) | Kualitas vektor | Rendah–sedang |
| 6 | Android Storage Cleaner | Belum | Sedang | Scoped storage, izin | Sedang |
| 7 | Music Search & Download | Belum | Sulit | **Lisensi/hak cipta** | Tinggi; butuh API berlisensi |
| 8 | Finance Tracker offline-first + sync | Belum | Sedang–Sulit | Enkripsi PII, konflik sync | Tinggi, butuh SQLite + sync |
| 9 | Remove Background AI | Belum | Sedang | Biaya, akurasi | Sedang (API pihak ketiga) |
| 10 | HD Image Enhancer | Belum | Sedang | Biaya GPU, ukuran | Sedang |
| 11 | Google OAuth | Belum | Sedang | PKCE, deep link, token store | Fondasi |
| 12 | Payment Subscription (DOKU) | Belum | Sedang | Webhook, idempotency, refund | Fondasi |
| 13 | Admin Dashboard | Belum | Sedang | RBAC, audit, keamanan | Fondasi |
| 14 | Per-tool API limits | Sebagian (per IP) | Sedang | Butuh auth + tier | Fondasi |

Catatan kepatuhan: fitur 1, 2, dan 7 berisiko hukum/ToS tinggi. Rekomendasi: **jangan** rilis tanpa jalur resmi/berlisensi. Fitur 5, 6, 4 relatif aman sebagai gelombang awal.

---

## 12. Technical Risks

| # | Risiko | Prob. | Dampak | Mitigasi |
|---|---|---|---|---|
| R1 | Menghapus OTA memutus alur update lama | Tinggi | Tinggi | Ganti dengan cek versi web + banner unduh APK; pertahankan fallback. |
| R2 | iOS PWA bentrok dengan SOP "DockWeb hanya docs/download" | Tinggi | Tinggi | Pisahkan permukaan: situs marketing vs `app.dockkey.web.id` (PWA). Perlu keputusan. |
| R3 | Ketergantungan provider media (ToS/biaya/quota) | Tinggi | Sedang | Failover, monitor kuota, kontrak, cache. |
| R4 | URL provider bocor ke klien | Sedang | Sedang | Signed proxy. |
| R5 | Tanpa auth → tidak bisa kuota/pembayaran | Pasti | Tinggi | Kerjakan auth + kuota lebih dulu. |
| R6 | Data keuangan sensitif | Sedang | Tinggi | Enkripsi at-rest, minimisasi, hak hapus. |
| R7 | Limit Vercel untuk konversi dok/AI | Sedang | Sedang | Worker/container + queue. |
| R8 | APK besar + perangkat low-end | Sedang | Sedang | ABI split/AAB, hapus lib tak terpakai. |
| R9 | Drift konfigurasi (SDK tidak dipin, plugin hilang) | Sedang | Sedang | Pin versi; tambah plugin; tes CI. |
| R10 | Kredensial bocor (chat) | Tinggi | Kritis | Rotasi segera; simpan di secrets. |
| R11 | Dokumen stale (ANDROID/DEPLOYMENT) | Tinggi | Rendah | Selaraskan saat 3.0. |

---

## 13. Recommended Architecture DockKey 3.0

**Struktur monorepo (usulan)**
```
apps/mobile      Expo + RN (Android)
apps/web         DockWeb marketing + PWA iOS (service worker)
apps/admin       Next.js App Router (Vercel) — RBAC
apps/api         Vercel Functions (v2 API)
packages/db      Drizzle schema + migrasi (Neon)
packages/contracts  Tipe bersama (dipakai mobile+web+admin)
packages/ui      (opsional) komponen bersama
```

**Database (terpusat + lokal)**
- **Neon Postgres** + **Drizzle ORM**; migrasi ter-version; connection pooling (Neon serverless driver).
- **Lokal:** `expo-sqlite` + Drizzle untuk mode offline-first (mis. Finance Tracker).
- **Sync:** server-authoritative, kolom `updated_at`/`deleted_at` (tombstone), antrian perubahan lokal, resolusi konflik per-entitas (last-write-wins untuk sebagian, manual untuk finansial), idempotency key.

**Authentication**
- **Google OAuth** via **Better Auth** (adapter Drizzle + Neon) — mendukung RN (deep link) dan Next.js (admin). PKCE + state; sesi di `expo-secure-store` (mobile) dan cookie httpOnly (web/admin). Peran: `user`, `admin`, `support`.

**Payment (DOKU) — Subscription Support**
- DOKU Checkout (hosted) untuk langganan; tabel `plans`, `subscriptions`, `payments`, `payment_events`.
- Webhook `/api/webhooks/doku`: verifikasi signature (HMAC-SHA256), idempotency, replay protection, retry; reconciliation job.
- Entitlement per user → menggerakkan kuota tool & fitur premium.

**Per-tool API limits**
- Tabel `usage_counters` (user_id, tool, periode) + `usage_events`; tier (`free`, `pro`, dst) di `plans`.
- Hot path: Upstash untuk limiter cepat + Postgres untuk sumber kebenaran; balas 429 + `Retry-After` + sisa kuota.

**Storage & pekerjaan berat**
- **Vercel Blob (private)** untuk hasil generate (SVG, dokumen, gambar) dengan **signed URL** ber-expiry.
- Kerja berat (document converter, remove-bg, upscale) di **Vercel Queues / Daemons** atau container worker (bukan Function sinkron). Provider AI: Photoroom/remove.bg/Replicate (server-side).

**Release (tanpa OTA)**
- EAS build → GitHub Actions validasi → upload APK ke Blob/release asset → update `releases` (DB/JSON) → deploy DockWeb.
- Mobile: cek `GET /api/v1/releases/latest?platform=android&versionCode=` → tampilkan banner unduh bila ada versi baru; hapus `expo-updates`.

**PWA iOS**
- Aplikasi web installable di `app.dockkey.web.id` (Workbox service worker, offline shell, share target). Situs `www` tetap marketing/download. Perlu keputusan produk untuk memisahkan dua permukaan ini.

**Observability & keamanan**
- Vercel logs/metrics + custom metrics + Sentry; audit log admin; CSP ketat; rate limit; validasi ketat; rotating secrets; least privilege.

---

## 14. Prioritized Development Roadmap

| Fase | Fokus | Durasi | Ketergantungan |
|---|---|---|---|
| **P0** | Rotasi token; keputusan PWA vs SOP; pin SDK (min/target/compile, plugin izin); rencana hapus OTA; perbaikan bug DockWeb (`import.meta.env`, Content-Disposition, ikon, hapus dead code) | 1 minggu | — |
| **P1** | Fondasi backend: Neon + Drizzle + migrasi; Better Auth (Google); tabel users/roles; API v2; skema kuota; kerangka admin | 3–4 minggu | P0 |
| **P2** | Mobile: login, sesi, profil; entitlement; per-tool limits; hapus OTA → cek versi web; banner unduh APK | 3–4 minggu | P1 |
| **P3** | DOKU: checkout, webhook, subscription, gating fitur; admin billing & pengguna | 3–4 minggu | P1 |
| **P4a** | Fitur rendah risiko: Image→VectorDrawable XML, Storage Cleaner, Document Converter (worker) | 3–4 minggu | P1/P3 |
| **P4b** | Fitur AI: Remove Background, HD Enhancer (provider + kuota) | 3–4 minggu | P3 |
| **P4c** | Fitur berisiko tinggi: Instagram (hanya jalur resmi), TikTok→Preset, Music (berlisensi) | Evaluasi dulu | Kepatuhan |
| **P5** | PWA iOS, otomasi rilis EAS→validasi→DockWeb, hardening, observability, beta | 4–6 minggu | P1–P4 |

**Urutan implementasi yang disarankan (ringkas):**
`rotasi token → keputusan PWA → pin config & bersih-bersih DockWeb → Neon+Drizzle → Auth Google → kuota per user → hapus OTA + cek versi web → DOKU → admin → fitur rendah risiko → AI → fitur berisiko tinggi → PWA iOS + otomasi rilis`.

---

## Lampiran A — Immediate P0 Checklist

- [ ] Rotasi/revoke token Vercel, GitHub, EAS yang dibagikan.
- [ ] Putuskan cakupan PWA iOS vs SOP "DockWeb docs-only".
- [ ] Pin `minSdkVersion/targetSdkVersion/compileSdkVersion` + tambah plugin `expo-image-picker` & `expo-media-library`.
- [ ] Rencanakan penghapusan OTA (dependensi, config, store, komponen, docs).
- [ ] Perbaiki DockWeb: `import.meta.env`, `Content-Disposition`, ikon maskable, hapus komponen tool mati.
- [ ] Set `android.allowBackup=false` + `dataExtractionRules`.
- [ ] Proxy signed URL untuk unduhan media.
- [ ] Hapus `packages/contracts` yang tak terpakai atau jadikan tipe bersama.
- [ ] Tentukan skema DB v1 (users, auth, plans, subscriptions, usage, releases, audit).

## Lampiran B — Catatan Metodologi

Audit dilakukan tanpa mengubah source, konfigurasi, atau menjalankan build/deploy/OTA. Angka APK/bundle diambil dari artefak build 18 dan `apps/mobile/dist` yang sudah ada. Perilaku runtime perangkat (cold/warm start, RAM) bersifat inferensial karena tidak ada perangkat/ADB di environment ini.
