import { createFileRoute, Link } from "@tanstack/react-router";
import { pageUrl, shareImage, breadcrumbsLd } from "@/lib/seo";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { Reveal, btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import { cn } from "@/lib/utils";
import site from "@/assets/aquarius/aquarius-site-desktop.webp.asset.json";
import iphones from "@/assets/aquarius/aquarius-app-iphones.webp.asset.json";
import builder from "@/assets/aquarius/aquarius-site-builder.webp.asset.json";
import crm from "@/assets/aquarius/aquarius-crm-schedule.webp.asset.json";
import r1 from "@/assets/aquarius/aquarius-rustore-1.webp.asset.json";
import r2 from "@/assets/aquarius/aquarius-rustore-2.webp.asset.json";
import r3 from "@/assets/aquarius/aquarius-rustore-3.webp.asset.json";
import { pic, SIZES } from "@/lib/responsive";

const TITLE = "Кейс автомойки Aquarius: сайт, приложение и CRM для автомойки · Pink Byte";
const DESC =
  "Как за 3 недели мы запустили автомойке Aquarius в Санкт-Петербурге сайт, приложения в RuStore и App Store, бонусы, онлайн-запись, CRM и карточку в Яндекс Картах. Загрузка боксов выросла с 30-40% до 70-80%.";
const SITE = "https://aquariuswash.ru/";
const RUSTORE = "https://www.rustore.ru/catalog/app/ru.aquariuswash.app";

const FAQ = [
  { q: "Сколько стоит сайт для автомойки?", a: "Сайт для автомойки с прайсом, конструктором услуг и схемой заезда стоит от 40 000 ₽. Точная цена зависит от числа услуг, онлайн-записи и интеграций." },
  { q: "Сколько стоит приложение для автомойки?", a: "Мобильное приложение для автомойки с записью, бонусами и оплатой через СБП стоит от 150 000 ₽. Публикуем его в RuStore и App Store." },
  { q: "Что даёт CRM автомойке?", a: "Все записи собираются в одном расписании, с сайта, из приложения и по телефону. Пустое окно видно заранее, и его успевают заполнить. Там же клиенты, бонусы и выручка." },
  { q: "Сколько времени занимает запуск?", a: "Для Aquarius весь комплекс, от сайта до CRM и карточки в Яндексе, мы запустили за 3 недели. Сроки другого проекта считаем после брифа." },
  { q: "Зачем оформлять карточку в Яндекс Картах?", a: "Многие водители ищут мойку в Картах и Навигаторе по пути. Если в карточке есть цены, фото и запись, человек может записаться сразу, без звонка." },
];

const FACTS = [
  { k: "Клиент", v: "Автомойка Aquarius" },
  { k: "Тип проекта", v: "Сайт, приложение и CRM" },
  { k: "Что делали", v: "Дизайн, разработка, Яндекс Карты" },
  { k: "Сайт", v: "aquariuswash.ru" },
];

const METRICS = [
  { v: "70-80%", k: "загрузка боксов вместо 30-40%, за полтора месяца" },
  { v: "2 200 ₽", k: "средний чек вместо 1 700 ₽" },
  { v: "LTV ↑", k: "клиенты стали возвращаться чаще после запуска бонусов" },
];

const BEFORE_AFTER = [
  { k: "Сайт", before: "Своего сайта не было", after: "Сайт с ценами, временем и конструктором мойки" },
  { k: "Запись", before: "Только звонок по телефону", after: "Онлайн-запись на сайте, в приложении и в Яндексе" },
  { k: "Постоянные клиенты", before: "Нет бонусов и истории визитов", after: "Бонусная программа и гараж машин в приложении" },
  { k: "Яндекс Карты", before: "Карточка не оформлена, заявок с неё нет", after: "Цены, фото, онлайн-запись, акция, рейтинг 4,8" },
  { k: "Управление", before: "Не было общего расписания боксов", after: "CRM с расписанием боксов, клиентами и финансами" },
];

export const Route = createFileRoute("/portfolio_/aquarius")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "article" },
      { property: "og:url", content: pageUrl("/portfolio/aquarius") },
      ...shareImage("/portfolio/aquarius"),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: pageUrl("/portfolio/aquarius") }],
    scripts: [
      breadcrumbsLd([["Портфолио", "/portfolio"], ["Aquarius", "/portfolio/aquarius"]]),
      { type: "application/ld+json", children: JSON.stringify({
        "@context": "https://schema.org", "@type": "Article", headline: "Сайт, приложение и CRM для автомойки Aquarius", description: DESC,
        author: { "@type": "Organization", name: "Pink Byte" }, about: { "@type": "AutoWash", name: "Aquarius", url: SITE, address: { "@type": "PostalAddress", addressLocality: "Санкт-Петербург", streetAddress: "проспект Большевиков, 18к2" } },
      }) },
      { type: "application/ld+json", children: JSON.stringify({
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }) },
    ],
  }),
  component: AquariusCase,
});

const Shot = ({ src, alt, w, h, className }: { src: string; alt: string; w: number; h: number; className?: string }) => (
  <img {...pic(src, w < 800 ? SIZES.pair : SIZES.full)} alt={alt} width={w} height={h} loading="lazy" decoding="async" className={cn("h-auto w-full rounded-2xl border border-border shadow-[0_24px_60px_-30px_color-mix(in_oklab,var(--ink)_45%,transparent)]", className)} />
);

const Block = ({ src, alt, title, w, h, children }: { src: string; alt: string; title: string; w: number; h: number; children: React.ReactNode }) => (
  <section className="container-pb mt-16">
    <Reveal><Shot src={src} w={w} h={h} alt={alt} /></Reveal>
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
      <h2 className="font-display text-3xl font-extrabold md:text-5xl">{title}</h2>
      <p className="text-lg leading-relaxed text-muted-foreground">{children}</p>
    </div>
  </section>
);


function AquariusCase() {
  const openBrief = useOpenBrief();
  const [open, setOpen] = useState<number | null>(0);
  return <>
    <Header tone="light" />
    <main>
      <article>
        <header className="container-pb pt-8 md:pt-10">
          <Link to="/portfolio" preload="intent" className="pb-tap text-sm font-semibold text-muted-foreground underline underline-offset-4">Все проекты</Link>
          <h1 className="mt-4 font-display font-extrabold"><span className="pb-service-title block">Aquarius</span><span className="mt-3 block text-2xl leading-tight md:text-4xl">Сайт, приложение и CRM для автомойки</span></h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground md:text-xl">Мойка на 4-м уровне паркинга у метро «Улица Дыбенко» в Санкт-Петербурге. Хорошие мойщики, постоянные гости, и при этом ни сайта, ни онлайн-записи. За 3 недели мы собрали для Aquarius всё, чтобы клиент находил мойку, записывался сам и возвращался.</p>
          <dl className="mt-8 grid gap-4 border-y border-border py-6 sm:grid-cols-2 lg:grid-cols-4">
            {FACTS.map((f) => <div key={f.k}><dt className="text-sm text-muted-foreground">{f.k}</dt><dd className="mt-1 font-semibold">{f.v}</dd></div>)}
          </dl>
          <dl className="mt-8 grid gap-px overflow-hidden rounded-[1.75rem] bg-ink text-ink-foreground sm:grid-cols-3">
            {METRICS.map((m) => <div key={m.v} className="flex flex-col-reverse justify-end bg-ink p-7 md:p-9">
              <dt className="mt-3 text-base text-ink-muted">{m.k}</dt>
              <dd className="font-display text-5xl font-extrabold text-primary md:text-6xl">{m.v}</dd>
            </div>)}
          </dl>
          <figure className="mt-10"><Shot src={site.url} w={1600} h={1000} alt="Главный экран сайта автомойки Aquarius на Большевиков с кнопкой записи и комплексами мойки" /></figure>
        </header>

        <section className="container-pb mt-16 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <h2 className="font-display text-3xl font-extrabold md:text-5xl">Что было до нас</h2>
          <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
            <p>Когда мы познакомились, у Aquarius уже было главное: люди, которые хорошо моют машины. А вот найти мойку было непросто. Своего сайта не было, карточка в Яндекс Картах стояла почти пустой и заявок не приносила.</p>
            <p>Записывались только по телефону. Бонусов и истории визитов не было, поэтому человек мылся один раз и забывал, где. Боксы были загружены на 30-40%.</p>
          </div>
        </section>

        <Block src={builder.url} w={1600} h={899} alt="Конструктор на сайте Aquarius: допуслуги к комплексу и итоговая цена «Ваша мойка» от 2 500 ₽" title="Сайт для автомойки">
          Сайт собрали одной страницей: это <Link to="/uslugi/lending" preload="intent" className="font-semibold text-foreground underline underline-offset-4">лендинг под ключ</Link> с выбором услуг, расчётом стоимости и записью. Мы начали с двух вопросов, которые задаёт любой водитель: сколько стоит и сколько ждать. На сайте ответ виден сразу, у каждого комплекса есть цена и время. Дальше человек сам добавляет уход: воск, антидождь, чернение резины. Цена и время пересчитываются на глазах, никто ничего не навязывает. После запуска средний чек вырос с 1 700 до 2 200 ₽. А чтобы новые клиенты не плутали по паркингу, на сайте есть схема заезда.
        </Block>

        <section className="container-pb mt-16">
          <Reveal>
            <div className="grid grid-cols-3 gap-3 rounded-[1.75rem] bg-ink p-4 sm:gap-6 sm:p-8 md:px-16 md:py-12">
              {[r1, r2, r3].map((r, i) => <img key={r.url} {...pic(r.url, "(min-width: 1280px) 341px, 25vw")} width={1080} height={1920} loading="lazy" decoding="async" alt={["Главный экран приложения Aquarius с бонусной картой", "Запись на мойку в приложении Aquarius", "Экран приложения Aquarius"][i]} className="h-auto w-full rounded-xl md:rounded-2xl" />)}
            </div>
          </Reveal>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
            <h2 className="font-display text-3xl font-extrabold md:text-5xl">Приложение для автомойки</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">Приложение мы сделали для тех, кто приезжает регулярно. Машина уже лежит в «гараже», остаётся выбрать услуги и время, на всё меньше минуты. Приложение напомнит о мойке, скажет, когда машина готова, а оплатить можно через СБП. Оно есть в RuStore и App Store.</p>
          </div>
        </section>

        <Block src={crm.url} w={1920} h={970} alt="Расписание CRM автомойки Aquarius: два бокса по часам, свободные окна и запись в статусе «Не подтверждена»" title="Онлайн-запись и CRM">
          Все записи, с сайта, из приложения, из Яндекса и по телефону, теперь живут в одном расписании. Администратор видит каждый бокс по часам и сразу замечает пустое окно. Там же мойщики, клиенты, бонусы и деньги. Систему делали под конкретную мойку, поэтому в ней нет ничего лишнего.
        </Block>

        <section className="container-pb mt-16 grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h2 className="font-display text-3xl font-extrabold md:text-5xl">Система лояльности</h2>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">Чтобы клиент возвращался именно сюда, в приложении есть бонусная карта. С каждой мойки 5% приходит бонусами, за регистрацию дарим 200, а бонусами можно оплатить до 20% заказа. После запуска бонусной программы клиенты стали приезжать чаще, LTV вырос.</p>
            <h2 className="mt-12 font-display text-3xl font-extrabold md:text-5xl">Карточка в Яндекс Картах</h2>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">Многие ищут мойку прямо в Навигаторе, по дороге. Мы заполнили карточку целиком: услуги с ценами, фото, онлайн-запись, схема заезда и акция на первую мойку. Раньше с неё не приходили заявки, теперь она приводит клиентов. Рейтинг 4,8.</p>
          </div>
          <Reveal><img {...pic(iphones.url, "(min-width: 768px) 560px, 92vw")} width={900} height={822} loading="lazy" decoding="async" alt="Приложение Aquarius на двух iPhone: главный экран и бонусная карта" className="mx-auto h-auto w-full max-w-[560px]" /></Reveal>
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

        <section className="container-pb mt-20" aria-labelledby="aq-faq">
          <h2 id="aq-faq" className="font-display text-3xl font-extrabold md:text-5xl">Вопросы о сайте и приложении для автомойки</h2>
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
            <p className="text-2xl font-semibold leading-tight">Нужен сайт, приложение или CRM для автомойки?</p>
            <p className="mt-3 text-base text-muted-foreground">Состав работ, сроки и стоимость: <Link to="/uslugi/crm-sistema" preload="intent" className="pb-tap font-semibold text-foreground underline underline-offset-4">разработка CRM-систем</Link> и <Link to="/uslugi/mobilnoe-prilozhenie" preload="intent" className="pb-tap font-semibold text-foreground underline underline-offset-4">разработка мобильных приложений</Link>. Для записи через браузер подойдёт <Link to="/uslugi/veb-prilozheniya" preload="intent" className="font-semibold text-foreground underline underline-offset-4">веб-приложение</Link>.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={openBrief} className={`${btn.lime} h-auto px-10 py-4`}>Обсудить проект</Button>
            <Button asChild variant="outline" className="h-auto rounded-full px-8 py-4 font-semibold"><a href={SITE} target="_blank" rel="noreferrer">Смотреть сайт</a></Button>
            <Button asChild variant="outline" className="h-auto rounded-full px-8 py-4 font-semibold"><a href={RUSTORE} target="_blank" rel="noreferrer">Приложение</a></Button>
          </div>
        </section>
      </article>
      <div className="mt-16"><Contact /></div>
    </main>
    <Footer />
  </>;
}
