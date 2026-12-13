import { ArrowUpRight, Heart } from "lucide-react";
import { DeveloperAvatar, Wordmark } from "./Brand";
import { SITE } from "../utils/constants";

export default function Support() {
  return (
    <section id="tentang" className="border-t border-line py-14 sm:py-16">
      <div className="container-x">
        <div className="flex flex-col gap-8 rounded-[28px] border border-line bg-paper-deep/50 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-center gap-4">
            <DeveloperAvatar className="h-14 w-14" />
            <div>
              <p className="font-display text-[17px] font-bold">Dibuat oleh {SITE.developer}</p>
              <p className="mt-1 text-[14px] text-ink-soft">
                di bawah identitas <span translate="no">{SITE.brand}</span>, lisensi MIT
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-3 text-[14px]">
            <a
              href={SITE.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="link inline-flex items-center gap-1"
            >
              GitHub <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a href={`mailto:${SITE.email}`} className="link">
              Email
            </a>
            <a
              href={SITE.donate}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-coral px-4 py-2.5 font-display text-[14px] font-semibold text-ink transition-colors hover:bg-coral-deep hover:text-paper"
            >
              <Heart className="h-4 w-4" aria-hidden="true" /> Dukung pengembangan
            </a>
          </div>

          <span className="hidden rounded-2xl bg-burgundy px-5 py-4 lg:block">
            <Wordmark className="h-7 w-auto" />
          </span>
        </div>
      </div>
    </section>
  );
}
