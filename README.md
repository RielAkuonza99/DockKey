# DockKey

DockKey adalah aplikasi **Android multi-tools** yang menggabungkan berbagai alat bantu dalam satu tempat. Aplikasi ini dikembangkan agar pengguna dapat mengakses fungsi yang berbeda melalui antarmuka yang sederhana dan praktis.

DockKey tidak berfokus pada satu layanan tertentu. **AM Generator** merupakan salah satu alat yang tersedia di dalam aplikasi, sementara alat lainnya dapat ditambahkan secara bertahap.

## Fitur

- **Home** — halaman utama untuk mengakses DockKey.
- **Tools** — menampilkan daftar alat bantu yang tersedia.
- **AM Generator** — membantu proses verifikasi email melalui permintaan email verifikasi dan pengiriman tautan verifikasi.
- **Riwayat permintaan** — menampilkan riwayat permintaan yang tersimpan di aplikasi.
- **Settings** — menyediakan pengaturan dan preferensi aplikasi.
- **Sistem pemberitahuan** — menampilkan informasi, konfirmasi, pesan berhasil, dan pesan kesalahan.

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

| Versi | Build | Expo SDK | Ukuran APK |
|---|---:|---:|---:|
| 2.0.0 | 6 | 56.0.0 | 34,82 MB |
| 1.0.0 | 4 | 56.0.0 | 33,02 MB |

[**Lihat semua rilis dan unduh APK**](https://github.com/RielAkuonza99/DockKey/releases)

## Pembaruan OTA

DockKey 2.0.0 build 6 mendukung **EAS Update**, sehingga perubahan frontend dapat dikirim tanpa membuat APK baru.

- **production** — `com.dockkey.app`, untuk pengguna umum.
- **preview** — `com.dockkey.app.preview`, untuk pengujian dan dapat terpasang berdampingan.
- Runtime mengikuti `expo.version` (`2.0.0`).

APK lama dengan build ≤ 5 belum memuat `expo-updates`; pasang APK build 6 satu kali sebagai **migration build**. Setelah itu pembaruan JS/aset berikutnya dikirim lewat channel yang sesuai.

Panduan lengkap, termasuk rollback dan keamanan, ada di [docs/OTA.md](docs/OTA.md). Registry build dan update uji ada di [docs/BUILDS.md](docs/BUILDS.md).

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
