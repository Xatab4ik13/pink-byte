import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import citymebel from "@/assets/slide-citymebel.webp.asset.json";
import nikitsky from "@/assets/slide-nikitsky.webp.asset.json";
import chinar from "@/assets/slide-chinar.webp.asset.json";
import gold from "@/assets/slide-gold.webp.asset.json";
import { Reveal, btn } from "./primitives";
import { pic } from "@/lib/responsive";

const SLIDE_SIZES = "(min-width: 1280px) 1088px, (min-width: 640px) 85vw, 97vw";
const withIndex = (set: ReadonlySet<number>, ...indexes: number[]) => (indexes.every((index) => set.has(index)) ? set : new Set([...set, ...indexes]));

export const SLIDES = [
  { src: citymebel.url, title: "CityMebel", desc: "Интернет-витрина мебельной фабрики", to: "/portfolio/citymebel" },
  { src: nikitsky.url, title: "Никитский, 6", desc: "Многостраничный сайт клубного дома", to: "/portfolio/nikitsky-6" },
  { src: chinar.url, title: "CHINAR", desc: "Сайт центра китайского языка", to: "/portfolio/chinar" },
  { src: gold.url, title: "Brionilux", desc: "Интернет-магазин розеток и выключателей", to: "/portfolio/brionilux" },
] as const;

export function Projects({ title, text }: { title?: ReactNode; text?: string } = {}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const section = useRef<HTMLElement>(null);
  // Pictures load in order: the first slide as the section comes near, its neighbours once the slider is about
  // to be seen and the active picture has arrived, the others when the visitor moves on. Boundary clones reuse a picture only after its original has loaded.
  const [wanted, setWanted] = useState<ReadonlySet<number>>(() => new Set());
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(() => new Set());
  // The slide picture already on screen backs the enlarged original while that one loads.
  const [preview, setPreview] = useState("");
  // The original is requested only once the visitor enlarges a picture.
  const [zoomed, setZoomed] = useState(false);
  const [position, setPosition] = useState(1);
  const [animate, setAnimate] = useState(true);
  const moving = useRef(false);
  const pending = useRef<number | null>(null);
  // Mirrors the pending step for rendering: the caption and the case link follow the latest request at once,
  // while the rail finishes the movement it has started.
  const [queued, setQueued] = useState(0);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  const n = SLIDES.length;
  const i = (((position + queued - 1) % n) + n) % n;
  const around = (index: number) => [index - 1, index, index + 1].map((value) => ((value % n) + n) % n);
  const go = (d: number) => {
    setWanted((set) => withIndex(set, ...around(i + d)));
    if (moving.current) { pending.current = d; setQueued(d); return; }
    moving.current = true;
    setPosition((v) => v + d);
  };
  const finish = () => {
    if (position === 0 || position === n + 1) {
      setAnimate(false);
      setPosition(position === 0 ? n : 1);
    }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      setAnimate(true);
      moving.current = false;
      const next = pending.current;
      pending.current = null;
      setQueued(0);
      if (next !== null) go(next);
    }));
  };
  useEffect(() => {
    const node = section.current;
    if (!node) return;
    const first = node.querySelector<HTMLImageElement>("img[data-slide='0']");
    if (first?.complete && first.naturalWidth > 0) setLoaded((set) => withIndex(set, 0));
    if (typeof IntersectionObserver === "undefined") { setWanted(new Set(SLIDES.map((_, index) => index))); return; }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      setWanted((set) => withIndex(set, 0));
      observer.disconnect();
    }, { rootMargin: "200px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (wanted.has(i) && loaded.has(i)) setWanted((set) => withIndex(set, ...around(i)));
  }, [i, wanted, loaded]);
  const cur = SLIDES[i] ?? SLIDES[0];
  if (!cur) return null;
  const frames = [SLIDES[n - 1], ...SLIDES, SLIDES[0]].filter((s) => s !== undefined);

  return (
    <section ref={section} id="projects" aria-labelledby="projects-title" className="container-pb pb-projects scroll-mt-6 pt-24 md:pt-28">
      {title ? (
        <Reveal className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <h2 id="projects-title" className="font-display text-[36px] font-extrabold leading-[1.05] md:text-[56px]">{title}</h2>
          {text && <p className="max-w-sm text-base text-muted-foreground md:text-right">{text}</p>}
        </Reveal>
      ) : (
        <Reveal className="text-center">
          <h2 id="projects-title" className="font-display text-[36px] font-extrabold leading-[1.05] md:text-[56px] xl:text-[72px]">
            Проекты крупным планом.
          </h2>
        </Reveal>
      )}

      <div className="relative mt-8 md:mt-10" role="region" aria-roledescription="карусель" aria-label="Проекты" onKeyDown={(e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
        if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      }}>
        <div aria-live="polite" className="pb-project-caption flex min-w-0 flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-5">
          <div className="min-w-0">
            <p className="text-2xl font-extrabold md:text-4xl">{cur.title}</p>
            <p className="mt-2 text-sm text-muted-foreground md:text-base">{cur.desc}</p>
          </div>
        </div>
        <div className="relative">
        <div className="pb-project-frame relative overflow-hidden rounded-2xl bg-ink">
        <div
          className="relative w-full touch-pan-y select-none overflow-hidden"
          onPointerDown={(e) => { swiped.current = false; if (e.pointerType !== "mouse") startX.current = e.clientX; }}
          onPointerUp={(e) => {
            if (startX.current === null) return;
            const dx = e.clientX - startX.current;
            startX.current = null;
            if (Math.abs(dx) > 40) { swiped.current = true; go(dx < 0 ? 1 : -1); }
          }}
          onPointerCancel={() => { startX.current = null; }}
        >
          <div className="pb-project-track flex" style={{ transform: `translate3d(${-position * 100}%,0,0)`, transition: animate ? undefined : "none" }} onTransitionEnd={(e) => {
            if (e.target === e.currentTarget && e.propertyName === "transform") finish();
          }}>
          {frames.map((s, k) => {
            const index = (((k - 1) % n) + n) % n;
            const clone = k === 0 || k === n + 1;
            // The first slide is in the page from the start and loads as the section comes near.
            const first = k === 1;
            const show = first || (wanted.has(index) && (!clone || loaded.has(index)));
            return (
              <div
                key={`${s.src}-${k}`}
                aria-hidden={k !== position}
                className="min-w-0 w-full shrink-0"
              >
                <img
                  {...(show ? pic(s.src, SLIDE_SIZES) : {})}
                  alt={show ? `${s.title}, слайд проекта` : ""}
                  width={1600}
                  height={900}
                  loading={first ? "lazy" : undefined}
                  decoding="async"
                  draggable={false}
                  data-slide={clone ? undefined : index}
                  onLoad={clone ? undefined : () => setLoaded((set) => withIndex(set, index))}
                  className="block aspect-video w-full object-contain"
                />
              </div>
            );
          })}
          </div>
          {/* One stable control over the rail: the picture enlarges, swipes still reach the container. */}
          <button
            type="button"
            aria-label={`Увеличить изображение: ${cur.title}`}
            onClick={() => {
              if (swiped.current) { swiped.current = false; return; }
              setPreview(section.current?.querySelector<HTMLImageElement>(`img[data-slide='${i}']`)?.currentSrc ?? "");
              setZoomed(true);
              dialog.current?.showModal();
            }}
            className="absolute inset-0 cursor-zoom-in rounded-2xl focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary"
          />
        </div>
        <Button asChild className={cn(btn.paper, "pb-project-cta absolute bottom-4 right-4 z-10 h-auto max-sm:hidden hover:opacity-90 sm:bottom-6 sm:right-6")}>
          <Link to={cur.to} preload="intent" aria-label={`Смотреть проект ${cur.title}`}>Смотреть проект</Link>
        </Button>
        </div>
            <button type="button" title="Предыдущий проект" aria-label="Предыдущий проект" onClick={() => go(-1)} className="pb-project-prev absolute max-sm:hidden left-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-ink-foreground/85 transition-[translate,opacity,color] duration-300 hover:opacity-100 hover:-translate-x-1 motion-reduce:transition-none opacity-90 sm:size-12 sm:text-foreground/75 sm:hover:text-foreground">
              <ChevronLeft className="size-6 drop-shadow-[0_0_8px_rgba(18,22,19,0.45)] sm:size-7 sm:drop-shadow-none" strokeWidth={1.75} />
            </button>
            <button type="button" title="Следующий проект" aria-label="Следующий проект" onClick={() => go(1)} className="pb-project-next absolute max-sm:hidden right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-ink-foreground/85 transition-[translate,opacity,color] duration-300 hover:opacity-100 hover:translate-x-1 motion-reduce:transition-none opacity-90 sm:size-12 sm:text-foreground/75 sm:hover:text-foreground">
              <ChevronRight className="size-6 drop-shadow-[0_0_8px_rgba(18,22,19,0.45)] sm:size-7 sm:drop-shadow-none" strokeWidth={1.75} />
            </button>
        </div>
        <Button asChild className={cn(btn.paper, "pb-project-cta mt-3 w-full hover:opacity-90 sm:hidden")}>
          <Link to={cur.to} preload="intent" aria-label={`Смотреть проект ${cur.title}`}>Смотреть проект</Link>
        </Button>
      </div>

      <dialog
        ref={dialog}
        aria-label={cur.title}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        className="m-auto w-[min(1100px,94vw)] overflow-hidden rounded-[1.75rem] bg-ink p-0 text-ink-foreground backdrop:bg-ink/80"
      >
        <div className="relative">
                    <img src={zoomed ? cur.src : undefined} alt={`${cur.title}, увеличенный вид`} width={1600} height={900} decoding="async" className="block w-full bg-cover" style={preview ? { backgroundImage: `url("${preview}")` } : undefined} />
          <Button variant="secondary" size="icon" type="button" autoFocus aria-label="Закрыть" onClick={() => dialog.current?.close()} className="absolute right-4 top-4 rounded-full">
            <X className="size-5" />
          </Button>
        </div>
      </dialog>
    </section>
  );
}
