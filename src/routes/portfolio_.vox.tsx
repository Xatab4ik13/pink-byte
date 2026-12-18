import { createFileRoute, Link } from "@tanstack/react-router";
import { pageUrl, shareImage, breadcrumbsLd } from "@/lib/seo";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { Reveal, btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import { cn } from "@/lib/utils";
import site from "@/assets/vox/vox-site-desktop.webp.asset.json";
import catalog from "@/assets/vox/vox-catalog.webp.asset.json";
import product from "@/assets/vox/vox-product.webp.asset.json";
import mHome from "@/assets/vox/vox-mobile-home.webp.asset.json";
import mCatalog from "@/assets/vox/vox-mobile-catalog.webp.asset.json";
import logo from "@/assets/vox/vox-logo.webp.asset.json";
import { VOX_SITE as SITE, VOX_INSTAGRAM as INSTAGRAM, VOX_TERM as TERM, VOX_FACTS as FACTS, VOX_METRICS as METRICS, VOX_BEFORE_AFTER as BEFORE_AFTER, VOX_FAQ as FAQ } from "@/components/pinkbyte/vox-data";
import { pic, SIZES } from "@/lib/responsive";

const TITLE = "Кейс VOX: интернет-магазин бренда женской одежды · Pink Byte";
const DESC =
  `Как бренд женской одежды VOX перестал продавать только через Instagram. За ${TERM} мы сделали интернет-магазин: каталог на 163 товара с фильтрами, карточки с фото, цветами и размерами, удобная версия для телефона. Объём продаж вырос на 30%.`;

export const Route = createFileRoute("/portfolio_/vox")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "article" },
      { property: "og:url", content: pageUrl("/portfolio/vox") },
      ...shareImage("/portfolio/vox"),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: pageUrl("/portfolio/vox") }],
    scripts: [
      breadcrumbsLd([["Портфолио", "/portfolio"], ["VOX", "/portfolio/vox"]]),
      { type: "application/ld+json", children: JSON.stringify({
        "@context": "https://schema.org", "@type": "Article", headline: "Интернет-магазин для бренда женской одежды VOX", description: DESC,
        author: { "@type": "Organization", name: "Pink Byte" },
        about: { "@type": "Organization", name: "VOX", url: SITE },
      }) },
      { type: "application/ld+json", children: JSON.stringify({
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }) },
    ],
  }),
  component: VoxCase,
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

function VoxCase() {
  const openBrief = useOpenBrief();
  const [open, setOpen] = useState<number | null>(0);
  return <>
    <Header tone="light" />
    <main>
      <article>
        <header className="container-pb pt-8 md:pt-10">
          <Link to="/portfolio" preload="intent" className="pb-tap text-sm font-semibold text-muted-foreground underline underline-offset-4">Все проекты</Link>
          <h1 className="mt-4 font-display font-extrabold"><span className="pb-service-title block">VOX</span><span className="mt-3 block text-2xl leading-tight md:text-4xl">Интернет-магазин бренда женской одежды</span></h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground md:text-xl">Российский бренд дизайнерской одежды с собственным производством. До магазина весь путь проходил в переписке: человек писал в директ, спрашивал цену и наличие, ждал ответа. За 2-3 недели мы собрали магазин, где вещь видно целиком, а заказ оформляется без переписки.</p>
          <dl className="mt-8 grid gap-4 border-y border-border py-6 sm:grid-cols-2 lg:grid-cols-4">
            {FACTS.map((f) => <div key={f.k} className="min-w-0"><dt className="text-sm text-muted-foreground">{f.k}</dt><dd className="mt-1 flex items-center gap-3 font-semibold">{f.k === "Клиент" && <img {...pic(logo.url, "123px")} width={480} height={141} alt="Логотип бренда VOX" className="h-9 w-auto shrink-0" />}<span>{f.v}</span></dd></div>)}
          </dl>
          <dl className="mt-8 grid gap-px overflow-hidden rounded-[1.75rem] bg-ink text-ink-foreground sm:grid-cols-3">
            {METRICS.map((m) => <div key={m.v} className="flex flex-col-reverse justify-end bg-ink p-7 md:p-9">
              <dt className="mt-3 text-base text-ink-muted">{m.k}</dt>
              <dd className="font-display text-4xl font-extrabold text-primary md:text-5xl">{m.v}</dd>
            </div>)}
          </dl>
          <figure className="mt-10"><Shot src={site.url} w={1440} h={956} alt="Главный экран интернет-магазина VOX с новой коллекцией и шапкой сайта" /></figure>
        </header>

        <section className="container-pb mt-16 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <h2 className="font-display text-3xl font-extrabold md:text-5xl">Что было до нас</h2>
          <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
            <p>У VOX был красивый Instagram: образы, фото, подписчики. Но купить вещь нельзя было, ничего не спросив. Цену и наличие писали в директ, оттуда же выясняли размер и сроки.</p>
            <p>Такой путь держится на человеке: кто-то должен отвечать, помнить ассортимент и не потерять переписку. А человек, который просто зашёл посмотреть, часто так и уходил, не дойдя до заказа.</p>
          </div>
        </section>

        <Block src={catalog.url} w={1440} h={918} alt="Каталог магазина VOX: карточки платьев с ценами, значками новинки и скидки, строка фильтров и сортировки" title="Каталог, где видно всё сразу">
          <p>Ассортимент разложили по категориям: платья делятся на мини, миди и макси, отдельно идут корсеты, юбки, жакеты, блузы, костюмы, верхняя одежда и аксессуары. Внутри категории есть новинки и скидки, работает сортировка. Так человек за минуту проходит то, что в ленте Instagram собиралось месяцами.</p>
          <p>На запуске в каталоге 163 товара. У каждого фото, название и цена, а у скидочных позиций видно старую цену рядом с новой.</p>
        </Block>

        <Block src={product.url} w={1440} h={956} alt="Карточка товара магазина VOX: фото платья, артикул, цена, выбор цвета и размера, кнопка добавления в корзину" title="Карточка товара без вопросов">
          <p>В карточке есть всё, из-за чего раньше писали в директ. Слева фото с разных ракурсов, справа артикул, цена, выбор цвета и размера со ссылкой на таблицу размеров. Кнопка сразу показывает сумму заказа.</p>
          <p>Ниже идут состав, правила ухода и короткие плашки о производстве и тканях. Покупатель принимает решение сам, и ему не нужно ждать ответа.</p>
        </Block>

        <section className="container-pb mt-16 grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="font-display text-3xl font-extrabold md:text-5xl">С телефона, откуда пришли</h2>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">Весь трафик у такого бренда идёт с телефона, из Instagram. Поэтому магазин в первую очередь проверяли на телефоне: фильтр, сортировка и корзина держатся под пальцем, каталог собран в две колонки, цена и значок скидки видны без прокрутки.</p>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">Человек перешёл из поста, открыл нужную категорию и оформил заказ, не меняя приложение и не возвращаясь в переписку.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Shot src={mHome.url} w={390} h={844} alt="Мобильная версия главной страницы магазина VOX" />
            <Shot src={mCatalog.url} w={390} h={844} alt="Мобильная версия каталога VOX: карточки платьев с ценами и значками скидки" />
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

        <section className="container-pb mt-20" aria-labelledby="vox-faq">
          <h2 id="vox-faq" className="font-display text-3xl font-extrabold md:text-5xl">Вопросы о магазине для бренда одежды</h2>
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
            <p className="text-2xl font-semibold leading-tight">Нужен магазин для бренда одежды?</p>
            <p className="mt-3 text-base text-muted-foreground">Состав работ, сроки и стоимость: <Link to="/uslugi/internet-magazin" preload="intent" className="pb-tap font-semibold text-foreground underline underline-offset-4">разработка интернет-магазинов</Link>.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={openBrief} className={`${btn.lime} h-auto px-10 py-4`}>Обсудить проект</Button>
            <Button asChild variant="outline" className="h-auto rounded-full px-8 py-4 font-semibold"><a href={SITE} target="_blank" rel="noreferrer">Смотреть магазин</a></Button>
            <Button asChild variant="outline" className="h-auto rounded-full px-8 py-4 font-semibold"><a href={INSTAGRAM} target="_blank" rel="noreferrer">Instagram бренда</a></Button>
          </div>
        </section>
      </article>
      <div className="mt-16"><Contact /></div>
    </main>
    <Footer />
  </>;
}
