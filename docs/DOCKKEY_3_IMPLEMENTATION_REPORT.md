# DockKey 3.0 — Implementation Report

- **Tanggal:** 2026-12-12
- **Backend produksi:** `https://dockkeybackend.vercel.app` (live, versi `3.0.0-beta`)
- **Web produksi:** `https://support.dockkey.web.id` (project Vercel `dockkey-web`, folder `web/`)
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
- Handler `/api/auth/*` (`api/auth/[...all].ts`).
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
- Web project `dockkey-web` (root `web/`, Vercel Git RielAkuonza99/DockKey) → `https://support.dockkey.web.id` live (domain sudah terhubung; tombol unduh mengambil URL APK terpublikasi dari backend `/api/v2/releases/latest`).
- Database Neon dimigrasi (13 tabel), plans `free` & `pro` di-seed.

### Web (`web/`)
- DockWeb dipindahkan ke dalam repo DockKey sebagai folder `web/`.
- Halaman admin **`#/admin`**: login email OTP, dashboard riwayat rilis. API client memakai cookie sesi (`credentials: "include"`), tanpa secret di frontend.
- APK tidak lagi disimpan di repo web; tombol unduh diarahkan ke aset yang dipublikasikan lewat pipeline.

### Pembayaran (DOKU) — siap produksi
- `api/_lib/doku.ts`: signature DOKU Checkout (`Digest` SHA-256 base64 + HMAC-SHA256), verifikasi notifikasi, pemetaan status.
- `POST /api/v2/payments/checkout` (user login) → membuat checkout DOKU + catatan `pending`.
- `POST /api/v2/payments/notify` → verifikasi signature, **idempoten** (`payment_events.eventKey` unik), update pembayaran/subscription, audit log.
- `GET /api/v2/me/subscription` → status langganan + riwayat pembayaran.
- Selama kredensial DOKU kosong, endpoint menjawab **503** (bukan sukses palsu). Setelah akun merchant aktif, cukup isi `DOKU_CLIENT_ID`/`DOKU_SECRET_KEY`.

---

## 2. Fitur belum selesai
- **Music Module** — BLOCKED (tidak ada endpoint pencarian resmi dari provider yang disetujui).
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
| APIPedia (`APIPEDIA_API`) | Downloader + Remove BG | `https://api.apipedia.id/v1`; `/dl/{platform}/info|fetch`; `/vision/background/remove` | Docs OK, integrasi pending |
| FastSaver (`FASTSEVER_API`) | Downloader | `https://api.fastsaver.io/v1`; `/fetch`, `/youtube/info`, `/youtube/download` | Docs OK, integrasi pending |
| iLoveAPI (`ILOVE_ID`/`ILOVE_TOKEN`) | Image & Document | Auth `public_key` + `secret_key` | Belum diverifikasi detail |
| Music search | Music Module | Tidak ada endpoint pencarian resmi | **BLOCKED** |

Catatan kepatuhan: kode media lama masih memakai **InterAPI** (tidak ada di daftar resmi) dan **belum dihapus** agar build tidak rusak. `AUDIUS_*` dan `CLOUDCONVERT_API` ada di env tetapi tidak dipakai.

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
- **Sudah diuji di produksi:** health (database/auth/email/storage aktif), `/api/v2/releases/latest` (NO_RELEASE sebelum ada rilis), CORS lintas domain `support.dockkey.web.id` → `dockkeybackend.vercel.app` (preflight 204 + header benar), endpoint auth `/api/auth/*` multi-segmen (INVALID_OTP untuk kode salah), endpoint pembayaran (503 tanpa kredensial DOKU).
- **Rilis build 20 TERPUBLIKASI** (verifikasi penuh): APK 50,11 MB, SHA-256 `9c358474…`, URL `https://dockkeybackend.vercel.app/api/v2/releases/download/DockKey-v2.5.0.apk` — manifest `/api/v2/releases/latest` live, unduhan diverifikasi (HTTP 200 + ukuran + SHA cocok), file ada di bucket DBbyte `dockkey`.
- **Belum diuji / blocker:** pengiriman email OTP sungguhan — Resend menolak (403) karena domain `support.dockkey.web.id` belum diverifikasi di dashboard Resend (record DKIM/MX sudah ada di DNS Vercel, tinggal klik verifikasi di Resend). Notifikasi DOKU nyata juga belum diuji (menunggu kredensial).

---

## 8. File yang diubah (ringkas)
- **API baru:** `_lib/auth.ts`, `_lib/email.ts`, `_lib/session.ts`, `_lib/storage.ts`, `_lib/release.ts`, `_lib/releases-store.ts`, `_lib/doku.ts`; `api/auth/[...all].ts`, `api/v1/admin/otp.ts`, `api/v2/releases/{index,latest}.ts`, `api/v2/releases/download/[file].ts`, `api/v2/admin/releases.ts`, `api/v2/payments/{checkout,notify}.ts`, `api/v2/me/subscription.ts`.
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
- OTP: 6 digit, 5 menit, 3 percobaan, hashed, rate-limited; hanya allow-list admin.
- Dashboard admin bergantung pada `SameSite=None` + CORS allow-list; pastikan `DOCKKEY_ALLOWED_ORIGINS` tepat.
- APK diunduh dari penyimpanan pihak ketiga; manifest menyertakan SHA-256 agar pengguna bisa memverifikasi.
- Notifikasi DOKU diverifikasi dengan signature; event idempoten.
- `mandatory` update bisa memaksa pengguna; gunakan hati-hati.

---

## 10. Langkah lanjutan
1. Isi environment produksi (lihat §5), koreksi `BETTER_AUTH_URL`, lalu **redeploy backend**.
2. Buat bucket DBbyte, lalu jalankan pipeline rilis pertama.
3. Uji OTP end-to-end (kirim email sungguhan) sebelum mengklaim login admin berfungsi.
4. Arahkan project Vercel web ke `web/` dan set `VITE_API_BASE_URL`.
5. Integrasi APIPedia/FastSaver (media), iLoveAPI (image/document), Music Module setelah endpoint resmi tersedia.
6. Setelah DOKU aktif: isi kredensial, uji checkout sandbox → produksi, lalu aktifkan per-user quota.
