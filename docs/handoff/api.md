# Sesi DockKey · API

## Fokus
Kontrak HTTP: bentuk request/response, kode error, dan perilaku penyedia. Implementasi runtime
dibahas di sesi Backend.

## Kondisi sekarang
- Base: `https://dockkeybackend.vercel.app`.
- v1: `GET /api/v1/health`, `GET /api/v1/providers`, `POST /api/v1/generate`,
  `POST /api/v1/verify`, `POST /api/v1/remove-bg`, `POST /api/v1/vectorize`,
  `POST /api/v1/document`, `POST /api/v1/preset`, `POST /api/v1/music`,
  `POST /api/v1/media/resolve`.
- v2: `GET /api/v2/status`, `api/v2/me/*` (akun, langganan, kuota), `api/v2/payments/*`,
  `api/v2/admin/*`, `api/v2/releases/*`.
- Media: rantai APIPedia → FastSaver → InterAPI, batas 1080p, hasil diurutkan dari kualitas
  tertinggi, video terkunci umur/wilayah dipetakan ke `MEDIA_GATED`.
- Dokumen: CloudConvert untuk PDF↔Word/Excel/PowerPoint; iLoveAPI untuk `pdfjpg`/`imagepdf`.
  `pdfword`/`wordpdf` tidak tersedia di akun ini.
- Musik: Audius resmi (cari, trending, stream, unduh). Mendengar gratis, mengunduh memakai
  kuota `media`.
- Preset: pemindai komentar dan balasan TikTok di `_lib/tiktok-comments.ts`.

## Masalah terbuka
- FastSaver menolak kunci (`401 Invalid API key`); APIPedia YouTube balas `503 login_required`.
  Praktis YouTube bergantung pada InterAPI, yang belum ada di daftar penyedia resmi `env.txt`.
- Opsi audio YouTube kadang tidak muncul karena `music_url` tidak selalu ada.
- Batas rate limit yang dilaporkan (5) tidak sesuai opsi per-route (30/10) — perbaikan di sesi
  Backend.

## Langkah berikutnya
1. Tetapkan satu skema error (kode, pesan Indonesia, status) dan pakai di semua endpoint.
2. Putuskan penyedia pengganti YouTube atau minta persetujuan InterAPI.
3. Perbaiki konsistensi ketersediaan audio, sembunyikan opsi yang tidak ada.
4. Perbarui `docs/API.md` setiap kali kontrak berubah.

## File kunci
- `apps/api/api/_lib/handlers/*`, `_lib/media-provider.ts`, `_lib/document.ts`,
  `_lib/music.ts`, `_lib/preset-core.ts`
- `packages/contracts/*`, `apps/mobile/src/lib/api.ts`
- `docs/API.md`
