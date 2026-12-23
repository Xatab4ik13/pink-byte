import { useState } from "react";
import { pageUrl, shareImage, serviceLd, breadcrumbsLd, faqLd } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import {
  WEBAPP_OFFER,
  WEBAPP_PATH,
  WEBAPP_INCLUDED,
  WEBAPP_COST_ITEMS,
  WEBAPP_EXTRAS,
  WEBAPP_STEPS,
  WEBAPP_FAQ,
  webappAnswerText,
} from "@/components/pinkbyte/webapp-data";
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

import "@/components/pinkbyte/mobile-service.css";
import "@/components/pinkbyte/webapp-service.css";

const PRICE = `От ${new Intl.NumberFormat("ru-RU").format(WEBAPP_OFFER.priceFrom)} ₽`;
const DAYS = `От ${WEBAPP_OFFER.workingDaysFrom} рабочих дней`;

const TITLE = "Разработка веб-приложений на заказ от 80 000 ₽ | Pink Byte";
const DESC =
  "Разработка веб-приложений под ключ от 80 000 ₽. Личные кабинеты, сервисы бронирования и онлайн-платформы. Первая версия от 15 рабочих дней. Pink Byte.";
const OG_ALT = "Веб-приложение для бронирования фотостудий на ноутбуке и смартфоне";
const CASE_SITE = "https://moyabron.ru/";
const CASE_ALT = "Веб-сервис «Моя Бронь» с поиском отелей, фильтрами и выбором номера";
const link = "font-semibold text-foreground underline underline-offset-4";
const KINDS = [
  {
    icon: iconProfile.url,
    title: "Личные кабинеты",
    text: "Клиент сам скачивает счёт, проверяет статус заказа и находит договор. В следующий раз он может повторить покупку из истории заказов.",
    to: "/uslugi/internet-magazin",
    label: "Интернет-магазин с личным кабинетом",
  },
  {
    icon: iconCalendar.url,
    title: "Сервисы бронирования",
    text: "Клиент выбирает свободное время и при необходимости переносит визит. Администратор сразу видит изменения в календаре.",
    to: "/portfolio/chinar",
    label: "Расписание занятий в школе CHINAR",
  },
  {
    icon: iconBusiness.url,
    title: "Внутренние системы",
    text: "Менеджер принимает заявку, назначает исполнителя и следит за сроками. Руководитель видит, кто занят и как идёт работа.",
    to: "/portfolio/rusdoors",
    label: "Как обрабатывают заявки в RusDoors",
  },
  {
    icon: iconCalculator.url,
    title: "Онлайн-калькуляторы",
    text: "Покупатель выбирает характеристики товара и дополнительные услуги. Цена меняется сразу. Готовый расчёт можно отправить менеджеру.",
    to: "/portfolio/aquarius",
    label: "Выбор услуг в Aquarius",
  },
  {
    icon: iconModules.url,
    title: "B2B-порталы",
    text: "Партнёры видят свои цены и остатки товаров, оформляют оптовые заказы и получают документы в кабинете.",
  },
  {
    icon: iconSaas.url,
    title: "SaaS-платформы",
    text: "Каждая компания получает своё рабочее пространство. Вы управляете тарифами, подписками и доступом к функциям сервиса.",
  },
] as const;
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
    links: [{ rel: "canonical", href: pageUrl(WEBAPP_PATH) }],
    scripts: [
      serviceLd({
        name: "Разработка веб-приложений на заказ",
        serviceType: "Разработка веб-приложений и веб-сервисов",
        description: DESC,
        path: WEBAPP_PATH,
        priceFrom: WEBAPP_OFFER.priceFrom,
      }),
      breadcrumbsLd([["Разработка веб-приложений", WEBAPP_PATH]]),
      faqLd(WEBAPP_FAQ.map((item) => ({ q: item.q, a: webappAnswerText(item.a) }))),
    ],
  }),
  component: WebAppPage,
});

function AppHero() {
  const openBrief = useOpenBrief();
  return (
    <section className="container-pb pb-app-hero" aria-labelledby="webapp-title">
      <div className="pb-app-intro">
        <h1 id="webapp-title" className="pb-service-title font-display font-extrabold">
          Разработка{" "}
          <span
            aria-hidden
            className="inline-block h-[0.12em] w-[0.9em] translate-y-[0.05em] rounded-full bg-primary align-middle"
          />
          <br />
          <span className="whitespace-nowrap">веб-приложений</span>{" "}
          <span className="block">на заказ</span>
        </h1>
        <div className="pb-app-rate">
          <span>{PRICE}</span>
          <span>{DAYS}</span>
        </div>
        <p className="pb-app-condition text-sm text-muted-foreground">
          Первая рабочая версия с одним основным сценарием. Срок считаем после согласования
          технического задания.
        </p>
        <p className="pb-app-summary text-muted-foreground md:text-lg">
          Создаём личные кабинеты, сервисы бронирования и онлайн-платформы для бизнеса. Чтобы
          пользоваться приложением, достаточно открыть ссылку на телефоне или компьютере.
        </p>
        <div className="pb-app-request">
          <Button
            onClick={openBrief}
            aria-haspopup="dialog"
            className="h-auto w-full rounded-full bg-foreground px-8 py-4 text-base font-semibold text-background hover:bg-foreground/90 md:w-auto md:border md:border-foreground/70 md:bg-background md:text-foreground md:shadow-lg md:hover:bg-muted"
          >
            Запросить расчёт
          </Button>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            Можно начать с идеи. Поможем выбрать функции и составить техническое задание.
          </p>
          <a className="pb-app-related" href="#webapp-price-title">
            Что входит в стоимость <ArrowDown size={17} aria-hidden />
          </a>
        </div>
      </div>
      <figure className="mt-3">
        <img
          {...pic(devices.url, SIZES.bleed)}
          width={1536}
          height={1024}
          alt={OG_ALT}
          fetchPriority="high"
          decoding="async"
          className="pb-corporate-devices mx-auto h-auto w-full"
        />
        <figcaption className="text-center text-sm text-muted-foreground">
          LUMA · Пример сервиса бронирования фотостудии
        </figcaption>
      </figure>
    </section>
  );
}

function KindPair({ items }: { items: readonly (typeof KINDS)[number][] }) {
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <div className="grid grid-cols-2 gap-x-4 md:contents">
      {items.map((item, i) => {
        const on = selected === i;
        const id = `web-kind-${KINDS.indexOf(item)}`;
        return (
          <article key={item.title} className="contents md:block">
            <div className="row-start-1 relative min-w-0">
              <img
                {...pic(item.icon, "(min-width: 1024px) 288px, (min-width:768px) 30vw, 46vw")}
                width={640}
                height={480}
                loading="lazy"
                decoding="async"
                alt=""
                className="mx-auto h-auto w-full max-w-[18rem] md:mx-0"
              />
              <h3 className="hidden text-xl font-bold tracking-tight md:block lg:text-2xl">
                {item.title}
              </h3>
              <h3 className="md:hidden">
                <button
                  className="pb-web-kind"
                  type="button"
                  aria-expanded={on}
                  aria-controls={id}
                  onClick={() => setSelected(on ? null : i)}
                >
                  {item.title}
                  <span aria-hidden className="pb-faq-icon">
                    {on ? <Minus /> : <Plus />}
                  </span>
                </button>
              </h3>
            </div>
            <div
              id={id}
              className={`col-span-2 row-start-2 mt-3 leading-relaxed text-muted-foreground md:block ${on ? "" : "hidden"}`}
            >
              <p>{item.text}</p>
              {"to" in item && (
                <Link className="pb-app-related" to={item.to} preload="intent">
                  {item.label} <ArrowUpRight size={17} aria-hidden />
                </Link>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
function AppKinds() {
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="webapp-kinds-title">
      <div className="pb-app-heading-row">
        <h2 id="webapp-kinds-title" className="pb-app-heading">
          Какие веб-приложения мы разрабатываем
        </h2>
        <p>
          Кому нужен сервис? Клиенту, чтобы записаться на завтра, или сотруднику, чтобы распределить
          заявки на неделю? От этого зависит, с чего начнём.
        </p>
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-3 md:gap-x-8 md:gap-y-12">
        {[0, 2, 4].map((start) => (
          <KindPair key={start} items={KINDS.slice(start, start + 2)} />
        ))}
      </div>
      <p className="mt-8 max-w-2xl leading-relaxed text-muted-foreground">
        Если клиенту достаточно узнать цену и отправить расчёт менеджеру, подойдёт{" "}
        <Link className={link} to="/uslugi/lending" preload="intent">
          лендинг с калькулятором
        </Link>
        .
      </p>
    </section>
  );
}

const CASE_LABELS = [
  {
    title: "Куда и когда едем",
    text: "Указываем город, даты поездки и число гостей. Сервис показывает отели на эти даты.",
  },
  {
    title: "Что важно в поездке",
    text: "Задаём бюджет, выбираем рейтинг отеля и нужные удобства. Сравниваем подходящие варианты.",
  },
  {
    title: "Что входит в стоимость",
    text: "Смотрим фотографии и площадь номера, проверяем тип кроватей и условия бронирования.",
  },
];
function AppCase() {
  const openBrief = useOpenBrief();
  const mobile = pic(mobileProject.url, "100vw");
  return (
    <section id="case" className="container-pb pt-16 md:pt-24" aria-labelledby="webapp-case-title">
      <div className="pb-app-heading-row">
        <div>
          <h2 id="webapp-case-title" className="pb-app-heading">
            Как работает «Моя Бронь»
          </h2>
          <p className="mt-4">Сервис поиска и бронирования отелей</p>
        </div>
        <p>
          В поездку едут двое. Нужен двухместный номер, но с раздельными кроватями. В «Моей Брони»
          это можно проверить до бронирования. Вот как мы устроили выбор номера.
        </p>
      </div>
      <picture className="mt-4 block">
        <source
          media="(max-width: 767px)"
          srcSet={mobile.srcSet ?? mobile.src}
          sizes={mobile.sizes}
          width={1080}
          height={2260}
        />
        <img
          {...pic(project.url, "(min-width: 1280px) 1280px, 100vw")}
          width={2560}
          height={1320}
          alt={CASE_ALT}
          loading="lazy"
          decoding="async"
          className="pb-corporate-devices mx-auto h-auto w-full md:-ml-[3.5%] md:w-[107%] md:max-w-none"
        />
      </picture>
      <div className="mt-4 grid gap-6 md:grid-cols-3">
        {CASE_LABELS.map(({ title, text }, i) => (
          <div key={title} className="border-t border-border pt-4">
            <h3 className="flex gap-3 text-lg font-bold leading-snug md:text-xl">
              <span
                className="pb-app-index mt-0.5 border-b-4 border-primary self-start"
                aria-hidden
              >
                0{i + 1}
              </span>
              {title}
            </h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>
      <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-3">
        <Button
          onClick={openBrief}
          aria-haspopup="dialog"
          className={`${btn.ink} h-auto w-full whitespace-normal px-4 py-4 sm:w-auto sm:px-8`}
        >
          Обсудить похожий сервис
        </Button>
        <Link className="pb-app-related" to="/portfolio/moya-bron" preload="intent">
          Подробнее о проекте <ArrowUpRight size={17} aria-hidden />
        </Link>
        <a className="pb-app-related" href={CASE_SITE} target="_blank" rel="noopener noreferrer">
          Открыть moyabron.ru <ArrowUpRight size={17} aria-hidden />
        </a>
      </div>
    </section>
  );
}
function AppScope() {
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="webapp-included-title">
      <div className="pb-app-heading-row">
        <h2 id="webapp-included-title" className="pb-app-heading">
          Разработка веб-приложений под ключ
        </h2>
        <p>
          Фотограф забронировал зал «Свет» с двух до четырёх. На телефоне у него подтверждение, в
          календаре администратора эти два часа уже заняты. Вот что стоит за одним нажатием кнопки
          «Забронировать».
        </p>
      </div>
      <div className="mt-8 grid items-center gap-6 lg:grid-cols-2 lg:gap-16">
        <img
          {...pic(panels.url, SIZES.panel)}
          width={1356}
          height={1159}
          loading="lazy"
          decoding="async"
          alt="LUMA. Расписание фотостудии, список бронирований залов и подтверждение брони"
          className="pb-corporate-devices mx-auto h-auto w-full md:max-w-xl"
        />
        <div className="grid gap-5">
          {WEBAPP_INCLUDED.map((item) => (
            <div key={item.title}>
              <h3 className="flex items-baseline gap-3 text-lg font-bold leading-snug md:text-xl">
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full bg-primary shadow-[0_0_10px_var(--lime)]"
                />
                {item.title}
              </h3>
              <p className="mt-1 pl-[1.375rem] leading-relaxed text-muted-foreground">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-8 rounded-3xl bg-muted p-6 md:px-10 md:py-8 lg:flex lg:items-center lg:justify-between lg:gap-10">
        <p className="max-w-2xl leading-relaxed">
          У вас уже есть сайт, CRM или система учёта? Проверим, как связать их с приложением.
          Стоимость дополнительных подключений согласуем заранее.
        </p>
        <Link
          className="pb-app-related"
          to="/blog/$slug"
          params={{ slug: "integracii-crm-karta-dannyh" }}
          preload="intent"
        >
          Как подготовиться к интеграции CRM <ArrowUpRight size={17} aria-hidden />
        </Link>
      </div>
    </section>
  );
}
function AppProcess() {
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="webapp-steps-title">
      <div className="grid gap-7 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <h2 id="webapp-steps-title" className="pb-app-heading">
            Как мы разрабатываем веб-приложения
          </h2>
          <p className="mt-5 max-w-md text-muted-foreground md:text-lg">
            Начать можно с задачи, которую вы сегодня решаете вручную. Покажите, как всё устроено
            сейчас. Вместе определим, что стоит перенести в сервис.
          </p>
        </div>
        <div className="pb-app-steps">
          {WEBAPP_STEPS.map((item, i) => (
            <details key={item.title} open={i === 0}>
              <summary>
                <span className="pb-app-index" aria-hidden>
                  0{i + 1}
                </span>
                {item.title}
                <span className="pb-faq-icon" aria-hidden>
                  <Plus />
                </span>
              </summary>
              <p>{item.text}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
function AppPrice() {
  const openBrief = useOpenBrief();
  const mobile = pic(mobileCost.url, SIZES.phone);
  return (
    <section className="container-pb pt-12 md:pt-20" aria-labelledby="webapp-price-title">
      <div className="pb-app-price relative isolate overflow-hidden rounded-[2rem] bg-ink text-ink-foreground">
        <picture aria-hidden="true" className="pb-app-price-art">
          <source
            media="(max-width: 767px)"
            srcSet={mobile.srcSet ?? mobile.src}
            sizes={mobile.sizes}
            width={760}
            height={1710}
          />
          <img
            {...pic(cost.url, SIZES.full)}
            width={1800}
            height={631}
            loading="lazy"
            decoding="async"
            alt=""
          />
        </picture>
        <div className="min-w-0 pb-app-price-lead">
          <h2 id="webapp-price-title" className="pb-cost-title pb-app-heading">
            Сколько стоит разработка веб-приложения
          </h2>
          <p className="pb-cost-price font-display whitespace-nowrap font-extrabold tracking-[-0.045em] text-primary">
            {PRICE}
          </p>
          <p className="mt-2 text-xl font-bold sm:text-2xl">{DAYS}</p>
          <p className="mt-2 max-w-sm text-sm text-ink-muted">
            Срок считаем после согласования технического задания.
          </p>
          <h3 className="mt-7 text-xl font-bold">Что можно запустить за эту сумму</h3>
          <p className="mt-3 leading-relaxed text-ink-muted">
            Например, сервис записи в фотостудию с одним календарём и простыми правилами
            бронирования. Клиент выбирает свободное время и подтверждает бронь. Администратор видит
            её в расписании и может перенести или отменить запись.
          </p>
        </div>
        <div className="min-w-0 pb-app-price-body">
          <h3 className="text-xl font-bold md:text-2xl">Что входит в стоимость</h3>
          <ul className="mt-5 grid gap-3">
            {[...WEBAPP_COST_ITEMS, ...WEBAPP_EXTRAS].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="mt-2 size-2 shrink-0 rounded-full bg-primary shadow-[0_0_10px_var(--lime)]"
                />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-ink-border pt-6">
            <h3 className="text-xl font-bold">Что влияет на стоимость</h3>
            <p className="mt-3 leading-relaxed text-ink-muted">
              Для сети фотостудий с разными тарифами по залам и филиалам понадобится больше работы.
              Стоимость B2B-порталов и SaaS-платформ рассчитываем индивидуально.
            </p>
            <p className="mt-3 text-sm text-ink-muted">
              Хостинг, подключение онлайн-оплаты, CRM и сложные интеграции оплачиваются отдельно.
              Обсудим их стоимость до начала работ.
            </p>
          </div>
        </div>
        <Button
          onClick={openBrief}
          aria-haspopup="dialog"
          className={`${btn.lime} h-auto w-full justify-self-start px-7 py-4 sm:w-auto`}
        >
          Запросить расчёт
        </Button>
      </div>
    </section>
  );
}

function AppQuestions() {
  const openBrief = useOpenBrief();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="container-pb pb-app-faq pt-16 md:pt-24" aria-labelledby="webapp-faq-title">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.45fr] lg:gap-14">
        <h2 id="webapp-faq-title" className="pb-app-heading">
          Вопросы о разработке веб-приложений
        </h2>
        <div className="grid min-w-0 gap-3">
          {WEBAPP_FAQ.map((item, index) => {
            const on = open === index;
            return (
              <div key={item.q} className="rounded-2xl border border-border">
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpen(on ? null : index)}
                    aria-expanded={on}
                    aria-controls={`app-answer-${index}`}
                    className="pb-faq-toggle"
                  >
                    <span aria-hidden className="pb-faq-icon">
                      {on ? <Minus /> : <Plus />}
                    </span>
                    <span>{item.q}</span>
                  </button>
                </h3>
                <div
                  id={`app-answer-${index}`}
                  aria-hidden={!on}
                  inert={!on}
                  data-open={on}
                  className="pb-faq-reveal"
                >
                  <div className="pb-faq-answer-clip">
                    <div className="pb-faq-answer">
                      <p>
                        {item.a.map((part, i) => {
                          if (typeof part === "string") return part;
                          if ("brief" in part)
                            return (
                              <button
                                key={i}
                                type="button"
                                onClick={openBrief}
                                aria-haspopup="dialog"
                                className="pb-faq-brief"
                                title="Открыть бриф на веб-приложение"
                              >
                                {part.text}
                              </button>
                            );
                          if ("slug" in part)
                            return (
                              <Link
                                key={i}
                                className={link}
                                to="/blog/$slug"
                                params={{ slug: part.slug }}
                                preload="intent"
                              >
                                {part.text}
                              </Link>
                            );
                          return (
                            <Link key={i} className={link} to={part.to} preload="intent">
                              {part.text}
                            </Link>
                          );
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function WebAppPage() {
  return (
    <>
      <div id="top" className="bg-background">
        <Header tone="light" />
      </div>
      <main className="pb-mobile-service pb-webapp-service">
        <AppHero />
        <AppKinds />
        <AppCase />
        <AppScope />
        <AppProcess />
        <AppPrice />
        <AppQuestions />
        <Contact
          fitTitle
          title="Что вы хотите упростить?"
          text="Ведёте записи в таблице, принимаете заказы в переписке или каждый вечер собираете отчёты вручную? Расскажите, как всё устроено сейчас. Предложим решение и рассчитаем стоимость разработки. Таблицу тоже можно показать. Мы разберёмся."
        />
      </main>
      <Footer />
    </>
  );
}
