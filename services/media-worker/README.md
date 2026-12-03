# Media worker (YouTube & TikTok)

Layanan terpisah untuk mengambil metadata dan mengunduh media. Vercel Functions
hanya mem-proxy permintaan; pekerjaan FFmpeg dan `yt-dlp` berjalan di host ini.

## Kenapa terpisah?

- FFmpeg tidak tersedia dan tidak stabil di Vercel Functions.
- Unduhan besar tidak cocok dengan batas body/response serverless.
- Worker bisa dibatasi CPU, RAM, concurrency, dan penyimpanan sementara sendiri.

## Endpoint

| Method | Path        | Auth                    | Fungsi |
| ------ | ----------- | ----------------------- | ------ |
| GET    | `/health`   | publik                  | Cek status |
| POST   | `/resolve`  | `Bearer WORKER_TOKEN`   | Validasi tautan + metadata + URL unduhan bertanda tangan |
| GET    | `/download` | token HMAC (15 menit)   | Unduh MP4/MP3, lalu hapus berkas sementara |

`/resolve` hanya menerima satu tautan video publik YouTube/TikTok. Playlist,
profil, LIVE, konten privat, dan konten yang butuh autentikasi ditolak.

## Menjalankan lokal

```bash
cd services/media-worker
npm install
WORKER_TOKEN=dev-secret PUBLIC_BASE_URL=http://localhost:8080 npm start
```

Prasyarat: `yt-dlp` dan `ffmpeg` tersedia di `PATH`. Atau jalankan container:

```bash
docker build -t dockkey-media-worker .
docker run --rm -p 8080:8080 \
  -e WORKER_TOKEN=change-me \
  -e PUBLIC_BASE_URL=https://media.example.com \
  dockkey-media-worker
```

## Environment

| Variabel | Wajib | Default | Catatan |
| -------- | ----- | ------- | ------- |
| `WORKER_TOKEN` | ya (production) | `dev-secret` saat dev | Samakan dengan `MEDIA_WORKER_TOKEN` di API |
| `PUBLIC_BASE_URL` | ya | dari request | Harus HTTPS publik agar APK bisa mengunduh |
| `PORT` | tidak | `8080` | |
| `MAX_CONCURRENT` | tidak | `2` | Batasi pekerjaan FFmpeg bersamaan |
| `QUEUE_LIMIT` | tidak | `12` | Antrean sebelum 429 |
| `RESOLVE_TIMEOUT_MS` | tidak | `30000` | |
| `DOWNLOAD_TIMEOUT_MS` | tidak | `600000` | |
| `YTDLP_PATH` / `FFMPEG_PATH` | tidak | `yt-dlp` / `ffmpeg` | |

## Batas dan pembersihan

- Durasi maksimum 30 menit, ukuran maksimum 200 MB.
- Setiap unduhan memakai direktori sementara sendiri dan dihapus setelah
  response selesai, termasuk saat gagal.
- Token unduhan kedaluwarsa dalam 15 menit dan terikat pada URL + format.
- Worker tidak menyimpan riwayat, cookie, atau kredensial pengguna.

## Kepatuhan

Gunakan hanya untuk konten yang kamu miliki haknya atau yang lisensinya
mengizinkan unduhan. Worker tidak menyediakan cookie login, tidak melewati DRM,
dan tidak menangani konten privat. Ketersediaan ekstraksi bergantung pada
perubahan platform dan dapat berhenti sewaktu-waktu.
