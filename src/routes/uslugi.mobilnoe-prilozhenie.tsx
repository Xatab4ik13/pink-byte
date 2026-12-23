import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import { AppCases } from "@/components/pinkbyte/AppCases";
import {
  APP_OFFER,
  APP_PRICE,
  APP_TIME,
  APP_PATH,
  APP_DIRECTIONS,
  APP_STEPS,
  APP_INCLUDED,
  APP_DELIVERY,
  APP_FAQ,
} from "@/components/pinkbyte/app-data";
import { pageUrl, shareImage, serviceLd, breadcrumbsLd } from "@/lib/seo";
import { pic, SIZES } from "@/lib/responsive";
import phones from "@/assets/app-hero-phones.webp.asset.json";
import admin from "@/assets/app-admin-panel.webp.asset.json";
import stores from "@/assets/app-stores.webp.asset.json";
import cost from "@/assets/shop-cost-panel.webp.asset.json";
import mobileCost from "@/assets/shop-m-price.webp.asset.json";
import "@/components/pinkbyte/mobile-service.css";

const TITLE = "Разработка мобильных приложений на заказ от 150 000 ₽ · Pink Byte";
const DESC =
  "Разработка мобильных приложений для бизнеса под ключ от 150 000 ₽. iOS и Android, дизайн, серверная часть и панель управления. Срок от 20 рабочих дней. Pink Byte.";

export const Route = createFileRoute("/uslugi/mobilnoe-prilozhenie")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: pageUrl(APP_PATH) },
      ...shareImage(APP_PATH),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: pageUrl(APP_PATH) }],
    scripts: [
      serviceLd({
        name: "Разработка мобильных приложений на заказ",
        description: DESC,
        path: APP_PATH,
        priceFrom: APP_OFFER.priceFrom,
      }),
      breadcrumbsLd([["Мобильное приложение", APP_PATH]]),
    ],
  }),
  component: AppPage,
});

function AppHero() {
  const openBrief = useOpenBrief();
  return (
    <section className="container-pb pb-app-hero" aria-labelledby="app-title">
      <div className="pb-app-intro">
        <h1 id="app-title" className="pb-service-title font-display font-extrabold">
          Разработка{" "}
          <span
            aria-hidden
            className="inline-block h-[0.12em] w-[0.9em] translate-y-[0.05em] rounded-full bg-primary align-middle"
          />
          <br />
          мобильных <br />
          приложений на&nbsp;заказ
        </h1>
        <div className="pb-app-rate">
          <span>От {APP_PRICE}</span>
          <span>от {APP_TIME}</span>
        </div>
        <p className="pb-app-condition text-sm text-muted-foreground">
          Платформы и интеграции согласуем с вами.
        </p>
        <p className="pb-app-summary text-muted-foreground md:text-lg">
          Создаём приложения для iOS и Android. Клиенты смогут записаться на услугу, оплатить
          покупку или повторить заказ. Сотрудники увидят новые заявки прямо на телефоне.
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
            Можно без готового ТЗ. Расскажите об идее, с остальным поможем.
          </p>
        </div>
      </div>
      <img
        {...pic(phones.url, "(min-width: 900px) 820px, 92vw")}
        width={1151}
        height={963}
        alt="Два смартфона с интерфейсом онлайн-записи: каталог услуг и выбор даты"
        fetchPriority="high"
        decoding="async"
        className="mx-auto mt-6 h-auto w-full max-w-[820px] [mask-image:radial-gradient(ellipse_70%_72%_at_50%_48%,#000_60%,transparent_100%)]"
      />
    </section>
  );
}

function AppDirections() {
  const [active, setActive] = useState<number | null>(0);
  return (
    <section className="container-pb pt-10 md:pt-16" aria-labelledby="app-directions-title">
      <div className="pb-app-heading-row">
        <h2 id="app-directions-title" className="pb-app-heading">
          Какие приложения мы разрабатываем
        </h2>
        <p>
          Кто-то открывает приложение раз в месяц, чтобы записаться на мойку. Кто-то работает в нём
          всю смену. От этого зависят и набор функций, и сам интерфейс.
        </p>
      </div>
      <ol className="mt-7 grid gap-x-14 md:mt-10 md:grid-cols-2">
        {APP_DIRECTIONS.map((item, i) => {
          const on = active === i;
          return (
            <li key={item.title} className="pb-app-topic" data-active={on}>
              <span className="pb-app-index" aria-hidden>
                0{i + 1}
              </span>
              <div className="min-w-0">
                <h3 className="font-display text-xl font-bold leading-tight md:text-2xl">
                  <span className="hidden md:inline">{item.title}</span>
                  <button
                    type="button"
                    aria-controls={`app-direction-${i}`}
                    aria-expanded={on}
                    onClick={() => setActive(on ? null : i)}
                    className="flex w-full items-center justify-between gap-2 py-5 text-left md:hidden"
                  >
                    {item.title}
                    <span aria-hidden className="pb-faq-icon">
                      {on ? <Minus /> : <Plus />}
                    </span>
                  </button>
                </h3>
                <div id={`app-direction-${i}`} className="pb-app-topic-body">
                  <p>{item.text}</p>
                  {"link" in item && (
                    <Link to={item.link.to} preload="intent" className="pb-app-related">
                      {item.link.label}
                      <ArrowUpRight aria-hidden size={17} />
                    </Link>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function AppScope() {
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="app-included-title">
      <div className="pb-app-heading-row">
        <h2 id="app-included-title" className="pb-app-heading">
          Разработка мобильных приложений под ключ
        </h2>
        <p>
          Продумываем, что увидит пользователь на телефоне и как ваша команда будет управлять
          приложением каждый день.
        </p>
      </div>
      <div className="mt-7 grid items-center gap-6 md:mt-10 lg:grid-cols-[0.88fr_1.12fr] lg:gap-12">
        <ul className="order-2 min-w-0 lg:order-none">
          {APP_INCLUDED.map((item) => (
            <li
              key={item.title}
              className="border-b border-border py-5 first:pt-0 last:border-0 last:pb-0"
            >
              <h3 className="text-xl font-bold leading-tight md:text-2xl">{item.title}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{item.text}</p>
            </li>
          ))}
        </ul>
        <img
          {...pic(admin.url, "(min-width: 1280px) 660px, (min-width: 1024px) 51vw, 96vw")}
          width={1083}
          height={985}
          loading="lazy"
          decoding="async"
          alt="Панель управления пользователями, уведомлениями и правами доступа"
          className="mx-auto h-auto w-full max-w-[680px]"
        />
      </div>
    </section>
  );
}

function AppProcess() {
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="app-process-title">
      <div className="grid gap-7 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <h2 id="app-process-title" className="pb-app-heading">
            От идеи до первой версии
          </h2>
          <p className="mt-5 max-w-md text-muted-foreground md:text-lg">
            Начать можно с описания задачи. Структуру, требования и материалы подготовим вместе с
            вами.
          </p>
        </div>
        <div className="pb-app-steps">
          {APP_STEPS.map((item, i) => (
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

function AppStores() {
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="app-stores-title">
      <div className="grid gap-6 lg:grid-cols-[0.86fr_1.14fr] lg:items-center lg:gap-14">
        <h2 id="app-stores-title" className="pb-app-heading">
          Публикация в App&nbsp;Store, Google&nbsp;Play и&nbsp;RuStore
        </h2>
        <img
          {...pic(stores.url, "(min-width: 1280px) 660px, (min-width: 1024px) 51vw, 92vw")}
          width={1600}
          height={468}
          loading="lazy"
          decoding="async"
          alt="App Store, Google Play и RuStore"
          className="mx-auto h-auto w-full max-w-[660px]"
        />
        <p className="leading-relaxed text-muted-foreground">
          Подготовим приложение и отправим его на проверку через ваши аккаунты разработчика. Доступ
          к приложению останется у вас.
        </p>
        <div className="border-l-4 border-primary pl-5 leading-relaxed">
          <p>
            Работа по публикации в выбранных магазинах входит в стоимость. Срок модерации зависит от
            площадки.
          </p>
          <p className="mt-2 text-muted-foreground">
            Нет аккаунта разработчика? Поможем с регистрацией. Оформление оплачивается отдельно.
          </p>
        </div>
      </div>
    </section>
  );
}

function AppPrice() {
  const openBrief = useOpenBrief();
  const mobile = pic(mobileCost.url, SIZES.phone);
  return (
    <section className="container-pb pt-12 md:pt-20" aria-labelledby="app-price-title">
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
          <h2 id="app-price-title" className="pb-cost-title pb-app-heading">
            Сколько стоит мобильное приложение
          </h2>
          <p className="pb-cost-price font-display whitespace-nowrap font-extrabold tracking-[-0.045em] text-primary">
            От {APP_PRICE}
          </p>
          <p className="mt-2 text-xl font-bold sm:text-2xl">От {APP_TIME}</p>
          <p className="mt-2 max-w-sm text-sm text-ink-muted">
            До готовой сборки и отправки на проверку. Время модерации в этот срок не входит.
          </p>
        </div>
        <div className="min-w-0 pb-app-price-body">
          <h3 className="text-xl font-bold md:text-2xl">Что вы получите</h3>
          <ul className="mt-5 grid gap-3">
            {APP_DELIVERY.map((item) => (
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
              Цена зависит от функций, платформ и интеграций. Например, чтобы повторить заказ по
              актуальным ценам, приложению нужна связь с системой учёта магазина.
            </p>
            <p className="mt-3 text-sm text-ink-muted">
              Регистрация аккаунтов разработчика оплачивается отдельно.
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
    <section className="container-pb pb-app-faq pt-16 md:pt-24" aria-labelledby="app-faq-title">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.45fr] lg:gap-14">
        <h2 id="app-faq-title" className="pb-app-heading">
          Вопросы о разработке приложений
        </h2>
        <div className="grid min-w-0 gap-3">
          {APP_FAQ.map((item, index) => {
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
                        {item.a}
                        {"brief" in item && (
                          <>
                            <button
                              type="button"
                              className="pb-faq-brief"
                              aria-haspopup="dialog"
                              title="Открыть бриф на мобильное приложение"
                              onClick={openBrief}
                            >
                              брифе
                            </button>
                            .
                          </>
                        )}
                      </p>
                      {"article" in item && (
                        <Link
                          className="pb-app-related"
                          to="/blog/$slug"
                          params={{ slug: item.article.slug }}
                          preload="intent"
                        >
                          {item.article.label}
                          <ArrowUpRight size={17} aria-hidden />
                        </Link>
                      )}
                      {"webApp" in item && (
                        <p className="mt-3">
                          Если сервисом удобнее пользоваться в браузере, рассмотрите{" "}
                          <Link
                            className="font-semibold text-foreground underline underline-offset-4"
                            to="/uslugi/veb-prilozheniya"
                            preload="intent"
                          >
                            веб-приложение
                          </Link>
                          .
                        </p>
                      )}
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

function AppPage() {
  return (
    <>
      <div id="top" className="bg-background">
        <Header tone="light" />
      </div>
      <main className="pb-mobile-service">
        <AppHero />
        <AppDirections />
        <AppCases />
        <AppScope />
        <AppProcess />
        <AppStores />
        <AppPrice />
        <AppQuestions />
        <Contact
          fitTitle
          title="Есть идея приложения?"
          text="Расскажите, что хотите сделать. Поможем выбрать функции первой версии, оценим стоимость и сроки. Можно своими словами. Технические термины мы знаем."
        />
      </main>
      <Footer />
    </>
  );
}
