import { createFileRoute, Link } from "@tanstack/react-router";
import { pageUrl, shareImage, breadcrumbsLd } from "@/lib/seo";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { Reveal, btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import { cn } from "@/lib/utils";
import site from "@/assets/rusdoors/rusdoors-site-desktop.webp.asset.json";
import catalog from "@/assets/rusdoors/rusdoors-catalog.webp.asset.json";
import product from "@/assets/rusdoors/rusdoors-product.webp.asset.json";
import mHome from "@/assets/rusdoors/rusdoors-mobile-home.webp.asset.json";
import mCatalog from "@/assets/rusdoors/rusdoors-mobile-catalog.webp.asset.json";
import logo from "@/assets/rusdoors/rusdoors-logo.webp.asset.json";
import { pic, SIZES } from "@/lib/responsive";
import {
  RUSDOORS_SITE as SITE,
  RUSDOORS_TERM as TERM,
  RUSDOORS_FACTS as FACTS,
  RUSDOORS_METRICS as METRICS,
  RUSDOORS_BEFORE_AFTER as BEFORE_AFTER,
  RUSDOORS_FAQ as FAQ,
} from "@/components/pinkbyte/rusdoors-data";

const TITLE = "Кейс RusDoors: интернет-магазин дверей с парсером поставщиков · Pink Byte";
const DESC =
  `Как магазин дверей RusDoors перешёл из офлайна в интернет. За ${TERM} мы собрали магазин с каталогом на 10 000+ карточек, личными кабинетами и оплатой. Цены и наличие 10 поставщиков обновляет парсер.`;

export const Route = createFileRoute("/portfolio_/rusdoors")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "article" },
      { property: "og:url", content: pageUrl("/portfolio/rusdoors") },
      ...shareImage("/portfolio/rusdoors"),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: pageUrl("/portfolio/rusdoors") }],
    scripts: [
      breadcrumbsLd([["Портфолио", "/portfolio"], ["RusDoors", "/portfolio/rusdoors"]]),
      { type: "application/ld+json", children: JSON.stringify({
        "@context": "https://schema.org", "@type": "Article", headline: "Интернет-магазин дверей RusDoors с парсером поставщиков", description: DESC,
        author: { "@type": "Organization", name: "Pink Byte" },
        about: { "@type": "Organization", name: "RusDoors", url: SITE },
      }) },
      { type: "application/ld+json", children: JSON.stringify({
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }) },
    ],
  }),
  component: RusdoorsCase,
});

const Shot = ({ src, alt, w, h, className }: { src: string; alt: string; w: number; h: number; className?: string }) => (
  <img {...pic(src, w < 800 ? SIZES.pair : SIZES.full)} alt={alt} width={w} height={h} loading="lazy" decoding="async" className={cn("h-auto w-full drop-shadow-[0_28px_56px_color-mix(in_oklab,var(--ink)_26%,transparent)]", className)} />
);

const Block = ({ src, alt, title, w, h, children }: { src: string; alt: string; title: string; w: number; h: number; children: React.ReactNode }) => (
  <section className="container-pb mt-16">
    <Reveal><Shot src={src} w={w} h={h} alt={alt} /></Reveal>
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
      <h2 className="font-display text-3xl font-extrabold md:text-5xl">{title}</h2>
      <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">{children}</div>
    </div>
  </section>
);

const TextBlock = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="container-pb mt-16 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
    <h2 className="font-display text-3xl font-extrabold md:text-5xl">{title}</h2>
    <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">{children}</div>
  </section>
);

function RusdoorsCase() {
  const openBrief = useOpenBrief();
  const [open, setOpen] = useState<number | null>(0);
  return <>
    <Header tone="light" />
    <main>
      <article>
        <header className="container-pb pt-8 md:pt-10">
          <Link to="/portfolio" preload="intent" className="pb-tap text-sm font-semibold text-muted-foreground underline underline-offset-4">Все проекты</Link>
          <h1 className="mt-4 font-display font-extrabold"><span className="pb-service-title block">RusDoors</span><span className="mt-3 block text-2xl leading-tight md:text-4xl">Интернет-магазин дверей с парсером поставщиков</span></h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground md:text-xl">Магазин дверей в Москве. До нас продажи шли только офлайн: человек приезжал в салон, выбирал и покупал. Мы сделали магазин, где дверь видно целиком, цена и наличие не зависят от того, успел ли кто-то посмотреть прайс поставщика, а заказ оформляется без звонка.</p>
          <dl className="mt-8 grid gap-4 border-y border-border py-6 sm:grid-cols-2 lg:grid-cols-4">
            {FACTS.map((f) => <div key={f.k} className="min-w-0"><dt className="text-sm text-muted-foreground">{f.k}</dt><dd className="mt-1 flex items-center gap-3 font-semibold">{f.k === "Клиент" && <img {...pic(logo.url, "91px")} width={480} height={189} alt="Логотип магазина дверей RusDoors" className="h-9 w-auto shrink-0" />}<span>{f.v}</span></dd></div>)}
          </dl>
          <dl className="mt-8 grid gap-px overflow-hidden rounded-[1.75rem] bg-ink text-ink-foreground sm:grid-cols-3">
            {METRICS.map((m) => <div key={m.v} className="flex flex-col-reverse justify-end bg-ink p-7 md:p-9">
              <dt className="mt-3 text-base text-ink-muted">{m.k}</dt>
              <dd className="font-display text-4xl font-extrabold text-primary md:text-5xl">{m.v}</dd>
            </div>)}
          </dl>
          <figure className="mt-10"><Shot src={site.url} w={1440} h={956} alt="Главный экран интернет-магазина дверей RusDoors: белая межкомнатная дверь в интерьере и кнопка смотреть каталог" /></figure>
        </header>

        <TextBlock title="Что было до нас">
          <p>У клиента были поставщики и договорённости с ними, но не было сайта. Каждый поставщик жил своим прайсом: у одного файл, у другого выгрузка, у третьего только звонок. Открытого API, чтобы автоматически положить товар на чужой сайт, ни у кого не было.</p>
          <p>Поэтому продажа держалась на салоне и на телефоне. Человек, который хотел просто посмотреть двери и цены, такой возможности не имел.</p>
        </TextBlock>

        <Block src={catalog.url} w={1440} h={956} alt="Каталог магазина RusDoors: категории дверей слева, фильтры и сетка карточек с фото и ценами" title="Каталог, где собраны все поставщики">
          <p>В каталог собрали 10 поставщиков: межкомнатные и входные двери, перегородки, фурнитура. Внутри категории работают поиск и фильтры, карточки идут с фото, ценой и наличием.</p>
          <p>Всего в каталоге более 10 000 карточек. Такую толпу не разложить вручную, поэтому карточки собираются из данных поставщиков.</p>
        </Block>

        <Block src={product.url} w={1440} h={956} alt="Карточка двери в магазине RusDoors: фото модели, характеристики и блок оформления заказа с выбором комплектации" title="Карточка двери без звонка">
          <p>В карточке есть то, из-за чего раньше звонили: размер, цвет, покрытие, комплектация и доборы. Справа блок оформления заказа, где собирается нужная комплектация.</p>
          <p>Покупатель выбирает дверь сам и не ждёт, пока кто-то сверит прайс у поставщика.</p>
        </Block>

        <TextBlock title="Парсер вместо ручного переноса цен">
          <p>Мы не стали ждать API, которого у поставщиков нет. Парсер забирает то, что поставщик и так отдает: прайс, выгрузку, файл с позициями. Дальше всё приводится к общему виду и попадает в каталог.</p>
          <p>Одной кнопкой клиент получает новые поставки, остатки и цены. Раньше за это отвечал человек, который обзванивал поставщиков и переносил цифры в таблицу.</p>
        </TextBlock>

        <TextBlock title="Система управления магазином">
          <p>Для клиента мы сделали систему управления: в ней видно продажи, можно управлять доставками и отправлять заявки на монтаж в другие организации.</p>
          <p>Так магазин держит весь путь сделки, от заказа до монтажа, а не только корзину.</p>
        </TextBlock>

        <section className="container-pb mt-16 grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="font-display text-3xl font-extrabold md:text-5xl">С телефона, где ищут двери</h2>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">Двери выбирают с телефона: открыл, сравнил, отложил. Поэтому мобильную версию проверяли сразу: каталог в две колонки, фильтры под пальцем, цена и наличие видны без прокрутки.</p>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">Человек смотрит модели в очереди или вечером на диване, а в салон приезжает уже с выбором.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Shot src={mHome.url} w={780} h={1688} alt="Мобильная версия главной страницы магазина RusDoors" />
            <Shot src={mCatalog.url} w={780} h={1688} alt="Мобильная версия каталога RusDoors: карточки дверей с ценами в две колонки" />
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

        <section className="container-pb mt-20" aria-labelledby="rusdoors-faq">
          <h2 id="rusdoors-faq" className="font-display text-3xl font-extrabold md:text-5xl">Вопросы о магазине с каталогом поставщиков</h2>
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
            <p className="text-2xl font-semibold leading-tight">Нужен магазин с каталогом поставщиков?</p>
            <p className="mt-3 text-base text-muted-foreground">Состав работ, сроки и стоимость: <Link to="/uslugi/internet-magazin" preload="intent" className="pb-tap font-semibold text-foreground underline underline-offset-4">разработка интернет-магазинов</Link>. Для поставщиков можно добавить <Link to="/uslugi/veb-prilozheniya" preload="intent" className="font-semibold text-foreground underline underline-offset-4">личный кабинет</Link>, где они сами обновят цены и остатки.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={openBrief} className={`${btn.lime} h-auto px-10 py-4`}>Обсудить проект</Button>
            <Button asChild variant="outline" className="h-auto rounded-full px-8 py-4 font-semibold"><a href={SITE} target="_blank" rel="noreferrer">Смотреть магазин</a></Button>
          </div>
        </section>
      </article>
      <div className="mt-16"><Contact /></div>
    </main>
    <Footer />
  </>;
}
