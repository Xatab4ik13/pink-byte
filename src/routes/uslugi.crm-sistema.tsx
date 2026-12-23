import { useState } from "react";
import { pageUrl, shareImage, serviceLd, breadcrumbsLd, faqLd } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import {
  CRM_OFFER,
  CRM_PRICE,
  CRM_TIME,
  CRM_BASE,
  CRM_AUTOMATION,
  CRM_INCLUDED,
  CRM_INTEGRATIONS,
  CRM_STEPS,
  CRM_FAQ,
  crmAnswerText,
} from "@/components/pinkbyte/crm-data";
import devices from "@/assets/crm-hero-devices.webp.asset.json";
import schedule from "@/assets/aquarius/aquarius-crm-schedule.webp.asset.json";
import access from "@/assets/crm-access-panel.webp.asset.json";
import cost from "@/assets/shop-cost-panel.webp.asset.json";
import mobileCost from "@/assets/shop-m-price.webp.asset.json";
import { pic, SIZES } from "@/lib/responsive";

import { CrmPreview } from "@/components/pinkbyte/CrmPreview";
import { ServiceQuestions } from "@/components/pinkbyte/ServiceQuestions";
import { useAnswerEntrance } from "@/components/pinkbyte/use-answer-entrance";
import "@/components/pinkbyte/mobile-service.css";
import "@/components/pinkbyte/crm-service.css";

const TITLE = `Разработка CRM-систем на заказ ${CRM_PRICE} | Pink Byte`;
const DESC = `Разработаем CRM-систему под ваш бизнес. Автоматизируем обработку заявок, продажи и отчётность. ${CRM_PRICE.replace(/^от/, "От")}, ${CRM_TIME}. Передадим исходный код.`;

export const Route = createFileRoute("/uslugi/crm-sistema")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: pageUrl("/uslugi/crm-sistema") },
      ...shareImage("/uslugi/crm-sistema"),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: pageUrl("/uslugi/crm-sistema") }],
    scripts: [
      serviceLd({
        name: "Разработка CRM-систем на заказ",
        description: DESC,
        serviceType: "Разработка CRM-систем и автоматизация бизнеса",
        priceFrom: CRM_OFFER.priceFrom,
        path: "/uslugi/crm-sistema",
      }),
      faqLd(CRM_FAQ.map(({ q, a }) => ({ q, a: crmAnswerText(a) }))),
      breadcrumbsLd([["CRM-система", "/uslugi/crm-sistema"]]),
    ],
  }),
  component: CrmPage,
});

function RequestButton({ children, accent = false }: { children: string; accent?: boolean }) {
  const openBrief = useOpenBrief();
  return (
    <Button
      type="button"
      aria-haspopup="dialog"
      onClick={openBrief}
      className={`${accent ? btn.lime : btn.paper} pb-crm-action ${accent ? "" : "pb-crm-outline"}`}
    >
      {children}
    </Button>
  );
}
function CrmHero() {
  return (
    <section aria-labelledby="crm-title" className="pb-crm-hero container-pb pt-2.5 md:pt-10">
      <div className="grid gap-3 md:gap-8 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        <div className="min-w-0">
          <h1 id="crm-title" className="pb-service-title font-display font-extrabold">
            Разработка{" "}
            <span
              aria-hidden
              className="inline-block h-[0.12em] w-[0.9em] translate-y-[0.05em] rounded-full bg-primary align-middle"
            />
            <br />
            <span className="whitespace-nowrap">CRM-систем</span> <br />
            на заказ
          </h1>
          <div className="pb-crm-rate mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-bold md:mt-6 md:gap-x-5">
            <span className="first-letter:uppercase">{CRM_PRICE}</span>
            <span aria-hidden className="h-6 w-px bg-border" />
            <span>{CRM_TIME}</span>
          </div>
          <p className="mt-2 max-w-lg text-sm text-muted-foreground">
            Цена и срок зависят от функций, переноса данных и подключений.
          </p>
        </div>
        <div className="flex min-w-0 flex-col items-start lg:pt-2">
          <p className="order-last mt-3 leading-relaxed text-muted-foreground md:order-none md:mt-0 md:mb-7 md:text-lg">
            Соберём в одной системе заявки, задачи и отчёты. Менеджер увидит, кому пора перезвонить,
            а руководитель — где задержался заказ.
          </p>
          <RequestButton>Запросить расчёт CRM</RequestButton>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            Можно без ТЗ. Расскажите, как сейчас работаете с заявками.
          </p>
          <a className="pb-crm-link mt-2" href="#crm-price-title">
            Что входит в стоимость <span aria-hidden>↓</span>
          </a>
        </div>
      </div>
      <figure className="mt-6 md:mt-8">
        <img
          {...pic(devices.url, SIZES.full)}
          width={1479}
          height={880}
          alt="Монитор с воронкой сделок CRM и смартфон со списком задач"
          fetchPriority="high"
          decoding="async"
          className="mx-auto h-auto w-full max-w-[1200px]"
        />
      </figure>
    </section>
  );
}

function CrmAutomation() {
  const [active, setActive] = useState<number | null>(0);
  const first = useAnswerEntrance<HTMLParagraphElement>();
  return (
    <section
      aria-labelledby="crm-automation-title"
      className="pb-app-faq container-pb pt-16 md:pt-24"
    >
      <div className="pb-app-heading-row">
        <h2 id="crm-automation-title" className="pb-app-heading">
          Какие процессы можно автоматизировать
        </h2>
        <p>
          Покажите, что сотрудники каждый день переписывают из одной таблицы в другую, где
          приходится проверять всё вручную и по каким вопросам вам постоянно звонят. С этого и
          начнём.
        </p>
      </div>
      <div className="mt-8 grid gap-x-12 md:grid-cols-2">
        {[0, 3].map((start) => (
          <div key={start} className="min-w-0">
            {CRM_AUTOMATION.slice(start, start + 3).map(([title, text], i) => {
              const index = i + start;
              const open = index === active;
              const id = `crm-process-${index}`;
              return (
                <div key={title} className="border-t border-border last:md:border-b">
                  <h3>
                    <button
                      type="button"
                      className="pb-faq-toggle"
                      aria-controls={id}
                      aria-expanded={open}
                      onClick={() => setActive(open ? null : index)}
                    >
                      <span aria-hidden className="pb-faq-icon">
                        {open ? <Minus /> : <Plus />}
                      </span>
                      {title}
                    </button>
                  </h3>
                  <div
                    className="pb-faq-reveal"
                    id={id}
                    data-open={open}
                    aria-hidden={!open}
                    inert={!open}
                  >
                    <div className="pb-faq-answer-clip">
                      <p ref={index === 0 ? first : undefined} className="pb-faq-answer">
                        {text}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
        <RequestButton>Обсудить автоматизацию</RequestButton>
        <Link to="/portfolio/rusdoors" preload="intent" className="pb-crm-link">
          Как магазин RusDoors передаёт заявки на монтаж
          <ArrowUpRight aria-hidden size={18} />
        </Link>
      </div>
    </section>
  );
}

// Skip the admin sidebar on narrow screens. The full schedule remains scrollable both ways.
function focusScheduleColumns(panel: HTMLDivElement | null) {
  if (panel && panel.scrollWidth > panel.clientWidth) {
    panel.scrollLeft = Math.round(panel.scrollWidth * 0.155);
  }
}

function CrmCase() {
  return (
    <section aria-labelledby="crm-aquarius-title" className="container-pb pt-16 md:pt-24">
      <div className="pb-app-heading-row">
        <h2 id="crm-aquarius-title" className="pb-app-heading">
          Как мы автоматизировали работу автомойки Aquarius
        </h2>
        <p>
          На автомойке два бокса. Один клиент записался через сайт, второй позвонил администратору,
          третий выбрал время в приложении. Всем троим нужен свободный бокс.
        </p>
      </div>
      <p className="mt-6 max-w-3xl text-lg md:text-xl">
        Мы объединили записи с сайта, из приложения, Яндекса и по телефону в одном расписании.
      </p>
      <figure className="mt-6">
        <div
          ref={focusScheduleColumns}
          className="pb-crm-calendar"
          tabIndex={0}
          role="region"
          aria-label="Расписание Aquarius. На маленьком экране прокручивается по горизонтали"
        >
          <img
            {...pic(schedule.url, "(min-width: 1280px) 1200px, (min-width: 950px) 92vw, 880px")}
            width={1920}
            height={970}
            loading="lazy"
            decoding="async"
            alt="Расписание CRM автомойки Aquarius с двумя боксами, свободными окнами и неподтверждённой записью"
          />
        </div>
        <figcaption className="mt-2 text-sm text-muted-foreground min-[960px]:hidden">
          Листайте расписание по горизонтали
        </figcaption>
      </figure>
      <div className="mt-7 grid gap-6 md:grid-cols-3 md:gap-8">
        {[
          [
            "Для администратора",
            "Видно, какой бокс свободен, кто записан на ближайшее время и какие записи ещё нужно подтвердить.",
          ],
          [
            "Для клиента",
            "Можно выбрать услуги, посмотреть стоимость и записаться на удобное время самостоятельно.",
          ],
          [
            "Для владельца",
            "Можно посмотреть загрузку боксов, выручку и историю посещений клиентов.",
          ],
        ].map(([title, text]) => (
          <div key={title} className="border-t border-border pt-4">
            <h3 className="text-xl font-bold md:text-2xl">{title}</h3>
            <p className="mt-2 text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 md:justify-start">
        <Link to="/portfolio/aquarius" preload="intent" className="pb-crm-link">
          Посмотреть проект Aquarius <ArrowUpRight aria-hidden size={18} />
        </Link>
        <RequestButton>Обсудить похожую систему</RequestButton>
      </div>
    </section>
  );
}

function CrmScope() {
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="crm-included-title">
      <div className="pb-app-heading-row">
        <h2 id="crm-included-title" className="pb-app-heading">
          Что входит в разработку CRM-системы
        </h2>
        <p>
          В первой версии будут клиентская база, одна воронка продаж, задачи, права доступа и
          базовые отчёты. Дополнительные функции, интеграции и перенос данных оценим отдельно.
        </p>
      </div>
      <div className="mt-8 grid gap-7 lg:grid-cols-[0.9fr_1.1fr]">
        <ul>
          {CRM_INCLUDED.map(([title, text]) => (
            <li key={title} className="border-b border-border py-4 first:pt-0 last:border-0">
              <h3 className="text-xl font-bold md:text-2xl">{title}</h3>
              <p className="mt-1 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
        <figure className="relative order-first lg:order-none lg:min-h-[36rem]">
          <img
            {...pic(access.url, SIZES.panel)}
            width={816}
            height={819}
            loading="lazy"
            decoding="async"
            alt="Права доступа по ролям и импорт клиентов в CRM"
            className="pb-shop-products-img h-auto w-full"
          />
        </figure>
      </div>
      <div className="mt-10 border-t border-border pt-7 md:mt-16">
        <h3 className="font-display text-2xl font-bold md:text-4xl">С чем можно связать CRM</h3>
        <ul className="pb-crm-services mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
          {CRM_INTEGRATIONS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="mt-7 grid gap-5 leading-relaxed text-muted-foreground md:grid-cols-2 md:gap-10">
          <p>
            Заказы из{" "}
            <Link className="pb-crm-inline" preload="intent" to="/uslugi/internet-magazin">
              интернет-магазина
            </Link>{" "}
            могут поступать в CRM вместе со статусом оплаты. Перед разработкой проверим, как устроен
            обмен данными, и согласуем стоимость каждого подключения.
          </p>
          <p>
            Для клиентов можно добавить{" "}
            <Link className="pb-crm-inline" preload="intent" to="/uslugi/veb-prilozheniya">
              личный кабинет
            </Link>{" "}
            со статусами заказов и документами. Для выездных сотрудников —{" "}
            <Link className="pb-crm-inline" preload="intent" to="/uslugi/mobilnoe-prilozhenie">
              мобильное приложение
            </Link>{" "}
            с задачами на день.
          </p>
        </div>
      </div>
    </section>
  );
}

function CrmSteps() {
  const first = useAnswerEntrance<HTMLParagraphElement>();
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="crm-steps-title">
      <div className="grid gap-7 lg:grid-cols-[1fr_1.45fr] lg:gap-14">
        <div>
          <h2 id="crm-steps-title" className="pb-app-heading">
            Как создаём CRM под ваш бизнес
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
            Начинаем с одного реального заказа. Смотрим, кто его принимает, как он проходит через
            компанию и что должно произойти до оплаты.
          </p>
          <Link
            preload="intent"
            to="/blog/$slug"
            params={{ slug: "zapusk-zakaznoi-crm-po-etapam" }}
            className="pb-crm-link mt-3"
          >
            Как запустить заказную CRM по этапам <ArrowUpRight aria-hidden size={18} />
          </Link>
        </div>
        <div className="pb-app-steps">
          {CRM_STEPS.map(([title, text], i) => (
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

function CrmPrice() {
  const mobile = pic(mobileCost.url, SIZES.phone);
  return (
    <section className="container-pb pt-12 md:pt-20" aria-labelledby="crm-price-title">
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
          <h2 id="crm-price-title" className="pb-cost-title pb-app-heading">
            Сколько стоит разработка CRM
          </h2>
          <p className="pb-cost-price font-display whitespace-nowrap font-extrabold tracking-[-0.045em] text-primary first-letter:uppercase">
            {CRM_PRICE}
          </p>
          <p className="pb-crm-term mt-2 font-bold first-letter:uppercase">{CRM_TIME}</p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
            К этому сроку подготовим согласованную первую версию, если вовремя получим материалы и
            доступы. Сроки сложных интеграций и переноса данных определим отдельно.
          </p>
        </div>
        <div className="min-w-0 pb-app-price-body">
          <h3 className="text-xl font-bold md:text-2xl">Что будет в первой версии</h3>
          <ul className="mt-4 grid gap-2.5">
            {CRM_BASE.map((text) => (
              <li key={text} className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="mt-2 size-2 shrink-0 rounded-full bg-primary shadow-[0_0_10px_var(--lime)]"
                />
                {text}
              </li>
            ))}
          </ul>
          <h3 className="mt-6 text-xl font-bold md:text-2xl">Что влияет на цену</h3>
          <p className="mt-3 leading-relaxed text-ink-muted">
            Важно, откуда приходят заявки, сколько данных нужно перенести и как обрабатывать дубли.
            Подключения и перенос оценим отдельно с учётом сложности.
          </p>
          <p className="mt-4 leading-relaxed text-ink-muted">
            Передадим исходный код и обучим команду. В первый месяц исправляем ошибки и вносим
            небольшие правки.
          </p>
        </div>
        <RequestButton accent>Запросить расчёт CRM</RequestButton>
      </div>
    </section>
  );
}

function CrmQuestions() {
  const openBrief = useOpenBrief();
  return (
    <ServiceQuestions
      headingId="crm-faq-title"
      prefix="crm"
      title="Вопросы о разработке CRM"
      items={CRM_FAQ.map(({ q, a }) => ({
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
              return (
                <Link
                  className="pb-crm-inline"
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
function CrmPage() {
  return (
    <>
      <div id="top" className="bg-background">
        <Header tone="light" />
      </div>
      <main className="pb-mobile-service pb-crm-service">
        <CrmHero />
        <CrmPreview />
        <CrmAutomation />
        <CrmCase />
        <CrmScope />
        <CrmSteps />
        <CrmPrice />
        <CrmQuestions />
        <Contact
          fitTitle
          title="Что у вас до сих пор делается вручную?"
          text="Расскажите, на что сотрудники тратят время, где теряются заявки и какие отчёты приходится собирать по вечерам. Предложим, с чего начать автоматизацию."
          buttonLabel="Обсудить задачу"
        />
      </main>
      <Footer />
    </>
  );
}
