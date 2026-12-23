import { useState } from "react";
import { pageUrl, shareImage, serviceLd, breadcrumbsLd } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { Reveal, btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import hero from "@/assets/ctx-hero.webp.asset.json";
import cards from "@/assets/ctx-cards.webp.asset.json";
import stats from "@/assets/ctx-stats.webp.asset.json";
import automoto from "@/assets/ctx-automoto.webp.asset.json";
import cost from "@/assets/shop-cost-panel.webp.asset.json";
import mobileCost from "@/assets/shop-m-price.webp.asset.json";
import { pic, SIZES } from "@/lib/responsive";

const PRICE = "от 20 000 ₽";
const TITLE = "Контекстная реклама в Яндекс Директе от 20 000 ₽ · Pink Byte";
const DESC = "Настраиваем рекламу в Яндекс Директе: запросы под ваши услуги и географию, объявления, посадочные страницы и учёт обращений. Настройка от 20 000 ₽.";
const INCLUDED = [
  { title: "Запросы и география", text: "Подбираем фразы и районы показа под ваши услуги." },
  { title: "Объявления", text: "Готовим тексты под разные запросы." },
  {
    title: "Посадочные страницы",
    text: (
      <>
        Проверяем, куда ведёт объявление и как оставить заявку. Если подходящей страницы нет,
        отдельно оценим{" "}
        <Link to="/uslugi/lending" preload="intent" className="font-semibold text-foreground underline underline-offset-4">
          лендинг для Яндекс Директа
        </Link>.
      </>
    ),
  },
  { title: "Учёт обращений", text: "Определяем, какие действия на сайте считать заявкой." },
];
const RESULTS = [
  { value: "1 500+", label: "обращений" },
  { value: "1 150 ₽", label: "средняя стоимость обращения" },
  { value: "> 10 000 ₽", label: "средний чек" },
];
const FAQ = [
  { q: "Что нужно для запуска?", a: "Доступ к сайту или посадочной странице, список услуг и районов, где вы работаете, и рекламный бюджет. Аккаунт в Яндекс Директе поможем создать." },
  { q: "Как выбирать районы показа?", a: "Смотрим, откуда к вам реально едут клиенты и где вы готовы работать. Начинаем с этих районов, потом расширяем по данным об обращениях." },
  { q: "Чем рекламный бюджет отличается от стоимости настройки?", a: "Настройка оплачивается нам за работу. Бюджет вы пополняете в рекламном кабинете Яндекса, он уходит на показы и клики." },
];

export const Route = createFileRoute("/uslugi/kontekstnaya-reklama")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: pageUrl("/uslugi/kontekstnaya-reklama") },
      ...shareImage("/uslugi/kontekstnaya-reklama"),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: pageUrl("/uslugi/kontekstnaya-reklama") }],
    scripts: [
      serviceLd({ name: "Настройка контекстной рекламы в Яндекс Директе", description: DESC, path: "/uslugi/kontekstnaya-reklama" }),
      breadcrumbsLd([["Контекстная реклама", "/uslugi/kontekstnaya-reklama"]]),
    ],
  }),
  component: ContextPage,
});

function ContextPage() {
  const openBrief = useOpenBrief();
  const [open, setOpen] = useState<number | null>(0);
  return <>
    <div id="top" className="bg-background"><Header tone="light" /></div>
    <main>
      <section className="container-pb pt-6 md:pt-8" aria-labelledby="ctx-title">
        <nav aria-label="Хлебные крошки" className="text-sm text-muted-foreground">
          <Link to="/" className="pb-tap hover:text-foreground">Главная</Link><span className="mx-2">/</span><span>Услуги</span><span className="mx-2">/</span><span className="text-foreground">Контекстная реклама</span>
        </nav>
        <div className="mt-5 grid gap-6 md:gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <div>
            <h1 id="ctx-title" className="pb-service-title font-display font-extrabold">
              Контекстная<br />реклама <span aria-hidden className="ml-2 inline-block h-[0.12em] w-[0.9em] translate-y-[0.05em] rounded-full bg-primary align-middle" />
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-xl font-bold md:text-3xl">{PRICE}</span>
              <span aria-hidden className="h-6 w-px bg-border" />
              <span className="text-muted-foreground">настройка рекламы</span>
            </div>
          </div>
          <div className="lg:pt-2">
            <p className="text-base leading-relaxed text-muted-foreground md:text-lg">Настраиваем рекламу в Яндекс Директе. Подбираем запросы под ваши услуги и географию, готовим объявления и отслеживаем обращения с сайта.</p>
            <div className="mt-7 flex flex-wrap items-center gap-6">
              <Button onClick={openBrief} className="h-auto rounded-full bg-foreground px-8 py-4 text-base font-semibold text-background hover:bg-foreground/90 max-sm:w-full">Обсудить настройку рекламы</Button>
            </div>
            <p className="mt-3 max-w-sm text-sm text-muted-foreground">Ответьте на несколько вопросов и оставьте контакты. Мы подготовим предложение.</p>
          </div>
        </div>
        <figure className="mt-6 md:mt-4">
          <img {...pic(hero.url, SIZES.full)} width={1800} height={773} alt="Серебряный мегафон и поисковое объявление «Доставка цветов» по запросу «Букет с доставкой»" fetchPriority="high" decoding="async" className="mx-auto h-auto w-full" />
        </figure>
      </section>

      <section id="case" className="container-pb mt-8 scroll-mt-6 border-t border-border pt-8 md:mt-10" aria-labelledby="ctx-case-title">
        <Reveal><h2 id="ctx-case-title" className="font-display text-3xl font-extrabold leading-none md:text-6xl">Реклама в деталях</h2></Reveal>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <h3 className="font-display text-3xl font-extrabold md:text-5xl">СТО «Автомото»</h3>
            <p className="mt-1 text-lg text-muted-foreground">Санкт-Петербург</p>
            <p className="mt-5 text-base md:text-lg"><b>Задача:</b> привлечь водителей из районов, где работают автосервисы.</p>
            <p className="mt-4 text-base text-muted-foreground md:text-lg">Собрали запросы по услугам, изучили конкурентов и запустили рекламу в Яндекс Директе. На сайте обновили кнопки записи, добавили чат и квиз.</p>
            <a href="https://automotospb.ru/" target="_blank" rel="noreferrer" className="mt-5 inline-block text-lg underline underline-offset-4">automotospb.ru</a>
          </div>
          <img {...pic(automoto.url, SIZES.split)} width={1200} height={779} loading="lazy" decoding="async" alt="Сайт сети автосервисов «Автомото» в Санкт-Петербурге" className="h-auto w-full" />
        </div>
        <div className="mt-8 rounded-3xl border border-border p-6 md:p-8">
          <h3 className="text-xl font-bold md:text-2xl">Итоги за два года по всем каналам</h3>
          <ul className="mt-5 grid gap-6 sm:grid-cols-3">
            {RESULTS.map((r) => <li key={r.label} className="sm:border-l sm:border-border sm:pl-6 sm:first:border-0 sm:first:pl-0">
              <p className="font-display text-4xl font-extrabold md:text-6xl">{r.value}</p><p className="mt-1 text-muted-foreground">{r.label}</p>
            </li>)}
          </ul>
        </div>
        <p className="mt-3 text-sm italic text-muted-foreground">В проекте использовали Директ, Авито и таргетированную рекламу.</p>

        <div className="mt-12">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">СТО «Автомото»</p>
          <h3 className="font-display mt-1 text-3xl font-extrabold md:text-5xl">Статистика Яндекс Директа</h3>
          <div className="mt-5"><img {...pic(stats.url, SIZES.full)} width={1284} height={305} loading="lazy" decoding="async" alt="Статистика Яндекс Директа: расход 229 991,46 ₽, CPC 39,92, показы 581 427, клики 5 762, CTR 0,99%, отказы 19,03%" className="h-auto w-full" /></div>
        </div>
      </section>

      <section className="container-pb pt-16 md:pt-20" aria-labelledby="ctx-included-title">
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <h2 id="ctx-included-title" className="font-display text-3xl font-extrabold leading-[1.02] md:text-5xl">Что входит в настройку рекламы</h2>
            <ul className="mt-6">
              {INCLUDED.map((i) => <li key={i.title} className="border-b border-border py-4 last:border-0"><h3 className="text-lg font-bold md:text-xl">{i.title}</h3><p className="mt-1 text-sm text-muted-foreground md:text-base">{i.text}</p></li>)}
            </ul>
          </div>
          <img {...pic(cards.url, SIZES.split)} width={1100} height={840} loading="lazy" decoding="async" alt="Стеклянные карточки с переключателями «Запросы» и «География»" className="h-auto w-full" />
        </div>
      </section>

      <section className="container-pb pt-12 md:pt-16" aria-labelledby="ctx-price-title">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink text-ink-foreground">
          <img {...pic(mobileCost.url, SIZES.phone)} width={760} height={1710} loading="lazy" decoding="async" alt="" aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-auto w-full md:hidden" />
          <img {...pic(cost.url, SIZES.full)} width={1800} height={631} loading="lazy" decoding="async" alt="" aria-hidden className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover object-right md:block" />
          <div className="relative p-6 md:p-12 md:pr-[40%]">
            <h2 id="ctx-price-title" className="font-display text-3xl font-extrabold md:text-4xl">Стоимость настройки рекламы</h2>
            <p className="font-display mt-3 text-5xl font-extrabold text-primary md:text-7xl">{PRICE}</p>
            <p className="mt-4 text-ink-muted">Стоимость зависит от числа услуг и регионов показа.<br />Бюджет на показы рассчитываем отдельно.</p>
            <Button onClick={openBrief} className={`${btn.lime} mt-7 h-auto px-8 py-4`}>Узнать стоимость проекта</Button>
          </div>
        </div>
      </section>

      <section className="container-pb pb-12 pt-16 md:pb-16 md:pt-20" aria-labelledby="ctx-faq-title">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <h2 id="ctx-faq-title" className="font-display text-4xl font-extrabold leading-none md:text-6xl">Перед запуском</h2>
          <div className="grid gap-3">
            {FAQ.map((item, index) => {
              const on = open === index;
              return <div key={item.q} className="rounded-2xl border border-border bg-background">
                <h3><Button variant="ghost" onClick={() => setOpen(on ? null : index)} aria-expanded={on} aria-controls={`ctx-answer-${index}`} className="h-auto w-full justify-start gap-4 whitespace-normal px-5 py-4 text-left text-base font-medium hover:bg-transparent">
                  <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-full transition-colors duration-300 ${on ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>{on ? <Minus className="size-4" /> : <Plus className="size-4" />}</span><span>{item.q}</span>
                </Button></h3>
                <div id={`ctx-answer-${index}`} aria-hidden={!on} data-open={on} className="pb-faq-reveal"><div className="pb-faq-answer-clip"><div className="pl-[4.25rem] pr-5"><p className="pb-faq-answer">{item.a}</p></div></div></div>
              </div>;
            })}
          </div>
        </div>
      </section>
      <Contact title="Обсудим вашу рекламу" text="Расскажите об услугах и районах работы. Предложим, как запустить рекламу." />
    </main>
    <Footer />
  </>;
}
