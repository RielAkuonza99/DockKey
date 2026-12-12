import { ArrowDownToLine, ArrowUpRight, Check, ExternalLink, Image as ImageIcon, Instagram, Music2, Sparkles, Youtube } from "lucide-react";
import { DogMark } from "./Brand";
import { useInstallAction } from "../hooks/use-install-action";
import { SITE, TOOLS } from "../utils/constants";

const toolIcons = {
  "am-generator": Sparkles,
  youtube: Youtube,
  tiktok: Music2,
  vectorize: ImageIcon,
  instagram: Instagram,
};

export default function Hero() {
  const action = useInstallAction();

  return (
    <section id="beranda" className="pb-16 pt-12 sm:pb-20 sm:pt-16 lg:pt-20">
      <div className="container-x grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="hero-enter">
          <p className="text-[13px] font-bold text-coral-deep">Aplikasi Android oleh RillKU</p>
          <h1 className="mt-5 text-[clamp(2.6rem,6vw,4.6rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">
            Pekerjaan kecil, tanpa tab tambahan.
          </h1>
          <p className="mt-6 max-w-[36rem] text-[17px] leading-relaxed text-ink-soft sm:text-lg">
            DockKey menyatukan verifikasi Alight Motion, unduhan YouTube dan TikTok, serta konversi gambar ke SVG
            dalam satu aplikasi Android. Tanpa akun, tanpa iklan, tanpa langkah yang tidak perlu.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {action.primaryHref ? (
              <a href={action.primaryHref} download={action.primaryDownload} className="btn-primary group">
                <ArrowDownToLine className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
                {action.primaryLabel}
              </a>
            ) : (
              <button type="button" onClick={action.onPrimary} className="btn-primary group">
                <ExternalLink className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                {action.primaryLabel}
              </button>
            )}
            {action.installed ? (
              <a href="#tools" className="btn-ghost">
                Lihat tool
                <ArrowUpRight className="h-4 w-4" />
              </a>
            ) : (
              <button type="button" onClick={action.openApp} className="btn-ghost">
                Buka aplikasi
                <ExternalLink className="h-4 w-4" />
              </button>
            )}
          </div>
          <p className="mt-3 text-[12px] leading-5 text-ink-soft/80" aria-live="polite">
            {action.note}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-ink-soft">
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 text-moss" /> Android 7–15
            </span>
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 text-moss" /> Riwayat di perangkat
            </span>
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 text-moss" /> Gratis
            </span>
          </div>
        </div>

        <div className="hero-enter-delay mx-auto w-full max-w-[460px]">
          <div className="overflow-hidden rounded-[28px] bg-burgundy p-6 text-paper shadow-soft sm:p-8">
            <div className="flex items-center justify-between border-b border-paper/15 pb-5">
              <div className="flex items-center gap-2.5">
                <DogMark className="h-9 w-9" />
                <div>
                  <p className="font-display text-lg font-bold leading-none">DockKey</p>
                  <p className="mt-1 text-[11px] text-paper/60">Katalog {SITE.version}</p>
                </div>
              </div>
              <span className="rounded-full bg-coral px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink">
                RillKU
              </span>
            </div>

            <ul className="mt-2">
              {TOOLS.map((tool) => {
                const Icon = toolIcons[tool.slug] ?? Sparkles;
                return (
                  <li key={tool.slug} className="flex items-center gap-3 border-b border-paper/10 py-3.5 last:border-b-0">
                    <Icon className="h-5 w-5 shrink-0 text-coral" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate font-display text-[15px] font-semibold">{tool.name}</span>
                    <span
                      className={`shrink-0 text-[10px] font-bold uppercase tracking-[0.12em] ${
                        tool.status === "active" ? "text-paper/70" : "text-coral"
                      }`}
                    >
                      {tool.status === "active" ? "Aktif" : tool.status === "maintenance" ? "Maintenance" : "Segera"}
                    </span>
                  </li>
                );
              })}
            </ul>

            <p className="mt-5 border-t border-paper/15 pt-4 text-[12px] leading-5 text-paper/65">
              Versi katalog {SITE.version}. APK stabil yang tersedia saat ini {SITE.apkVersion} · {SITE.apkSize}.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
