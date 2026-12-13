import { useState } from "react";
import { ArrowDownToLine, Check, Copy, ExternalLink, Github } from "lucide-react";
import { useInstallAction } from "../hooks/use-install-action";
import { SITE } from "../utils/constants";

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

  return (
    <section id="unduh" className="py-8 sm:py-12">
      <div className="container-x">
        <div className="rounded-[28px] bg-burgundy px-6 py-10 text-paper sm:px-10 sm:py-12">
          <div className="grid gap-10 lg:grid-cols-[1fr_0.85fr] lg:items-end">
            <div>
              <p className="text-[13px] font-bold text-coral">Unduhan resmi</p>
              <h2 className="mt-3 text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-tight tracking-[-0.035em]">
                Pasang satu APK, dapatkan semua tool.
              </h2>
              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-paper/75">
                Ini adalah rilis stabil {SITE.apkVersion} build {SITE.apkBuild}. Versi katalog saat ini {SITE.version}.
                Halaman ini menyesuaikan tombolnya dengan kondisi DockKey di perangkatmu.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                {action.primaryHref ? (
                  <a href={action.primaryHref} download={action.primaryDownload} className="btn !border-paper !bg-paper !text-ink hover:!bg-paper-deep">
                    <ArrowDownToLine className="h-4 w-4" />
                    {action.primaryLabel}
                  </a>
                ) : (
                  <button type="button" onClick={action.onPrimary} className="btn !border-paper !bg-paper !text-ink hover:!bg-paper-deep">
                    <ExternalLink className="h-4 w-4" />
                    {action.primaryLabel}
                  </button>
                )}
                {action.installed ? (
                  <a
                    href={SITE.releases}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn !border-paper/40 !text-paper hover:!border-paper hover:!bg-paper/10"
                  >
                    <Github className="h-4 w-4" />
                    Riwayat rilis
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={action.openApp}
                    className="btn !border-paper/40 !text-paper hover:!border-paper hover:!bg-paper/10"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Buka aplikasi
                  </button>
                )}
              </div>
              <p className="mt-4 max-w-lg text-[12px] leading-5 text-paper/60" aria-live="polite">
                {action.note}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-paper/15 pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-paper/45">Versi APK</dt>
                <dd className="mt-1.5 font-display text-xl font-bold">{SITE.apkVersion}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-paper/45">Build</dt>
                <dd className="mt-1.5 font-display text-xl font-bold">{SITE.apkBuild}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-paper/45">Ukuran</dt>
                <dd className="mt-1.5 font-display text-xl font-bold">{SITE.apkSize}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-paper/45">Sistem</dt>
                <dd className="mt-1.5 font-display text-xl font-bold">Android 9–15</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-paper/45">SHA-256</dt>
                <dd className="mt-1.5 flex items-start gap-2 font-mono text-[11px] leading-5 text-paper/80">
                  <span className="min-w-0 flex-1 break-all">{SITE.sha256}</span>
                  <button
                    type="button"
                    onClick={() => void copyHash()}
                    className="shrink-0 rounded-md border border-paper/25 p-1.5 transition-colors hover:bg-paper/10"
                    aria-label="Salin SHA-256"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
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
