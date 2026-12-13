import { ArrowDownToLine } from "lucide-react";
import { useInstallAction } from "../hooks/use-install-action";

const FACTS = ["Android 9–15", "Gratis, tanpa iklan", "Tanpa akun", "Riwayat di perangkat"];

export default function Hero() {
  const action = useInstallAction();

  return (
    <section id="beranda" className="pb-14 pt-12 sm:pb-16 sm:pt-16 lg:pt-20">
      <div className="container-x hero-enter text-center">
        <h1 className="mx-auto max-w-[15ch] text-[clamp(2.6rem,7vw,5.25rem)] font-extrabold leading-[0.96] tracking-[-0.045em]">
          Pekerjaan kecil, tanpa tab tambahan.
        </h1>

        <p className="mx-auto mt-6 max-w-[44rem] text-[17px] leading-relaxed text-ink-soft sm:text-lg">
          DockKey menyatukan verifikasi Alight Motion, unduhan YouTube dan TikTok, serta konversi gambar ke SVG
          dalam satu aplikasi Android.
        </p>

        <div className="mt-8 flex justify-center">
          <a href={action.primaryHref} download={action.primaryDownload} className="btn-primary group">
            <ArrowDownToLine
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5"
              aria-hidden="true"
            />
            {action.primaryLabel}
          </a>
        </div>

        <p className="mx-auto mt-4 max-w-[42rem] text-[13px] leading-5 text-ink-soft" aria-live="polite">
          {action.note}
        </p>

        <ul className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          {FACTS.map((fact) => (
            <li key={fact} className="chip">
              {fact}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
