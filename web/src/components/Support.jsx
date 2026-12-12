import { ArrowUpRight, Heart } from "lucide-react";
import { DeveloperAvatar, Wordmark } from "./Brand";
import { SITE } from "../utils/constants";

export default function Support() {
  return (
    <section id="tentang" className="border-t border-line py-14 sm:py-16">
      <div className="container-x flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <DeveloperAvatar className="h-12 w-12" />
          <div>
            <p className="text-[13px] font-bold text-ink">Dibuat oleh {SITE.developer}</p>
            <p className="mt-1 text-[13px] text-ink-soft">di bawah identitas {SITE.brand} · Lisensi MIT</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[14px] font-semibold">
          <a href={SITE.repo} target="_blank" rel="noopener noreferrer" className="link-underline inline-flex items-center gap-1">
            GitHub <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a href={`mailto:${SITE.email}`} className="link-underline">
            Email
          </a>
          <a href={SITE.donate} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-coral-deep hover:underline">
            <Heart className="h-4 w-4" /> Dukung pengembangan
          </a>
        </div>

        <Wordmark className="hidden w-28 opacity-80 lg:block" />
      </div>
    </section>
  );
}
