import { useState } from "react";
import { ArrowDownToLine, Check, Copy, ExternalLink, Github } from "lucide-react";
import { useInstallAction } from "../hooks/use-install-action";
import { SITE, nbsp } from "../utils/constants";

export default function Download() {
  const [copied, setCopied] = useState(false);
  const action = useInstallAction();

  async function copyHash() {
    try {
      await navigator.clipboard.writeText(SITE.sha256);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const specs = [
    { label: "Versi APK", value: SITE.apkVersion },
    { label: "Build", value: SITE.apkBuild },
    { label: "Ukuran", value: nbsp(SITE.apkSize) },
    { label: "Android", value: "7–15" },
  ];

  return (
    <section id="unduh" className="py-8 sm:py-10">
      <div className="container-x">
        <div className="on-dark rounded-[28px] bg-burgundy px-6 py-11 text-paper sm:px-10 sm:py-14">
          <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
            <div>
              <h2 className="max-w-[20ch] text-[clamp(2rem,3.4vw,3rem)] font-extrabold leading-[1.04] tracking-[-0.04em]">
                Pasang satu APK, dapatkan semua tool.
              </h2>
              <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-paper/75">
                Rilis stabil {SITE.apkVersion} build {SITE.apkBuild}, katalog {SITE.version}. Halaman ini
                menyesuaikan tombolnya dengan kondisi DockKey di perangkatmu.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                {action.primaryHref ? (
                  <a href={action.primaryHref} download={action.primaryDownload} className="btn-light">
                    <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
                    {action.primaryLabel}
                  </a>
                ) : (
                  <button type="button" onClick={action.onPrimary} className="btn-light">
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    {action.primaryLabel}
                  </button>
                )}
                {action.installed ? (
                  <a
                    href={SITE.releases}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline-light"
                  >
                    <Github className="h-4 w-4" aria-hidden="true" />
                    Riwayat rilis
                  </a>
                ) : (
                  <button type="button" onClick={action.openApp} className="btn-outline-light">
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    Buka aplikasi
                  </button>
                )}
              </div>

              <p className="mt-5 max-w-lg text-[13px] leading-5 text-paper/65" aria-live="polite">
                {action.note}
              </p>
            </div>

            <dl className="grid grid-cols-1 gap-x-8 gap-y-6 self-start border-t border-paper/20 pt-8 sm:grid-cols-2 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
              {specs.map((spec) => (
                <div key={spec.label}>
                  <dt className="text-[13px] font-semibold text-paper/55">{spec.label}</dt>
                  <dd className="mt-1.5 whitespace-nowrap font-display text-2xl font-bold tabular-nums">{spec.value}</dd>
                </div>
              ))}
              <div className="sm:col-span-2">
                <dt className="text-[13px] font-semibold text-paper/55">SHA-256</dt>
                <dd className="mt-2 flex items-start gap-3 rounded-2xl bg-paper/10 px-4 py-3 font-mono text-[12px] leading-5 text-paper/85">
                  <span className="min-w-0 flex-1 break-all">{SITE.sha256}</span>
                  <button
                    type="button"
                    onClick={() => void copyHash()}
                    className="shrink-0 rounded-full border border-paper/30 p-1.5 transition-colors hover:bg-paper/15"
                    aria-label="Salin SHA-256"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </dd>
                <p className="sr-only" aria-live="polite">{copied ? "SHA-256 tersalin" : ""}</p>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
