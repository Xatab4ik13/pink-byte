import { useState } from "react";
import { pageUrl, shareImage, serviceLd, breadcrumbsLd, faqLd } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { Reveal, btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import { WEBAPP_OFFER, WEBAPP_PATH, WEBAPP_INCLUDED, WEBAPP_COST_ITEMS, WEBAPP_EXTRAS, WEBAPP_FAQ, webappAnswerText } from "@/components/pinkbyte/webapp-data";
import devices from "@/assets/webapp-hero-luma.webp.asset.json";
import project from "@/assets/webapp-case-moya-bron.webp.asset.json";
import mobileProject from "@/assets/webapp-case-moya-bron-mobile.webp.asset.json";
import panels from "@/assets/webapp-luma-bookings.webp.asset.json";
import iconProfile from "@/assets/webapp-icon-profile.webp.asset.json";
import iconCalendar from "@/assets/webapp-icon-calendar.webp.asset.json";
import iconBusiness from "@/assets/webapp-icon-business.webp.asset.json";
import iconCalculator from "@/assets/webapp-icon-calculator.webp.asset.json";
import iconModules from "@/assets/webapp-icon-modules.webp.asset.json";
import iconSaas from "@/assets/webapp-icon-saas.webp.asset.json";
import cost from "@/assets/shop-cost-panel.webp.asset.json";
import mobileCost from "@/assets/shop-m-price.webp.asset.json";
import { pic, SIZES } from "@/lib/responsive";

const PRICE = `От ${new Intl.NumberFormat("ru-RU").format(WEBAPP_OFFER.priceFrom)} ₽`;
const DAYS = `От ${WEBAPP_OFFER.workingDaysFrom} рабочих дней`;
const CTA = "Получить расчёт веб-приложения";
const TITLE = "Разработка веб-приложений на заказ от 80 000 ₽ | Pink Byte";
const DESC = "Разработка веб-приложений и онлайн-сервисов под ключ для бизнеса. Индивидуальный дизайн, серверная часть и запуск. От 80 000 ₽ и 15 рабочих дней.";
const OG_ALT = "Веб-приложение для бронирования фотостудий на ноутбуке и смартфоне";
const CASE_SITE = "https://moyabron.ru/";
const CASE_ALT = "Веб-сервис «Моя Бронь» с поиском отелей, фильтрами и выбором номера";
const CASE_LABELS = [
  { title: "Поиск отелей", text: "Поиск по направлению, датам и количеству гостей." },
  { title: "Фильтры и подбор", text: "Подбор вариантов по цене, рейтингу и удобствам." },
  { title: "Выбор номера", text: "Информация об отеле, доступных номерах и условиях проживания." },
];
const CASE_TAGS = ["Дизайн", "Разработка", "Бронирование"];
const KINDS = [
  { icon: iconProfile.url, title: "Личные кабинеты", text: "История заказов, документы, персональные данные и взаимодействие с компанией." },
  { icon: iconCalendar.url, title: "Сервисы бронирования", text: "Расписание, выбор свободного времени, оформление и управление записями." },
  { icon: iconBusiness.url, title: "Внутренние системы", text: "Управление заявками, сотрудниками, задачами и рабочими процессами компании." },
  { icon: iconCalculator.url, title: "Онлайн-калькуляторы", text: "Расчёт стоимости, подбор параметров и формирование индивидуальных предложений." },
  { icon: iconModules.url, title: "Сервисы для бизнеса", text: "Обработка данных, автоматизация операций и взаимодействие между отделами." },
  { icon: iconSaas.url, title: "SaaS-платформы", text: "Онлайн-продукты с регистрацией пользователей, тарифами и управлением доступом." },
];
const outline = `${btn.paper} border border-foreground/70 shadow-[0_14px_30px_-16px_color-mix(in_oklab,var(--ink)_55%,transparent)]`;
const dot = <span aria-hidden className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary shadow-[0_0_10px_var(--lime)]" />;
const link = "font-semibold text-foreground underline underline-offset-4";

export const Route = createFileRoute("/uslugi/veb-prilozheniya")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: pageUrl(WEBAPP_PATH) },
      ...shareImage(WEBAPP_PATH),
      { property: "og:image:alt", content: OG_ALT },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [
      { rel: "canonical", href: pageUrl(WEBAPP_PATH) },
    ],
    scripts: [
      serviceLd({ name: "Разработка веб-приложений на заказ", serviceType: "Разработка веб-приложений и веб-сервисов", description: DESC, path: WEBAPP_PATH, priceFrom: WEBAPP_OFFER.priceFrom }),
      breadcrumbsLd([["Разработка веб-приложений", WEBAPP_PATH]]),
      faqLd(WEBAPP_FAQ.map((item) => ({ q: item.q, a: webappAnswerText(item.a) }))),
    ],
  }),
  component: WebAppPage,
});

function WebAppPage() {
  const openBrief = useOpenBrief();
  const [open, setOpen] = useState<number | null>(0);
  return <>
    <div id="top" className="bg-background"><Header tone="light" /></div>
    <main>
      <section className="container-pb pt-8 md:pt-10" aria-labelledby="webapp-title">
        <div className="pb-webapp-grid grid gap-6 md:gap-8 lg:grid-cols-[1.55fr_1fr] lg:items-start">
          <div className="min-w-0">
            <h1 id="webapp-title" className="pb-service-title pb-webapp-title font-display font-extrabold">
              Разработка <span aria-hidden className="ml-2 inline-block h-[0.12em] w-[0.9em] translate-y-[0.05em] rounded-full bg-primary align-middle" /><br /><span className="whitespace-nowrap">веб-приложений</span>{" "}<span className="block">на заказ</span>
            </h1>
            <div className="pb-webapp-facts mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xl font-bold md:text-3xl">
              <span className="whitespace-nowrap">{PRICE}</span>
              <span aria-hidden className="h-7 w-px bg-border" />
              <span className="whitespace-nowrap">{DAYS}</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">Точную стоимость и срок определяем по ТЗ.</p>
          </div>
          <div className="lg:pt-2">
            <p className="text-base leading-relaxed text-muted-foreground md:text-lg">Создаём веб-приложения и онлайн-сервисы для бизнеса. Проектируем интерфейсы, разрабатываем функциональность и запускаем продукт, который работает прямо в браузере.</p>
            <Button onClick={openBrief} className={`${outline} mt-8 hidden h-auto max-w-full whitespace-normal px-10 py-4 text-base md:inline-flex`}>{CTA}</Button>
            <div className="pb-webapp-cta mt-6 grid gap-3 md:hidden">
              <Button onClick={openBrief} className="h-auto w-full whitespace-normal rounded-full bg-foreground px-6 py-4 text-base font-semibold text-background hover:bg-foreground/90">{CTA}</Button>
            </div>
            <p className="mt-3 max-w-sm text-sm text-muted-foreground">Ответьте на несколько вопросов и оставьте контакты. Мы подготовим предложение.</p>
          </div>
        </div>
        <figure className="mt-6 md:mt-8">
          <img {...pic(devices.url, SIZES.bleed)} width={1536} height={1024} alt={OG_ALT} fetchPriority="high" decoding="async" className="pb-corporate-devices mx-auto h-auto w-full" />
        </figure>
      </section>

      <section id="case" className="container-pb mt-8 scroll-mt-6 border-t border-border pt-8 md:mt-10" aria-labelledby="webapp-case-title">
        <Reveal className="max-md:hidden">
          <h2 id="webapp-case-title" className="font-display text-3xl font-extrabold leading-none md:text-6xl">Веб-приложение в деталях</h2>
          <p className="mt-3 text-lg text-muted-foreground">Разработали для сервиса «Моя Бронь» веб-приложение для поиска отелей, выбора номеров и бронирования по всей России.</p>
        </Reveal>
        <img {...pic(project.url, "(min-width: 1280px) 1280px, 100vw")} width={2560} height={1320} alt={CASE_ALT} loading="lazy" decoding="async" className="mt-4 -ml-[3.5%] h-auto w-[107%] max-w-none max-md:hidden" />
        <ul className="grid gap-5 max-md:hidden md:grid-cols-[1fr_1fr_0.85fr]">
          {CASE_LABELS.map((item) => <li key={item.title}><h3 className="text-base font-bold md:text-xl">{item.title}</h3><p className="mt-1 max-w-[19rem] text-sm text-muted-foreground md:text-base">{item.text}</p></li>)}
        </ul>
        <Button asChild className={`${outline} mt-6 h-auto px-12 py-4 text-lg max-md:hidden`}>
          <Link to="/portfolio/moya-bron" preload="intent">Подробнее о проекте</Link>
        </Button>
        <a href={CASE_SITE} target="_blank" rel="noreferrer" className="ml-6 text-base font-semibold underline underline-offset-4 max-md:hidden">Перейти на сайт</a>

        <div className="md:hidden">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Веб-приложение в деталях</p>
          <h2 className="font-display mt-2 text-4xl font-extrabold leading-none">Моя Бронь</h2>
          <p className="mt-2 text-base text-muted-foreground">Сервис бронирования отелей · moyabron.ru</p>
          <p className="mt-2 text-base text-muted-foreground">Разработали веб-приложение для поиска отелей, выбора номеров и бронирования по всей России.</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {CASE_TAGS.map((tag) => <li key={tag} className="rounded-full bg-muted px-4 py-1.5 text-sm text-muted-foreground">{tag}</li>)}
          </ul>
          <img {...pic(mobileProject.url, "100vw")} width={1080} height={2260} alt={CASE_ALT} loading="lazy" decoding="async" className="pb-corporate-devices mt-4 h-auto w-full" />
          <ul className="mt-2 grid gap-4">
            {CASE_LABELS.map((item) => <li key={item.title}><h3 className="text-lg font-bold">{item.title}</h3><p className="mt-1 text-sm text-muted-foreground">{item.text}</p></li>)}
          </ul>
          <Button asChild className="mt-7 h-auto w-full rounded-full bg-foreground px-6 py-4 text-base font-semibold text-background hover:bg-foreground/90">
            <Link to="/portfolio/moya-bron" preload="intent">Подробнее о проекте</Link>
          </Button>
          <a href={CASE_SITE} target="_blank" rel="noreferrer" className="mt-2 flex min-h-11 items-center justify-center text-base font-semibold underline underline-offset-4">Перейти на сайт</a>
        </div>
      </section>

      <section className="container-pb pt-16 md:pt-24" aria-labelledby="webapp-included-title">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:gap-8">
          <h2 id="webapp-included-title" className="font-display text-3xl font-extrabold leading-[1.02] md:text-5xl lg:text-6xl">Что входит в разработку<br className="hidden md:block" /> <span className="whitespace-nowrap">веб-приложения</span></h2>
          <p className="shrink-0 text-sm text-muted-foreground md:pt-3 md:text-right">Собственный код.<br />Индивидуальная разработка.</p>
        </div>
        <div className="mt-6 grid gap-6 md:mt-8 md:gap-8 lg:grid-cols-[0.62fr_1.38fr] lg:items-stretch">
          <ul className="order-2 lg:order-none">
            {WEBAPP_INCLUDED.map((item) => <li key={item.title} className="border-b border-border py-4 first:pt-0 last:border-0 md:py-5"><h3 className="text-lg font-bold md:text-2xl">{item.title}</h3><p className="mt-1 max-w-md text-sm text-muted-foreground md:text-base">{item.text}</p></li>)}
          </ul>
          <figure className="relative order-1 flex flex-col lg:order-none lg:min-h-[40rem]">
            <img {...pic(panels.url, SIZES.panel)} width={1356} height={1159} loading="lazy" decoding="async" alt="Объёмные панели веб-приложения: список бронирований залов, расписание и подтверждение брони" className="pb-landing-structure h-auto w-full" />
          </figure>
        </div>
      </section>

      <section className="container-pb pt-16 md:pt-24" aria-labelledby="webapp-kinds-title">
        <h2 id="webapp-kinds-title" className="font-display text-3xl font-extrabold leading-[1.02] md:text-5xl lg:text-6xl">Какие <span className="whitespace-nowrap">веб-приложения</span><br className="hidden md:block" /> мы создаём</h2>
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-10 md:grid-cols-3 md:gap-x-8 md:gap-y-12">
          {KINDS.map((item) => <li key={item.title} className="min-w-0">
            <img {...pic(item.icon, "(min-width: 768px) 288px, 46vw")} width={640} height={480} loading="lazy" decoding="async" alt="" className="-ml-[5%] h-auto w-[105%] max-w-[18rem]" />
            <h3 className="mt-2 text-base font-bold leading-tight md:mt-3 md:text-2xl">{item.title}</h3>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground md:mt-2 md:text-base">{item.text}</p>
          </li>)}
        </ul>
      </section>

      <section className="container-pb pt-12 md:pt-20" aria-labelledby="webapp-price-title">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink text-ink-foreground">
          <img {...pic(mobileCost.url, SIZES.phone)} width={760} height={1710} loading="lazy" decoding="async" alt="" aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-auto w-full md:hidden" />
          <img {...pic(cost.url, SIZES.full)} width={1800} height={631} loading="lazy" decoding="async" alt="" aria-hidden className="pb-landing-cost-art pointer-events-none absolute inset-0 hidden h-full w-full object-cover object-right md:block" />
          <div className="relative grid gap-8 p-6 md:gap-10 md:p-12 xl:grid-cols-[1fr_1.5fr] xl:pr-[16%]">
            <div className="min-w-0 md:max-xl:pr-[42%]">
              <h2 id="webapp-price-title" className="font-display pb-cost-title pr-16 text-[2.1rem] font-extrabold leading-[0.95] md:pr-0 md:text-6xl">Сколько стоит разработка</h2>
              <p className="font-display mt-4 pb-cost-price whitespace-nowrap text-5xl font-extrabold text-primary md:text-7xl xl:text-6xl">{PRICE}</p>
              <p className="mt-2 text-2xl font-bold md:text-3xl">{DAYS}</p>
              <p className="mt-2 text-sm text-ink-muted">Точную стоимость и сроки определяем по ТЗ.</p>
              <Button onClick={openBrief} className={`${btn.lime} mt-7 h-auto px-10 py-4 max-md:hidden`}>Получить расчёт</Button>
            </div>
            <div className="min-w-0 self-center">
              <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {WEBAPP_COST_ITEMS.map((item) => <li key={item} className="flex items-start gap-3 text-sm md:text-base">{dot}{item}</li>)}
              </ul>
              <ul className="mt-8 grid gap-4 border-t border-ink-border pt-6 sm:grid-cols-[1fr_1fr_1.45fr] xl:grid-cols-[1fr_1.2fr_1.45fr] xl:gap-x-3">
                {WEBAPP_EXTRAS.map((item) => <li key={item} className="flex items-start gap-3 text-sm md:text-base">{dot}{item}</li>)}
              </ul>
              <p className="mt-6 max-w-md text-sm text-ink-muted">Итоговую стоимость рассчитаем под ваш проект. Хостинг, онлайн-оплата и сложные интеграции оплачиваются отдельно.</p>
            </div>
          </div>
          <div className="relative flex justify-center px-6 pb-8 md:hidden">
            <Button onClick={openBrief} className={`${btn.lime} h-auto rounded-full px-10 py-4 text-base`}>Получить расчёт</Button>
          </div>
        </div>
      </section>

      <section className="container-pb pb-12 pt-16 md:pb-16 md:pt-20" aria-labelledby="webapp-faq-title">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <h2 id="webapp-faq-title" className="font-display text-4xl font-extrabold leading-none md:text-6xl">Перед началом работы</h2>
          <div className="grid gap-3">
            {WEBAPP_FAQ.map((item, index) => {
              const on = open === index;
              return <div key={item.q} className="rounded-2xl border border-border bg-background">
                <h3><Button variant="ghost" onClick={() => setOpen(on ? null : index)} aria-expanded={on} aria-controls={`webapp-answer-${index}`} className="h-auto w-full justify-start gap-4 whitespace-normal px-5 py-4 text-left text-base font-medium hover:bg-transparent">
                  <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-full transition-colors duration-300 ${on ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>{on ? <Minus className="size-4" /> : <Plus className="size-4" />}</span><span>{item.q}</span>
                </Button></h3>
                <div id={`webapp-answer-${index}`} aria-hidden={!on} data-open={on} className="pb-faq-reveal"><div className="pb-faq-answer-clip"><div className="pl-[4.25rem] pr-5"><p className="pb-faq-answer">
                  {item.a.map((part) => typeof part === "string" ? part
                    : "slug" in part ? <Link key={part.slug} to="/blog/$slug" params={{ slug: part.slug }} preload="intent" tabIndex={on ? undefined : -1} className={link}>{part.text}</Link>
                    : <Link key={part.to} to={part.to} preload="intent" tabIndex={on ? undefined : -1} className={link}>{part.text}</Link>)}
                </p></div></div></div>
              </div>;
            })}
          </div>
        </div>
      </section>
      <Contact fitTitle title={<>Обсудим ваше <span className="whitespace-nowrap">веб-приложение</span></>} text="Расскажите, какую задачу должен решать ваш сервис. Предложим подходящую функциональность и рассчитаем стоимость разработки." />
    </main>
    <Footer />
  </>;
}
