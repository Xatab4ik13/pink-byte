import { useState } from "react";
import { pageUrl, shareImage, serviceLd, breadcrumbsLd, faqLd } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { Reveal, btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import { LANDING_OFFER, LANDING_PATH, LANDING_INCLUDED, LANDING_COST_ITEMS, LANDING_EXTRAS, LANDING_FAQ, landingAnswerText } from "@/components/pinkbyte/landing-data";
import devices from "@/assets/landing-hero-aura.webp.asset.json";
import project from "@/assets/landing-aquarius.webp.asset.json";
import mobileProject from "@/assets/landing-aquarius-mobile.webp.asset.json";
import structure from "@/assets/landing-structure.webp.asset.json";
import cost from "@/assets/shop-cost-panel.webp.asset.json";
import mobileCost from "@/assets/shop-m-price.webp.asset.json";
import { pic, srcSet, SIZES } from "@/lib/responsive";

const PRICE = `От ${new Intl.NumberFormat("ru-RU").format(LANDING_OFFER.priceFrom)} ₽`;
const DAYS = `${LANDING_OFFER.workingDays} рабочих дней`;
const TITLE = "Разработка лендинга под ключ от 25 000 ₽ | Pink Byte";
const DESC = "Создаём лендинги под ключ на собственном коде от 25 000 ₽ за 5 рабочих дней при готовых материалах. Индивидуальный дизайн и адаптивная версия. Работаем по всей России.";
const OG_TITLE = "Разработка лендингов под ключ от 25 000 ₽ | Pink Byte";
const OG_DESC = "Разрабатываем лендинги для бизнеса на собственном коде. Индивидуальный дизайн, адаптивная версия и запуск от 5 рабочих дней.";
const CASE_SITE = "https://aquariuswash.ru/";
const CASE_LABELS = [
  { title: "Выбор комплекса", text: "Состав услуг, стоимость и время мойки." },
  { title: "Дополнительный уход", text: "Индивидуальный набор услуг для автомобиля." },
  { title: "Расчёт и запись", text: "Итоговая стоимость и переход к записи." },
];
const CASE_TAGS = ["Дизайн", "Разработка", "Онлайн-запись"];
const outline = `${btn.paper} border border-foreground/70 shadow-[0_14px_30px_-16px_color-mix(in_oklab,var(--ink)_55%,transparent)]`;
const dot = <span aria-hidden className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary shadow-[0_0_10px_var(--lime)]" />;

export const Route = createFileRoute("/uslugi/lending")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: OG_TITLE },
      { property: "og:description", content: OG_DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: pageUrl(LANDING_PATH) },
      ...shareImage(LANDING_PATH),
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: OG_TITLE },
      { name: "twitter:description", content: OG_DESC },
    ],
    links: [
      { rel: "canonical", href: pageUrl(LANDING_PATH) },
      { rel: "preload", as: "image", href: devices.url, imageSrcSet: srcSet(devices.url) ?? devices.url, imageSizes: SIZES.bleed, fetchPriority: "high" },
    ],
    scripts: [
      serviceLd({ name: "Разработка лендингов под ключ", serviceType: "Разработка лендингов", description: DESC, path: LANDING_PATH, priceFrom: LANDING_OFFER.priceFrom }),
      breadcrumbsLd([["Разработка лендингов", LANDING_PATH]]),
      faqLd(LANDING_FAQ.map((item) => ({ q: item.q, a: landingAnswerText(item.a) }))),
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  const openBrief = useOpenBrief();
  const [open, setOpen] = useState<number | null>(0);
  return <>
    <div id="top" className="bg-background"><Header tone="light" /></div>
    <main>
      <section className="container-pb pt-8 md:pt-10" aria-labelledby="landing-title">
        <div className="grid gap-6 md:gap-8 lg:grid-cols-[1.55fr_1fr] lg:items-start">
          <div>
            <h1 id="landing-title" className="pb-service-title font-display font-extrabold">
              Разработка <span aria-hidden className="ml-2 inline-block h-[0.12em] w-[0.9em] translate-y-[0.05em] rounded-full bg-primary align-middle" /><br />лендингов<span className="block pl-4">под ключ</span>
            </h1>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xl font-bold md:text-3xl">
              <span className="whitespace-nowrap">{PRICE}</span>
              <span aria-hidden className="h-7 w-px bg-border" />
              <span>{DAYS}</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">При готовых текстах и фотографиях.</p>
          </div>
          <div className="lg:pt-2">
            <p className="text-base leading-relaxed text-muted-foreground md:text-lg">Создаём одностраничные сайты для бизнеса по всей России. Продумываем структуру, разрабатываем индивидуальный дизайн и собираем лендинг на собственном коде.</p>
            <Button onClick={openBrief} className={`${outline} mt-8 hidden h-auto max-w-full whitespace-normal px-10 py-4 text-base md:inline-flex`}>Получить расчёт лендинга</Button>
            <div className="mt-6 grid gap-3 md:hidden">
              <Button onClick={openBrief} className="h-auto w-full whitespace-normal rounded-full bg-foreground px-6 py-4 text-base font-semibold text-background hover:bg-foreground/90">Получить расчёт лендинга</Button>
            </div>
            <p className="mt-3 max-w-sm text-sm text-muted-foreground">Ответьте на несколько вопросов и оставьте контакты. Мы подготовим предложение.</p>
          </div>
        </div>
        <figure className="mt-6 md:mt-8">
          <img {...pic(devices.url, SIZES.bleed)} width={1536} height={1024} alt="Ноутбук и смартфон с лендингом наушников AURA ONE" fetchPriority="high" decoding="async" className="pb-corporate-devices mx-auto h-auto w-full" />
        </figure>
      </section>

      <section id="case" className="container-pb mt-8 scroll-mt-6 border-t border-border pt-8 md:mt-10" aria-labelledby="landing-case-title">
        <Reveal className="max-md:hidden">
          <h2 id="landing-case-title" className="font-display text-3xl font-extrabold leading-none md:text-6xl">Лендинг в деталях</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">Разработали для автомойки Aquarius лендинг с выбором услуг, расчётом стоимости и онлайн-записью.</p>
        </Reveal>
        <img {...pic(project.url, "(min-width: 1280px) 1280px, 100vw")} width={1920} height={912} alt="Лендинг автомойки Aquarius: первый экран, выбор комплекса, дополнительный уход и расчёт стоимости мойки" loading="lazy" decoding="async" className="mt-4 -ml-[3.5%] h-auto w-[107%] max-w-none max-md:hidden" />
        <ul className="grid gap-5 max-md:hidden md:grid-cols-[1.14fr_1.05fr_0.81fr]">
          {CASE_LABELS.map((item) => <li key={item.title}><h3 className="text-base font-bold md:text-lg">{item.title}</h3><p className="mt-1 text-sm text-muted-foreground">{item.text}</p></li>)}
        </ul>
        <Button asChild className={`${outline} mt-6 h-auto px-12 py-4 text-lg max-md:hidden`}>
          <Link to="/portfolio/aquarius" preload="intent">Подробнее о проекте</Link>
        </Button>
        <a href={CASE_SITE} target="_blank" rel="noreferrer" className="ml-6 text-base font-semibold underline underline-offset-4 max-md:hidden">Перейти на сайт</a>

        <div className="md:hidden">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Лендинг в деталях</p>
          <h2 className="font-display mt-2 text-4xl font-extrabold leading-none">Aquarius</h2>
          <p className="mt-2 text-base text-muted-foreground">Лендинг автомойки · aquariuswash.ru</p>
          <p className="mt-2 text-base text-muted-foreground">Разработали лендинг с выбором услуг, расчётом стоимости и онлайн-записью.</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {CASE_TAGS.map((tag) => <li key={tag} className="rounded-full bg-muted px-4 py-1.5 text-sm text-muted-foreground">{tag}</li>)}
          </ul>
          <img {...pic(mobileProject.url, "100vw")} width={1080} height={1944} alt="Лендинг автомойки Aquarius: первый экран, выбор комплекса, дополнительный уход и расчёт стоимости мойки" loading="lazy" decoding="async" className="pb-corporate-devices mt-4 h-auto w-full" />
          <ul className="mt-2 grid gap-4">
            {CASE_LABELS.map((item) => <li key={item.title}><h3 className="text-lg font-bold">{item.title}</h3><p className="mt-1 text-sm text-muted-foreground">{item.text}</p></li>)}
          </ul>
          <Button asChild className="mt-7 h-auto w-full rounded-full bg-foreground px-6 py-4 text-base font-semibold text-background hover:bg-foreground/90">
            <Link to="/portfolio/aquarius" preload="intent">Подробнее о проекте</Link>
          </Button>
          <a href={CASE_SITE} target="_blank" rel="noreferrer" className="mt-2 flex min-h-11 items-center justify-center text-base font-semibold underline underline-offset-4">Перейти на сайт</a>
        </div>
      </section>

      <section className="container-pb pt-16 md:pt-24" aria-labelledby="landing-included-title">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:gap-8">
          <h2 id="landing-included-title" className="font-display text-3xl font-extrabold leading-[1.02] md:text-5xl lg:text-6xl">Что входит в разработку<br className="hidden md:block" /> лендинга</h2>
          <p className="shrink-0 text-sm text-muted-foreground md:pt-3 md:text-right">Собственный код.<br />Без конструкторов.</p>
        </div>
        <div className="mt-6 grid gap-6 md:mt-8 md:gap-8 lg:grid-cols-[0.62fr_1.38fr] lg:items-stretch">
          <ul className="order-2 lg:order-none">
            {LANDING_INCLUDED.map((item) => <li key={item.title} className="border-b border-border py-4 first:pt-0 last:border-0 md:py-5"><h3 className="text-lg font-bold md:text-2xl">{item.title}</h3><p className="mt-1 max-w-md text-sm text-muted-foreground md:text-base">{item.text}</p></li>)}
          </ul>
          <figure className="relative order-1 flex flex-col lg:order-none lg:min-h-[40rem]">
            <img {...pic(structure.url, SIZES.panel)} width={1285} height={1224} loading="lazy" decoding="async" alt="Объёмные панели со структурой лендинга: первый экран, о продукте, преимущества, галерея, стоимость и форма заявки" className="pb-landing-structure h-auto w-full" />
          </figure>
        </div>
      </section>

      <section className="container-pb pt-12 md:pt-16" aria-labelledby="landing-price-title">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink text-ink-foreground">
          <img {...pic(mobileCost.url, SIZES.phone)} width={760} height={1710} loading="lazy" decoding="async" alt="" aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-auto w-full md:hidden" />
          <img {...pic(cost.url, SIZES.full)} width={1800} height={631} loading="lazy" decoding="async" alt="" aria-hidden className="pb-landing-cost-art pointer-events-none absolute inset-0 hidden h-full w-full object-cover object-right md:block" />
          <div className="relative grid gap-8 p-6 md:gap-10 md:p-12 xl:grid-cols-[1fr_1.5fr] xl:pr-[16%]">
            <div className="md:max-xl:pr-[42%]">
              <h2 id="landing-price-title" className="font-display pr-16 text-[2.1rem] font-extrabold leading-[0.95] md:pr-0 md:text-6xl">Сколько стоит разработка</h2>
              <p className="font-display mt-4 whitespace-nowrap text-5xl font-extrabold text-primary md:text-7xl">{PRICE}</p>
              <p className="mt-2 text-2xl font-bold md:text-3xl">{DAYS}</p>
              <p className="mt-2 text-sm text-ink-muted">При готовых текстах и фотографиях.</p>
              <Button onClick={openBrief} className={`${btn.lime} mt-7 h-auto px-10 py-4 max-md:hidden`}>Получить расчёт</Button>
            </div>
            <div className="self-center">
              <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {LANDING_COST_ITEMS.map((item) => <li key={item} className="flex items-start gap-3 text-sm md:text-base">{dot}{item}</li>)}
              </ul>
              <ul className="mt-8 grid gap-4 border-t border-ink-border pt-6 sm:grid-cols-[1fr_1fr_1.45fr] xl:grid-cols-[1fr_1.2fr_1.45fr] xl:gap-x-3">
                {LANDING_EXTRAS.map((item) => <li key={item} className="flex items-start gap-3 text-sm md:text-base">{dot}{item}</li>)}
              </ul>
              <p className="mt-6 text-sm text-ink-muted">Итоговую стоимость рассчитаем под ваш проект. <br className="max-sm:hidden" />Домен и хостинг оплачиваются отдельно.</p>
            </div>
          </div>
          <div className="relative flex justify-center px-6 pb-8 md:hidden">
            <Button onClick={openBrief} className={`${btn.lime} h-auto rounded-full px-10 py-4 text-base`}>Получить расчёт</Button>
          </div>
        </div>
      </section>

      <section className="container-pb pb-12 pt-16 md:pb-16 md:pt-20" aria-labelledby="landing-faq-title">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <h2 id="landing-faq-title" className="font-display text-4xl font-extrabold leading-none md:text-6xl">Перед началом работы</h2>
          <div className="grid gap-3">
            {LANDING_FAQ.map((item, index) => {
              const on = open === index;
              return <div key={item.q} className="rounded-2xl border border-border bg-background">
                <h3><Button variant="ghost" onClick={() => setOpen(on ? null : index)} aria-expanded={on} aria-controls={`landing-answer-${index}`} className="h-auto w-full justify-start gap-4 whitespace-normal px-5 py-4 text-left text-base font-medium hover:bg-transparent">
                  <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-full transition-colors duration-300 ${on ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>{on ? <Minus className="size-4" /> : <Plus className="size-4" />}</span><span>{item.q}</span>
                </Button></h3>
                <div id={`landing-answer-${index}`} aria-hidden={!on} data-open={on} className="pb-faq-reveal"><div className="pb-faq-answer-clip"><div className="pl-[4.25rem] pr-5"><p className="pb-faq-answer">
                  {item.a.map((part) => typeof part === "string" ? part : <Link key={part.to} to={part.to} preload="intent" className="font-semibold text-foreground underline underline-offset-4">{part.text}</Link>)}
                </p></div></div></div>
              </div>;
            })}
          </div>
        </div>
      </section>
      <Contact title="Обсудим ваш лендинг" text="Расскажите о продукте и задачах бизнеса. Подготовим предложение по разработке." />
    </main>
    <Footer />
  </>;
}
