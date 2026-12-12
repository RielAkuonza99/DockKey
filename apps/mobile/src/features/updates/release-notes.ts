export type ReleaseNote = {
  version: string;
  title: string;
  notes: string[];
};

/**
 * User-facing release copy lives here only. Version numbers shown in screens
 * always come from app metadata (see lib/app-version.ts).
 */
export const RELEASE_NOTES: ReleaseNote[] = [
  {
    version: "3.0.0",
    title: "DockKey 3.0 Beta",
    notes: [
      "Instagram ditambahkan ke Downloader, lengkap dengan pilihan video dan audio.",
      "Kuota harian per tool, dengan status langganan dan sisa pemakaian di profil.",
      "Hapus latar kini menyimpan PNG langsung ke galeri.",
      "Riwayat dipindah ke ikon di kanan atas; pemberitahuan pembaruan tidak lagi berulang."
    ]
  },
  {
    version: "2.5.0",
    title: "Lebih banyak alat, alur lebih ringan",
    notes: [
      "Tool YouTube dan TikTok kini bisa dipakai langsung dari aplikasi.",
      "Berpindah penyedia otomatis saat salah satu sedang penuh.",
      "Tampilan disederhanakan dan navigasi dibuat lebih konsisten."
    ]
  },
  {
    version: "2.0.0",
    title: "Pembaruan tanpa APK baru",
    notes: [
      "Pembaruan OTA untuk perubahan tampilan dan logika aplikasi.",
      "Identitas visual DockKey dan RillKU disatukan."
    ]
  }
];

export function notesForVersion(version: string): ReleaseNote {
  const found = RELEASE_NOTES.find((item) => item.version === version);
  return found ?? {
    version,
    title: "Pembaruan DockKey",
    notes: ["Perbaikan dan penyempurnaan aplikasi."]
  };
}
