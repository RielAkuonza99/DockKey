import {
  Download,
  FileArchive,
  FileCode2,
  FileImage,
  Image as ImageIcon,
  Instagram,
  Music2,
  Scissors,
  Sparkles,
  Youtube,
  type LucideIcon
} from "lucide-react-native";
import { categoryColors, type CategoryKey } from "../../theme/tokens";

export type ToolStatus = "active" | "maintenance" | "soon";

export type Tool = {
  slug: string;
  title: string;
  subtitle: string;
  category: CategoryKey;
  icon: LucideIcon;
  status: ToolStatus;
  /** Route used when the tool is active. */
  href?: string;
  /** Short description shown on the Coming Soon screen. */
  description?: string;
  /** Planned capabilities, shown as an honest checklist. */
  planned?: string[];
};

export const categoryMeta: Record<CategoryKey, { title: string; description: string }> = {
  activation: {
    title: "Aktivasi",
    description: "Tool yang sudah bisa dipakai sekarang."
  },
  media: {
    title: "Downloader",
    description: "Unduh video atau audio dari platform populer."
  },
  convert: {
    title: "Vector Tools",
    description: "Ubah gambar menjadi berkas vektor yang siap dipakai."
  },
  preset: {
    title: "Preset",
    description: "Ambil preset Alight Motion langsung dari tautan TikTok."
  },
  document: {
    title: "Dokumen",
    description: "Konversi PDF, Word, Excel, PowerPoint, dan JPG, atau perkecil ukuran PDF."
  }
};

export const categoryOrder: CategoryKey[] = ["activation", "media", "convert", "preset", "document"];

export const tools: Tool[] = [
  {
    slug: "am-generator",
    title: "Alight Motion Generator",
    subtitle: "Email verifikasi & magic link",
    category: "activation",
    icon: Sparkles,
    status: "active",
    href: "/generator/am-generator"
  },
  {
    slug: "tiktok",
    title: "TikTok",
    subtitle: "Video & MP3 dari tautan publik",
    category: "media",
    icon: Download,
    status: "active",
    href: "/tools/tiktok"
  },
  {
    slug: "youtube",
    title: "YouTube",
    subtitle: "MP4 & MP3 dari tautan publik",
    category: "media",
    icon: Youtube,
    status: "active",
    href: "/tools/youtube"
  },
  {
    slug: "instagram",
    title: "Instagram",
    subtitle: "Video & audio dari post publik",
    category: "media",
    icon: Instagram,
    status: "active",
    href: "/tools/instagram"
  },
  {
    slug: "music",
    title: "Musik",
    subtitle: "Cari, putar, dan simpan lagu",
    category: "media",
    icon: Music2,
    status: "active",
    href: "/tools/music"
  },
  {
    slug: "remove-bg",
    title: "Hapus Latar (AI)",
    subtitle: "Hilangkan background otomatis",
    category: "convert",
    icon: Scissors,
    status: "active",
    href: "/tools/remove-bg",
    description: "Menghapus latar belakang foto atau produk dan menghasilkan PNG transparan lewat model AI di server.",
    planned: ["Pilih gambar dari galeri", "Hapus latar otomatis", "Simpan PNG transparan"]
  },
  {
    slug: "img-to-svg",
    title: "Vector IMG → SVG",
    subtitle: "Sedang maintenance",
    category: "convert",
    icon: FileImage,
    status: "maintenance",
    href: "/tools/vectorize",
    description: "Layanan vectorizer sedang diganti. Tool dibuka lagi setelah penyedia baru terpasang."
  },
  {
    slug: "image-to-xml",
    title: "Image → SVG/XML",
    subtitle: "Sedang maintenance",
    category: "convert",
    icon: ImageIcon,
    status: "maintenance",
    href: "/tools/vectorize",
    description: "Layanan vectorizer sedang diganti. Tool dibuka lagi setelah penyedia baru terpasang."
  },
  {
    slug: "tiktok-to-preset",
    title: "TikTok → Preset AM",
    subtitle: "Cari preset di caption & komentar",
    category: "preset",
    icon: FileCode2,
    status: "active",
    href: "/tools/tiktok-preset"
  },
  {
    slug: "document-compressor",
    title: "Dokumen & Konversi",
    subtitle: "PDF ↔ Word, Excel, JPG",
    category: "document",
    icon: FileArchive,
    status: "active",
    href: "/tools/document-compressor"
  }
];

export function toolsByCategory(category: CategoryKey) {
  return tools.filter((tool) => tool.category === category);
}

export function findTool(slug: string) {
  return tools.find((tool) => tool.slug === slug);
}

export function toneFor(tool: Tool) {
  return categoryColors[tool.category];
}
