import { ArrowUpRight, FileText, Image as ImageIcon, Instagram, Layers, ListMusic, Music2, Sparkles, Youtube } from "lucide-react";
import { TOOLS } from "../utils/constants";

const toolIcons = {
  "am-generator": Sparkles,
  youtube: Youtube,
  tiktok: Music2,
  instagram: Instagram,
  "remove-bg": Layers,
  vectorize: ImageIcon,
  "tiktok-to-preset": ListMusic,
  "document-compressor": FileText,
};

/** Blok warna bergantian: satu-satunya gerakan berani di halaman. */
const TONES = [
  { card: "bg-burgundy text-paper", icon: "bg-paper/15 text-coral" },
  { card: "bg-coral-soft text-ink", icon: "bg-paper text-coral-deep" },
  { card: "bg-paper-deep text-ink", icon: "bg-paper text-ink" },
  { card: "bg-moss/10 text-ink", icon: "bg-paper text-moss" },
  { card: "bg-paper text-ink ring-1 ring-ink/10", icon: "bg-paper-deep text-ink" },
];

/** Kartu khusus tool yang sedang maintenance — jangan tercampur ke rotasi warna. */
const MAINTENANCE = {
  card: "bg-paper text-ink border-2 border-dashed border-ink/25",
  icon: "bg-paper-deep text-ink",
};

export default function Tools() {
  return (
    <section id="tools" className="border-t border-line py-16 sm:py-20">
      <div className="container-x">
        <div className="mx-auto max-w-[44rem] text-center">
          <h2 className="text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-[1.03] tracking-[-0.04em]">
            Fitur di aplikasi DockKey
          </h2>
          <p className="mt-5 text-[16px] leading-relaxed text-ink-soft">
            Delapan tool, satu aplikasi. Semuanya jalan offline di ponselmu tanpa akun.
          </p>
        </div>

        <ul className="mt-11 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool, index) => {
            const Icon = toolIcons[tool.slug] ?? Sparkles;
            const available = tool.status === "active";
            const tone = available ? TONES[index % TONES.length] : MAINTENANCE;
            const dark = tone.card.includes("burgundy");
            const body = (
              <>
                <div className="flex items-start justify-between gap-3">
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl ${tone.icon}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-bold ${
                      available ? "bg-moss-deep text-paper" : "bg-coral text-ink"
                    }`}
                  >
                    {available ? "Aktif" : "Maintenance"}
                  </span>
                </div>

                <div className="mt-8">
                  <h3 className="font-display text-[22px] font-bold leading-tight tracking-[-0.02em]">{tool.name}</h3>
                  <p className={`mt-2 text-[14.5px] leading-6 ${dark ? "text-paper/75" : "text-ink-soft"}`}>
                    {tool.tagline}
                  </p>
                </div>

                <div
                  className={`mt-6 flex items-center justify-between gap-3 border-t pt-4 text-[13px] ${
                    dark ? "border-paper/20 text-paper/70" : "border-ink/10 text-ink-soft"
                  }`}
                >
                  <span>{tool.note}</span>
                  {tool.href ? (
                    <ArrowUpRight
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
                        dark ? "text-coral" : "text-coral-deep"
                      }`}
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
              </>
            );

            return (
              <li key={tool.slug} className="h-full">
                {tool.href ? (
                  <a
                    href={tool.href}
                    className={`flex h-full min-h-[248px] flex-col rounded-[24px] p-6 transition-transform duration-200 hover:-translate-y-1 ${tone.card}`}
                  >
                    {body}
                  </a>
                ) : (
                  <div className={`flex h-full min-h-[248px] flex-col rounded-[24px] p-6 ${tone.card}`}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
