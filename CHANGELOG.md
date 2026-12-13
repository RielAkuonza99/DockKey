# Changelog

Semua perubahan penting DockKey dicatat di sini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/) dan versi mengikuti [Semantic Versioning](https://semver.org/lang/id/).

## [3.0.0] — 2026-12-13

Rilis stabil DockKey 3.0.0. Semua tool aktif tanpa label beta, login Google di
aplikasi, dan halaman beli paket tanpa formulir pendaftaran.

### Added

- Tool **Musik**: cari dan putar lagu dari katalog Audius, lalu simpan MP3 ke perangkat.
- Tool **Dokumen & Konversi**: PDF→Word, Word→PDF, Excel→PDF, PowerPoint→PDF, PDF→JPG, dan JPG→PDF, berdampingan dengan kompres PDF.
- Pencarian preset Alight Motion kini membaca **komentar dan balasan** TikTok, bukan hanya caption; asal tautan ditandai (caption/komentar/balasan).
- Login Google di aplikasi (tanpa email OTP di APK; email OTP hanya untuk admin web).
- Halaman **Langganan** diubah menjadi alur beli paket: pilih paket, bayar, aktivasi; permintaan manual ke admin saat DOKU belum aktif.
- Pemilih resolusi video (maksimal 1080p, urut dari kualitas sumber) dan pemilih kualitas audio pada downloader.
- Provider flag publik menampilkan status maintenance dan data paket/SHA-1 untuk pendaftaran OAuth Android.

### Changed

- Failover media kini mencoba APIPedia → FastSaver → InterAPI, sehingga satu provider yang menolak tautan tidak langsung menggagalkan permintaan.
- Normalisasi tautan YouTube menerima ID polos dan tautan tanpa `https://`.
- Vector IMG → SVG dipindahkan ke mode **maintenance** sampai penyedia pengganti terpasang; halaman menampilkan penjelasan tanpa perlu update aplikasi.
- Kuota harian dicatat per keluarga tool (termasuk Dokumen dan Preset AM) dan tidak terpotong saat provider gagal.

## [2.5.0] — belum dirilis

Katalog dan kode 2.5.0 sudah disiapkan. APK 2.5.0 belum dibangun/diuji pada perangkat, sehingga belum dipublikasikan sebagai rilis stabil.

### Added

- Tool **YouTube** aktif: resolusi tautan publik, pilihan MP4, dan audio MP3 via provider FastSaver + failover InterAPI.
- Tool **TikTok** aktif: unduhan video tanpa watermark dan audio MP3 via provider FastSaver + failover InterAPI.
- Tool **Vector IMG → SVG / Image → XML** aktif melalui Vectorizer.AI, dengan mode Pratinjau dan Kualitas penuh.
- Instagram ditandai Coming Soon tanpa downloader aktif.
- Adapter provider baru: FastSaver sebagai primary, InterAPI sebagai failover otomatis saat 402/429/5xx/timeout.
- Kedua API key hanya di environment server; tidak pernah dikirim ke aplikasi.
- Hapus integrasi Apify lama (Actor tidak tersedia) dan media-worker yt-dlp yang sudah tidak dipakai.
- Endpoint backend `POST /api/v1/vectorize` dengan kredensial Vectorizer.AI hanya di server.
- Endpoint backend `POST /api/v1/media/resolve` dengan validasi URL YouTube/TikTok dan failover dua provider.
- Halaman tool web di DockWeb untuk YouTube, TikTok, dan Vector SVG.
- Bagian katalog, keamanan, dan FAQ baru di DockWeb.
- Profil EAS `production-armv7`, `preview-x86_64`, dan pembaruan profil development.
- Dokumentasi `docs/ANDROID.md`, `docs/DOCKWEB.md`, dan `CHANGELOG.md`.

### Improved

- Popup pembaruan OTA di tengah halaman: tampil saat update terdeteksi, unduh, lalu muat ulang otomatis.
- Anti-spam popup: satu update hanya ditampilkan sekali, cooldown global 30 menit, dan "Nanti" menekan update yang sama selama 24 jam.
- Menu "Pembaruan" tersedia di Settings untuk pengecekan manual.
- Frontend dikembalikan ke identitas 2.0.0: coral, cream, burgundy, logo DockKey, dan RillKU.
- Navigasi kembali memakai top nav; bottom nav Night/Signal dihapus.
- Katalog tool menandai fitur aktif dan Coming Soon secara jujur.
- UI tool memiliki state loading, kosong, galat, konfirmasi, progres unduhan, dan pembatalan.
- Home menampilkan tool baru dan versi dari `expo-constants`.
- Health endpoint melaporkan status FastSaver, InterAPI, dan vectorizer tanpa membocorkan rahasia.
- Rate limiter mendukung bucket terpisah per endpoint.
- Cek update OTA diaktifkan (`checkAutomatically: ON_LOAD` + throttle 15 menit di kode aplikasi).
- Frontend memanggil endpoint backend nyata (bukan stub) untuk resolve media dan vectorize.
- Timeout request media dinaikkan menjadi 180 detik dan `maxDuration` Vercel 300 detik.
- DockWeb memakai hash route agar tetap kompatibel dengan hosting statis.
- Home menampilkan tool favorit berdasarkan jumlah pemakaian lokal; tanpa riwayat, rekomendasi berotasi harian.
- Home tidak lagi menampilkan catatan kredensial, detail server, atau identitas pengembang di footer.
- Grid Tools memiliki filter Semua/Aktif/Segera, kartu unggulan, serta perbedaan visual jelas untuk Aktif, Maintenance, dan Segera.
- Navigasi, kartu, tombol, dan baris daftar memiliki micro-interaction berbasis transform/opacity dengan reduced-motion.
- Konfirmasi keluar hanya muncul saat tombol Back Android ditekan di halaman akar; navigasi antarhalaman tidak terkena dialog.
- Settings hanya berisi preferensi, riwayat, bantuan, dan pengaturan aplikasi; profil pengembang dipindah ke Tentang DockKey.
- Halaman Tentang DockKey merapikan identitas pengembang, versi/build, lisensi MIT yang sesuai berkas LICENSE, dan tautan riwayat rilis.
- Halaman Privasi & keamanan baru menjelaskan jenis data, tujuan, penyimpanan, pembagian, keamanan, dan hak pengguna tanpa detail implementasi internal.
- Versi dan build dibaca dari metadata aplikasi di Home, Settings, Tentang, Feedback, dan Pembaruan.
- Catatan rilis otomatis masuk ke Riwayat saat update terdeteksi; notifikasi hanya tampil maksimal 5 hari dan tersimpan terpisah.
- Landing DockWeb didesain ulang menjadi komposisi editorial: lebih sedikit kartu, tanpa gradient dekoratif, hierarki dan tipografi lebih jelas.
- Warna DockWeb diselaraskan kembali dengan identitas 2.0.0: Coral #F2705B, Cream #FFF8EC, Burgundy #4E0D16.
- Status tool Vector ditandai Maintenance di aplikasi dan DockWeb.

### Fixed

- `Card` kembali menerima prop `padded` yang dipakai layar lama.
- Fallback versi di layar Settings diperbarui ke 2.5.0.
- `safeFilename` worker membersihkan path traversal dan karakter tidak aman.
- SVG dari Vectorizer.AI divalidasi agar bukan halaman HTML/galat.
- Versi fallback 2.0.0 di Tentang, Feedback, dan Pembaruan disatukan dengan metadata aplikasi.
- Teks lisensi di Tentang DockKey diperbaiki mengikuti berkas LICENSE (MIT), bukan pembatasan komersial.
- Informasi internal (nama API, endpoint, worker, update ID, channel, alasan emergency) tidak lagi ditampilkan di halaman publik aplikasi maupun DockWeb.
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
