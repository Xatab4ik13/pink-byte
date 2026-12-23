import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, Plus } from "lucide-react";
import { pageUrl, shareImage, serviceLd, breadcrumbsLd, faqLd } from "@/lib/seo";
import { pic, SIZES } from "@/lib/responsive";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { Reveal, btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import { ServiceQuestions } from "@/components/pinkbyte/ServiceQuestions";
import { useAnswerEntrance } from "@/components/pinkbyte/use-answer-entrance";
import { DirectCase } from "@/components/pinkbyte/DirectCase";
import { DIRECT_OFFER, DIRECT_TERM, formatRubles } from "@/components/pinkbyte/direct-offer";
import {
  DIRECT_PATH,
  DIRECT_PRICE,
  DIRECT_SCOPE,
  DIRECT_FORMATS,
  DIRECT_PATH_STEPS,
  DIRECT_STEPS,
  DIRECT_FAQ,
} from "@/components/pinkbyte/direct-data";
import hero from "@/assets/ctx-hero.webp.asset.json";
import cards from "@/assets/ctx-cards.webp.asset.json";
import cost from "@/assets/shop-cost-panel.webp.asset.json";
import mobileCost from "@/assets/shop-m-price.webp.asset.json";
import "@/components/pinkbyte/mobile-service.css";
import "@/components/pinkbyte/direct-service.css";

const TITLE = `Настройка Яндекс Директа от ${DIRECT_PRICE} | Pink Byte`;
const DESC = `Настройка контекстной рекламы в Яндекс Директе от ${DIRECT_PRICE}. Подберём запросы, подготовим объявления, проверим сайт и настроим учёт заявок в Яндекс Метрике.`;

export const Route = createFileRoute("/uslugi/kontekstnaya-reklama")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: pageUrl(DIRECT_PATH) },
      ...shareImage(DIRECT_PATH),
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: pageUrl(DIRECT_PATH) }],
    scripts: [
      serviceLd({
        name: "Настройка Яндекс Директа",
        serviceType: "Настройка контекстной рекламы",
        description: DESC,
        path: DIRECT_PATH,
        priceFrom: DIRECT_OFFER.priceFrom,
      }),
      breadcrumbsLd([["Контекстная реклама", DIRECT_PATH]]),
      faqLd(DIRECT_FAQ.map(({ q, a, link, end }) => ({ q, a: a + (link ?? "") + (end ?? "") }))),
    ],
  }),
  component: ContextPage,
});

function DirectHero() {
  const openBrief = useOpenBrief();
  return (
    <section className="container-pb pt-3 sm:pt-6 md:pt-8" aria-labelledby="ctx-title">
      <nav aria-label="Хлебные крошки" className="text-sm text-muted-foreground">
        <Link to="/" className="pb-tap hover:text-foreground">
          Главная
        </Link>
        <span className="mx-2" aria-hidden>
          /
        </span>
        <span aria-current="page" className="text-foreground">
          Контекстная реклама
        </span>
      </nav>
      <div className="mt-4 grid gap-4 md:mt-5 md:gap-7 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <div className="min-w-0 pb-direct-intro">
          <h1 id="ctx-title" className="pb-service-title font-display font-extrabold">
            Настройка{" "}
            <span
              aria-hidden
              className="inline-block h-[0.12em] w-[0.9em] translate-y-[0.05em] rounded-full bg-primary align-middle"
            />
            <br />
            Яндекс Директа
          </h1>
          <div className="mt-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4 md:mt-5">
            <span className="text-2xl leading-tight font-bold whitespace-nowrap md:text-3xl">
              От {DIRECT_PRICE}
            </span>
            <span aria-hidden className="hidden h-6 w-px bg-border sm:block" />
            <span className="text-[15px] text-muted-foreground md:text-base">
              Рекламный бюджет отдельно
            </span>
          </div>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2 lg:pt-2">
          <p className="order-2 mt-2 w-full text-base leading-relaxed text-muted-foreground md:order-none md:mt-0 md:mb-4 md:text-lg">
            Подберём запросы, напишем объявления и настроим учёт заявок. Если вы доставляете цветы в
            трёх районах, с них и начнём.
          </p>
          <Button
            type="button"
            aria-haspopup="dialog"
            onClick={openBrief}
            className={`${btn.ink} pb-direct-button`}
          >
            Запросить расчёт
          </Button>
          <a
            className="pb-direct-link order-3 inline-flex min-h-11 items-center gap-1"
            href="#case"
          >
            Как запустили рекламу для СТО <ArrowDown size={16} aria-hidden />
          </a>
        </div>
      </div>
      <figure className="mt-3 md:mt-5">
        <img
          {...pic(hero.url, SIZES.full)}
          width={1800}
          height={773}
          alt="Серебряный мегафон и поисковое объявление «Доставка цветов» по запросу «Букет с доставкой»"
          fetchPriority="high"
          decoding="async"
          className="mx-auto h-auto w-full"
        />
      </figure>
    </section>
  );
}

function DirectScope() {
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="ctx-included-title">
      <h2 id="ctx-included-title" className="pb-app-heading max-w-4xl">
        Что входит в настройку контекстной рекламы
      </h2>
      <div className="mt-6 grid items-center gap-6 lg:grid-cols-2 lg:gap-14">
        <ul className="min-w-0">
          {DIRECT_SCOPE.map(([title, text]) => (
            <li
              key={title}
              className="border-b border-border py-4 first:pt-0 last:border-0 last:pb-0"
            >
              <h3 className="text-xl font-bold md:text-2xl">{title}</h3>
              <p className="mt-1 leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
        <img
          {...pic(cards.url, SIZES.split)}
          width={1100}
          height={840}
          loading="lazy"
          decoding="async"
          alt="Стеклянные карточки с переключателями «Запросы» и «География»"
          className="mx-auto h-auto w-full max-w-xl max-lg:order-first"
        />
      </div>
    </section>
  );
}

function DirectFormats() {
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="ctx-formats-title">
      <div className="pb-app-heading-row">
        <h2 id="ctx-formats-title" className="pb-app-heading">
          Где увидят вашу рекламу
        </h2>
        <p>
          Для срочного ремонта автомобиля и выбора кухни на заказ реклама будет работать по-разному.
          Подберём формат под то, как ваши клиенты принимают решение.
        </p>
      </div>
      <div className="mt-7 grid gap-4 md:grid-cols-2 md:gap-6">
        {DIRECT_FORMATS.map(([title, text], i) => (
          <Reveal key={title} className="min-w-0 rounded-3xl border border-border p-5 md:p-8">
            <span
              aria-hidden
              className="inline-flex rounded-full bg-primary px-3 py-1 text-sm font-bold text-ink"
            >
              0{i + 1}
            </span>
            <h3 className="mt-5 text-xl font-bold md:text-2xl">{title}</h3>
            <p className="mt-2 max-w-lg leading-relaxed text-muted-foreground">{text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function DirectJourney() {
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="ctx-path-title">
      <h2 id="ctx-path-title" className="pb-app-heading">
        Что происходит после клика?
      </h2>
      <div className="mt-6 grid gap-4 text-base leading-relaxed md:grid-cols-2 md:gap-10 md:text-lg">
        <p>
          Допустим, вы заплатили за переход. Человек открыл сайт с телефона, выбрал услугу, заполнил
          форму и нажал «Отправить». А заявка до менеджера так и не дошла.
        </p>
        <p className="text-muted-foreground">
          Поэтому перед запуском мы проверяем, как клиент оставляет заявку. Если вы работаете в CRM,
          по согласованию и при наличии доступа проверим, как обращение попадает к менеджеру.
        </p>
      </div>
      <ol className="mt-8 grid grid-cols-1 gap-x-6 md:grid-cols-2 lg:grid-cols-4">
        {DIRECT_PATH_STEPS.map(([title, text], i) => (
          <li key={title} className="min-w-0 border-t border-border py-5">
            <div className="flex items-center justify-between" aria-hidden>
              <span className="pb-app-index">0{i + 1}</span>
              {i < DIRECT_PATH_STEPS.length - 1 && (
                <span className="grid size-8 place-items-center rounded-full bg-primary">
                  <ArrowRight size={18} className="max-md:rotate-90" />
                </span>
              )}
            </div>
            <h3 className="mt-2 text-xl font-bold md:text-2xl">{title}</h3>
            <p className="mt-1 text-muted-foreground">{text}</p>
          </li>
        ))}
      </ol>
      <p className="border-t border-border pt-5 leading-relaxed">
        Если для запуска нужно доработать{" "}
        <Link className="pb-direct-link" to="/uslugi/internet-magazin" preload="intent">
          интернет-магазин
        </Link>
        , создать{" "}
        <Link className="pb-direct-link" to="/uslugi/lending" preload="intent">
          лендинг для Яндекс Директа
        </Link>{" "}
        или подключить{" "}
        <Link className="pb-direct-link" to="/uslugi/crm-sistema" preload="intent">
          CRM
        </Link>
        , заранее обсудим объём работ и отдельно рассчитаем стоимость.
      </p>
    </section>
  );
}

function DirectSteps() {
  const first = useAnswerEntrance<HTMLParagraphElement>();
  const openBrief = useOpenBrief();
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="ctx-steps-title">
      <div className="grid gap-7 lg:grid-cols-[1fr_1.45fr] lg:gap-14">
        <div>
          <h2 id="ctx-steps-title" className="pb-app-heading">
            Как запускаем рекламу
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            В{" "}
            <button
              type="button"
              className="pb-faq-brief"
              aria-haspopup="dialog"
              onClick={openBrief}
            >
              брифе
            </button>{" "}
            укажите, что рекламируем и в каких городах. Если ещё не определились с бюджетом,
            предложим варианты.
          </p>
        </div>
        <div className="pb-app-steps">
          {DIRECT_STEPS.map(([title, text], i) => (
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

function DirectPrice() {
  const openBrief = useOpenBrief();
  const mobile = pic(mobileCost.url, SIZES.phone);
  return (
    <section className="container-pb pt-12 md:pt-20" aria-labelledby="ctx-price-title">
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
          <h2 id="ctx-price-title" className="pb-cost-title pb-app-heading">
            Настройка Яндекс Директа
          </h2>
          <p className="pb-cost-price font-display whitespace-nowrap font-extrabold tracking-[-0.03em] text-primary">
            От {DIRECT_PRICE}
          </p>
          <p className="mt-4 text-xl font-bold md:text-2xl">{DIRECT_TERM}</p>
          <p className="mt-2 max-w-sm leading-relaxed text-ink-muted">
            Срок подготовки считаем после получения материалов и доступов. Время модерации в Яндексе
            в него не входит.
          </p>
        </div>
        <div className="min-w-0 pb-app-price-body">
          <h3 className="text-xl font-bold">Одно направление, один регион</h3>
          <p className="mt-3 leading-relaxed">
            Подберём запросы и минус-фразы, напишем объявления, проверим страницу и настроим базовые
            цели в Метрике. Запустим рекламу на поиске.
          </p>
          <p className="mt-3 leading-relaxed">
            Первые {DIRECT_OFFER.adjustmentDays} дней после запуска будем следить за кампанией и
            вносить корректировки. Это входит в стоимость.
          </p>
          <h3 className="mt-5 border-t border-ink-border pt-4 text-lg font-bold text-primary">
            Рекламный бюджет отдельно
          </h3>
          <p className="mt-2 leading-relaxed">
            Вы пополняете счёт в кабинете Яндекса. РСЯ, ретаргетинг, товарные кампании,
            дополнительные услуги и регионы, сложные интеграции оценим отдельно.
          </p>
        </div>
        <Button
          type="button"
          className={`${btn.lime} pb-direct-button`}
          aria-haspopup="dialog"
          onClick={openBrief}
        >
          Запросить расчёт
        </Button>
      </div>
      <div className="mt-10 grid gap-6 lg:mt-16 lg:grid-cols-2 lg:gap-12">
        <div>
          <h2 id="ctx-support-title" className="pb-app-heading">
            Что будет с рекламой после запуска?
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Со временем появляются новые поисковые запросы, меняются цены на клики и предложения
            конкурентов. После первых {DIRECT_OFFER.adjustmentDays} дней вы можете продолжить работу
            самостоятельно или поручить нам ведение рекламы.
          </p>
        </div>
        <div className="min-w-0">
          <h3 className="text-xl font-bold md:text-2xl">Ведение рекламы</h3>
          <p className="mt-1 font-semibold">От {formatRubles(DIRECT_OFFER.monthlyFrom)} в месяц</p>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            Контролируем расходы, исключаем неподходящие запросы, тестируем объявления и
            корректируем кампании. Каждый месяц готовим отчёт о расходах и стоимости обращений.
          </p>
          <h3 className="mt-6 border-t border-border pt-5 text-xl font-bold md:text-2xl">
            Аудит действующей рекламы
          </h3>
          <p className="mt-1 font-semibold">От {formatRubles(DIRECT_OFFER.auditFrom)}</p>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            Если реклама уже работает, проверим настройки, поисковые запросы и учёт заявок. Покажем,
            куда уходит бюджет и что стоит исправить в первую очередь.
          </p>
        </div>
      </div>
    </section>
  );
}

function ContextPage() {
  return (
    <>
      <div id="top" className="bg-background">
        <Header tone="light" />
      </div>
      <main className="pb-mobile-service pb-direct">
        <DirectHero />
        <DirectCase />
        <DirectScope />
        <DirectFormats />
        <DirectJourney />
        <DirectSteps />
        <DirectPrice />
        <ServiceQuestions
          headingId="ctx-faq-title"
          prefix="ctx"
          title="Вопросы о контекстной рекламе"
          items={DIRECT_FAQ.map(({ q, a, link, end }) => ({
            q,
            answer: (
              <p>
                {a}
                {link && (
                  <Link to="/uslugi/lending" preload="intent" className="pb-direct-link">
                    {link}
                  </Link>
                )}
                {end}
              </p>
            ),
          }))}
        />
        <Contact
          fitTitle
          title="Что будем рекламировать?"
          text="Расскажите, чем занимаетесь и откуда хотите получать обращения. Если реклама уже работает, что хотелось бы улучшить? Предложим, с чего начать."
          buttonLabel="Запросить расчёт рекламы"
        />
      </main>
      <Footer />
    </>
  );
}
