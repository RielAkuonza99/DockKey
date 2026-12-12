# DockKey 3.0 — Implementation Report

- **Tanggal:** 2026-12-12
- **Commit awal sesi:** `58956ab` (Phase 1a). **HEAD saat ini:** lihat `git log -1`.
- **Fokus sesi:** Phase 1B (Mobile Foundation) + awal Phase 1C (provider Remove Background).

---

## 1. Fitur selesai

### Phase 1B — Mobile Foundation
- **OTA dihapus total.** `expo-updates` dihapus dari dependency; konfigurasi `updates` +
  `runtimeVersion` di `app.json` dan `channel` di `eas.json` dihapus. Semua file OTA
  (update-service, use-update-checker, use-update-status, update-prompt-store, update-badge-store,
  use-recent-update-badge, release-history-store, UpdateBanner, UpdatePrompt) dihapus.
  Tidak ada referensi OTA tersisa di `apps/mobile`.
- **Pembaruan lewat DockWeb.** Aplikasi membaca `https://www.dockkey.web.id/releases.json`:
  - `features/releases/release-client.ts` (fetch + timeout 12s + pesan error ramah)
  - `features/releases/release-store.ts` (zustand persist: `lastCheckedAt`, `dismissedBuild`)
  - `features/releases/use-release-check.ts` (cek saat start + foreground, throttle 6 jam)
  - `components/feedback/ReleaseNotice.tsx` (banner non-modal; `mandatory` tidak bisa ditutup)
  - `app/settings/updates.tsx` (versi terpasang, versi terbaru, changelog, build, ukuran,
    status wajib/opsional, tombol unduh, tombol periksa ulang)
- **Manifest `mandatory`** ditambahkan ke `scripts/release.mjs` dan DockWeb `release.json`.
- **Stabilitas lokal:** semua fitur inti tetap berjalan tanpa Neon; kegagalan jaringan rilis
  ditangani senyap (tidak memblokir aplikasi).

### Phase 1C — Remove Background (selesai end-to-end)
- Backend:
  - `api/_lib/removebg-core.ts` — decode base64, parse respons (JSON `result_b64` / biner PNG),
    pemetaan error + keputusan failover.
  - `api/_lib/removebg.ts` — rantai **Cutout Labs → useknockout** dengan failover terkendali.
  - `api/v1/remove-bg.ts` — `POST`, rate limit 6/menit, batas gambar 3 MB, maxDuration 60s.
  - `health.ts` melaporkan `removebg`.
- Mobile:
  - `lib/api.ts` `removeBackground()`, `lib/media.ts` `writeBase64File()`.
  - `app/tools/remove-bg.tsx` — pilih gambar, hapus latar, preview PNG transparan, simpan via share.
  - Katalog: tool **Hapus Latar (AI)** aktif (`/tools/remove-bg`).

---

## 2. Fitur belum selesai
- **Music Module** — belum diimplementasikan (lihat §4, BLOCKED).
- **Media Downloader APIPedia + FastSaver** — dokumentasi terverifikasi, integrasi belum ditulis.
  Kode lama masih memakai FastSaver + InterAPI.
- **Image & Document Processing (iLoveAPI)** — endpoint utama sudah diketahui, integrasi belum ditulis.
- **HD Image Enhancer / Upscale** — ditunda sesuai instruksi.
- **Phase 1D Authentication** — belum diimplementasikan (kredensial sudah tersedia, lihat §5).
- **Per-user quota**, admin dashboard, DOKU — belum.

---

## 3. Provider yang berhasil diintegrasikan
| Provider | Kegunaan | Endpoint terverifikasi | Status |
|---|---|---|---|
| Cutout Labs (`CUOUTLABS_API`) | Remove BG (primer) | `POST https://api.cutoutlabs.com/v1.0/removebg` (`X-Api-Key`) | **Terintegrasi** |
| useknockout (`USEKNOCKOUT_API`) | Remove BG (fallback) | `POST https://useknockout--api.modal.run/remove` (`Authorization: Bearer`) | **Terintegrasi** |

Failover hanya pada 402/429/5xx/timeout/jaringan; **tidak** pada 401/403 (auth) atau 400/413/422
(gambar tidak valid).

---

## 4. Provider yang belum tersedia dokumentasinya / belum selesai
| Provider | Kegunaan | Temuan | Status |
|---|---|---|---|
| APIPedia (`APIPEDIA_API`) | Downloader + Remove BG | `https://api.apipedia.id/v1`; `POST /dl/{platform}/info|fetch` (youtube, instagram, tiktok, facebook, x, threads); `POST /vision/background/remove` | **Docs OK, integrasi pending** |
| FastSaver (`FASTSEVER_API`) | Downloader | `https://api.fastsaver.io/v1`; `GET /fetch`, `GET /youtube/info`, `GET /youtube/download` (`X-Api-Key`) | **Docs OK, integrasi pending** |
| iLoveAPI (`ILOVE_ID`/`ILOVE_TOKEN`) | Image & Document | Alur auth `public_key` + `secret_key` (api.iloveimg.com / api.ilovepdf.com) | **Belum diverifikasi detail endpoint** |
| Music search (APIPedia/FastSaver) | Music Module | Tidak ada endpoint pencarian judul yang terverifikasi (APIPedia hanya fetch by URL; FastSaver hanya `/youtube/info` per URL) | **BLOCKED** |

**Catatan kepatuhan provider:** kode lama masih memuat **InterAPI** sebagai failover media,
padahal InterAPI **tidak ada** di daftar provider resmi. Tidak dihapus agar tidak merusak build;
perlu keputusan apakah diganti APIPedia. `AUDIUS_*` dan `CLOUDCONVERT_API` ada di env tetapi
**tidak dipakai** karena tidak termasuk daftar resmi.

---

## 5. Environment yang dibutuhkan
Sudah disediakan pengguna (via `env.txt`, tidak disimpan ke source):
`DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `GOOGLE_CLIENT_ID`, `BETTER_AUTH_SECRET`,
`BETTER_AUTH_URL`, `DOCKKEY_APP_ORIGIN`, `CUOUTLABS_API`, `USEKNOCKOUT_API`, `APIPEDIA_API`,
`FASTSEVER_API`, `ILOVE_ID`, `ILOVE_TOKEN`, `EXPO_TOKEN`, `GH_TOKEN`, `VERCEL_TOKEN`.

**Perlu koreksi/konfirmasi:**
- `BETTER_AUTH_URL` bernilai `https://dockkeybackend.vercel.app/apps/api/` — seharusnya origin
  API tanpa path, mis. `https://dockkeybackend.vercel.app`.
- `DOCKWEB_TOKEN` kosong; `GOOGLE_CLIENT_SECRET` tidak ada di env.txt (hanya Client ID).
- Backend butuh `CUOUTLABS_API` / `USEKNOCKOUT_API` di Vercel env agar remove-bg aktif.

---

## 6. Error dan kendala
1. **Repo GitHub DockWeb 404.** `RielAkuonza99/DockWeb` tidak lagi terlihat oleh `GH_TOKEN`
   (daftar repo owner hanya DockKey, BirthdayGress, buktam, RielAkuonza99, simas). Commit
   lokal DockWeb `628d9f6` **belum ter-push**. Situs Vercel tetap hidup dan sudah di-deploy
   (termasuk `mandatory`). Workflow rilis otomatis (clone DockWeb) akan gagal sampai URL/token benar.
2. **Push DockKey** berhasil dengan kredensial tersimpan (`e4b6582`).
3. **`hermesc` Termux** tetap crash (`SIGILL`); validasi bundle memakai `expo export --no-bytecode`.
4. **Vercel body limit ~4,5 MB** membatasi base64; remove-bg dibatasi 3 MB di server.

---

## 7. Hasil testing
- `npm run typecheck` (3 workspace: api, mobile, db) — lolos.
- `npm test` (API) — **46 tes lolos** (naik dari 38; +8 tes removebg core & gating).
- `npx expo export --platform android --no-bytecode` — **lolos** (bundle 4,5 MB).
- Tidak ada referensi OTA tersisa: `grep expo-updates` = kosong.
- DockWeb `npm run build` — lolos; `/releases.json` live memuat `mandatory`.
- **Lint** belum tersedia di repo (tidak ada ESLint/script lint) — dicatat sebagai gap.

---

## 8. File yang diubah (ringkas)
- **Mobile:** `app.json`, `app.config.js` (tidak berubah), `eas.json`, `package.json`, `.env.example`,
  `src/app/_layout.tsx`, `src/app/settings/updates.tsx`, `src/app/tools/remove-bg.tsx` (baru),
  `src/components/feedback/ReleaseNotice.tsx` (baru), `src/features/releases/*` (baru),
  `src/features/tools/catalog.ts`, `src/lib/api.ts`, `src/lib/media.ts`. Dihapus: 7 file `features/updates/*`
  + `UpdateBanner.tsx` + `UpdatePrompt.tsx`.
- **API:** `api/_lib/config.ts`, `api/_lib/removebg-core.ts` (baru), `api/_lib/removebg.ts` (baru),
  `api/v1/remove-bg.ts` (baru), `api/v1/health.ts`, `vercel.json`, `.env.example`,
  `tests/removebg-core.test.ts` (baru).
- **Scripts:** `scripts/release.mjs` (field `mandatory`).
- **Docs:** `docs/OTA.md` (ditulis ulang), `docs/DEPLOYMENT.md`, `docs/PATCH_UPDATE.md`,
  `docs/ANDROID.md`, `docs/BUILDS.md`, `README.md`, `docs/DOCKKEY_3_IMPLEMENTATION_REPORT.md` (baru).
- **DockWeb (belum ter-push):** `release.json`, `public/releases.json` (field `mandatory`).

---

## 9. Risiko keamanan
- Token (Vercel/GitHub/EAS) dan `BETTER_AUTH_SECRET` pernah dibagikan lewat chat → **rotasi**.
- Kunci provider (Cutout Labs, useknockout, APIPedia, FastSaver, iLove) hanya boleh di env server.
- Remove-bg mengirim gambar ke pihak ketiga; halaman privasi perlu menyebut hal ini.
- `mandatory` update bisa memaksa pengguna; gunakan hanya bila benar-benar perlu.
- InterAPI masih dipakai sebagai failover media meski tidak ada di daftar resmi — tinjau kepatuhan.

---

## 10. Langkah lanjutan
1. **Perbaiki blocker DockWeb**: beri URL/token repo yang benar agar commit `628d9f6` ter-push.
2. **Phase 1C lanjutan**: integrasi APIPedia + FastSaver untuk YouTube/TikTok (ganti/dukung InterAPI),
   lalu iLoveAPI (compress/resize/crop/convert/rotate + PDF) setelah verifikasi endpoint auth.
3. **Music Module**: BLOCKED — perlu endpoint pencarian resmi dari APIPedia/FastSaver.
4. **Phase 1D Auth**: Better Auth + Google OAuth + roles + halaman akun + per-user quota,
   setelah `BETTER_AUTH_URL`/`GOOGLE_CLIENT_SECRET` dikoreksi.
5. Tambah **ESLint** agar validasi “lint” tersedia.
6. Deploy API produksi dengan env remove-bg; uji `/api/v1/remove-bg` dengan gambar nyata.
