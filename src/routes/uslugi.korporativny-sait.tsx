import { pageUrl, shareImage, faqLd, serviceLd, breadcrumbsLd } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { Reveal, btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import {
  CORPORATE_OFFER,
  CORPORATE_PRICE,
  CORPORATE_TERM,
  corporateAnswerText,
  CORPORATE_STEPS,
  CORPORATE_INCLUDED,
  CORPORATE_FAQ,
} from "@/components/pinkbyte/corporate-data";
import devices from "@/assets/corporate-hero-devices.webp.asset.json";
import project from "@/assets/corporate-conc-case.webp.asset.json";
import pages from "@/assets/corporate-pages-panel-feathered.webp.asset.json";
import cost from "@/assets/shop-cost-panel.webp.asset.json";
import mobileCost from "@/assets/shop-m-price.webp.asset.json";
import mHero from "@/assets/corp-m-hero.webp.asset.json";
import mDirections from "@/assets/corp-m-directions.webp.asset.json";
import mForm from "@/assets/corp-m-form.webp.asset.json";
import { pic, SIZES } from "@/lib/responsive";

import { CorporateProjects } from "@/components/pinkbyte/CorporateProjects";
import { ServiceQuestions } from "@/components/pinkbyte/ServiceQuestions";
import { useAnswerEntrance } from "@/components/pinkbyte/use-answer-entrance";
import "@/components/pinkbyte/mobile-service.css";
import "@/components/pinkbyte/corporate-service.css";

const TITLE = `Разработка корпоративного сайта под ключ от ${CORPORATE_PRICE} | Pink Byte`;
const DESC = `Создание корпоративных сайтов под ключ от ${CORPORATE_PRICE}. Пять страниц за ${CORPORATE_TERM} при готовых материалах. Индивидуальный дизайн, панель управления и формы заявок.`;
const CASE_SCREENS = [
  {
    img: mHero,
    height: 537,
    alt: "Главный экран сайта «Концентрации»",
    title: "Главная страница",
    text: "Объясняет, чем занимается компания и с какими задачами к ней обращаются.",
  },
  {
    img: mDirections,
    height: 380,
    alt: "Направления бизнеса «Концентрации»",
    title: "Направления бизнеса",
    text: "У каждого направления своя страница с описанием и подходящим действием.",
  },
  {
    img: mForm,
    height: 564,
    alt: "Форма с выбором темы запроса",
    title: "Обращения клиентов",
    text: "Посетитель выбирает тему запроса, и компании проще передать его нужному специалисту.",
  },
] as const;
export const Route = createFileRoute("/uslugi/korporativny-sait")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: pageUrl("/uslugi/korporativny-sait") },
      ...shareImage("/uslugi/korporativny-sait"),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: pageUrl("/uslugi/korporativny-sait") }],
    scripts: [
      serviceLd({
        name: "Разработка корпоративных сайтов",
        serviceType: "Создание корпоративных сайтов под ключ",
        priceFrom: CORPORATE_OFFER.priceFrom,
        description: DESC,
        path: "/uslugi/korporativny-sait",
      }),
      faqLd(CORPORATE_FAQ.map(({ q, a }) => ({ q, a: corporateAnswerText(a) }))),
      breadcrumbsLd([["Корпоративный сайт", "/uslugi/korporativny-sait"]]),
    ],
  }),
  component: CorporatePage,
});

function RequestButton({ children, accent = false }: { children: string; accent?: boolean }) {
  const openBrief = useOpenBrief();
  return (
    <Button
      type="button"
      aria-haspopup="dialog"
      onClick={openBrief}
      className={`${accent ? btn.lime : btn.paper} pb-corp-action ${accent ? "" : "pb-corp-outline"}`}
    >
      {children}
    </Button>
  );
}

function CorporateHero() {
  return (
    <section aria-labelledby="corporate-title" className="container-pb pb-corp-hero pt-3 md:pt-10">
      <div className="grid grid-cols-1 gap-4 md:gap-7 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        <div className="min-w-0">
          <h1 id="corporate-title" className="pb-service-title font-display font-extrabold">
            Разработка{" "}
            <span
              aria-hidden
              className="inline-block h-[0.12em] w-[0.9em] translate-y-[0.05em] rounded-full bg-primary align-middle"
            />
            <br />
            корпоративных <br />
            сайтов
          </h1>
          <div className="pb-corp-rate mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-1 font-bold md:mt-6 md:gap-x-5">
            <span>От {CORPORATE_PRICE}</span>
            <span aria-hidden className="h-5 w-px bg-border" />
            <span>{CORPORATE_OFFER.pages} страниц</span>
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground md:text-base">
            {CORPORATE_TERM} при готовых текстах и&nbsp;фото
          </p>
        </div>
        <div className="flex min-w-0 flex-col items-start lg:pt-2">
          <p className="order-last mt-3 leading-relaxed text-muted-foreground md:order-none md:mt-0 md:mb-6 md:text-lg">
            Клиент спрашивает, делали ли вы похожий проект. Отправьте ему ссылку на услугу с
            примерами работ, условиями и формой заявки.
          </p>
          <RequestButton>Запросить расчёт сайта</RequestButton>
          <p className="mt-2.5 max-w-sm text-sm text-muted-foreground">
            Пока есть только идея? Поможем со структурой, текстами и фотографиями.
          </p>
          <a className="pb-corp-link mt-1" href="#corporate-price-title">
            Что входит в стоимость <span aria-hidden>↓</span>
          </a>
        </div>
      </div>
      <figure className="mt-6 md:mt-8">
        <img
          {...pic(devices.url, SIZES.bleed)}
          width={1446}
          height={1004}
          alt="Монитор и смартфон с сайтом архитектурного бюро ФОРМА"
          fetchPriority="high"
          decoding="async"
          className="pb-corporate-devices mx-auto h-auto w-full"
        />
      </figure>
    </section>
  );
}

function CorporateCase() {
  return (
    <section
      id="case"
      className="container-pb mt-8 scroll-mt-6 border-t border-border pt-8 md:mt-10 md:pt-12"
      aria-labelledby="corporate-case-title"
    >
      <Reveal className="pb-app-heading-row">
        <div>
          <p className="mb-3 text-sm font-medium">Корпоративный сайт «Концентрации»</p>
          <h2 id="corporate-case-title" className="pb-app-heading">
            Три направления бизнеса. Один сайт.
          </h2>
        </div>
        <p>
          «Концентрация» поставляет оборудование и реактивы для лабораторий, производит
          фармацевтическое сырьё и развивает собственную фармкомпанию.
        </p>
      </Reveal>
      <p className="mt-6 max-w-3xl text-lg md:text-xl">
        Закупщику нужно получить коммерческое предложение. Потенциальному партнёру — узнать о
        возможностях производства. Мы разделили эти задачи уже на главной странице.
      </p>
      <img
        {...pic(project.url, "(min-width: 1280px) 1270px, 100vw")}
        width={1600}
        height={647}
        alt="Сайт «Концентрации». Главная страница, направления бизнеса и форма обращения"
        loading="lazy"
        decoding="async"
        className="pb-corp-wide-case mt-5 hidden h-auto max-w-none md:block"
      />
      <ul className="pb-corp-captions mt-6 grid gap-6 md:mt-0">
        {CASE_SCREENS.map(({ img, height, alt, title, text }) => (
          <li key={title} className="min-w-0">
            <img
              {...pic(img.url, SIZES.phone)}
              width={900}
              height={height}
              loading="lazy"
              decoding="async"
              alt={alt}
              className="mb-3 h-auto w-full md:hidden"
            />
            <h3 className="text-lg font-bold">{title}</h3>
            <p className="mt-1 text-muted-foreground">{text}</p>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-col items-center gap-2 md:flex-row md:gap-7">
        <Button asChild className={`${btn.paper} pb-corp-action pb-corp-outline`}>
          <Link to="/portfolio/konczentracziya" preload="intent">
            Посмотреть проект
          </Link>
        </Button>
        <a href="https://conc.ru/" target="_blank" rel="noreferrer" className="pb-corp-link">
          Открыть сайт <ArrowUpRight aria-hidden size={18} />
        </a>
      </div>
    </section>
  );
}

function CorporateScope() {
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="corporate-included-title">
      <div className="pb-app-heading-row">
        <h2 id="corporate-included-title" className="pb-app-heading">
          Что входит в разработку корпоративного сайта
        </h2>
        <p>
          Разрабатываем на собственном коде. После запуска передаём исходники и показываем, как
          управлять сайтом.
        </p>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 md:mt-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">
        <ul className="order-2 lg:order-none">
          {CORPORATE_INCLUDED.map(({ title, text }) => (
            <li key={title} className="border-b border-border py-4 first:pt-0 last:border-0">
              <h3 className="text-xl font-bold md:text-2xl">{title}</h3>
              <p className="mt-1 leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
        <figure className="relative order-1 lg:order-none">
          <img
            {...pic(pages.url, SIZES.panel)}
            width={835}
            height={795}
            loading="lazy"
            decoding="async"
            alt="Панель управления страницами сайта с редактором текста и изображений"
            className="pb-shop-products-img h-auto w-full"
          />
        </figure>
      </div>
      <div className="mt-6 grid gap-3 border-t border-border pt-6 md:grid-cols-2 md:gap-10">
        <h3 className="text-xl font-bold md:text-2xl">Подключение сервисов</h3>
        <div className="leading-relaxed text-muted-foreground">
          <p>
            Можем связать сайт с CRM и другими сервисами компании. Состав и стоимость дополнительных
            подключений согласуем до начала разработки. Если планируете{" "}
            <Link to="/uslugi/kontekstnaya-reklama" preload="intent" className="pb-corp-inline">
              рекламу в Яндекс Директе
            </Link>
            , заранее подберём страницы для объявлений. Запуск рекламы оценим отдельно.
          </p>
          <p className="mt-3">
            Если клиентам нужно согласовывать документы и отслеживать заявки, отдельно разработаем{" "}
            <Link to="/uslugi/veb-prilozheniya" preload="intent" className="pb-corp-inline">
              веб-приложение с личным кабинетом
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
function CorporateSteps() {
  const first = useAnswerEntrance<HTMLParagraphElement>();
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="corporate-steps-title">
      <div className="grid gap-7 lg:grid-cols-[1fr_1.45fr] lg:gap-14">
        <div>
          <h2 id="corporate-steps-title" className="pb-app-heading">
            Как проходит разработка корпоративного сайта
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
            Для начала достаточно рассказать, чем занимается ваша компания и зачем ей сайт. Поможем
            определить состав первой версии и подготовить всё необходимое для запуска.
          </p>
          <Link
            preload="intent"
            to="/blog/$slug"
            params={{ slug: "struktura-korporativnogo-saita" }}
            className="pb-corp-link mt-3"
          >
            Как продумать структуру корпоративного сайта <ArrowUpRight aria-hidden size={18} />
          </Link>
        </div>
        <div className="pb-app-steps">
          {CORPORATE_STEPS.map(([title, text], i) => (
            <details key={title} open={i === 0}>
              <summary>
                <span className="pb-app-index" aria-hidden>
                  0{i + 1}
                </span>
                {title}
                <span aria-hidden className="pb-faq-icon">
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

function CorporatePrice() {
  const mobile = pic(mobileCost.url, SIZES.phone);
  return (
    <section className="container-pb pt-12 md:pt-20" aria-labelledby="corporate-price-title">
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
          <h2 id="corporate-price-title" className="pb-cost-title pb-app-heading">
            Сколько стоит корпоративный сайт
          </h2>
          <p className="pb-cost-price font-display whitespace-nowrap font-extrabold tracking-[-0.045em] text-primary">
            От {CORPORATE_PRICE}
          </p>
          <p className="pb-corp-term mt-3 font-bold">{CORPORATE_TERM}</p>
          <p className="mt-3 max-w-sm leading-relaxed text-ink-muted">
            За это время подготовим сайт к запуску, если вовремя получим готовые тексты, фотографии
            и согласования.
          </p>
        </div>
        <div className="min-w-0 pb-app-price-body">
          <h3 className="text-xl font-bold md:text-2xl">Что входит в стоимость</h3>
          <ul className="mt-4 grid gap-2.5">
            {CORPORATE_INCLUDED.map(({ cost }) => (
              <li key={cost} className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="mt-2 size-2 shrink-0 rounded-full bg-primary shadow-[0_0_10px_var(--lime)]"
                />
                {cost}
              </li>
            ))}
          </ul>
          <p className="mt-4 leading-relaxed text-ink-muted">
            Передадим исходный код и покажем, как обновлять сайт. В первый месяц исправим ошибки и
            внесём небольшие правки.
          </p>
          <h3 className="mt-6 text-xl font-bold md:text-2xl">Что согласуем отдельно</h3>
          <p className="mt-3 leading-relaxed text-ink-muted">
            Дополнительные страницы, подготовку текстов и фотографий, сложные интеграции и
            продвижение. Домен и хостинг оплачиваются отдельно.
          </p>
        </div>
        <RequestButton accent>Запросить расчёт сайта</RequestButton>
      </div>
    </section>
  );
}
function CorporateQuestions() {
  const openBrief = useOpenBrief();
  return (
    <ServiceQuestions
      headingId="corporate-faq-title"
      prefix="corporate"
      title="Вопросы о разработке корпоративного сайта"
      items={CORPORATE_FAQ.map(({ q, a }) => ({
        q,
        answer: (
          <p>
            {a.map((part) => {
              if (typeof part === "string") return part;
              if ("brief" in part)
                return (
                  <button
                    className="pb-faq-brief"
                    aria-haspopup="dialog"
                    key={part.text}
                    type="button"
                    onClick={openBrief}
                  >
                    {part.text}
                  </button>
                );
              if ("to" in part)
                return (
                  <Link className="pb-corp-inline" preload="intent" key={part.text} to={part.to}>
                    {part.text}
                  </Link>
                );
              return (
                <Link
                  className="pb-corp-inline"
                  key={part.text}
                  preload="intent"
                  to="/blog/$slug"
                  params={{ slug: part.slug }}
                >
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

function CorporatePage() {
  return (
    <>
      <div id="top" className="bg-background">
        <Header tone="light" />
      </div>
      <main className="pb-mobile-service pb-corp-service">
        <CorporateHero />
        <CorporateCase />
        <CorporateProjects />
        <CorporateScope />
        <CorporateSteps />
        <CorporatePrice />
        <CorporateQuestions />
        <Contact
          fitTitle
          title="С чего начать, если нужен сайт?"
          text="Начните с рассказа о своей компании. Что вы делаете, кто ваши клиенты и о чём они чаще всего спрашивают. Мы поможем собрать из этого структуру будущего сайта."
          buttonLabel="Обсудить сайт"
        />
      </main>
      <Footer />
    </>
  );
}
