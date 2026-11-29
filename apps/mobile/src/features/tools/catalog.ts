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
    subtitle: "Unduh video tanpa watermark",
    category: "media",
    icon: Download,
    status: "soon",
    description: "Menyimpan video TikTok ke galeri dengan kualitas terbaik yang tersedia.",
    planned: ["Tempel tautan video TikTok", "Pilih kualitas unduhan", "Simpan langsung ke galeri"]
  },
  {
    slug: "tiktok-audio",
    title: "TikTok Audio",
    subtitle: "Simpan audio menjadi MP3",
    category: "media",
    icon: Music2,
    status: "soon",
    description: "Mengambil audio dari video TikTok dan menyimpannya sebagai berkas MP3.",
    planned: ["Tempel tautan video TikTok", "Ekstrak audio asli", "Simpan sebagai MP3"]
  },
  {
    slug: "youtube-video",
    title: "YouTube Video",
    subtitle: "Unduh video sesuai pilihan",
    category: "media",
    icon: Youtube,
    status: "soon",
    description: "Mengunduh video YouTube pada resolusi yang tersedia untuk diakses offline.",
    planned: ["Tempel tautan YouTube", "Pilih resolusi", "Simpan ke galeri"]
  },
  {
    slug: "youtube-audio",
    title: "YouTube Audio",
    subtitle: "Simpan audio menjadi MP3",
    category: "media",
    icon: Music2,
    status: "soon",
    description: "Mengubah video YouTube menjadi berkas audio MP3 yang siap diputar offline.",
    planned: ["Tempel tautan YouTube", "Pilih kualitas audio", "Simpan sebagai MP3"]
  },
  {
    slug: "instagram-media",
    title: "Instagram",
    subtitle: "Unduh foto & video publik",
    category: "media",
    icon: Instagram,
    status: "soon",
    description: "Menyimpan foto atau video dari tautan Instagram publik.",
    planned: ["Tempel tautan postingan publik", "Pilih media yang ingin disimpan", "Simpan ke galeri"]
  },
  {
    slug: "img-to-svg",
    title: "Vector IMG → SVG",
    subtitle: "Ubah gambar menjadi vektor",
    category: "convert",
    icon: FileImage,
    status: "soon",
    description: "Mengubah gambar raster menjadi SVG yang bisa diperbesar tanpa pecah.",
    planned: ["Pilih gambar dari galeri", "Atur tingkat detail vektor", "Ekspor sebagai SVG"]
  },
  {
    slug: "image-to-xml",
    title: "Image → XML",
    subtitle: "Generator XML dari gambar",
    category: "convert",
    icon: ImageIcon,
    status: "soon",
    description: "Menyusun berkas XML dari gambar untuk kebutuhan alur kerja tertentu.",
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
