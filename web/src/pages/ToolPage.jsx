import { ArrowLeft, ShieldCheck } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { SITE } from "../utils/constants";

const PAGES = {
  youtube: {
    name: "YouTube",
    eyebrow: "Tool media",
    title: "YouTube – Simpan video/audio",
    description: "Fitur penyimpanan video MP4 atau audio MP3 dari tautan Publik YouTube tersedia di aplikasi mobile DockKey. Buka aplikasi untuk menggunakan fitur lengkap.",
    maintenance: false,
  },
  tiktok: {
    name: "TikTok",
    eyebrow: "Tool media",
    title: "TikTok – Simpan video tanpa watermark",
    description: "Fitur ekstrak video tanpa watermark atau audio MP3 dari tautan TikTok Publik ada di aplikasi mobile DockKey. Buka aplikasi untuk menggunakan fitur lengkap.",
    maintenance: false,
  },
  vectorize: {
    name: "Vector IMG → SVG",
    eyebrow: "Tool konversi",
    title: "Vector IMG → SVG",
    description: "Konversi gambar raster menjadi SVG sedang dalam maintenance. Aktif kembali di versi aplikasi selanjutnya.",
    maintenance: true,
  },
};

export default function ToolPage({ slug }) {
  const page = PAGES[slug];

  return (
    <div className="min-h-screen">
      <Header />
      <main id="konten" className="pb-16 pt-8 sm:pt-12">
        <div className="container-x">
          <a href="#beranda" className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke DockKey
          </a>

          {page ? (
            <>
              <div className="mt-6 grid gap-6 border-b border-line pb-8">
                <div>
                  <span className="section-label">{page.eyebrow} · {page.name}</span>
                  <h1 className="mt-3 text-[clamp(2rem,5vw,3.6rem)] font-extrabold leading-[1.02] tracking-[-0.045em]">
                    {page.title}
                  </h1>
                  <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-ink-soft">{page.description}</p>
                </div>
              </div>

              <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-line bg-paper-card p-8 text-center">
                <p className="font-display text-xl font-bold">Fitur di Aplikasi Mobile</p>
                <p className="mx-auto mt-2 max-w-md text-[14px] leading-6 text-ink-soft">
                  Fitur ini tersedia secara lengkap di aplikasi Android DockKey. 
                  Unduh aplikasi terbaru dari halaman Unduh untuk mengakses semua fitur penuh.
                </p>
                <a href="#tools" className="btn-ghost mt-6">Kembali ke Katalog</a>
              </div>
            </>
          ) : (
            <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-line bg-paper-card p-8 text-center">
              <h1 className="text-2xl font-extrabold">Tool tidak ditemukan</h1>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
                Halaman ini belum tersedia. Kembali ke katalog untuk melihat tool yang aktif.
              </p>
              <a href="#tools" className="btn-primary mt-5">Lihat katalog</a>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <p className="sr-only">DockKey {SITE.version}</p>
    </div>
  );
}
