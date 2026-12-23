import { useEffect, useRef, useState } from "react";
import { pageUrl, shareImage, breadcrumbsLd } from "@/lib/seo";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { Reveal } from "@/components/pinkbyte/primitives";
import { cn } from "@/lib/utils";
import { AQUARIUS_CATEGORIES, MOYA_BRON_CATEGORIES, PORTFOLIO_FILTERS, PORTFOLIO_TAGS, matchesPortfolioCategory, type PortfolioCategory } from "@/components/pinkbyte/portfolio-categories";
import folio from "@/assets/portfolio-folio.webp.asset.json";
import brionilux from "@/assets/slide-gold.webp.asset.json";
import conc from "@/assets/corporate-conc-case.webp.asset.json";
import chinar from "@/assets/slide-chinar.webp.asset.json";
import citymebel from "@/assets/slide-citymebel.webp.asset.json";
import bron from "@/assets/app-booking-panels.webp.asset.json";
import nikitsky from "@/assets/slide-nikitsky.webp.asset.json";
import aquarius from "@/assets/aquarius/aquarius-site-desktop.webp.asset.json";
import gortrans from "@/assets/gortrans/gortrans-cover.webp.asset.json";
import vox from "@/assets/vox/vox-site-desktop.webp.asset.json";
import rusdoors from "@/assets/rusdoors/rusdoors-site-desktop.webp.asset.json";
import { pic, SIZES } from "@/lib/responsive";

const TITLE = "Портфолио Pink Byte · сайты и приложения, которые мы разработали";
const DESC =
  "Портфолио студии Pink Byte: интернет-магазины, корпоративные сайты и мобильные приложения. В каждом кейсе задача, интерфейсы и выполненная работа.";

const WORKS: { title: string; desc: string; cat: PortfolioCategory; categories?: PortfolioCategory[]; src: string; to?: "/portfolio/brionilux" | "/portfolio/chinar" | "/portfolio/citymebel" | "/portfolio/konczentracziya" | "/portfolio/nikitsky-6" | "/portfolio/moya-bron" | "/portfolio/aquarius" | "/portfolio/gortrans" | "/portfolio/vox" | "/portfolio/rusdoors" | "/uslugi/korporativny-sait" | "/uslugi/mobilnoe-prilozhenie" }[] = [
  { title: "Aquarius", desc: "Сайт, приложение и CRM для автомойки", cat: "app", categories: AQUARIUS_CATEGORIES, src: aquarius.url, to: "/portfolio/aquarius" },
  { title: "ГорТранс", desc: "Telegram Mini App «Бюро находок»", cat: "app", src: gortrans.url, to: "/portfolio/gortrans" },
  { title: "VOX", desc: "Интернет-магазин бренда женской одежды", cat: "shop", src: vox.url, to: "/portfolio/vox" },
  { title: "RusDoors", desc: "Интернет-магазин дверей с парсером поставщиков", cat: "shop", src: rusdoors.url, to: "/portfolio/rusdoors" },
  { title: "Brionilux", desc: "Интернет-магазин электрофурнитуры", cat: "shop", src: brionilux.url, to: "/portfolio/brionilux" },
  { title: "Концентрация", desc: "Сайт компании в области химии и фармацевтики", cat: "corp", src: conc.url, to: "/portfolio/konczentracziya" },
  { title: "CHINAR", desc: "Сайт центра китайского языка", cat: "corp", src: chinar.url, to: "/portfolio/chinar" },
  { title: "CityMebel MSK", desc: "Сайт мебели на заказ", cat: "corp", src: citymebel.url, to: "/portfolio/citymebel" },
  { title: "Моя Бронь", desc: "Бронирование отелей в браузере и мобильном приложении", cat: "app", categories: MOYA_BRON_CATEGORIES, src: bron.url, to: "/portfolio/moya-bron" },
  { title: "Никитский-6", desc: "Сайт клубного дома в Москве", cat: "corp", src: nikitsky.url, to: "/portfolio/nikitsky-6" },
];

export const Route = createFileRoute("/portfolio")({
  validateSearch: (search: Record<string, unknown>): { filter?: string } =>
    typeof search["filter"] === "string" ? { filter: search["filter"] } : {},
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: pageUrl("/portfolio") },
      ...shareImage("/portfolio"),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: pageUrl("/portfolio") }],
    scripts: [
      breadcrumbsLd([["Портфолио", "/portfolio"]]),
    ],
  }),
  component: PortfolioPage,
});

function PortfolioPage() {
  const search = Route.useSearch();
  const filter = PORTFOLIO_FILTERS.some((f) => f.id === search.filter) ? search.filter ?? "all" : "all";
  const navigateFilter = Route.useNavigate();
  const tabs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = tabs.current;
    const selected = row?.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    if (!row || !selected || row.scrollWidth <= row.clientWidth) return;
    // Keep the selected filter in view without scrolling the entire page on a direct visit.
    const item = selected.getBoundingClientRect();
    const bounds = row.getBoundingClientRect();
    if (item.left < bounds.left || item.right > bounds.right) {
      row.scrollLeft += item.left - bounds.left - (bounds.width - item.width) / 2;
    }
  }, [filter]);
  const [view, setView] = useState<(typeof WORKS)[number] | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const list = WORKS.filter((w) => matchesPortfolioCategory(w.categories ?? [w.cat], filter));
  const navigate = useNavigate();
  const open = (w: (typeof WORKS)[number]) => { if (w.to) { navigate({ to: w.to }); return; } setView(w); dialog.current?.showModal(); };

  return <>
    <Header tone="light" />
    <main>
      <section className="container-pb pt-6 md:pt-10" aria-labelledby="portfolio-title">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-6 xl:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]">
          <div>
            <h1 id="portfolio-title" className="pb-service-title flex items-center gap-4 font-display font-extrabold">
              Портфолио <span aria-hidden className="h-2 w-14 rounded-full bg-primary" />
            </h1>
            <p className="mt-5 text-2xl font-semibold leading-tight md:text-4xl">Сайты и приложения, которые мы разработали.</p>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">В каждом кейсе: задача, интерфейсы и выполненная работа.</p>
          </div>
          <img {...pic(folio.url, "(min-width: 1280px) 749px, (min-width: 1024px) 53vw, 92vw")} alt="Папка с макетами сайтов и приложений" width={1200} height={845} fetchPriority="high" decoding="async" className="w-full lg:-mr-8 lg:max-w-none lg:w-[calc(100%_+_2rem)]" />
        </div>

        <div ref={tabs} role="tablist" aria-label="Категории проектов" className="mt-10 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none]">
          {PORTFOLIO_FILTERS.map((f) => (
            <button key={f.id} role="tab" aria-selected={filter === f.id} type="button" onClick={() => navigateFilter({ search: f.id === "all" ? {} : { filter: f.id }, resetScroll: false })}
              className={cn("shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors", filter === f.id ? "bg-primary text-primary-foreground" : "border border-foreground/15 bg-background text-foreground hover:border-foreground/40")}>
              {f.label}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-x-6 gap-y-10 md:grid-cols-2">
          {list.map((w) => (
            <Reveal key={w.title} className="min-w-0">
              <article>
                <button type="button" onClick={() => open(w)} className="block w-full overflow-hidden rounded-2xl bg-ink" aria-label={`${w.title}, увеличить`}>
                  <img {...pic(w.src, SIZES.half)} alt={`${w.title}: ${w.desc}`} width={1600} height={900} loading="lazy" decoding="async" className={cn("aspect-video w-full", w.src === conc.url || w.src === bron.url ? "object-contain" : "object-cover", " transition-transform duration-500 hover:scale-[1.02]")} />
                </button>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-extrabold">{w.title}</h2>
                    <p className="mt-1 text-muted-foreground">{w.desc}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(w.categories ?? [w.cat]).map((category) => <span key={category} className="inline-block rounded-full border border-foreground/15 px-3 py-1 text-sm text-muted-foreground">{PORTFOLIO_TAGS[category]}</span>)}
                    </div>
                  </div>
                  {w.to
                    ? <Link to={w.to} preload="intent" className="pb-tap shrink-0 pt-2 text-sm font-semibold underline underline-offset-4">Смотреть кейс</Link>
                    : <button type="button" onClick={() => open(w)} className="pb-tap shrink-0 pt-2 text-sm font-semibold underline underline-offset-4">Смотреть кейс</button>}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
      <Contact />
    </main>
    <Footer />
    <dialog ref={dialog} aria-label={view?.title} onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      className="m-auto w-[min(1100px,94vw)] overflow-hidden rounded-[1.75rem] bg-ink p-0 backdrop:bg-ink/80">
      {view && <div className="relative">
        <img src={view.src} alt={`${view.title}, увеличенный вид`} decoding="async" className="block w-full" />
        <Button variant="secondary" size="icon" type="button" aria-label="Закрыть" onClick={() => dialog.current?.close()} className="absolute right-4 top-4 rounded-full"><X className="size-5" /></Button>
      </div>}
    </dialog>
  </>;
}
