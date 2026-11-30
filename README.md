# DockKey

DockKey adalah aplikasi Android yang membantu pengguna menyelesaikan proses verifikasi email melalui layanan AM Generator.

Dengan DockKey, pengguna dapat meminta email verifikasi, membuka email tersebut, lalu mengirimkan tautan verifikasi kembali melalui aplikasi. Tujuannya adalah membuat proses verifikasi lebih mudah dilakukan dari perangkat Android.

## Fitur

- **Meminta email verifikasi** — masukkan alamat email untuk meminta tautan verifikasi.
- **Mengirim tautan verifikasi** — salin tautan dari email, lalu kirimkan melalui DockKey.
- **Riwayat permintaan** — melihat riwayat permintaan yang tersimpan di aplikasi.
- **Navigasi sederhana** — mengakses halaman Home, Tools, dan Settings.
- **Pengelolaan API di server** — kredensial layanan AM API disimpan di sisi backend, bukan ditanam langsung di aplikasi Android.

## Cara menggunakan

1. Buka DockKey.
2. Masukkan alamat email yang ingin diverifikasi.
3. Kirim permintaan email verifikasi.
4. Buka email yang diterima dan salin tautan verifikasinya.
5. Kembali ke DockKey, lalu masukkan atau kirim tautan tersebut untuk menyelesaikan verifikasi.

## Teknologi yang digunakan

| Bagian | Teknologi |
|---|---|
| Aplikasi Android | Expo, React Native, TypeScript |
| Navigasi | Expo Router |
| Tampilan | NativeWind |
| Backend API | Vercel Functions, Node.js, TypeScript |
| Validasi data | Zod |
| Pembatasan permintaan | Upstash Redis |

## Unduhan

Versi Android yang telah diterbitkan tersedia melalui halaman GitHub Releases.

| Versi | Build | Expo SDK | Ukuran APK |
|---|---:|---:|---:|
| 2.0.0 | 5 | 56.0.0 | 33,29 MB |
| 1.0.0 | 4 | 56.0.0 | 33,02 MB |

**[Lihat semua rilis dan unduh APK](https://github.com/RielAkuonza99/DockKey/releases)**

## Status proyek

Versi publik terbaru yang tercatat di repository ini adalah **DockKey 2.0.0**. Fitur atau peningkatan yang belum dirilis tidak dianggap sebagai bagian dari versi yang tersedia saat ini.

## Rencana pengembangan

Beberapa hal yang dapat dikembangkan pada versi berikutnya:

- Pengelolaan riwayat permintaan yang lebih lengkap.
- Petunjuk status dan pesan kesalahan yang lebih mudah dipahami.
- Penambahan alat bantu yang masih berkaitan dengan fungsi aplikasi.
- Peningkatan aksesibilitas dan kenyamanan penggunaan.

Daftar tersebut merupakan rencana, bukan fitur yang sudah tersedia.

## Pengembang

**Riel Akuonza**  
GitHub: [@RielAkuonza99](https://github.com/RielAkuonza99)

## Lisensi

DockKey menggunakan **Lisensi MIT**. Ketentuan penggunaan, penyalinan, perubahan, dan distribusi mengikuti isi berkas [LICENSE](LICENSE).
