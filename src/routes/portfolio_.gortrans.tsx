import { createFileRoute, Link } from "@tanstack/react-router";
import { pageUrl, shareImage, breadcrumbsLd } from "@/lib/seo";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { Reveal, btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import { cn } from "@/lib/utils";
import duo1 from "@/assets/gortrans/gortrans-duo-01.webp.asset.json";
import duo2 from "@/assets/gortrans/gortrans-duo-02.webp.asset.json";
import logo from "@/assets/gortrans/gortrans-logo.webp.asset.json";
import { GORTANS_BOT as BOT, GORTANS_TERM, GORTANS_FACTS as FACTS, GORTANS_METRICS as METRICS, GORTANS_BEFORE_AFTER as BEFORE_AFTER, GORTANS_FAQ as FAQ } from "@/components/pinkbyte/gortrans-data";
import { pic } from "@/lib/responsive";

const TITLE = "Кейс «Бюро находок»: Telegram Mini App для поиска забытых вещей в транспорте · Pink Byte";
const DESC =
  `Как АО «Калининград-ГорТранс» разгрузило бюро находок от звонков о потерянных вещах. За ${GORTANS_TERM} мы сделали Telegram Mini App: пассажир выбирает маршрут и дату поездки и видит найденные вещи с фото за несколько дней до и после. Около 40-50 находок в день и 600-800 обращений в месяц.`;

export const Route = createFileRoute("/portfolio_/gortrans")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "article" },
      { property: "og:url", content: pageUrl("/portfolio/gortrans") },
      ...shareImage("/portfolio/gortrans"),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: pageUrl("/portfolio/gortrans") }],
    scripts: [
      breadcrumbsLd([["Портфолио", "/portfolio"], ["ГорТранс", "/portfolio/gortrans"]]),
      { type: "application/ld+json", children: JSON.stringify({
        "@context": "https://schema.org", "@type": "Article", headline: "Telegram Mini App «Бюро находок» для ГорТранса", description: DESC,
        author: { "@type": "Organization", name: "Pink Byte" },
        about: { "@type": "Organization", name: "АО «Калининград-ГорТранс»", url: BOT, address: { "@type": "PostalAddress", addressLocality: "Калининград", addressCountry: "RU" } },
      }) },
      { type: "application/ld+json", children: JSON.stringify({
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }) },
    ],
  }),
  component: GorTransCase,
});

const Shot = ({ src, alt, w, h }: { src: string; alt: string; w: number; h: number }) => (
  <img {...pic(src, "(min-width: 768px) 480px, 92vw")} alt={alt} width={w} height={h} loading="lazy" decoding="async" className="mx-auto block h-auto w-full max-w-[480px] object-contain" />
);

const Block = ({ src, alt, title, w, h, children }: { src: string; alt: string; title: string; w: number; h: number; children: React.ReactNode }) => (
  <section className="container-pb mt-16 grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
    <div className="min-w-0">
      <h2 className="font-display text-3xl font-extrabold md:text-5xl">{title}</h2>
      <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground">{children}</div>
    </div>
    <Reveal><Shot src={src} w={w} h={h} alt={alt} /></Reveal>
  </section>
);

function GorTransCase() {
  const openBrief = useOpenBrief();
  const [open, setOpen] = useState<number | null>(0);
  return <>
    <Header tone="light" />
    <main>
      <article>
        <header className="container-pb pt-8 md:pt-10">
          <Link to="/portfolio" preload="intent" className="pb-tap text-sm font-semibold text-muted-foreground underline underline-offset-4">Все проекты</Link>
          <h1 className="mt-4 font-display font-extrabold"><span className="pb-service-title block">ГорТранс</span><span className="mt-3 block text-2xl leading-tight md:text-4xl">Telegram Mini App «Бюро находок» для поиска забытых вещей</span></h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground md:text-xl">Автобусы, троллейбусы и трамваи Калининграда. Пассажиры каждый день оставляют вещи в салоне, и раньше за ними звонили в бюро находок. Мы собрали приложение внутри Telegram за 2 недели: человек выбирает маршрут и дату поездки и видит находки с фотографиями. Точную дату помнят не все, поэтому приложение показывает вещи ещё и за 3-4 дня до и после.</p>
          <dl className="mt-8 grid gap-4 border-y border-border py-6 sm:grid-cols-2 lg:grid-cols-4">
            {FACTS.map((f) => <div key={f.k} className="min-w-0"><dt className="text-sm text-muted-foreground">{f.k}</dt><dd className="mt-1 flex items-center gap-3 font-semibold">{f.k === "Клиент" && <img {...pic(logo.url, "48px")} width={512} height={512} alt="Логотип АО «Калининград-ГорТранс»" className="size-12 shrink-0" />}<span>{f.v}</span></dd></div>)}
          </dl>
          <dl className="mt-8 grid gap-px overflow-hidden rounded-[1.75rem] bg-ink text-ink-foreground sm:grid-cols-3">
            {METRICS.map((m) => <div key={m.v} className="flex flex-col-reverse justify-end bg-ink p-7 md:p-9">
              <dt className="mt-3 text-base text-ink-muted">{m.k}</dt>
              <dd className="font-display text-4xl font-extrabold text-primary md:text-5xl">{m.v}</dd>
            </div>)}
          </dl>
        </header>

        <Block src={duo1.url} w={1080} h={1103} alt="Два телефона с приложением «Бюро находок»: выбор транспорта и выбор маршрута" title="Что было до нас">
            <p>Вещи в транспорте теряют каждый день. До приложения человек звонил в бюро находок или приходил лично, а часто просто забывал про вещь. Понять, нашли ли её, сидя дома, было нельзя.</p>
            <p>Сотрудник бюро был постоянно на телефоне и параллельно перебирал камеры хранения: искал, запоминал, отвечал на одни и те же вопросы. Обращений в месяц набиралось на 600-800, и почти каждое требовало человека посередине.</p>
        </Block>

        <Block src={duo2.url} w={1080} h={1154} alt="Два телефона с приложением «Бюро находок»: календарь с выбранной датой и карточки найденных вещей с фото" title="Дата поездки и фото находок">
          После маршрута человек выбирает дату, когда ехал, и видит, что нашли на этом маршруте. Люди редко помнят точный день, поэтому в список попадают и находки за 3-4 дня до и после выбранной даты. У каждой вещи фото и подпись: очки, мешок с кроссовками, пакет с тапками, сразу понятно, своё или нет. Если вещи в списке нет, значит в бюро она ещё не появилась. Так пассажир понимает, ехать за ней или не стоит, ещё из дома.
        </Block>

        <section className="container-pb mt-16 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <h2 className="font-display text-3xl font-extrabold md:text-5xl">Панель для сотрудников</h2>
          <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
            <p>Вещи в приложение попадают не сами. Мы сделали панель, куда сотрудники бюро заносят находку: фотографируют её, указывают транспорт, маршрут и дату. После этого вещь сразу видна пассажирам в поиске.</p>
            <p>Ручной работы стало намного меньше. Сотрудник больше не держит в голове, где что лежит, и не бегает по камерам хранения ради каждого звонка. В день выкладывается около 40-50 вещей, и пассажиры ищут их сами, без звонка в бюро.</p>
          </div>
        </section>

        <section className="container-pb mt-20">
          <h2 className="font-display text-3xl font-extrabold md:text-5xl">Было и стало</h2>
          <div className="mt-8 overflow-hidden rounded-[1.75rem] border border-border">
            <div className="hidden grid-cols-[1fr_1.3fr_1.3fr] bg-muted px-6 py-4 text-sm font-semibold text-muted-foreground md:grid"><span /><span>До нас</span><span>После</span></div>
            {BEFORE_AFTER.map((r) => <div key={r.k} className="grid gap-2 border-t border-border px-6 py-5 first:border-t-0 md:grid-cols-[1fr_1.3fr_1.3fr] md:gap-6 md:first:border-t">
              <span className="font-semibold">{r.k}</span>
              <span className="text-muted-foreground line-through decoration-foreground/25">{r.before}</span>
              <span className="font-medium">{r.after}</span>
            </div>)}
          </div>
        </section>

        <section className="container-pb mt-20" aria-labelledby="gt-faq">
          <h2 id="gt-faq" className="font-display text-3xl font-extrabold md:text-5xl">Вопросы о приложении для бюро находок</h2>
          <div className="mt-8 divide-y divide-border border-y border-border">
            {FAQ.map((f, i) => <div key={f.q}>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-6 py-6 text-left text-xl font-semibold">
                {f.q}<span aria-hidden className={cn("text-2xl transition-transform", open === i && "rotate-45")}>+</span>
              </button>
              <div className={cn("grid transition-[grid-template-rows] duration-300", open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                <p className="overflow-hidden pb-0 text-lg leading-relaxed text-muted-foreground"><span className="block pb-6">{f.a}</span></p>
              </div>
            </div>)}
          </div>
        </section>

        <section className="container-pb mt-16 flex flex-col items-start gap-6 border-t border-border pt-10 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="text-2xl font-semibold leading-tight">Нужно приложение для поиска вещей или другого сервиса?</p>
            <p className="mt-3 text-base text-muted-foreground">Состав работ, сроки и стоимость: <Link to="/uslugi/mobilnoe-prilozhenie" preload="intent" className="pb-tap font-semibold text-foreground underline underline-offset-4">разработка мобильных приложений</Link>.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={openBrief} className={`${btn.lime} h-auto px-10 py-4`}>Обсудить проект</Button>
            <Button asChild variant="outline" className="h-auto rounded-full px-8 py-4 font-semibold"><a href={BOT} target="_blank" rel="noreferrer">Открыть приложение</a></Button>
          </div>
        </section>
      </article>
      <div className="mt-16"><Contact /></div>
    </main>
    <Footer />
  </>;
}
