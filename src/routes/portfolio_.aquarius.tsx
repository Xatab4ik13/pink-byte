import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { Reveal, btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import { cn } from "@/lib/utils";
import site from "@/assets/aquarius/aquarius-site-desktop.webp.asset.json";
import iphones from "@/assets/aquarius/aquarius-app-iphones.webp.asset.json";
import crm from "@/assets/aquarius/aquarius-crm-schedule.webp.asset.json";
import card from "@/assets/aquarius/aquarius-yandex-card.webp.asset.json";
import parking from "@/assets/aquarius/aquarius-parking-map-aquarius.webp.asset.json";
import r1 from "@/assets/aquarius/aquarius-rustore-1.webp.asset.json";

const URL_PATH = "/portfolio/aquarius";
const TITLE = "Кейс автомойки Aquarius: сайт, приложение и CRM для автомойки · Pink Byte";
const DESC =
  "Как за 3 недели мы запустили автомойке Aquarius в Санкт-Петербурге сайт, приложения в RuStore и App Store, бонусы, онлайн-запись, CRM и карточку в Яндекс Картах. Загрузка боксов выросла с 30-40% до 70-80%.";
const SITE = "https://aquariuswash.ru/";
const RUSTORE = "https://www.rustore.ru/catalog/app/ru.aquariuswash.app";

const FAQ = [
  { q: "Сколько стоит сайт для автомойки?", a: "Сайт для автомойки с прайсом, конструктором услуг и схемой заезда стоит от 30 000 ₽. Точная цена зависит от числа услуг, онлайн-записи и интеграций." },
  { q: "Сколько стоит приложение для автомойки?", a: "Мобильное приложение для автомойки с записью, бонусами и оплатой через СБП стоит от 90 000 ₽. Публикуем его в RuStore и App Store." },
  { q: "Что даёт CRM автомойке?", a: "Владелец видит расписание всех боксов, записи из сайта, приложения и по телефону, клиентов, бонусы и выручку. Пустые окна заметны сразу, поэтому их проще заполнить." },
  { q: "Сколько времени занимает запуск?", a: "Для Aquarius весь комплекс, от сайта до CRM и карточки в Яндексе, мы запустили за 3 недели. Сроки другого проекта считаем после брифа." },
  { q: "Зачем оформлять карточку в Яндекс Картах?", a: "Многие водители ищут мойку в Картах и Навигаторе по пути. Оформленная карточка с ценами, фото, записью и акцией превращает этот поиск в запись, а не в звонок наугад." },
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
  { v: "LTV ↑", k: "клиенты возвращаются чаще благодаря бонусам" },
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
      { property: "og:url", content: URL_PATH },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: URL_PATH }],
    scripts: [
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
  <img src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" className={cn("h-auto w-full rounded-2xl border border-border shadow-[0_24px_60px_-30px_color-mix(in_oklab,var(--ink)_45%,transparent)]", className)} />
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
          <Link to="/portfolio" preload="intent" className="text-sm font-semibold text-muted-foreground underline underline-offset-4">Все проекты</Link>
          <h1 className="mt-4 font-display font-extrabold"><span className="pb-service-title block">Aquarius</span><span className="mt-3 block text-2xl leading-tight md:text-4xl">Сайт, приложение и CRM для автомойки</span></h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground md:text-xl">Автомойка на проспекте Большевиков в Санкт-Петербурге. За 3 недели мойка без своего сайта получила онлайн-запись, бонусы, приложения и систему управления.</p>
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
            <p>Aquarius работает на 4-м уровне паркинга на проспекте Большевиков, 18к2. Мойка была, клиенты были, но своего сайта не было. В Яндекс Картах висела неоформленная карточка, и заявок с неё не приходило.</p>
            <p>Записаться можно было только по телефону. Бонусов, истории визитов и общего расписания не было, а новые клиенты путались на подъезде к паркингу. В итоге боксы были заняты на 30-40%.</p>
          </div>
        </section>

        <Block src={parking.url} w={1200} h={689} alt="Схема заезда в паркинг Aquarius от улицы Дыбенко на 4-й уровень" title="Сайт для автомойки">
          На сайте сразу видно три комплекса с ценой и временем: «Стандарт» от 1 200 ₽, «Комфорт» от 1 600 ₽ и «Люкс» от 1 900 ₽. Конструктор «Ваша мойка» предлагает уход к комплексу: воск, антидождь, чернение резины, кондиционер кожи, и сразу пересчитывает цену и время. Именно это подняло средний чек с 1 700 до 2 200 ₽. Схема и пошаговый маршрут объясняют, как заехать в паркинг и подняться на 4-й уровень.
        </Block>

        <Block src={iphones.url} w={900} h={822} alt="Приложение Aquarius на двух iPhone: главный экран и бонусная карта" title="Приложение для автомойки">
          Приложения Aquarius опубликованы в RuStore и App Store. Запись занимает меньше минуты: машина из своего «гаража», услуги и свободное время, выбранное окно держится 15 минут. Приложение напоминает о мойке, сообщает, когда машина готова, и принимает оплату через СБП.
        </Block>

        <Block src={crm.url} w={1920} h={970} alt="Расписание CRM автомойки Aquarius: два бокса по часам, свободные окна и запись в статусе «Не подтверждена»" title="Онлайн-запись и CRM">
          Все записи с сайта, из приложения, из Яндекса и по телефону попадают в одну CRM. Расписание показывает каждый бокс по часам: свободно, не подтверждена, в работе, ждёт оплаты, завершена. Там же мойщики, клиенты, бонусы, услуги, финансы и уведомления, поэтому пустые окна видны заранее.
        </Block>

        <section className="container-pb mt-16 grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="font-display text-3xl font-extrabold md:text-5xl">Система лояльности</h2>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">5% с каждой оплаты возвращается бонусами, 200 бонусов за регистрацию, бонусами можно оплатить до 20% заказа. У клиента появляется причина вернуться именно сюда, поэтому вырос LTV.</p>
            <h2 className="mt-12 font-display text-3xl font-extrabold md:text-5xl">Карточка в Яндекс Картах</h2>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">Водители часто ищут мойку прямо в Навигаторе. Мы оформили карточку: услуги и цены, фото, онлайн-запись, схему заезда и акцию на 200 бонусов. Раньше с карточки не было заявок, теперь она приводит клиентов на запись. Рейтинг 4,8.</p>
          </div>
          <div className="grid grid-cols-2 items-start gap-4">
            <Shot src={r1.url} w={1080} h={1920} alt="Экран приложения Aquarius с бонусной картой и статусом мойки" />
            <Shot src={card.url} w={720} h={1000} alt="Оформленная карточка автомойки Aquarius в Яндекс Картах с рейтингом 4,8 и акцией 200 бонусов" />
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
          <p className="max-w-2xl text-2xl font-semibold leading-tight">Нужен сайт, приложение или CRM для автомойки?</p>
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
