import { useRef, useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import cost from "@/assets/studio-cost.webp.asset.json";
import costMobile from "@/assets/studio-cost-mobile.webp.asset.json";
import { Button } from "@/components/ui/button";
import { pic, srcSet } from "@/lib/responsive";
import { APP_OFFER } from "./app-data";
import { useOpenBrief } from "./brief-context";
import { CORPORATE_OFFER } from "./corporate-data";
import { CRM_OFFER } from "./crm-data";
import { DIRECT_OFFER, DIRECT_TERM } from "./direct-offer";
import { LANDING_OFFER } from "./landing-data";
import { btn } from "./primitives";
import { EXTRA_SERVICES, SERVICES } from "./service-data";
import { SHOP_OFFER } from "./shop-offer";
import { WEBAPP_OFFER } from "./webapp-data";

// Keep the order and brief presets in sync with the services above.
const directions = [...SERVICES, ...EXTRA_SERVICES];

const rubles = new Intl.NumberFormat("ru-RU");

const offers = {
  app: {
    short: "Приложение",
    price: APP_OFFER.priceFrom,
    timing: `От ${APP_OFFER.workingDaysFrom} рабочих дней`,
    delivery:
      "Разработаем приложение и подготовим его к публикации. В цену входят около 20 экранов, серверная часть и панель управления.",
    factor:
      "Если при повторе заказа нужно сверять цены и остатки, заложим в смету связь с магазином. Платформы согласуем заранее. Аккаунты разработчика оплачиваются отдельно.",
  },
  webapp: {
    short: "Веб-приложение",
    price: WEBAPP_OFFER.priceFrom,
    timing: `От ${WEBAPP_OFFER.workingDaysFrom} рабочих дней`,
    delivery:
      "Запустим первую версию с одним основным действием, например записью на приём. Включены интерфейс, база данных и панель администратора.",
    factor:
      "Если расписание уже ведётся в другой системе, выясним, как с ней обмениваться данными. Хостинг, онлайн-оплату и сложные интеграции посчитаем отдельно.",
  },
  shop: {
    short: "Интернет-магазин",
    price: SHOP_OFFER.priceFrom,
    timing: `${SHOP_OFFER.workingDays} рабочих дней при готовых фото и описаниях`,
    delivery: `Подготовим магазин к запуску. Загрузим до ${SHOP_OFFER.includedProducts} товаров, настроим корзину, оплату и доставку. Согласование с платёжными и другими сервисами в срок не входит.`,
    factor: `Если товаров больше ${SHOP_OFFER.includedProducts}, загрузку остальных оценим отдельно. Обновление цен из прайсов поставщиков согласуем заранее. Домен и хостинг оплачивает заказчик.`,
  },
  crm: {
    short: "CRM-система",
    price: CRM_OFFER.priceFrom,
    timing: `От ${CRM_OFFER.workingDaysFrom} рабочих дней`,
    delivery:
      "Соберём в одной системе клиентов, сделки, задачи и отчёты. Настроим этапы продаж и доступ для каждого сотрудника.",
    factor:
      "Выясним, где сейчас хранятся сделки. Для переноса из нескольких систем придётся сверить записи и убрать дубли. Учтём эту работу в смете.",
  },
  corporate: {
    short: "Сайт компании",
    price: CORPORATE_OFFER.priceFrom,
    timing: `${CORPORATE_OFFER.workingDays} рабочих дней при готовых текстах и фото`,
    delivery:
      "Подготовим к запуску пять страниц с формами заявок и панелью управления. Включены базовое SEO, Метрика, Вебмастер и Google Search Console.",
    factor:
      "Срок зависит от своевременных согласований. Дополнительные страницы, тексты, подбор фото, сложные интеграции и продвижение оценим отдельно. Домен и хостинг оплачивает заказчик.",
  },
  landing: {
    label: "Лендинг",
    short: "Лендинг",
    price: LANDING_OFFER.priceFrom,
    timing: `${LANDING_OFFER.workingDays} рабочих дней при готовых текстах и фото`,
    delivery: `Соберём до ${LANDING_OFFER.includedBlocks} блоков с индивидуальным дизайном, подключим форму заявки и аналитику. При своевременных согласованиях лендинг будет готов к запуску.`,
    factor:
      "Тексты, подбор фото, дополнительные блоки, календарь записи, квиз, калькулятор, CRM и другие интеграции оценим отдельно. Домен и хостинг оплачивает заказчик.",
  },
  ads: {
    label: "Настройка Яндекс Директа",
    short: "Яндекс Директ",
    price: DIRECT_OFFER.priceFrom,
    timing: DIRECT_TERM,
    delivery:
      `Запустим рекламу на поиске для одного направления в одном регионе. Первые ${DIRECT_OFFER.adjustmentDays} дней корректировок входят в цену. Рекламный бюджет отдельно.`,
    factor:
      "Срок подготовки считаем после получения материалов и доступов. Время модерации Яндекса в него не входит. Другие регионы, РСЯ и товарную рекламу оценим отдельно.",
  },
} as const;

const plans = directions.map((service) => {
  const offer = offers[service.id];
  return {
    ...offer,
    id: service.id,
    page: service.page,
    label: "label" in service ? service.label : offers[service.id].label,
    cost: `${rubles.format(offer.price)}\u00a0₽`,
  };
});

export function HomePricing() {
  const openBrief = useOpenBrief();
  const [activePage, setActivePage] = useState<(typeof directions)[number]["page"]>(
    SERVICES[0].page,
  );
  const [showFactors, setShowFactors] = useState(false);
  const details = useRef<HTMLDivElement>(null);

  return (
    <section id="prices" aria-labelledby="cost-title" className="container-pb pb-studio-cost">
      <div className="pb-studio-heading">
        <h2 id="cost-title" className="pb-studio-title">
          Сколько стоит <br />
          проект?
        </h2>
        <p>Выберите услугу. Покажем, что входит в&nbsp;цену и&nbsp;что считаем отдельно.</p>
        <a className="pb-price-jump" href="#price-choices">
          Все {plans.length} услуг и цены <ArrowDown size={18} aria-hidden="true" />
        </a>
      </div>
      <div className="pb-price-card">
        <picture className="pb-price-art">
          <source
            media="(max-width: 700px)"
            srcSet={srcSet(costMobile.url) ?? costMobile.url}
            sizes="(max-width: 459px) calc(100vw - 40px), 420px"
            width={820}
            height={1640}
          />
          <img
            {...pic(cost.url, "(min-width: 1280px) 1164px, 89vw")}
            width={1600}
            height={616}
            loading="lazy"
            decoding="async"
            alt="Слои проекта: интерфейс, функции и интеграции"
          />
        </picture>
        <div ref={details} className="pb-price-details">
          {/* All copies share one grid cell. Only the visible offer is announced.
              The largest text sets the height so neither the brief nor the picker moves. */}
          <div className="pb-price-panels" id="price-offer" aria-live="polite" aria-atomic="true">
            {plans.map((plan) => (
              <article
                key={plan.id}
                aria-hidden={plan.page !== activePage}
                className="pb-price-panel"
              >
                <h3>{plan.label}</h3>
                <p className="pb-price-sum">
                  <span>от</span> {plan.cost}
                </p>
                <p className="pb-price-term">{plan.timing}</p>
                <div className="pb-price-copy">
                  <p aria-hidden={showFactors}>{plan.delivery}</p>
                  <p aria-hidden={!showFactors}>{plan.factor}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="pb-price-actions">
            <Button
              type="button"
              className={`${btn.lime} h-auto`}
              onClick={(event) => openBrief(event, activePage)}
            >
              Запросить расчёт <ArrowUpRight aria-hidden="true" />
            </Button>
            <button
              type="button"
              aria-controls="price-offer"
              onClick={() => setShowFactors(!showFactors)}
            >
              {showFactors ? "Вернуться к проекту" : "Что влияет на цену?"}
            </button>
          </div>
        </div>
        <div
          id="price-choices"
          className="pb-price-choices"
          role="group"
          aria-label="Выберите услугу"
          tabIndex={-1}
        >
          {plans.map((plan) => (
            <button
              key={plan.id}
              type="button"
              aria-label={`${plan.label}, от ${plan.cost}`}
              aria-pressed={plan.page === activePage}
              aria-controls="price-offer"
              onClick={(event) => {
                setActivePage(plan.page);
                setShowFactors(false);
                // On a short screen the offer can be above the tapped choice.
                // Preserve keyboard focus and scroll only as far as needed.
                if (event.detail > 0) details.current?.scrollIntoView({ block: "nearest" });
              }}
            >
              {plan.short}
              <span>от {plan.cost}</span>
            </button>
          ))}
          <button type="button" onClick={(event) => openBrief(event, "/")}>
            Пока выбираю
            <span>
              Обсудить идею <ArrowUpRight aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
