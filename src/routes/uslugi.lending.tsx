import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { pageUrl, shareImage, serviceLd, breadcrumbsLd, faqLd } from "@/lib/seo";
import { pic, SIZES } from "@/lib/responsive";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { Reveal, btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import { ServiceQuestions } from "@/components/pinkbyte/ServiceQuestions";
import { useAnswerEntrance } from "@/components/pinkbyte/use-answer-entrance";
import {
  LANDING_OFFER,
  LANDING_PATH,
  LANDING_PRICE,
  LANDING_TERM,
  LANDING_CASE,
  LANDING_TASKS,
  LANDING_STEPS,
  LANDING_INCLUDED,
  LANDING_COST_ITEMS,
  LANDING_FAQ,
  landingAnswerText,
} from "@/components/pinkbyte/landing-data";
import devices from "@/assets/landing-hero-aura.webp.asset.json";
import project from "@/assets/landing-aquarius.webp.asset.json";
import mobileProject from "@/assets/landing-aquarius-mobile.webp.asset.json";
import structure from "@/assets/landing-structure.webp.asset.json";
import cost from "@/assets/shop-cost-panel.webp.asset.json";
import mobileCost from "@/assets/shop-m-price.webp.asset.json";
import "@/components/pinkbyte/mobile-service.css";
import "@/components/pinkbyte/landing-service.css";

const TITLE = `Разработка лендинга под ключ от ${LANDING_PRICE} | Pink Byte`;
const DESC = `Разработка лендинга под ключ от ${LANDING_PRICE}. Индивидуальный дизайн, форма заявки, аналитика и исходный код. Срок ${LANDING_TERM} при готовых материалах.`;
const outline = `${btn.paper} pb-land-action pb-land-outline`;

export const Route = createFileRoute("/uslugi/lending")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: pageUrl(LANDING_PATH) },
      ...shareImage(LANDING_PATH),
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: pageUrl(LANDING_PATH) }],
    scripts: [
      serviceLd({
        name: "Разработка лендингов под ключ",
        serviceType: "Разработка лендингов",
        description: DESC,
        path: LANDING_PATH,
        priceFrom: LANDING_OFFER.priceFrom,
      }),
      breadcrumbsLd([["Разработка лендингов", LANDING_PATH]]),
      faqLd(LANDING_FAQ.map(({ q, a }) => ({ q, a: landingAnswerText(a) }))),
    ],
  }),
  component: LandingPage,
});

function LandingHero() {
  const openBrief = useOpenBrief();
  return (
    <section className="container-pb pt-6 md:pt-10" aria-labelledby="landing-title">
      <div className="grid grid-cols-1 gap-4 md:gap-7 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        <div className="min-w-0">
          <h1 id="landing-title" className="pb-service-title font-display font-extrabold">
            Разработка{" "}
            <span
              aria-hidden
              className="inline-block h-[0.12em] w-[0.9em] translate-y-[0.05em] rounded-full bg-primary align-middle"
            />
            <br />
            лендингов <span className="block pl-4">под ключ</span>
          </h1>
          <div className="pb-land-rate mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 font-bold md:text-3xl">
            <span>От {LANDING_PRICE}</span>
            <span aria-hidden className="h-6 w-px bg-border" />
            <span>{LANDING_TERM}</span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">При готовых текстах и фотографиях.</p>
        </div>
        <div className="flex min-w-0 flex-col items-start lg:pt-2">
          <p className="order-2 mt-4 leading-relaxed text-muted-foreground md:order-none md:mt-0 md:mb-6 md:text-lg">
            О чём клиенты спрашивают до заказа? С этого начнём ваш лендинг. Нарисуем дизайн под
            продукт, напишем код и подключим форму заявки.
          </p>
          <Button type="button" aria-haspopup="dialog" onClick={openBrief} className={outline}>
            Запросить расчёт лендинга
          </Button>
          <p className="mt-2.5 text-sm text-muted-foreground">
            В брифе 6 шагов. По ответам оценим проект.
          </p>
          <a className="pb-land-link order-3 mt-1" href="#case">
            Посмотреть лендинг Aquarius <span aria-hidden>↓</span>
          </a>
        </div>
      </div>
      <figure className="mt-6 md:mt-8">
        <img
          {...pic(devices.url, SIZES.bleed)}
          width={1536}
          height={1024}
          alt="Ноутбук и смартфон с лендингом наушников AURA ONE"
          fetchPriority="high"
          decoding="async"
          className="pb-corporate-devices mx-auto h-auto w-full"
        />
      </figure>
    </section>
  );
}

function LandingCase() {
  const openBrief = useOpenBrief();
  const mobile = pic(mobileProject.url, SIZES.bleed);
  return (
    <section
      id="case"
      className="container-pb mt-8 scroll-mt-6 border-t border-border pt-8 md:mt-10 md:pt-12"
      aria-labelledby="landing-case-title"
    >
      <Reveal className="pb-app-heading-row">
        <div>
          <p className="mb-3 text-sm font-semibold">Лендинг автомойки Aquarius</p>
          <h2 id="landing-case-title" className="pb-app-heading">
            Сколько стоит помыть машину?
          </h2>
        </div>
        <p>
          И сколько времени это займёт? С этих двух вопросов мы начали разработку лендинга для
          автомойки Aquarius в Санкт-Петербурге. Теперь водитель может выбрать комплекс, добавить
          нужные услуги и узнать стоимость ещё до записи.
        </p>
      </Reveal>
      <picture className="mt-4 block">
        <source
          media="(max-width: 767px)"
          srcSet={mobile.srcSet ?? mobile.src}
          sizes={mobile.sizes}
          width={1080}
          height={1944}
        />
        <img
          {...pic(project.url, "(min-width: 1280px) 1280px, 100vw")}
          width={1920}
          height={912}
          loading="lazy"
          decoding="async"
          alt="На лендинге Aquarius водитель выбирает комплекс и уход, видит время и стоимость мойки"
          className="pb-corporate-devices h-auto w-full md:-ml-[3.5%] md:w-[107%] md:max-w-none"
        />
      </picture>
      <ul className="mt-3 grid gap-6 md:grid-cols-[1.14fr_1.05fr_0.81fr]">
        {LANDING_CASE.map(([title, text]) => (
          <li key={title}>
            <h3 className="text-lg font-bold">{title}</h3>
            <p className="mt-1 leading-relaxed text-muted-foreground">{text}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-3xl border-l-4 border-primary pl-4 text-sm leading-relaxed md:text-base">
        Для Aquarius мы дополнительно разработали подбор услуг, расчёт стоимости и онлайн-запись.
        Такие возможности оцениваем отдельно.
      </p>
      <div className="mt-6 flex flex-col items-center gap-2 md:flex-row md:flex-wrap md:gap-x-7">
        <Button asChild className={outline}>
          <Link to="/portfolio/aquarius" preload="intent">
            Смотреть проект Aquarius
          </Link>
        </Button>
        <a
          href="https://aquariuswash.ru/"
          target="_blank"
          rel="noreferrer"
          className="pb-land-link"
        >
          Открыть сайт <ArrowUpRight size={18} aria-hidden />
        </a>
        <button
          type="button"
          aria-haspopup="dialog"
          className="pb-land-link md:ml-auto"
          onClick={openBrief}
        >
          Обсудить свой лендинг <ArrowRight size={18} aria-hidden />
        </button>
      </div>
    </section>
  );
}

function LandingTasks() {
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="landing-tasks-title">
      <h2 id="landing-tasks-title" className="pb-app-heading">
        Когда достаточно одной страницы
      </h2>
      <ul className="mt-6 grid gap-x-8 md:mt-10 md:grid-cols-2 lg:grid-cols-3">
        {LANDING_TASKS.map(([title, text], i) => (
          <li className="min-w-0 border-t border-border py-5 md:py-7" key={title}>
            <span aria-hidden className="pb-app-index inline-flex items-center gap-2">
              <span className="h-1.5 w-7 rounded-full bg-primary" />0{i + 1}
            </span>
            <h3 className="mt-2 text-xl font-bold md:text-2xl">{title}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
          </li>
        ))}
      </ul>
      <div className="grid gap-4 border-t border-border pt-5 leading-relaxed md:grid-cols-2 md:gap-10">
        <p>
          Если у компании несколько направлений и каждому нужна отдельная страница, стоит
          рассмотреть{" "}
          <Link className="pb-land-inline" preload="intent" to="/uslugi/korporativny-sait">
            корпоративный сайт
          </Link>
          . Для привлечения первых клиентов отдельно настроим{" "}
          <Link className="pb-land-inline" preload="intent" to="/uslugi/kontekstnaya-reklama">
            контекстную рекламу
          </Link>
          .
        </p>
        <p>
          Для большого каталога с корзиной и оплатой подойдёт{" "}
          <Link className="pb-land-inline" preload="intent" to="/uslugi/internet-magazin">
            интернет-магазин
          </Link>
          . Для бронирования с личным кабинетом можно разработать{" "}
          <Link className="pb-land-inline" preload="intent" to="/uslugi/veb-prilozheniya">
            веб-приложение
          </Link>
          .
        </p>
      </div>
    </section>
  );
}

function LandingScope() {
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="landing-included-title">
      <div className="pb-app-heading-row">
        <h2 id="landing-included-title" className="pb-app-heading">
          Что входит в разработку лендинга
        </h2>
        <p>Собственный код. Без конструкторов.</p>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 md:mt-8 lg:grid-cols-[0.93fr_1.07fr] lg:gap-10">
        <ul className="order-2 lg:order-none">
          {LANDING_INCLUDED.map(([title, text]) => (
            <li key={title} className="border-b border-border py-4 first:pt-0 last:border-0">
              <h3 className="text-xl font-bold md:text-2xl">{title}</h3>
              <p className="mt-1 leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
        <figure className="relative order-1 lg:order-none">
          <img
            {...pic(structure.url, SIZES.panel)}
            width={1285}
            height={1224}
            loading="lazy"
            decoding="async"
            alt="Структура лендинга с описанием продукта, преимуществами, галереей, ценой и формой заявки"
            className="pb-landing-structure h-auto w-full"
          />
        </figure>
      </div>
    </section>
  );
}

function LandingSteps() {
  const first = useAnswerEntrance<HTMLParagraphElement>();
  const openBrief = useOpenBrief();
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="landing-steps-title">
      <div className="grid gap-7 lg:grid-cols-[1fr_1.45fr] lg:gap-14">
        <div>
          <h2 id="landing-steps-title" className="pb-app-heading">
            Как мы создаём лендинг
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Для начала достаточно короткого{" "}
            <button
              type="button"
              className="pb-faq-brief"
              aria-haspopup="dialog"
              onClick={openBrief}
            >
              брифа
            </button>
            . Если каких-то ответов пока нет, разберёмся вместе.
          </p>
          <Link
            className="pb-land-link mt-3"
            to="/blog/$slug"
            params={{ slug: "struktura-korporativnogo-saita" }}
            preload="intent"
          >
            Когда услугам нужны отдельные страницы <ArrowUpRight size={18} aria-hidden />
          </Link>
        </div>
        <div className="pb-app-steps">
          {LANDING_STEPS.map(([title, text], i) => (
            <details key={title} open={i === 0}>
              <summary>
                <span aria-hidden className="pb-app-index">
                  0{i + 1}
                </span>
                {title}
                <span className="pb-faq-icon" aria-hidden>
                  <Plus />
                </span>
              </summary>
              <p ref={i === 0 ? first : undefined}>{text}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function LandingPrice() {
  const openBrief = useOpenBrief();
  const mobile = pic(mobileCost.url, SIZES.phone);
  return (
    <section className="container-pb pt-12 md:pt-20" aria-labelledby="landing-price-title">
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
          <h2 id="landing-price-title" className="pb-cost-title pb-app-heading">
            Сколько стоит лендинг
          </h2>
          <p className="pb-cost-price font-display whitespace-nowrap font-extrabold tracking-[-0.03em] text-primary">
            От {LANDING_PRICE}
          </p>
          <p className="mt-3 text-xl font-bold md:text-2xl">{LANDING_TERM}</p>
          <p className="mt-2 max-w-sm leading-relaxed text-ink-muted">
            За это время подготовим лендинг к запуску, если тексты и фотографии готовы, а
            согласования проходят вовремя.
          </p>
        </div>
        <div className="min-w-0 pb-app-price-body">
          <h3 className="text-xl font-bold">В стоимость входят</h3>
          <ul className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {LANDING_COST_ITEMS.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="mt-2 size-2 shrink-0 rounded-full bg-primary shadow-[0_0_10px_var(--lime)]"
                />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-ink-border pt-4 leading-relaxed">
            Передадим исходный код, покажем, как работать с сайтом. Месяц поддержки и небольших
            правок входит в цену.
          </p>
          <h3 className="mt-5 text-lg font-bold text-primary">Оценим отдельно</h3>
          <p className="mt-1 leading-relaxed">
            Подготовку материалов, дополнительные блоки, калькуляторы, квизы, онлайн-запись,
            подключение CRM и других сервисов.
          </p>
          <p className="mt-4 text-sm text-ink-muted">Домен и хостинг оплачиваются отдельно.</p>
        </div>
        <Button
          type="button"
          className={`${btn.lime} pb-land-action`}
          aria-haspopup="dialog"
          onClick={openBrief}
        >
          Запросить расчёт
        </Button>
      </div>
    </section>
  );
}

function LandingQuestions() {
  const openBrief = useOpenBrief();
  return (
    <ServiceQuestions
      headingId="landing-faq-title"
      prefix="landing"
      title="Перед началом работы"
      items={LANDING_FAQ.map(({ q, a }) => ({
        q,
        answer: (
          <p>
            {a.map((part) => {
              if (typeof part === "string") return part;
              if ("brief" in part)
                return (
                  <button
                    type="button"
                    key={part.text}
                    className="pb-faq-brief"
                    aria-haspopup="dialog"
                    onClick={openBrief}
                  >
                    {part.text}
                  </button>
                );
              return (
                <Link className="pb-land-inline" key={part.text} to={part.to} preload="intent">
                  {part.text}
                </Link>
              );
            })}
          </p>
        ),
      }))}
    />
  );
}

function LandingPage() {
  return (
    <>
      <div id="top" className="bg-background">
        <Header tone="light" />
      </div>
      <main className="pb-mobile-service pb-land-service">
        <LandingHero />
        <LandingCase />
        <LandingTasks />
        <LandingScope />
        <LandingSteps />
        <LandingPrice />
        <LandingQuestions />
        <Contact
          fitTitle
          title="Что будем продавать?"
          text="Услугу, новый продукт или билеты на мероприятие? Расскажите, что вы задумали. Предложим структуру лендинга и рассчитаем стоимость разработки."
          buttonLabel="Обсудить лендинг"
        />
      </main>
      <Footer />
    </>
  );
}
