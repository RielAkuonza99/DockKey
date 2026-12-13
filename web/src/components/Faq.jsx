import { useState } from "react";
import { Plus } from "lucide-react";
import { FAQ } from "../data/faq";
import { SITE } from "../utils/constants";

export default function Faq() {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="border-t border-line py-16 sm:py-20">
      <div className="container-x">
        <div className="mx-auto max-w-[44rem] text-center">
          <h2 className="text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-[1.03] tracking-[-0.04em]">
            Pertanyaan yang paling sering muncul.
          </h2>
          <p className="mt-5 text-[16px] leading-relaxed text-ink-soft">
            Masih punya pertanyaan lain? Kirim pesan ke {SITE.email}.
          </p>
        </div>

        <div className="mx-auto mt-11 max-w-[52rem] border-t border-ink/15">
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
                    className="flex w-full items-start gap-5 py-5 text-left transition-colors hover:text-coral-deep"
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
                <p
                  id={`faq-answer-${index}`}
                  hidden={!expanded}
                  className="pb-5 pr-10 text-[15px] leading-7 text-ink-soft"
                >
                  {item.a}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
