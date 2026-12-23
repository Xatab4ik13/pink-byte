import { type ReactNode, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useAnswerEntrance } from "./use-answer-entrance";

type Props = {
  headingId: string;
  title: string;
  prefix: string;
  items: readonly { q: string; answer: ReactNode }[];
};

export function ServiceQuestions({ headingId, title, prefix, items }: Props) {
  const firstAnswer = useAnswerEntrance<HTMLDivElement>();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="container-pb pb-app-faq pt-16 md:pt-24" aria-labelledby={headingId}>
      <div className="grid gap-8 lg:grid-cols-[1fr_1.45fr] lg:gap-14">
        <h2 id={headingId} className="pb-app-heading">
          {title}
        </h2>
        <div className="grid min-w-0 gap-3">
          {items.map((item, index) => {
            const on = open === index;
            return (
              <div key={item.q} className="rounded-2xl border border-border">
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpen(on ? null : index)}
                    aria-expanded={on}
                    aria-controls={`${prefix}-answer-${index}`}
                    className="pb-faq-toggle"
                  >
                    <span aria-hidden className="pb-faq-icon">
                      {on ? <Minus /> : <Plus />}
                    </span>
                    <span>{item.q}</span>
                  </button>
                </h3>
                <div
                  id={`${prefix}-answer-${index}`}
                  aria-hidden={!on}
                  inert={!on}
                  data-open={on}
                  className="pb-faq-reveal"
                >
                  <div className="pb-faq-answer-clip">
                    <div ref={index === 0 ? firstAnswer : undefined} className="pb-faq-answer">
                      {item.answer}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
