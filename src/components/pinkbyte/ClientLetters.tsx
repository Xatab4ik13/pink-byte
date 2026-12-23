import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, ZoomIn } from "lucide-react";
import clips from "@/assets/letter-clips.webp";
import { pic } from "@/lib/responsive";
import { CLIENT_LETTERS } from "./client-letters";
import { LetterReader } from "./LetterReader";
import "./client-letters.css";

export function ClientLetters() {
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLAnchorElement>(null);
  const [reading, setReading] = useState<number | null>(null);
  const [first, setFirst] = useState(0);
  const [viewport, api] = useEmblaCarousel({
    align: "start",
    loop: true,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });

  useEffect(() => {
    const el = panel.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        el.dataset["entered"] = "true";
        observer.disconnect();
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!api) return;
    const update = () => setFirst(api.selectedScrollSnap());
    api.on("select", update).on("reInit", update);
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);

  function open(event: MouseEvent<HTMLAnchorElement>, index: number) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    opener.current = event.currentTarget;
    setReading(index);
  }

  function close() {
    setReading(null);
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (!api || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    const delta = event.key === "ArrowLeft" ? -1 : 1;
    const slides = api.slideNodes();
    const from = slides.indexOf(document.activeElement as HTMLElement);
    if (from < 0) {
      if (delta < 0) api.scrollPrev();
      else api.scrollNext();
      return;
    }
    const target = (from + delta + slides.length) % slides.length;
    api.scrollTo(target);
    slides[target]?.focus({ preventScroll: true });
  }

  // Without JS or observers the native scrollable list and PDF links still work.
  const enhance =
    typeof ResizeObserver !== "undefined" && typeof IntersectionObserver !== "undefined";
  return (
    <section
      id="recommendations"
      className="container-pb pb-letters"
      aria-labelledby="letters-title"
    >
      <div className="pb-letters-panel" ref={panel} data-enhanced={!!api} onKeyDown={navigate}>
        <div className="pb-letters-heading">
          <h2 id="letters-title">Нас рекомендуют</h2>
          <img
            {...pic(clips, "(min-width: 1024px) 140px, 16vw")}
            width={320}
            height={233}
            loading="lazy"
            decoding="async"
            alt=""
          />
        </div>
        <div ref={enhance ? viewport : undefined} className="pb-letters-viewport">
          <div className="pb-letters-track">
            {CLIENT_LETTERS.map((letter, index) => (
              <a
                key={letter.id}
                href={letter.pdf}
                target="_blank"
                rel="noopener noreferrer"
                className="pb-letter"
                aria-haspopup="dialog"
                data-current={first === index}
                aria-label={`Открыть письмо от ${letter.name}`}
                onClick={(event) => open(event, index)}
              >
                <span className="pb-letter-paper">
                  <img
                    {...pic(
                      letter.preview,
                      "(min-width: 1024px) 254px, (min-width: 600px) 40vw, 75vw",
                    )}
                    width={620}
                    height={876}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    alt={`Письмо от ${letter.name} в адрес Pink Byte`}
                  />
                  <span className="pb-letter-lens" aria-hidden="true">
                    <ZoomIn />
                  </span>
                </span>
                <span className="pb-letter-name">{letter.name}</span>
              </a>
            ))}
          </div>
        </div>
        <div className="pb-letters-nav">
          <button type="button" aria-label="Предыдущее письмо" onClick={() => api?.scrollPrev()}>
            <ArrowLeft aria-hidden />
          </button>
          <button
            type="button"
            className="pb-letters-next"
            aria-label="Следующее письмо"
            onClick={() => api?.scrollNext()}
          >
            <ArrowRight aria-hidden />
          </button>
        </div>
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          {CLIENT_LETTERS[first]?.name}
        </span>
      </div>
      {reading !== null && <LetterReader index={reading} onChange={setReading} onClose={close} />}
    </section>
  );
}
