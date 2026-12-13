import { DogMark } from "./Brand";
import { NAV, SITE } from "../utils/constants";

const links = [
  { group: "Proyek", items: [
    { name: "Sumber kode", href: SITE.repo },
    { name: "Riwayat rilis", href: SITE.releases },
    { name: "Baca README", href: SITE.readme },
  ]},
  { group: "Kontak", items: [
    { name: "Email pengembang", href: `mailto:${SITE.email}` },
    { name: "Dukung pengembangan", href: SITE.donate },
  ]},
];

export default function Footer() {
  return (
    <footer className="pb-1 pt-6">
      <div className="container-x">
        <div className="on-dark rounded-[28px] bg-burgundy px-6 py-10 text-paper sm:px-10 sm:py-12">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-2.5">
                <DogMark className="h-9 w-9" />
                <span className="font-display text-xl font-extrabold tracking-[-0.03em]" translate="no">
                  DockKey
                </span>
              </div>
              <p className="mt-4 max-w-xs text-[14px] leading-6 text-paper/70">
                Satu aplikasi Android untuk pekerjaan kecil yang sering berulang.
              </p>
            </div>

            <nav aria-label="Navigasi footer">
              <p className="font-display text-[15px] font-bold">Halaman</p>
              <ul className="mt-4 space-y-2.5 text-[14px] text-paper/70">
                {NAV.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} className="transition-colors hover:text-paper">
                      {item.name}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {links.map((column) => (
              <nav key={column.group} aria-label={column.group}>
                <p className="font-display text-[15px] font-bold">{column.group}</p>
                <ul className="mt-4 space-y-2.5 text-[14px] text-paper/70">
                  {column.items.map((item) => (
                    <li key={item.name}>
                      <a
                        href={item.href}
                        {...(item.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="transition-colors hover:text-paper"
                      >
                        {item.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-paper/20 pt-6 text-[13px] text-paper/60 sm:flex-row sm:items-center sm:justify-between">
            <span>
              © {new Date().getFullYear()} {SITE.developer} / <span translate="no">{SITE.brand}</span>
            </span>
            <span className="tabular-nums">APK stabil {SITE.apkVersion} build {SITE.apkBuild}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
