import { SITE } from "../utils/constants";

export const FAQ = [
  {
    q: "Apakah DockKey gratis?",
    a: "Ya. APK DockKey dapat diunduh tanpa biaya dari halaman ini. Kalau aplikasi ini berguna, kamu bisa mendukung pengembang lewat tautan di bawah.",
  },
  {
    q: "Apakah saya perlu membuat akun?",
    a: "Tool dasar bisa dipakai tanpa akun. Akun Google hanya untuk membeli paket dan melihat sisa kuota harian di aplikasi Android. Pembelian paket dilakukan di dalam aplikasi, bukan di halaman web ini.",
  },
  {
    q: "Kenapa APK gagal diinstal?",
    a: "Pastikan izin “Instal dari sumber tidak dikenal” sudah aktif. Kalau sebelumnya pernah memasang DockKey dari sumber lain dengan tanda tangan berbeda, hapus versi lama terlebih dahulu, lalu pasang APK ini.",
  },
  {
    q: "Di mana data saya disimpan?",
    a: "Riwayat aktivitas dan preferensi tersimpan di perangkatmu dan bisa dihapus kapan saja dari aplikasi. DockKey tidak menjual data dan tidak menampilkan iklan.",
  },
  {
    q: "Apakah versi katalog dan APK sama?",
    a: `Ya. Katalog dan APK di halaman ini sama-sama versi ${SITE.apkVersion} build ${SITE.apkBuild}. APK tersebut sudah memuat tool terbaru, jadi tidak perlu memperbarui lagi setelah dipasang.`,
  },
  {
    q: "Apakah unduhan media melanggar hak cipta?",
    a: "DockKey hanya menyediakan alat. Kamu bertanggung jawab memastikan konten yang diunduh adalah milikmu, berlisensi terbuka, atau kamu punya izinnya. DockKey tidak menyediakan cara melewati pembatasan usia atau perlindungan konten.",
  },
  {
    q: "Android versi apa yang didukung?",
    a: "DockKey mendukung Android 9 sampai Android 15. Build tersedia untuk perangkat 64-bit dan 32-bit agar tetap kompatibel dengan perangkat lama.",
  },
  {
    q: "Apakah sumber kode DockKey tersedia?",
    a: "Ya. Repositori DockKey tersedia di GitHub dengan lisensi MIT. Detail ketentuan mengikuti berkas LICENSE di repositori tersebut.",
  },
];
