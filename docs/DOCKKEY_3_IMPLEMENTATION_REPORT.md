# DockKey 3.0 — Implementation Report

- **Tanggal:** 2026-12-12
- **Backend produksi:** `https://dockkeybackend.vercel.app` (live, versi `3.0.0`)
- **Web produksi:** `https://www.dockkey.web.id` (utama) dan `https://support.dockkey.web.id` — project Vercel `dockkey-web`, folder `web/`
- **Halaman admin:** `https://www.dockkey.web.id/admin` (juga `/#/admin`)
- **Fokus sesi terakhir:** admin Email OTP, hosting APK DBbyte, API rilis, pipeline rilis, folder `web/`, integrasi DOKU.

---

## 1. Fitur selesai

### Fondasi mobile (Phase 1B)
- **OTA dihapus total** (`expo-updates`, config `updates`/`runtimeVersion`/`channel`, 9 file OTA).
- **Pembaruan lewat backend/DockWeb**: `features/releases/*`, banner `ReleaseNotice`, halaman Pembaruan.
- Manifest rilis sekarang dibaca dari **`GET /api/v2/releases/latest`** (fallback `EXPO_PUBLIC_RELEASE_URL`), dan URL unduhan diambil dari metadata backend (`url`), dengan fallback ke aset DockWeb.

### Remove Background (Phase 1C)
- Rantai **Cutout Labs → useknockout** dengan failover hanya pada kuota/5xx/timeout/jaringan.
- Endpoint `POST /api/v1/remove-bg` (rate limit 6/menit, maks 3 MB) + tool mobile **Hapus Latar (AI)**.

### Admin authentication (Email OTP) — `apps/api`
- **Better Auth 1.7.30** + plugin `emailOTP`, `admin`, `bearer`, adapter Drizzle.
- Handler `/api/auth/*` (`api/auth/handler.ts`).
- Endpoint `POST /api/v1/admin/otp`:
  - hanya email di **`ADMIN_EMAILS`** (default `rielakuonza3@gmail.com`) yang menerima OTP;
  - respons seragam untuk email lain (tidak membocorkan allow-list);
  - rate limit per IP (3/menit) + rate limit Better Auth.
- OTP: 6 digit, **kedaluwarsa 300 detik**, maksimal **3 percobaan**, disimpan **hashed**.
- Email dikirim via **Resend HTTP API** (`RESEND_API_KEY`, `RESEND_FROM`); kegagalan dikembalikan sebagai error 502, bukan diklaim sukses.
- Bootstrap role: saat user admin pertama dibuat lewat OTP, `databaseHooks.user.create` memberi role `admin`. Endpoint admin memerlukan **role admin + email allow-list**.
- Session cookie `HttpOnly; Secure; SameSite=None` (dibutuhkan dashboard di domain DockWeb), umur 7 hari.
- **Login Google TIDAK dipakai** untuk admin; Google OAuth hanya opsional untuk web, bukan aplikasi Android.

### Hosting APK (DBbyte) — `apps/api`
- Klien `api/_lib/storage.ts` untuk `https://api.dbbyte.com` (`Authorization: Bearer`), upload `multipart/form-data`, batas **100 MB**, overwrite eksplisit, hapus semua versi.
- Endpoint publik unduhan **`GET /api/v2/releases/download/{file}`** mem-stream APK dari DBbyte tanpa mengekspos API key (atau memakai CDN publik bila `DBBYTE_PUBLIC_BASE_URL` diisi).
- API key DBbyte hanya di environment server-side.

### API rilis
- `POST /api/v2/releases` — mendaftarkan metadata setelah APK ada di penyimpanan; **memverifikasi ukuran + SHA-256** objek tersimpan sebelum rilis dipublikasikan. Otorisasi: sesi admin atau `Authorization: Bearer <RELEASE_PUBLISH_TOKEN>` (CI).
- `GET /api/v2/releases/latest` — manifest publik (kompatibel dengan klien mobile/DockWeb).
- `GET /api/v2/admin/releases` — riwayat rilis (admin).

### Pipeline rilis
- `scripts/release.mjs`: validasi APK (ZIP/manifest/dex/SHA-256/ABI) → upload DBbyte → registrasi metadata → **verifikasi URL unduhan** (HTTP 200, ukuran, SHA) → publish.
- `.github/workflows/release.yml`: manual atau tag `release-v*` → EAS build → validasi → upload → metadata → publish. Tidak ada metadata yang dipublikasikan sebelum upload berhasil dan URL tervalidasi.

### Deployment (Vercel)
- Backend project `dockkey_backend` (root `apps/api`) → `https://dockkeybackend.vercel.app` live.
- Web project `dockkey-web` (root `web/`, Vercel Git RielAkuonza99/DockKey) → `https://www.dockkey.web.id` live. Domain apex `dockkey.web.id` dialihkan 308 ke `www`; `support.dockkey.web.id` tetap aktif untuk email Resend.
- Halaman admin dapat diakses lewat path `/admin` (rewrite SPA) maupun `/#/admin`. Sebelumnya `www.dockkey.web.id` masih diarahkan ke project lama sehingga `/admin` 404 — sudah diperbaiki dengan memindahkan domain ke project `dockkey-web` dan menambahkan rewrite.
- Database Neon dimigrasi (13 tabel), plans `free` & `pro` di-seed.

### Web (`web/`)
- DockWeb dipindahkan ke dalam repo DockKey sebagai folder `web/`.
- Halaman admin **`/admin`** dan **`#/admin`**: login email OTP, dashboard riwayat rilis **dan riwayat pembayaran** (total lunas, jumlah menunggu, daftar transaksi per pengguna). API client memakai cookie sesi (`credentials: "include"`), tanpa secret di frontend.
- Halaman **`/langganan`**: login email OTP untuk pengguna umum, katalog paket dari backend, tombol checkout DOKU (menampilkan status "pembayaran sedang disiapkan" saat kredensial belum ada), dan riwayat pembayaran pengguna.
- APK tidak lagi disimpan di repo web; tombol unduh diarahkan ke aset yang dipublikasikan lewat pipeline (`/api/v2/releases/latest`).

### Pembayaran (DOKU) — siap produksi
- `api/_lib/doku.ts`: signature DOKU Checkout (`Digest` SHA-256 base64 + HMAC-SHA256), verifikasi notifikasi, pemetaan status.
- `POST /api/v2/payments/checkout` (user login) → membuat checkout DOKU + catatan `pending`.
- `POST /api/v2/payments/notify` → verifikasi signature, **idempoten** (`payment_events.eventKey` unik), update pembayaran/subscription, audit log.
- `GET /api/v2/me/subscription` → status langganan + riwayat pembayaran.
- `GET /api/v2/me/payments` → riwayat pembayaran pengguna (50 terbaru).
- `GET /api/v2/plans` (publik, via rewrite ke router pembayaran) → katalog paket aktif.
- `GET /api/v2/admin/payments` → riwayat pembayaran semua pengguna + total pendapatan (admin).
- **Frontend pembayaran:** halaman `/langganan` di web dan layar **Langganan** di aplikasi Android (login email OTP, pilih paket, buka checkout DOKU, riwayat pembayaran). Dashboard admin menampilkan tabel pembayaran.
- Selama kredensial DOKU kosong, endpoint menjawab **503** (bukan sukses palsu). UI menampilkan pesan "pembayaran sedang disiapkan". Setelah akun merchant aktif, cukup isi `DOKU_CLIENT_ID`/`DOKU_SECRET_KEY`.

---

## 2. Fitur belum selesai
- **Music Module** — SELESAI: pencarian, trending, pemutaran, dan unduhan lagu memakai katalog resmi Audius (`/api/v1/music`).
- **Media Downloader APIPedia + FastSaver** — integrasi belum ditulis (kode lama masih memakai InterAPI).
- **Image & Document Processing (iLoveAPI)** — integrasi belum ditulis.
- **HD Image Enhancer / Upscale** — ditunda.
- **Per-user quota** untuk tool AI, dan pembayaran **live** (menunggu pendaftaran DOKU).
- **Uji end-to-end OTP** (email sungguhan) dan uji unduh APK dari DBbyte di perangkat.

---

## 3. Provider yang berhasil diintegrasikan
| Provider | Kegunaan | Endpoint terverifikasi | Status |
|---|---|---|---|
| Cutout Labs (`CUOUTLABS_API`) | Remove BG primer | `POST https://api.cutoutlabs.com/v1.0/removebg` (`X-Api-Key`) | **Terintegrasi** |
| useknockout (`USEKNOCKOUT_API`) | Remove BG fallback | `POST https://useknockout--api.modal.run/remove` (Bearer) | **Terintegrasi** |
| DBbyte (`DBBYTE_API`) | Hosting APK | `https://api.dbbyte.com/storage/{slug}/upload` (Bearer, maks 100 MB) | **Terintegrasi** |
| Resend (`REESEND_EMAIL`) | Email OTP | `POST https://api.resend.com/emails` | **Terintegrasi** |
| DOKU (`DOKU_*`) | Pembayaran | Checkout HMAC-SHA256 + notifikasi | **Siap, menunggu kredensial** |

---

## 4. Provider yang belum tersedia dokumentasinya / belum selesai
| Provider | Kegunaan | Temuan | Status |
|---|---|---|---|
| APIPedia (`APIPEDIA_API`) | Downloader + Remove BG | `https://api.apipedia.id/v1`; `/dl/{platform}/info|fetch`; `/vision/background/remove` | Aktif (primary media) |
| FastSaver (`FASTSEVER_API`) | Downloader | `https://api.fastsaver.io/v1`; `/fetch`, `/youtube/info`, `/youtube/download` | Aktif (failover media) |
| iLoveAPI (`ILOVE_ID`/`ILOVE_TOKEN`) | Image & Document | Auth `public_key`, tool `compress`/`pdfjpg`/`imagepdf` | Aktif |
| CloudConvert (`CLOUDCONVERT_API`) | Document | `optimize` + `convert` (PDF↔Office) | Aktif |
| Audius (`AUDIUS_MUSIC_API`/`AUDIUS_BEARER_TOKEN`) | Musik | `https://api.audius.co/v1` search/trending/stream | Aktif |

Catatan kepatuhan: InterAPI tetap ada sebagai failover terakhir downloader. `AUDIUS_*` dipakai untuk tool Musik, dan `CLOUDCONVERT_API` menangani konversi dokumen.

---

## 5. Environment yang dibutuhkan
Nilai secret tidak ditampilkan di laporan ini.

| Variabel | Status | Catatan |
|---|---|---|
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | Tersedia | Neon. Wajib untuk auth/rilis/pembayaran. |
| `BETTER_AUTH_SECRET` | Tersedia | Wajib. |
| `BETTER_AUTH_URL` | **Perlu dikoreksi** | Harus `https://dockkeybackend.vercel.app` (tanpa `/apps/api/`). |
| `DOCKKEY_APP_ORIGIN` | Tersedia | `https://support.dockkey.web.id` (subdomain yang sudah punya DNS). |
| `DOCKKEY_ALLOWED_ORIGINS` | **Perlu diisi** | `https://support.dockkey.web.id` agar CORS + cookie admin bekerja. |
| `ADMIN_EMAILS` | Default | `rielakuonza3@gmail.com`. |
| `RESEND_API_KEY` | Tersedia (nama lama `REESEND_EMAIL`) | Kirim dengan nama baru. Verifikasi subdomain `support.dockkey.web.id` di Resend. |
| `RESEND_FROM` | **Perlu diisi** | `DockKey <no-reply@support.dockkey.web.id>` (setelah subdomain diverifikasi). Resend menolak pengirim Gmail. |
| `DBBYTE_API_KEY` | Tersedia (nama lama `DBBYTE_API`) | API key valid (diuji `/health`). |
| `DBBYTE_BUCKET` | **Dibuat** | Bucket `dockkey` (us-east-1, CDN) sudah dibuat; APK build 20 tersimpan. |
| `DBBYTE_PUBLIC_BASE_URL` | Opsional | Kosong = unduh via proxy backend. |
| `RELEASE_PUBLISH_TOKEN` | **Dibuat** | Token acak sudah diset di Vercel env produksi (disimpan lokal `/tmp/opencode/release-token.txt`). |
| `DOKU_CLIENT_ID`, `DOKU_SECRET_KEY` | Belum | Diisi setelah pendaftaran DOKU selesai; endpoint checkout/notify sudah siap dan menjawab 503. |
| `GOOGLE_CLIENT_ID`/`SECRET` | Tidak dipakai admin | Hanya opsional web. |
| `VERCEL_TOKEN`, `GH_TOKEN`, `EXPO_TOKEN` | Tersedia | Rotasi karena pernah dibagikan. |
| `DOCKWEB_TOKEN` | Kosong | Tidak lagi dibutuhkan pipeline baru (DockWeb ada di repo DockKey). |
| `NEON_API_KEY` | Tidak dipakai runtime | Opsional. |

---

## 6. Error dan kendala
1. **Domain addendum salah ketik** (`dockkey_backend.vercel.app` dengan underscore) → `DEPLOYMENT_NOT_FOUND`. Domain yang benar dan aktif: **`dockkeybackend.vercel.app`**.
2. **Backend produksi masih versi lama** (`2.5.0`): belum memuat remove-bg, auth, rilis, dan pembayaran. Perlu redeploy setelah merge.
3. **`/api/v2/status` di produksi mengembalikan 500** (`FUNCTION_INVOCATION_FAILED`) pada deployment lama.
4. **Repo DockWeb terpisah sudah tidak diperlukan**; folder `web/` sekarang di repo DockKey. Project Vercel web perlu diarahkan ke `web/`.
5. **`hermesc` crash (SIGILL)** di host ini; validasi bundle memakai `expo export --no-bytecode`.
6. Uji perangkat Android asli belum bisa dilakukan (tidak ada adb di environment).

---

## 7. Hasil testing
- `npm run typecheck` (api, mobile, db) — lolos.
- `npm test` (API) — **68 tes lolos** (sebelumnya 46; +22 tes rilis, DOKU, email/OTP).
- `npx expo export --platform android --no-bytecode` — lolos.
- `web/ npm run build` — lolos.
- DBbyte `/health` dengan API key pengguna — `200 ok` (diuji read-only).
- Domain backend `dockkeybackend.vercel.app/api/v1/health` — `200 ok`.
- **Sudah diuji di produksi:** health (database/auth/email/storage aktif), `/api/v2/releases/latest`, CORS lintas domain `https://www.dockkey.web.id` + `https://support.dockkey.web.id` (preflight 204 + `Access-Control-Allow-Origin` benar), endpoint auth `/api/auth/*` multi-segmen, endpoint pembayaran (401 tanpa sesi; 503 `PAYMENTS_DISABLED` tanpa kredensial DOKU), katalog `/api/v2/plans`.
- **Email OTP terverifikasi:** domain `support.dockkey.web.id` **verified** di Resend dan email benar-benar **delivered** (dicek lewat Resend API: subjek "Kode masuk DockKey" / "Kode masuk admin DockKey", 3 email terkirim & delivered pada 12 Des 2026).
- **Rilis build 20 TERPUBLIKASI** (riwayat): APK 50,11 MB, SHA-256 `9c358474…`.
- **Rilis build 21 TERPUBLIKASI** (rilis aktif): APK 50,13 MB, SHA-256 `fc2c2a91…`, URL `https://dockkeybackend.vercel.app/api/v2/releases/download/DockKey-v2.5.0-build21.apk` — manifest live, unduhan diverifikasi (HTTP 200 + ukuran + SHA cocok) dan tersimpan di bucket DBbyte `dockkey`. Build 21 memuat halaman Langganan di aplikasi.
- **Sudah diperbaiki:** `https://www.dockkey.web.id/admin` sekarang 200 (sebelumnya 404 karena domain masih di project lama) dan `/langganan` tersedia.
- **Belum diuji:** notifikasi DOKU nyata (menunggu kredensial merchant). Login admin end-to-end di perangkat pengguna bisa diuji sekarang karena OTP sudah terkirim; sesi lintas domain sudah diverifikasi lewat preflight CORS.

---

## 8. File yang diubah (ringkas)
- **API baru:** `_lib/auth.ts`, `_lib/email.ts`, `_lib/session.ts`, `_lib/storage.ts`, `_lib/release.ts`, `_lib/releases-store.ts`, `_lib/doku.ts`; `api/auth/handler.ts`, `api/v1/admin/otp.ts`, `api/v2/releases/{index,latest}.ts`, `api/v2/releases/download/[file].ts`, `api/v2/admin/releases.ts`, `api/v2/payments/{checkout,notify}.ts`, `api/v2/me/subscription.ts`.
- **API diubah:** `_lib/config.ts`, `_lib/http.ts`, `_lib/handler.ts`, `api/v1/health.ts`, `vercel.json`, `.env.example`, `package.json`.
- **Tes baru:** `tests/release.test.ts`, `tests/doku.test.ts`, `tests/email.test.ts`.
- **Mobile:** `features/releases/release-client.ts` (manifest backend + URL unduhan dari metadata).
- **Scripts:** `scripts/release.mjs` (upload DBbyte → metadata → verifikasi → publish).
- **CI:** `.github/workflows/release.yml`.
- **Web:** seluruh DockWeb dipindah ke `web/`, plus `src/pages/AdminLogin.jsx`, `AdminDashboard.jsx`, `AdminPage.jsx`, `src/utils/api.js`, `vite.config.js`, `vercel.json`, `README.md`.
- **Dokumen:** file ini, `docs/API.md`.

---

## 9. Risiko keamanan
- Token Vercel/GitHub/EAS dan `BETTER_AUTH_SECRET` pernah dibagikan di chat → **rotasi**.
- API key DBbyte, Resend, DOKU, dan provider AI hanya boleh berada di environment server-side; jangan pernah di `VITE_*`.
- OTP: 6 digit, 5 menit, 3 percobaan, hashed, rate-limited. Endpoint admin tetap dibatasi `ADMIN_EMAILS`; endpoint OTP pengguna umum dibatasi 3 permintaan/menit per IP.
- Dashboard admin bergantung pada `SameSite=None` + CORS allow-list; pastikan `DOCKKEY_ALLOWED_ORIGINS` tepat.
- APK diunduh dari penyimpanan pihak ketiga; manifest menyertakan SHA-256 agar pengguna bisa memverifikasi.
- Notifikasi DOKU diverifikasi dengan signature; event idempoten.
- `mandatory` update bisa memaksa pengguna; gunakan hati-hati.

---

## 10. Langkah lanjutan
1. Uji login admin di `https://www.dockkey.web.id/admin` dengan email `rielakuonza3@gmail.com` (OTP sudah terkirim via Resend).
2. Setelah DOKU aktif: isi kredensial, uji checkout sandbox → produksi, lalu aktifkan per-user quota.
3. Integrasi APIPedia/FastSaver (media), iLoveAPI (image/document), Music Module setelah endpoint resmi tersedia.
4. Untuk iOS: butuh Apple Developer Program + credentials EAS; konfigurasi `ios.bundleIdentifier` sudah ada (`com.dockkey.app`).

---

## 11. Status rilis 3.0 (build 24)

- **APK terbit:** `DockKey-v3.0.0-build24.apk`, 50,14 MB, `versionCode 24`, SHA-256 `02fff97fe71e03489e9d040b6c6896f27d8780ff545e85907e6ff771fe134f90`, unduh lewat `https://dockkeybackend.vercel.app/api/v2/releases/download/DockKey-v3.0.0-build24.apk` dan tombol di `https://www.dockkey.web.id/#unduh`.
- **Katalog paket aktif:** Free (Rp0), Premium (Rp5.000/minggu), Member Sultan (Rp35.000/bulan), Donatur Sultan (Rp50.000/bulan, tanpa batas). Katalog di-upsert otomatis saat pertama dipakai, jadi basis data baru tidak perlu SQL manual.
- **Kuota harian:** `activation`, `media`, `removebg`, `vectorize`; dihitung per pengguna per hari (UTC), gagal di penyedia tidak memotong kuota, dan batas habis dibalas `429 DAILY_LIMIT` dengan pesan "Coba lagi besok".
- **Media:** urutan penyedia FastSaver → APIPedia → InterAPI. Instagram dilayani APIPedia; saat ini APIPedia membatasi akses tanpa login (`Instagram is currently restricting logged-out access from our server`), sehingga sebagian post Instagram gagal dengan pesan ramah "Konten belum bisa diambil saat ini."
- **Web:** halaman langganan publik dihapus (redirect 308 ke beranda), `support.dockkey.web.id` dialihkan 308 ke `www.dockkey.web.id`, dashboard admin tetap di `https://www.dockkey.web.id/admin` dengan tab rilis, pembayaran, dan pengguna/penggunaan hari ini.
- **Belum selesai (butuh kredensial):** DOKU (checkout/pembayaran, saat ini 503), Google Sign-In (perlu client secret + Android OAuth client/SHA-1 + redirect), iLoveAPI (kompresi dokumen), iOS (Apple Developer Program).

---

## 12. Integrasi lengkap & status build 25

### Provider yang terverifikasi (Des 2026)
| Tool | Rantai penyedia | Hasil uji |
| --- | --- | --- |
| Downloader | FastSaver → APIPedia → InterAPI | YouTube & TikTok 200 (`meta.provider = FastSaver`); Instagram dilayani APIPedia (kadang ditolak pembatasan Instagram) |
| Hapus Latar | CutoutLabs → useknockout → iLoveAPI `removebackgroundimage` | ketiganya 200 (PNG transparan) |
| Kompres Dokumen | iLoveAPI `compress` → CloudConvert `optimize` | iLoveAPI 13.264 → 9.792 byte; CloudConvert siap tetapi akun masih perlu verifikasi email |
| Vektor | Vectorizer.AI | kredit habis → `VECTORIZE_MAINTENANCE=true` dipertahankan |

Catatan kredensial: `ILOVE_ID` disalin dengan titik ekstra (`.`) di akhir; backend
menormalkannya otomatis, jadi tidak perlu menempel ulang. `FASTSEVER_API` diterima
sebagai alias `FASTSAVER_API_KEY`.

### Kuota harian (`document` ditambahkan)
Free 1, Premium 10, Member Sultan 50, Donatur Sultan tanpa batas. Gagal di penyedia
tidak memotong kuota; fallback penyedia tetap dihitung sekali per permintaan.
Free diuji: permintaan kedua pada hari yang sama dibalas `429 DAILY_LIMIT`
"Batas harian Kompres dokumen sudah habis. Coba lagi besok."

### Google Sign-In
`socialProviders.google` memakai verifikasi ID token Google (JWKS) dengan
`GOOGLE_CLIENT_ID` sebagai audience; `GOOGLE_CLIENT_SECRET` hanya dipakai alur kode
(opsional). Aplikasi memanggil `POST /api/auth/sign-in/social`
(`provider: google`, `idToken.token`) lalu menyimpan bearer token seperti OTP email.
Agar native Google Sign-In berhasil di Android, buat **OAuth client Android**:

- Package name: `com.dockkey.app`
- SHA-1 rilis: `90:3D:CE:88:9A:B1:C1:38:3F:C5:B9:A3:04:F4:6D:16:E0:70:ED:F9`

### Admin dashboard
- Pengguna: kolom paket kini bisa diubah (Free/Premium/Member Sultan/Donatur Sultan)
  melalui `POST /api/v2/admin/plan` — jalur manual selama DOKU belum aktif.
- Rilis: form "Daftarkan rilis" memanggil `POST /api/v2/releases` dengan sesi admin;
  server memverifikasi ukuran + SHA-256 berkas di DBbyte sebelum menerbitkan.

### Blocker build APK 3.1.0 (build 25)
Kuota build Android paket Free akun Expo sudah habis bulan ini (reset 1 Jan 2027),
jadi APK build 25 belum bisa dibangun. Semua perubahan server (API, web, katalog)
sudah live; APK menyusul setelah kuota tersedia atau akun di-upgrade.
