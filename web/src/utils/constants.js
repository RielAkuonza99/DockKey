import release from "../../release.json";

// `import.meta.env` is the only env object Vite exposes to browser code.
// `process.env` is undefined in the bundle, which previously made every
// runtime override silently fall back to hardcoded values.
const env = import.meta.env;

export const SITE = {
  name: "DockKey",
  brand: "RillKU",
  developer: "Riel Akuonza",
  // Release metadata comes from release.json (updated by the release pipeline)
  // and can still be overridden at build time through VITE_APP_* variables.
  version: env.VITE_APP_VERSION ?? release.catalogVersion,
  apkVersion: env.VITE_APP_APK_VERSION ?? release.apkVersion,
  apkBuild: String(env.VITE_APP_APK_BUILD ?? release.apkBuild),
  apkFile: env.VITE_APP_APK_FILE ?? release.apkFile,
  apkSize: env.VITE_APP_APK_SIZE ?? release.apkSize,
  apkBytes: Number(env.VITE_APP_APK_BYTES ?? release.apkBytes),
  // Set at runtime from the backend manifest when available.
  apkUrl: release.url ?? "",
  sha256: env.VITE_APP_SHA256 ?? release.sha256,
  repo: "https://github.com/RielAkuonza99/DockKey",
  readme: "https://github.com/RielAkuonza99/DockKey/blob/main/README.md",
  releases: "https://github.com/RielAkuonza99/DockKey/releases",
  releaseUrl: "https://github.com/RielAkuonza99/DockKey/releases",
  email: "rielakuonza3@gmail.com",
  donate: "https://teer.id/riel_akuonza",
};

/** Overwrites release fields from the live backend manifest. */
export function applyRelease(manifest) {
  if (!manifest || typeof manifest.apkVersion !== "string") return;
  SITE.apkVersion = manifest.apkVersion;
  SITE.apkBuild = String(manifest.apkBuild ?? SITE.apkBuild);
  SITE.apkFile = manifest.apkFile ?? SITE.apkFile;
  SITE.apkSize = manifest.apkSize ?? SITE.apkSize;
  SITE.apkBytes = Number(manifest.apkBytes ?? SITE.apkBytes);
  SITE.apkUrl = manifest.url ?? SITE.apkUrl;
  SITE.sha256 = manifest.sha256 ?? SITE.sha256;
}

export const NAV = [
  { name: "Tools", href: "#tools" },
  { name: "Download", href: "#unduh" },
  { name: "Keamanan", href: "#keamanan" },
  { name: "FAQ", href: "#faq" },
];

/** Spasi tak terputus untuk satuan (MB, versi) agar tidak patah di akhir baris. */
export function nbsp(value) {
  return String(value).replace(/ /g, "\u00A0");
}

export const TOOLS = [
  {
    slug: "am-generator",
    name: "AM Generator",
    tagline: "Verifikasi email dan magic link",
    status: "active",
    href: null,
    note: "Akses di aplikasi mobile DockKey",
  },
  {
    slug: "youtube",
    name: "YouTube",
    tagline: "Simpan video MP4 atau audio MP3 dari tautan publik",
    status: "active",
    href: "/tools/youtube",
    note: "Fitur di aplikasi DockKey",
  },
  {
    slug: "tiktok",
    name: "TikTok",
    tagline: "Simpan video tanpa watermark atau ekstrak audionya",
    status: "active",
    href: "/tools/tiktok",
    note: "Fitur di aplikasi DockKey",
  },
  {
    slug: "instagram",
    name: "Instagram",
    tagline: "Simpan video atau audio dari post publik",
    status: "active",
    href: null,
    note: "Fitur di aplikasi DockKey",
  },
  {
    slug: "remove-bg",
    name: "Hapus Latar (AI)",
    tagline: "Hilangkan background foto dan simpan PNG transparan",
    status: "active",
    href: null,
    note: "Fitur di aplikasi DockKey",
  },
  {
    slug: "tiktok-to-preset",
    name: "TikTok → Preset AM",
    tagline: "Temukan tautan preset Alight Motion di caption TikTok",
    status: "active",
    href: null,
    note: "Fitur di aplikasi DockKey",
  },
  {
    slug: "document-compressor",
    name: "Kompres Dokumen",
    tagline: "Perkecil ukuran PDF langsung dari ponsel",
    status: "active",
    href: null,
    note: "Fitur di aplikasi DockKey",
  },
  {
    slug: "vectorize",
    name: "Vector IMG → SVG",
    tagline: "Ubah gambar raster menjadi SVG/XML yang tetap tajam",
    status: "active",
    href: "/tools/vectorize",
    note: "Fitur di aplikasi DockKey",
  },
];

export const RELEASES = [
  { version: SITE.apkVersion, label: "Katalog aktif", detail: "Tool YouTube, TikTok, Instagram, dan Hapus Latar; kuota harian per tool; profil akun" },
  { version: SITE.apkVersion, label: "APK stabil", detail: `build ${SITE.apkBuild} · ${SITE.apkSize}` },
];
