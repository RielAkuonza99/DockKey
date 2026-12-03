# Changelog

Semua perubahan penting DockKey dicatat di sini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/) dan versi mengikuti [Semantic Versioning](https://semver.org/lang/id/).

## [2.5.0] — belum dirilis

Katalog dan kode 2.5.0 sudah disiapkan. APK 2.5.0 belum dibangun/diuji pada perangkat, sehingga belum dipublikasikan sebagai rilis stabil.

### Added

- Tool **YouTube**: resolusi tautan publik, pilihan MP4 hingga 1080p, dan ekstraksi MP3 192 kbps.
- Tool **TikTok**: unduhan video publik dan ekstraksi audio MP3.
- Tool **Vector IMG → SVG** melalui Vectorizer.AI, dengan mode Pratinjau dan Kualitas penuh.
- Endpoint backend `POST /api/v1/vectorize` dengan kredensial Vectorizer.AI hanya di server.
- Endpoint backend `POST /api/v1/media/resolve` dengan validasi URL YouTube/TikTok.
- Service `services/media-worker` (Express + yt-dlp + FFmpeg) dengan token HMAC 15 menit dan pembersihan direktori sementara.
- Halaman tool web di DockWeb untuk YouTube, TikTok, dan Vector SVG.
- Bagian katalog, keamanan, dan FAQ baru di DockWeb.
- Profil EAS `production-armv7`, `preview-x86_64`, dan pembaruan profil development.
- Dokumentasi `docs/ANDROID.md`, `docs/DOCKWEB.md`, dan `CHANGELOG.md`.

### Improved

- Frontend dikembalikan ke identitas 2.0.0: coral, cream, burgundy, logo DockKey, dan RillKU.
- Navigasi kembali memakai top nav; bottom nav Night/Signal dihapus.
- Katalog tool menandai fitur aktif dan Coming Soon secara jujur.
- UI tool memiliki state loading, kosong, galat, konfirmasi, progres unduhan, dan pembatalan.
- Home menampilkan tool baru dan versi dari `expo-constants`.
- Health endpoint melaporkan status vectorizer dan media worker tanpa membocorkan rahasia.
- Rate limiter mendukung bucket terpisah per endpoint.
- DockWeb memakai hash route agar tetap kompatibel dengan hosting statis.

### Fixed

- `Card` kembali menerima prop `padded` yang dipakai layar lama.
- Fallback versi di layar Settings diperbarui ke 2.5.0.
- `safeFilename` worker membersihkan path traversal dan karakter tidak aman.
- SVG dari Vectorizer.AI divalidasi agar bukan halaman HTML/galat.
- URL media menolak HTTP, kredensial, port khusus, playlist, profil, dan host di luar allow-list.
- CSP DockWeb diperbarui untuk thumbnail HTTPS, preview SVG `blob:`, dan API `*.vercel.app`.

### Optimized

- APK dipisah per ABI (`arm64-v8a`, `armeabi-v7a`, `x86_64`) untuk menghindari universal APK besar.
- Unduhan media dialirkan langsung dari worker ke perangkat, bukan melalui Vercel.
- Gambar besar diperkecil di klien sebelum dikirim ke Vectorizer.AI.
- Berkas sementara dihapus setelah dipakai; tidak ada penyimpanan media permanen.
- Release Android tetap memakai R8/ProGuard, resource shrinking, dan minify.

### Documentation

- README diperbarui untuk fitur, arsitektur, environment, build, OTA, dan kepatuhan 2.5.0.
- `docs/API.md` mencakup endpoint baru, batas, dan kode galat.
- `docs/ARCHITECTURE.md` mencakup alur media worker.
- `docs/DEPLOYMENT.md` mencakup worker, Vectorizer.AI, CORS, dan profil ABI.
- `docs/BUILDS.md` dan `docs/OTA.md` diperbarui untuk runtime 2.5.0.
- README DockWeb diperbarui untuk tool web dan konfigurasi API.

### Catatan rilis

- Runtime OTA berubah dari `2.0.0` menjadi `2.5.0`; APK 2.0.0 tidak menerima OTA 2.5.0.
- APK 2.5.0 wajib dibangun dan diuji di perangkat sebelum dipublikasikan.
- Instagram ditunda karena belum ada jalur resmi tanpa bypass proteksi.

## [2.0.0] — 2026

### Added

- EAS Update OTA untuk channel production dan preview.
- Migration build production (versionCode 6) dan preview (versionCode 2).
- Layar Pembaruan di Settings dan banner update.

### Improved

- Identitas visual DockKey/RillKU.
- Dokumentasi OTA dan build registry.

## [1.0.0]

- Rilis awal DockKey dengan AM Generator, riwayat lokal, dan pengaturan.
