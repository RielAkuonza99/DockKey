import { ArrowLeft } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { SITE } from "../utils/constants";

const PAGES = {
  youtube: {
    name: "YouTube",
    eyebrow: "Tool media",
    title: "YouTube – Simpan video/audio",
    description:
      "Fitur penyimpanan video MP4 atau audio MP3 dari tautan publik YouTube tersedia di aplikasi mobile DockKey. Buka aplikasi untuk menggunakan fitur lengkap.",
    maintenance: false,
  },
  tiktok: {
    name: "TikTok",
    eyebrow: "Tool media",
    title: "TikTok – Simpan video tanpa watermark",
    description:
      "Fitur ekstrak video tanpa watermark atau audio MP3 dari tautan TikTok publik ada di aplikasi mobile DockKey. Buka aplikasi untuk menggunakan fitur lengkap.",
    maintenance: false,
  },
  vectorize: {
    name: "Vector IMG → SVG",
    eyebrow: "Tool konversi",
    title: "Vector IMG → SVG",
    description:
      "Konversi gambar raster menjadi SVG sedang dalam maintenance. Aktif kembali di versi aplikasi selanjutnya.",
    maintenance: true,
  },
};

export default function ToolPage({ slug }) {
  const page = PAGES[slug];

  return (
    <div className="min-h-screen px-2.5 py-2.5 sm:px-4 sm:py-4">
      <div className="shell">
        <a
          href="#konten"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:border-2 focus:border-ink focus:bg-paper focus:px-4 focus:py-2.5 focus:font-display focus:text-sm focus:font-semibold focus:text-ink focus:shadow-soft"
        >
          Lewati ke konten
        </a>
        <Header />
        <main id="konten" tabIndex={-1} className="pb-16 pt-8 sm:pt-12">
          <div className="container-x">
            <a
              href="/"
              className="chip transition-colors hover:border-ink/40 hover:text-ink"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali ke DockKey
            </a>

            {page ? (
              <>
                <div className="mt-8 max-w-3xl">
                  <h1 className="text-[clamp(2rem,5vw,3.6rem)] font-extrabold leading-[1.02] tracking-[-0.045em]">
                    {page.title}
                  </h1>
                  <p className="mt-5 text-[16px] leading-relaxed text-ink-soft">{page.description}</p>
                </div>

                <div className="mt-9 max-w-3xl rounded-[24px] bg-paper-deep/70 p-7 sm:p-9">
                  <h2 className="font-display text-xl font-bold">Fitur di aplikasi mobile</h2>
                  <p className="mt-2.5 max-w-md text-[15px] leading-7 text-ink-soft">
                    Fitur ini tersedia lengkap di aplikasi Android DockKey. Unduh aplikasi terbaru dari halaman
                    unduh untuk mengakses semua fitur.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a href="/#unduh" className="btn-primary">
                      Unduh aplikasi
                    </a>
                    <a href="/#tools" className="btn-ghost">
                      Lihat katalog
                    </a>
                  </div>
                </div>
              </>
            ) : (
              <div className="mt-9 max-w-xl rounded-[24px] bg-paper-deep/70 p-7 sm:p-9">
                <h1 className="text-2xl font-extrabold">Tool tidak ditemukan</h1>
                <p className="mt-2.5 text-[15px] leading-relaxed text-ink-soft">
                  Halaman ini belum tersedia. Kembali ke katalog untuk melihat tool yang aktif.
                </p>
                <a href="/#tools" className="btn-primary mt-6">
                  Lihat katalog
                </a>
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
