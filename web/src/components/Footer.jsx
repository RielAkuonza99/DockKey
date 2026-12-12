import { DogMark } from "./Brand";
import { NAV, SITE } from "../utils/constants";

export default function Footer() {
  return (
    <footer className="border-t border-ink/15 py-10">
      <div className="container-x flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <DogMark className="h-8 w-8" />
            <span className="font-display text-lg font-extrabold tracking-[-0.03em]">DockKey</span>
          </div>
          <p className="mt-3 max-w-xs text-[13px] leading-6 text-ink-soft">
            Satu aplikasi Android untuk pekerjaan kecil yang sering berulang.
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] font-semibold text-ink-soft" aria-label="Navigasi footer">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} className="transition-colors hover:text-coral-deep">
              {item.name}
            </a>
          ))}
          <a href={SITE.repo} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-coral-deep">
            Sumber
          </a>
        </nav>
      </div>

      <div className="container-x mt-8 flex flex-col gap-2 border-t border-line pt-5 text-[12px] text-ink-soft sm:flex-row sm:justify-between">
        <span>© {new Date().getFullYear()} {SITE.developer} / {SITE.brand}</span>
        <span>
          Katalog {SITE.version} · APK stabil {SITE.apkVersion}
        </span>
      </div>
    </footer>
  );
}
