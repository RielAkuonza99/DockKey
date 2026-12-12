import { useState } from "react";
import { Plus } from "lucide-react";
import { FAQ } from "../data/faq";
import { SITE } from "../utils/constants";

export default function Faq() {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="border-t border-line py-16 sm:py-20">
      <div className="container-x grid gap-10 lg:grid-cols-[0.38fr_0.62fr] lg:gap-16">
        <div>
          <p className="section-label">FAQ</p>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.035em]">
            Pertanyaan yang paling sering muncul.
          </h2>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink-soft">
            Masih punya pertanyaan lain? Kirim pesan ke {SITE.email}.
          </p>
        </div>

        <div className="border-t border-ink/15">
          {FAQ.map((item, index) => {
            const expanded = open === index;
            return (
              <div key={item.q} className="border-b border-ink/15">
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpen(expanded ? -1 : index)}
                    aria-expanded={expanded}
                    aria-controls={`faq-answer-${index}`}
                    className="flex w-full items-start gap-4 py-5 text-left transition-colors hover:text-coral-deep"
                  >
                    <span className="min-w-0 flex-1 font-display text-[17px] font-bold leading-6 sm:text-lg">
                      {item.q}
                    </span>
                    <Plus
                      className={`mt-0.5 h-5 w-5 shrink-0 text-coral-deep transition-transform duration-200 ${
                        expanded ? "rotate-45" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {expanded ? (
                  <p id={`faq-answer-${index}`} className="pb-5 pr-9 text-[15px] leading-7 text-ink-soft">
                    {item.a}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
