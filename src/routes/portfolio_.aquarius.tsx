import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { Reveal, btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import { cn } from "@/lib/utils";
import site from "@/assets/aquarius/aquarius-site-desktop.webp.asset.json";
import siteMobile from "@/assets/aquarius/aquarius-site-mobile.webp.asset.json";
import iphones from "@/assets/aquarius/aquarius-app-iphones.webp.asset.json";
import crm from "@/assets/aquarius/aquarius-crm-schedule.webp.asset.json";
import card from "@/assets/aquarius/aquarius-yandex-card.webp.asset.json";
import parking from "@/assets/aquarius/aquarius-parking-map-aquarius.webp.asset.json";
import r1 from "@/assets/aquarius/aquarius-rustore-1.webp.asset.json";
import r2 from "@/assets/aquarius/aquarius-rustore-2.webp.asset.json";
import r3 from "@/assets/aquarius/aquarius-rustore-3.webp.asset.json";
import r4 from "@/assets/aquarius/aquarius-rustore-4.webp.asset.json";
import r5 from "@/assets/aquarius/aquarius-rustore-5.webp.asset.json";

const URL_PATH = "/portfolio/aquarius";
const TITLE = "Кейс автомойки Aquarius: сайт, приложение и CRM для автомойки · Pink Byte";
const DESC =
  "Как за 3 недели мы запустили автомойке Aquarius в Санкт-Петербурге сайт, приложения в RuStore и App Store, бонусы, онлайн-запись, CRM и карточку в Яндекс Картах. Загрузка боксов выросла с 30-40% до 70-80%.";
const SITE = "https://aquariuswash.ru/";
const APPSTORE = "https://apps.apple.com/ru/app/aquarius-%D0%B0%D0%B2%D1%82%D0%BE%D0%BC%D0%BE%D0%B9%D0%BA%D0%B0/id6835844181";
const RUSTORE = "https://www.rustore.ru/catalog/app/ru.aquariuswash.app";
const YANDEX = "https://yandex.ru/maps/org/aquarius/146663317716/";

const FAQ = [
  { q: "Сколько стоит сайт для автомойки?", a: "Сайт для автомойки с прайсом, конструктором услуг и схемой заезда стоит от 30 000 ₽. Точная цена зависит от числа услуг, онлайн-записи и интеграций." },
  { q: "Сколько стоит приложение для автомойки?", a: "Мобильное приложение для автомойки с записью, бонусами и оплатой через СБП стоит от 90 000 ₽. Публикуем его в RuStore и App Store." },
  { q: "Что даёт CRM автомойке?", a: "Владелец видит расписание всех боксов, записи из сайта, приложения и по телефону, клиентов, бонусы и выручку. Пустые окна заметны сразу, поэтому их проще заполнить." },
  { q: "Сколько времени занимает запуск?", a: "Для Aquarius весь комплекс, от сайта до CRM и карточки в Яндексе, мы запустили за 3 недели. Сроки другого проекта считаем после брифа." },
  { q: "Зачем оформлять карточку в Яндекс Картах?", a: "Многие водители ищут мойку в Картах и Навигаторе по пути. Оформленная карточка с ценами, фото, записью и акцией превращает этот поиск в запись, а не в звонок наугад." },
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

const Part = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
    <h2 className="font-display text-3xl font-extrabold md:text-5xl">{title}</h2>
    <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">{children}</div>
  </div>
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
          <h1 className="pb-service-title mt-4 font-display font-extrabold">Aquarius</h1>
          <p className="mt-4 max-w-4xl text-2xl font-semibold leading-tight md:text-4xl">Сайт, приложение и CRM для автомойки в Санкт-Петербурге. За 3 недели мойка без сайта получила свою систему записи, бонусов и управления.</p>
          <dl className="mt-10 grid gap-px overflow-hidden rounded-[1.75rem] bg-ink text-ink-foreground sm:grid-cols-3">
            {[
              { v: "70-80%", k: "загрузка боксов вместо 30-40%, за полтора месяца" },
              { v: "2 200 ₽", k: "средний чек вместо 1 700 ₽" },
              { v: "LTV ↑", k: "клиенты возвращаются чаще благодаря бонусам" },
            ].map((m) => <div key={m.v} className="bg-ink p-7 md:p-9">
              <dd className="font-display text-5xl font-extrabold text-primary md:text-6xl">{m.v}</dd>
              <dt className="mt-3 text-base text-ink-muted">{m.k}</dt>
            </div>)}
          </dl>
          <figure className="mt-10"><Shot src={site.url} w={1600} h={1000} alt="Главный экран сайта автомойки Aquarius на Большевиков с кнопкой записи и комплексами мойки" /></figure>
        </header>

        <section className="container-pb mt-20">
          <Part title="Что было до нас">
            <p>Aquarius работает на 4-м уровне паркинга на проспекте Большевиков, 18к2. Мойка была, клиенты были, но своего сайта не было. В Яндекс Картах висела неоформленная карточка, и заявок с неё не приходило.</p>
            <p>Записаться можно было только по телефону. Бонусов, истории визитов и понятного расписания не было, а новые клиенты путались на подъезде к паркингу. В итоге боксы были заняты на 30-40%.</p>
          </Part>
        </section>

        <section className="container-pb mt-20">
          <Part title="Сайт для автомойки">
            <p>На сайте сразу видно три комплекса с ценой и временем: «Стандарт» от 1 200 ₽, «Комфорт» от 1 600 ₽ и «Люкс» от 1 900 ₽. Клиент знает стоимость ещё до записи.</p>
            <p>Конструктор «Ваша мойка» предлагает уход к комплексу: воск, антидождь, чернение резины, кондиционер кожи. Итоговая цена и время пересчитываются сразу, и именно это подняло средний чек с 1 700 до 2 200 ₽.</p>
            <p>Отдельный блок с картой и пошаговым маршрутом объясняет, как заехать в паркинг и подняться на 4-й уровень.</p>
          </Part>
          <div className="mt-10 grid items-start gap-6 md:grid-cols-[1.6fr_1fr]">
            <Reveal><Shot src={parking.url} w={1200} h={689} alt="Схема заезда в паркинг Aquarius от улицы Дыбенко на 4-й уровень" /></Reveal>
            <Reveal><Shot src={siteMobile.url} w={1170} h={2532} alt="Мобильная версия сайта автомойки Aquarius" className="mx-auto max-w-[300px]" /></Reveal>
          </div>
        </section>

        <section className="container-pb mt-20">
          <Part title="Приложение для автомойки">
            <p>Приложения Aquarius опубликованы в RuStore и App Store. Запись занимает меньше минуты: машина из своего «гаража», услуги и свободное время. Занятые окна скрыты, выбранное держится 15 минут.</p>
            <p>Приложение напоминает о мойке, сообщает, когда машина готова, и принимает оплату через СБП. Повторить прошлую мойку можно в пару касаний.</p>
          </Part>
          <div className="mt-10 flex snap-x gap-4 overflow-x-auto pb-2 [scrollbar-width:none]">
            {[r1, r2, r3, r4, r5].map((r, i) => <img key={r.url} src={r.url} width={1080} height={1920} loading="lazy" decoding="async" alt={`Экран приложения автомойки Aquarius в RuStore, ${i + 1} из 5`} className="w-[220px] shrink-0 snap-start rounded-2xl md:w-[260px]" />)}
          </div>
        </section>

        <section className="container-pb mt-20 grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="font-display text-3xl font-extrabold md:text-5xl">Система лояльности</h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground">
              <p>Бонусная карта живёт в приложении: 5% с каждой оплаты возвращается бонусами, 200 бонусов дарим за регистрацию, бонусами можно оплатить до 20% заказа. 1 бонус равен 1 ₽, списывать можно с первого визита.</p>
              <p>У клиента появляется причина вернуться именно сюда, а не в ближайшую мойку по пути. Поэтому вырос LTV: постоянные клиенты приезжают чаще и тратят больше за всё время.</p>
            </div>
          </div>
          <Reveal><img src={iphones.url} width={900} height={822} loading="lazy" decoding="async" alt="Приложение Aquarius на двух iPhone: главный экран и бонусная карта" className="h-auto w-full" /></Reveal>
        </section>

        <section className="container-pb mt-20">
          <Part title="Онлайн-запись и CRM для автомойки">
            <p>Все записи с сайта, из приложения, из Яндекса и по телефону попадают в одну CRM. Расписание показывает каждый бокс по часам: свободно, не подтверждена, в работе, ждёт оплаты, завершена.</p>
            <p>Там же мойщики, клиенты, бонусы, услуги, финансы и уведомления. Владелец видит пустые окна заранее и заполняет их.</p>
          </Part>
          <Reveal className="mt-10"><Shot src={crm.url} w={1920} h={970} alt="Расписание CRM автомойки Aquarius: два бокса по часам, свободные окна и запись в статусе «Не подтверждена»" /></Reveal>
        </section>

        <section className="container-pb mt-20 grid items-center gap-10 lg:grid-cols-[1fr_1.4fr]">
          <Reveal><Shot src={card.url} w={720} h={1000} alt="Оформленная карточка автомойки Aquarius в Яндекс Картах с рейтингом 4,8, онлайн-записью и акцией 200 бонусов" className="mx-auto max-w-[440px]" /></Reveal>
          <div>
            <h2 className="font-display text-3xl font-extrabold md:text-5xl">Карточка в Яндекс Картах и Навигаторе</h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground">
              <p>Водители часто ищут мойку прямо в Навигаторе. Мы оформили карточку: услуги и цены, фото комплексов, кнопку онлайн-записи, схему заезда и акцию на 200 бонусов за первую мойку в приложении.</p>
              <p>Раньше с карточки не было заявок, теперь она приводит клиентов на запись. Сейчас у Aquarius рейтинг 4,8.</p>
            </div>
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
          <p className="max-w-xl text-2xl font-semibold leading-tight">Хотите так же загрузить свою мойку или сервис?</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={openBrief} className={`${btn.lime} h-auto px-10 py-4`}>Обсудить проект</Button>
            {[{ h: SITE, l: "Сайт" }, { h: RUSTORE, l: "RuStore" }, { h: APPSTORE, l: "App Store" }, { h: YANDEX, l: "Яндекс Карты" }].map((x) =>
              <Button key={x.l} asChild variant="outline" className="h-auto rounded-full px-7 py-4 font-semibold"><a href={x.h} target="_blank" rel="noreferrer">{x.l}</a></Button>)}
          </div>
        </section>
      </article>
      <div className="mt-16"><Contact /></div>
    </main>
    <Footer />
  </>;
}
