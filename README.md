# DockKey

DockKey adalah aplikasi **Android multi-tools** yang menggabungkan berbagai alat bantu dalam satu tempat. Aplikasi ini dikembangkan agar pengguna dapat mengakses fungsi yang berbeda melalui antarmuka yang sederhana dan praktis.

DockKey tidak berfokus pada satu layanan tertentu. **AM Generator** merupakan salah satu alat yang tersedia di dalam aplikasi, sementara alat lainnya dapat ditambahkan secara bertahap.

## Fitur

- **Home** — tool unggulan berdasarkan pemakaian lokal, akses cepat, dan pemberitahuan pembaruan yang otomatis hilang setelah 5 hari.
- **Tools** — katalog dengan filter Semua/Aktif/Maintenance/Segera dan status yang jujur.
- **AM Generator** — membantu proses verifikasi email melalui permintaan email verifikasi dan pengiriman tautan verifikasi.
- **Downloader** — YouTube, TikTok, dan Instagram: video sampai 1080p plus audio, dengan failover penyedia di server.
- **Musik** — cari, putar, dan simpan lagu dari katalog Audius.
- **Dokumen** — konversi PDF↔Word/Excel/PowerPoint/JPG dan kompres PDF.
- **Preset AM** — temukan tautan preset Alight Motion dari caption maupun komentar TikTok.
- **Vector IMG → SVG** — sedang maintenance sampai penyedia pengganti terpasang.
- **Langganan** — beli paket langsung di aplikasi dengan masuk Google, tanpa formulir pendaftaran.
- **Riwayat** — aktivitas lokal yang bisa dilihat dan dihapus kapan saja dari perangkat.
- **Pengaturan & Privasi** — preferensi tema, bantuan, Tentang DockKey, dan halaman Privasi & keamanan.
- **Pembaruan** — versi/build dari metadata aplikasi dan pemeriksaan versi terbaru dari situs resmi DockKey.
- **Konfirmasi keluar** — dialog hanya saat Back Android ditekan dari halaman utama.

> Ketersediaan fitur mengikuti versi aplikasi yang dirilis. Alat atau halaman berstatus **Coming Soon** belum dapat digunakan.

## Memulai

1. Unduh APK dari [GitHub Releases](https://github.com/RielAkuonza99/DockKey/releases).
2. Instal aplikasi pada perangkat Android.
3. Buka DockKey, lalu masuk ke halaman **Tools**.
4. Pilih alat yang tersedia dan ikuti petunjuk di dalam aplikasi.

### Alur AM Generator

1. Masukkan alamat email.
2. Kirim permintaan email verifikasi.
3. Buka email yang diterima, lalu salin tautan verifikasi.
4. Kembali ke DockKey dan kirim tautan tersebut untuk menyelesaikan proses verifikasi.

## Teknologi

| Komponen | Teknologi |
|---|---|
| Aplikasi Android | Expo, React Native, TypeScript |
| Navigasi | Expo Router |
| UI | NativeWind |
| Backend API | Vercel Functions, Node.js, TypeScript |
| Validasi data | Zod |
| Pembatasan permintaan | Upstash Redis |

## Unduhan

Versi Android yang telah diterbitkan dapat diunduh melalui halaman **GitHub Releases**.

| Versi | Build | Expo SDK | Ukuran APK | Status |
|---|---:|---:|---:|---|
| 2.5.0 | 12 | 56.0.0 | ~50 MB | Disiapkan, belum dipublikasikan sebagai rilis stabil |
| 2.0.0 | 6 | 56.0.0 | 34,82 MB | APK stabil yang tersedia publik |

[**Lihat semua rilis dan unduh APK**](https://github.com/RielAkuonza99/DockKey/releases)

## Rilis & Pembaruan (tanpa OTA)

DockKey 3.0 **tidak memakai EAS Update (OTA)**. `expo-updates` sudah dihapus dari aplikasi.

- APK resmi diunduh dari `https://www.dockkey.web.id`.
- Aplikasi hanya membaca metadata rilis dari `https://www.dockkey.web.id/releases.json`
  (versi, build, ukuran, changelog, status wajib/opsional) dan menampilkan tautan unduh.
- Tidak ada unduhan atau pemuatan ulang otomatis.

Alur lengkap ada di [docs/OTA.md](docs/OTA.md). Panduan Alur Update Patch & Otomasi DockWeb ada di [docs/PATCH_UPDATE.md](docs/PATCH_UPDATE.md). Registry build dan rilis ada di [docs/BUILDS.md](docs/BUILDS.md).

## Status pengembangan

Versi publik terbaru yang tercatat pada README ini adalah **2.0.0**. DockKey dikembangkan sebagai aplikasi multi-tools. Fitur yang belum dirilis atau masih berstatus Coming Soon tidak termasuk dalam fitur yang tersedia saat ini.

Rencana pengembangan dapat mencakup:
- Penambahan alat bantu dengan fungsi yang beragam.
- Penyempurnaan alat yang sudah tersedia.
- Peningkatan pengelolaan riwayat dan aktivitas.
- Peningkatan kemudahan penggunaan dan aksesibilitas.

Rencana tersebut dapat berubah mengikuti arah pengembangan proyek.

## Pengembang

**Riel Akuonza** · [@RielAkuonza99](https://github.com/RielAkuonza99)

## Lisensi

DockKey menggunakan [Lisensi MIT](LICENSE).
