# DockKey

DockKey adalah aplikasi Android **multi-tools** yang dirancang untuk mengumpulkan berbagai alat bantu dalam satu aplikasi. Tujuannya adalah memudahkan pengguna mengakses beberapa fungsi dari satu tempat melalui tampilan yang sederhana dan praktis.

DockKey tidak dibuat khusus untuk satu layanan saja. AM Generator merupakan salah satu integrasi alat yang tersedia, sementara fitur lainnya dapat dikembangkan dan ditambahkan secara bertahap.

## Fitur

- **Home** — halaman utama untuk mengakses aplikasi.
- **Tools** — tempat mengakses alat bantu yang tersedia.
- **AM Generator** — membantu proses verifikasi email dengan meminta email verifikasi dan mengirimkan tautan verifikasi yang diterima.
- **Riwayat permintaan** — melihat riwayat permintaan yang tersimpan di aplikasi.
- **Settings** — mengakses pengaturan dan preferensi aplikasi.
- **Sistem pemberitahuan** — menampilkan pesan informasi, konfirmasi, keberhasilan, atau kesalahan.

Ketersediaan setiap alat mengikuti fitur yang sudah dirilis pada versi aplikasi. Halaman atau alat yang masih berstatus Coming Soon belum dapat digunakan.

## Cara menggunakan

1. Buka DockKey.
2. Masuk ke halaman **Tools**.
3. Pilih alat yang ingin digunakan dan tersedia di aplikasi.
4. Ikuti petunjuk pada alat tersebut.

Untuk fitur AM Generator:

1. Masukkan alamat email.
2. Kirim permintaan email verifikasi.
3. Buka email yang diterima dan salin tautan verifikasinya.
4. Kembali ke DockKey dan kirim tautan tersebut untuk menyelesaikan proses verifikasi.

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

Versi publik terbaru yang tercatat di repository ini adalah **DockKey 2.0.0**. DockKey dikembangkan sebagai aplikasi multi-tools. Alat yang belum dirilis atau masih berstatus Coming Soon merupakan bagian dari rencana pengembangan, bukan fitur yang sudah tersedia.

## Rencana pengembangan

Pengembangan berikutnya dapat mencakup:

- Penambahan alat bantu dengan fungsi yang beragam.
- Penyempurnaan alat yang sudah tersedia.
- Pengelolaan riwayat dan aktivitas yang lebih baik.
- Peningkatan kemudahan penggunaan dan aksesibilitas.

Rencana tersebut dapat berubah sesuai arah pengembangan proyek.

## Pengembang

**Riel Akuonza**  
GitHub: [@RielAkuonza99](https://github.com/RielAkuonza99)

## Lisensi

DockKey menggunakan **Lisensi MIT**. Ketentuan penggunaan, penyalinan, perubahan, dan distribusi mengikuti isi berkas [LICENSE](LICENSE).
