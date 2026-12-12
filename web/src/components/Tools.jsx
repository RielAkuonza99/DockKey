import { Lock } from "lucide-react";
import { TOOLS } from "../utils/constants";

export default function Tools() {
  return (
    <section id="tools" className="border-t border-line py-16 sm:py-20">
      <div className="container-x grid gap-10 lg:grid-cols-[0.38fr_0.62fr] lg:gap-16">
        <div>
          <p className="section-label">Tool</p>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.035em]">
            Fitur di aplikasi DockKey
          </h2>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink-soft">
            Semua tool di bawah ini tersedia dalam aplikasi mobile DockKey. Untuk unduh aplikasi terbaru, lihat halaman Unduh.
          </p>
        </div>

        <ul className="border-t border-ink/15">
          {TOOLS.map((tool) => {
            const available = tool.status === "active";
            return (
              <li key={tool.slug} className="border-b border-ink/15">
                <div className="flex items-center gap-4 py-3 sm:px-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-xl font-bold tracking-[-0.02em] sm:text-2xl">{tool.name}</h3>
                    <p className="mt-1 text-[14px] leading-6 text-ink-soft">{tool.tagline}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
                      available ? "bg-moss/10 text-moss" : "bg-coral-soft text-coral-deep"
                    }`}
                  >
                    {tool.note}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
