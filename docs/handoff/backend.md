# Sesi DockKey · Backend

## Fokus
Runtime server di Vercel: struktur fungsi, konfigurasi lingkungan, rate limit, dan ketahanan.
Kontrak endpoint dibahas di sesi API.

## Kondisi sekarang
- Kode: `apps/api/api/` — `v1/`, `v2/`, `_lib/`.
- Batas 12 fungsi Vercel sudah terpakai penuh, jadi endpoint baru **wajib** lewat router
  catch-all (`v1/[...path].ts`, `v2/me/[path].ts`, `v2/admin/[path].ts`,
  `v2/payments/[path].ts`, `v2/releases/[...path].ts`).
- Konfigurasi terpusat di `_lib/config.ts`; sambungan cloud opsional di `_lib/cloud.ts`.
- Rate limit: `_lib/rate-limit.ts` (Upstash di produksi) dan `_lib/rate-limit-local.ts`
  (pengembangan). Limiter di-cache per kebijakan (`limit:window`) sehingga batas per-endpoint
  benar-benar dipakai di produksi — admin OTP 3/menit, dokumen 4, preset 5, media 10, musik 30.
  Terverifikasi lewat header `x-ratelimit-limit` di produksi.
- Penyedia: `_lib/media-provider.ts`, `_lib/music.ts`, `_lib/cloudconvert.ts`, `_lib/ilove.ts`,
  `_lib/vectorize.ts`, `_lib/removebg.ts`.

## Batasan
- Jangan menambah file fungsi baru di `api/` kecuali batas fungsi dinaikkan.
- Rahasia hanya dari variabel lingkungan Vercel; jangan pernah di-log.
- Kegagalan penyedia tidak boleh memotong kuota; failover tidak boleh menagih dua kali.

## Langkah berikutnya
1. Perbaiki rate limit: cache limiter per kombinasi batas + jendela waktu, hormati opsi
   per-route, lalu uji dengan header `x-ratelimit-*`.
2. Satukan penanganan error dan timeout penyedia di satu tempat.
3. Bersihkan kode mati dan modul yang tidak pernah dipanggil.
4. Tambah uji untuk jalur gagal: provider error, timeout, kuota habis.

## File kunci
- `apps/api/api/_lib/rate-limit.ts`, `rate-limit-local.ts`, `handler.ts`, `http.ts`, `config.ts`
- `apps/api/api/v1/[...path].ts`, `apps/api/api/v2/**`
- `docs/ARCHITECTURE.md`, `docs/DEPLOYMENT.md`
