import { useEffect, useState } from "react";
import { ArrowDownToLine, Menu, X } from "lucide-react";
import { DogMark } from "./Brand";
import { NAV, SITE } from "../utils/constants";

export default function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 768px)");
    const onDesktop = (event) => {
      if (event.matches) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, []);

  const apkHref = SITE.apkUrl || "https://dockkeybackend.vercel.app/api/v2/releases/download/DockKey.apk";

  return (
    <header className="sticky top-0 z-50 -mx-2.5 border-b border-line bg-paper sm:-mx-4">
      <div className="flex h-[68px] items-center justify-between gap-4 px-5 sm:px-8">
        <a
          href="/"
          className="flex shrink-0 items-center gap-2.5"
          aria-label="DockKey, kembali ke beranda"
          onClick={() => setOpen(false)}
        >
          <DogMark className="h-9 w-9" />
          <span className="font-display text-[20px] font-extrabold tracking-[-0.03em]" translate="no">
            DockKey
          </span>
          <span
            className="hidden border-l border-line pl-2.5 text-[12px] font-semibold text-ink-soft sm:block md:hidden lg:block"
            translate="no"
          >
            RillKU
          </span>
        </a>

        <nav className="hidden items-center gap-1 rounded-full border border-line bg-paper-deep/60 p-1 md:flex" aria-label="Navigasi utama">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} className="nav-pill">
              {item.name}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <a href={apkHref} download={SITE.apkFile} className="btn-primary hidden !px-5 !py-2.5 text-sm sm:inline-flex">
            <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
            Unduh APK
          </a>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 text-ink transition-colors hover:bg-paper-deep md:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Tutup menu" : "Buka menu"}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div id="menu-mobile" hidden={!open} className="border-t border-line bg-paper px-5 pb-6 pt-3 md:hidden">
        <nav className="flex flex-col" aria-label="Navigasi seluler">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-2xl px-2 py-3.5 font-display text-lg font-semibold transition-colors hover:bg-paper-deep"
            >
              {item.name}
            </a>
          ))}
        </nav>
        <a href={apkHref} download={SITE.apkFile} onClick={() => setOpen(false)} className="btn-primary mt-5 w-full">
          <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
          Unduh APK stabil {SITE.apkVersion}
        </a>
      </div>
    </header>
  );
}
