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

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/95 backdrop-blur-sm">
      <div className="container-x flex h-[68px] items-center justify-between gap-4">
        <a
          href="#beranda"
          className="flex items-center gap-2.5"
          aria-label="DockKey, kembali ke atas"
          onClick={() => setOpen(false)}
        >
          <DogMark className="h-9 w-9" />
          <span className="font-display text-[20px] font-extrabold tracking-[-0.03em]">DockKey</span>
          <span className="hidden border-l border-line pl-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft sm:block">
            RillKU
          </span>
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-[13.5px] font-semibold text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink"
            >
              {item.name}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href={SITE.apkUrl || "https://dockkeybackend.vercel.app/api/v2/releases/download/DockKey.apk"} download={SITE.apkFile} className="btn-primary hidden !px-4 !py-2.5 text-sm sm:inline-flex">
            <ArrowDownToLine className="h-4 w-4" />
            Unduh APK
          </a>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-ink/20 text-ink transition-colors hover:bg-paper-deep md:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Tutup menu" : "Buka menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div id="menu-mobile" hidden={!open} className="border-t border-line bg-paper px-5 pb-6 pt-2 md:hidden">
        <nav className="flex flex-col" aria-label="Navigasi seluler">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="border-b border-line py-3.5 font-display text-lg font-semibold"
            >
              {item.name}
            </a>
          ))}
        </nav>
        <a href={SITE.apkUrl || "https://dockkeybackend.vercel.app/api/v2/releases/download/DockKey.apk"} download={SITE.apkFile} onClick={() => setOpen(false)} className="btn-primary mt-6 w-full">
          <ArrowDownToLine className="h-4 w-4" />
          Unduh APK stabil {SITE.apkVersion}
        </a>
      </div>
    </header>
  );
}
