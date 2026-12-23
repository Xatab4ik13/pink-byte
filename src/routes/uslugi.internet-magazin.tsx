import { pageUrl, shareImage, serviceLd, breadcrumbsLd, faqLd } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import heroDevices from "@/assets/shop-hero-devices.webp.asset.json";
import products from "@/assets/shop-products-panel-cropped.webp.asset.json";
import costPanel from "@/assets/shop-cost-panel.webp.asset.json";
import brionilux from "@/assets/shop-brionilux-case.webp.asset.json";
import mCatalog from "@/assets/shop-m-catalog.webp.asset.json";
import mCart from "@/assets/shop-m-cart.webp.asset.json";
import mForm from "@/assets/shop-m-form.webp.asset.json";
import mPrice from "@/assets/shop-m-price.webp.asset.json";
import { pic, SIZES } from "@/lib/responsive";

import doors from "@/assets/rusdoors/rusdoors-catalog.webp.asset.json";
import { ServiceQuestions } from "@/components/pinkbyte/ServiceQuestions";
import { useAnswerEntrance } from "@/components/pinkbyte/use-answer-entrance";
import { SHOP_OFFER } from "@/components/pinkbyte/shop-offer";
import {
  SHOP_PRICE,
  SHOP_TIME,
  PRODUCT_LIMIT,
  SHOP_INCLUDED,
  SHOP_STEPS,
  SHOP_PRICE_ITEMS,
  SHOP_HANDOVER,
  SHOP_FAQ,
  shopAnswerText,
} from "@/components/pinkbyte/shop-data";
import "@/components/pinkbyte/mobile-service.css";
import "@/components/pinkbyte/shop-service.css";

const TITLE = `Разработка интернет-магазина под ключ от ${SHOP_PRICE} | Pink Byte`;
const DESC = `Создадим интернет-магазин с индивидуальным дизайном, корзиной, оплатой и доставкой. Загрузим ${PRODUCT_LIMIT}. От ${SHOP_PRICE}, подготовка к запуску за ${SHOP_TIME} при готовых материалах.`;

export const Route = createFileRoute("/uslugi/internet-magazin")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: pageUrl("/uslugi/internet-magazin") },
      ...shareImage("/uslugi/internet-magazin"),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: pageUrl("/uslugi/internet-magazin") }],
    scripts: [
      serviceLd({
        name: "Разработка интернет-магазинов",
        description: DESC,
        serviceType: "Разработка интернет-магазина под ключ",
        priceFrom: SHOP_OFFER.priceFrom,
        path: "/uslugi/internet-magazin",
      }),
      faqLd(SHOP_FAQ.map(({ q, a }) => ({ q, a: shopAnswerText(a) }))),
      breadcrumbsLd([["Интернет-магазин", "/uslugi/internet-magazin"]]),
    ],
  }),
  component: ShopPage,
});

function ShopHero() {
  const openBrief = useOpenBrief();
  return (
    <section className="container-pb pt-3 md:pt-10" aria-labelledby="shop-title">
      <div className="pb-shop-intro grid gap-3 md:gap-8 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        <div className="min-w-0">
          <h1 id="shop-title" className="pb-service-title font-display font-extrabold">
            Разработка{" "}
            <span
              aria-hidden
              className="inline-block h-[0.12em] w-[0.9em] translate-y-[0.05em] rounded-full bg-primary align-middle"
            />
            <br />
            интернет-магазинов <span className="block">под ключ</span>
          </h1>
          <div className="pb-shop-rate mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-2 font-bold md:mt-6 md:gap-x-5">
            <span>От {SHOP_PRICE}</span>
            <span aria-hidden className="h-[1em] w-px bg-border" />
            <span>{SHOP_TIME}</span>
          </div>
          <p className="mt-2 max-w-lg text-sm text-muted-foreground md:text-base">
            Загрузим {PRODUCT_LIMIT} по вашим фото и описаниям. Срок одобрения внешними сервисами
            считаем отдельно.
          </p>
        </div>
        <div className="flex min-w-0 flex-col items-start lg:pt-2">
          <p className="order-last mt-5 leading-relaxed text-muted-foreground md:order-none md:mt-0 md:mb-6 md:text-lg">
            Подключим оплату и доставку. Покажем, как самостоятельно менять цены и обновлять
            остатки.
          </p>
          <Button
            onClick={openBrief}
            aria-haspopup="dialog"
            className={`${btn.paper} pb-shop-action`}
          >
            Запросить расчёт
          </Button>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            Для расчёта расскажите, что продаёте и сколько товаров в каталоге.
          </p>
          <a href="#price-title" className="pb-shop-link mt-2">
            Что входит в стоимость <span aria-hidden>↓</span>
          </a>
        </div>
      </div>
      <figure className="mt-8 md:mt-10">
        <img
          {...pic(heroDevices.url, SIZES.bleed)}
          width={1600}
          height={850}
          alt="Планшет и смартфон с демонстрационным каталогом мебели и оформлением заказа"
          fetchPriority="high"
          decoding="async"
          className="pb-shop-hero-devices mx-auto h-auto w-full max-w-[1200px]"
        />
      </figure>
    </section>
  );
}

const CASE_FEATURES = [
  [
    "Выбор цвета",
    "Варианты одной модели можно посмотреть прямо в каталоге.",
    mCatalog,
    691,
    1517,
    "Каталог и карточка товара Brionilux",
  ],
  [
    "Совместимость товаров",
    "В карточке показываем подходящие комплектующие. Покупатель может собрать комплект и проверить его в корзине.",
    mCart,
    800,
    374,
    "Корзина Brionilux с рамкой G Plast",
  ],
  [
    "Оформление без регистрации",
    "Покупатель оставляет контакты. Доставку и оплату уточняет менеджер.",
    mForm,
    800,
    220,
    "Форма контактных данных для оформления заказа",
  ],
] as const;

function ShopCase() {
  const openBrief = useOpenBrief();
  return (
    <section
      id="case"
      className="container-pb mt-12 scroll-mt-6 border-t border-border pt-10"
      aria-labelledby="case-title"
    >
      <div className="pb-app-heading-row">
        <h2 id="case-title" className="pb-app-heading">
          Как мы сделали интернет-магазин Brionilux
        </h2>
        <p>
          Покупатель выбрал выключатель. Цвет нравится, цена подходит. Осталось понять, какая рамка
          и накладка подойдут к механизму. Мы показали это прямо в карточке товара.
        </p>
      </div>
      <div className="mt-7 grid gap-6 md:grid-cols-3">
        {CASE_FEATURES.map(([label, description, asset, width, height, alt]) => (
          <figure key={label} className="border-t border-border pt-4">
            <figcaption>
              <h3 className="text-lg font-bold md:text-xl">{label}</h3>
              <p className="mt-2 text-muted-foreground">{description}</p>
            </figcaption>
            <img
              {...pic(asset.url, SIZES.phone)}
              width={width}
              height={height}
              loading="lazy"
              decoding="async"
              alt={alt}
              className="mx-auto mt-4 h-auto w-full max-w-md md:hidden"
            />
          </figure>
        ))}
      </div>
      <img
        {...pic(brionilux.url, SIZES.full)}
        width={1448}
        height={1024}
        loading="lazy"
        decoding="async"
        alt="Brionilux: каталог рамок, карточка товара, корзина и оформление заказа без регистрации"
        className="mt-8 hidden h-auto w-full md:block"
      />
      <div className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 md:justify-start">
        <Button
          onClick={openBrief}
          aria-haspopup="dialog"
          className={`${btn.paper} pb-shop-action`}
        >
          Обсудить похожий магазин
        </Button>
        <Link to="/portfolio/brionilux" preload="intent" className="pb-shop-link">
          Подробнее о проекте
        </Link>
        <a href="https://brionilux.ru/" target="_blank" rel="noreferrer" className="pb-shop-link">
          Перейти на сайт <ArrowUpRight aria-hidden size={18} />
        </a>
      </div>
    </section>
  );
}

function ShopScope() {
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="included-title">
      <div className="pb-app-heading-row">
        <h2 id="included-title" className="pb-app-heading">
          Что входит в разработку интернет-магазина
        </h2>
        <p>
          Пишем собственный код, без конструкторов.{" "}
          <Link
            className="pb-shop-link"
            preload="intent"
            to="/blog/$slug"
            params={{ slug: "struktura-internet-magazina" }}
          >
            Как устроен интернет-магазин
          </Link>
        </p>
      </div>
      <div className="mt-8 grid gap-7 lg:grid-cols-[0.9fr_1.1fr]">
        <ul>
          {SHOP_INCLUDED.map(([title, text]) => (
            <li key={title} className="border-b border-border py-4 first:pt-0 last:border-0">
              <h3 className="text-lg font-bold md:text-2xl">{title}</h3>
              <p className="mt-1 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
        <figure className="relative order-first lg:order-none lg:min-h-[36rem]">
          <img
            {...pic(products.url, SIZES.panel)}
            width={943}
            height={796}
            loading="lazy"
            decoding="async"
            alt="Объёмные стеклянные панели управления товарами"
            className="pb-shop-products-img h-auto w-full"
          />
        </figure>
      </div>
    </section>
  );
}

function ShopExtras() {
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="shop-extras-title">
      <div className="pb-app-heading-row">
        <h2 id="shop-extras-title" className="pb-app-heading">
          Что ещё можно подключить к интернет-магазину
        </h2>
        <p>
          Сначала проверим, как устроены ваши системы и какие данные они могут передать.
          Дополнительные функции оценим отдельно до начала работ.
        </p>
      </div>
      <ul className="pb-shop-extras mt-8 grid gap-x-10 md:grid-cols-2">
        <li>
          <h3>1С и прайсы поставщиков</h3>
          <p>
            Чтобы не менять тысячи цен вручную, настроим обновление каталога из вашей учётной
            системы или файлов поставщиков.
          </p>
        </li>
        <li>
          <h3>CRM и аналитика продаж</h3>
          <p>
            Передадим заказы в{" "}
            <Link preload="intent" to="/uslugi/crm-sistema">
              CRM
            </Link>
            . Настроим аналитику, чтобы вы видели, какие товары кладут в корзину и какие в итоге
            покупают. Для продвижения отдельных товаров можем настроить{" "}
            <Link preload="intent" to="/uslugi/kontekstnaya-reklama">
              рекламу в Яндекс Директе
            </Link>
            . Её стоимость рассчитаем отдельно.
          </p>
        </li>
        <li>
          <h3>Личный кабинет и оптовые цены</h3>
          <p>
            Если вы работаете с оптовиками, разработаем{" "}
            <Link preload="intent" to="/uslugi/veb-prilozheniya">
              кабинет дилера
            </Link>
            . Каждый партнёр увидит свои цены и сможет повторить прошлый заказ.
          </p>
        </li>
        <li>
          <h3>Программа лояльности и приложение</h3>
          <p>
            Покажем покупателям, сколько бонусов у них накопилось и как их потратить. Для регулярных
            заказов можем сделать{" "}
            <Link preload="intent" to="/uslugi/mobilnoe-prilozhenie">
              мобильное приложение
            </Link>
            .
          </p>
        </li>
      </ul>
      <div className="mt-8 grid items-center gap-6 rounded-3xl border border-border p-5 md:grid-cols-[1.2fr_1fr] md:gap-10 md:p-8">
        <img
          {...pic(doors.url, SIZES.half)}
          width={1440}
          height={956}
          loading="lazy"
          decoding="async"
          alt="Двери и варианты комплектации в каталоге RusDoors"
          className="h-auto w-full rounded-xl"
        />
        <div>
          <h3 className="font-display text-2xl font-bold md:text-4xl">Каталог RusDoors</h3>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            В одном каталоге собрали двери и фурнитуру десяти поставщиков. В карточке можно
            посмотреть размеры, покрытие и комплектацию.
          </p>
          <Link preload="intent" to="/portfolio/rusdoors" className="pb-shop-link mt-3">
            Посмотреть проект RusDoors <ArrowUpRight aria-hidden size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function ShopSteps() {
  const firstStep = useAnswerEntrance<HTMLParagraphElement>();
  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="shop-steps-title">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.45fr] lg:gap-14">
        <div>
          <h2 id="shop-steps-title" className="pb-app-heading">
            Как создаём интернет-магазин
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
            Для начала хватит нескольких примеров товаров. К наполнению каталога понадобятся готовые
            фотографии и описания.
          </p>
          <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">
            Продаёте одну модель и принимаете заказы по телефону? Для старта подойдёт{" "}
            <Link to="/uslugi/lending" preload="intent" className="pb-shop-inline">
              лендинг для одного товара
            </Link>
            .
          </p>
          <Link
            to="/blog/$slug"
            params={{ slug: "internet-magazin-konstruktor-ili-razrabotka" }}
            preload="intent"
            className="pb-shop-link mt-3"
          >
            Конструктор или разработка на заказ?
          </Link>
        </div>
        <div className="pb-app-steps">
          {SHOP_STEPS.map(([title, text], i) => (
            <details key={title} open={i === 0}>
              <summary>
                <span className="pb-app-index" aria-hidden>
                  0{i + 1}
                </span>
                {title}
                <span className="pb-faq-icon" aria-hidden>
                  <Plus />
                </span>
              </summary>
              <p ref={i === 0 ? firstStep : undefined}>{text}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function ShopPrice() {
  const openBrief = useOpenBrief();
  const mobile = pic(mPrice.url, SIZES.phone);
  return (
    <section className="container-pb pt-12 md:pt-20" aria-labelledby="price-title">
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
            {...pic(costPanel.url, SIZES.full)}
            width={1800}
            height={631}
            loading="lazy"
            decoding="async"
            alt=""
          />
        </picture>
        <div className="min-w-0 pb-app-price-lead">
          <h2 id="price-title" className="pb-cost-title pb-app-heading">
            Сколько стоит разработка интернет-магазина
          </h2>
          <p className="pb-cost-price font-display whitespace-nowrap font-extrabold tracking-[-0.045em] text-primary">
            От {SHOP_PRICE}
          </p>
          <p className="mt-2 text-xl font-bold sm:text-2xl">{SHOP_TIME}</p>
          <p className="mt-2 max-w-sm text-sm text-ink-muted">
            К этому сроку магазин будет готов к запуску, если у нас есть фотографии и описания
            товаров. Сроки одобрения платёжных и других внешних сервисов считаем отдельно.
          </p>
          <h3 className="mt-7 text-xl font-bold">Что передадим при запуске</h3>
          <p className="mt-3 leading-relaxed text-ink-muted">
            Отдадим исходный код и покажем, как обработать первый заказ, изменить цену и добавить
            новый товар. В первый месяц поможем с небольшими правками.
          </p>
        </div>
        <div className="min-w-0 pb-app-price-body">
          <h3 className="text-xl font-bold md:text-2xl">Что входит в стоимость</h3>
          <ul className="mt-5 grid gap-3">
            {[...SHOP_PRICE_ITEMS, ...SHOP_HANDOVER].map((item) => (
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
              Если товаров больше {SHOP_OFFER.includedProducts}, отдельно оценим загрузку остальных.
              На цену также влияют личные кабинеты, оптовые цены и автоматический обмен данными с
              1С.
            </p>
            <p className="mt-3 text-sm text-ink-muted">Домен и хостинг оплачиваются отдельно.</p>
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

function ShopQuestions() {
  const openBrief = useOpenBrief();
  return (
    <ServiceQuestions
      headingId="faq-title"
      title="Вопросы о создании интернет-магазина"
      prefix="shop"
      items={SHOP_FAQ.map(({ q, a }) => ({
        q,
        answer: (
          <p>
            {a.map((part) => {
              if (typeof part === "string") return part;
              if ("brief" in part)
                return (
                  <button
                    key={part.text}
                    type="button"
                    className="pb-shop-inline"
                    aria-haspopup="dialog"
                    onClick={openBrief}
                  >
                    {part.text}
                  </button>
                );
              if ("slug" in part)
                return (
                  <Link
                    className="pb-shop-inline"
                    key={part.text}
                    to="/blog/$slug"
                    params={{ slug: part.slug }}
                    preload="intent"
                  >
                    {part.text}
                  </Link>
                );
              return (
                <Link className="pb-shop-inline" key={part.text} to={part.to} preload="intent">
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

function ShopPage() {
  return (
    <>
      <div id="top" className="bg-background">
        <Header tone="light" />
      </div>
      <main className="pb-mobile-service pb-shop-service">
        <ShopHero />
        <ShopCase />
        <ShopScope />
        <ShopExtras />
        <ShopSteps />
        <ShopPrice />
        <ShopQuestions />
        <Contact
          fitTitle
          title="Что будете продавать?"
          text="Расскажите, сколько товаров в каталоге и как вы сейчас принимаете заказы. Предложим структуру магазина и рассчитаем стоимость разработки."
        />
      </main>
      <Footer />
    </>
  );
}
