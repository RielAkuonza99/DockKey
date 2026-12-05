import {
  Download,
  FileArchive,
  FileCode2,
  FileImage,
  Image as ImageIcon,
  Instagram,
  Music2,
  Sparkles,
  Youtube,
  type LucideIcon
} from "lucide-react-native";
import { categoryColors, type CategoryKey } from "../../theme/tokens";

export type ToolStatus = "active" | "soon";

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
    title: "Media Downloader",
    description: "Unduh video dan audio dari platform populer."
  },
  convert: {
    title: "Konversi",
    description: "Ubah format gambar menjadi berkas yang siap dipakai."
  },
  preset: {
    title: "Preset",
    description: "Buat preset editing langsung dari sebuah tautan."
  },
  document: {
    title: "Dokumen",
    description: "Perkecil ukuran berkas tanpa kehilangan kualitas penting."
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
    slug: "tiktok-video",
    title: "TikTok Video",
    subtitle: "Video publik tanpa watermark",
    category: "media",
    icon: Download,
    status: "active",
    href: "/tools/tiktok"
  },
  {
    slug: "tiktok-audio",
    title: "TikTok Audio",
    subtitle: "Audio video menjadi MP3",
    category: "media",
    icon: Music2,
    status: "active",
    href: "/tools/tiktok"
  },
  {
    slug: "youtube-video",
    title: "YouTube Video",
    subtitle: "MP4 hingga 1080p",
    category: "media",
    icon: Youtube,
    status: "active",
    href: "/tools/youtube"
  },
  {
    slug: "youtube-audio",
    title: "YouTube Audio",
    subtitle: "Audio video menjadi MP3",
    category: "media",
    icon: Music2,
    status: "active",
    href: "/tools/youtube"
  },
  {
    slug: "instagram-media",
    title: "Instagram",
    subtitle: "Foto & video publik",
    category: "media",
    icon: Instagram,
    status: "soon",
    description: "Menyimpan foto atau video dari tautan Instagram publik. Belum tersedia karena belum ada jalur resmi tanpa bypass proteksi.",
    planned: ["Tempel tautan postingan publik", "Pilih media yang ingin disimpan", "Simpan ke galeri"]
  },
  {
    slug: "img-to-svg",
    title: "Vector IMG → SVG",
    subtitle: "Sedang maintenance",
    category: "convert",
    icon: FileImage,
    status: "soon",
    description: "Konversi gambar menjadi SVG/XML sedang dalam maintenance sementara. Silakan coba lagi nanti.",
    planned: ["Pilih gambar dari galeri", "Atur tingkat detail vektor", "Ekspor sebagai SVG"]
  },
  {
    slug: "image-to-xml",
    title: "Image → XML",
    subtitle: "Sedang maintenance",
    category: "convert",
    icon: ImageIcon,
    status: "soon",
    description: "Konversi gambar menjadi XML sedang dalam maintenance sementara. Silakan coba lagi nanti.",
    planned: ["Pilih gambar sumber", "Pratinjau struktur XML", "Ekspor berkas XML"]
  },
  {
    slug: "tiktok-to-preset",
    title: "TikTok → Preset AM",
    subtitle: "Tautan menjadi preset editing",
    category: "preset",
    icon: FileCode2,
    status: "soon",
    description: "Membuat preset Alight Motion dari tautan TikTok yang kamu pilih.",
    planned: ["Tempel tautan TikTok", "Pilih gaya preset", "Ekspor preset untuk Alight Motion"]
  },
  {
    slug: "document-compressor",
    title: "Document Compressor",
    subtitle: "PDF, DOCX, TXT, MD",
    category: "document",
    icon: FileArchive,
    status: "soon",
    description: "Memperkecil ukuran dokumen PDF, DOCX, TXT, dan MD tanpa merusak isi.",
    planned: ["Pilih dokumen dari penyimpanan", "Pilih tingkat kompresi", "Simpan hasil ke perangkat"]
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
