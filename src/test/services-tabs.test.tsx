import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { readFileSync } from "node:fs";
import { Services } from "@/components/pinkbyte/Services";
import { EXTRA_SERVICES, SERVICES } from "@/components/pinkbyte/service-data";
import { ADS_PRODUCT, LANDING_PRODUCT, WEBAPP_PRODUCT, briefPreset } from "@/components/pinkbyte/brief-quiz-model";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, preload: _preload, ...rest }: { to: string; children: ReactNode; preload?: string }) => <a href={to} {...rest}>{children}</a>,
}));
const openBrief = vi.fn();
vi.mock("@/components/pinkbyte/brief-context", () => ({ useOpenBrief: () => openBrief }));

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
  // The device animation never finishes here: the copy and the link must not wait for it.
  Element.prototype.animate = (() => ({ finished: new Promise(() => {}), cancel() {} })) as unknown as Element["animate"];
  HTMLImageElement.prototype.decode = () => Promise.resolve();
});
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); });

/** Tab, address, heading, the description word for word, options, device file, product chosen in the brief. */
const PAGES = [
  ["Мобильное приложение", "/uslugi/mobilnoe-prilozhenie", "Для клиентов и сотрудников.", "Разрабатываем приложения для iOS и Android. Клиент сможет повторить прошлый заказ или перенести запись. Мастер на выезде откроет список задач и добавит фото к отчёту прямо с телефона.", ["iOS и Android", "UI/UX-дизайн", "Онлайн-оплата", "Push-уведомления", "Интеграции", "Публикация в магазинах"], "service-app-iphone", "Приложение"],
  ["Веб-приложение", "/uslugi/veb-prilozheniya", "Всё работает в браузере.", "В личный кабинет можно добавить расчёт стоимости, бронирование и оплату. А если сам сервис и есть ваш бизнес, предусмотрим регистрацию, тарифы и доступ по подписке.", ["Личные кабинеты", "Онлайн-сервисы", "SaaS-платформы", "Базы данных", "API", "Системы бронирования"], "webapp-hero-luma", WEBAPP_PRODUCT],
  ["Интернет-магазин", "/uslugi/internet-magazin", "Как выбирают ваши товары?", "В магазине обуви пригодится фильтр по размеру, а в магазине плитки — расчёт по площади. Разберёмся, что важно вашим покупателям, и спроектируем каталог, карточки товаров и корзину.", ["Каталог товаров", "Онлайн-оплата", "Доставка", "Личные кабинеты", "Управление остатками", "Интеграции"], "service-tablet-ipad", "Интернет-магазин"],
  ["CRM-система", "/uslugi/crm-sistema", "Кто что обещал клиенту?", "Даже если менеджер в отпуске, его коллега увидит, о какой цене договорились с клиентом и когда ему перезвонить. Настроим задачи, напоминания и отчёты по продажам.", ["Управление продажами", "Автоматизация", "Аналитика", "Задачи", "Права доступа", "Интеграции"], "service-crm-monitor", "CRM"],
  ["Корпоративный сайт", "/uslugi/korporativny-sait", "Сразу к нужной услуге.", "У компании может быть десять направлений, а клиенту нужно одно. Поможем ему найти нужную услугу, посмотреть похожие проекты и связаться с вами. Обновлять сайт вы сможете сами.", ["Структура сайта", "Авторский дизайн", "Копирайтинг", "SEO", "Панель управления", "Подключение CRM"], "macbook-lsystems", "Сайт"],
] as const;
const panel = () => within(screen.getByRole("tabpanel"));
const stage = () => within(screen.getByRole("tabpanel").closest(".pb-service-copy") as HTMLElement);
const link = () => stage().getByRole("link", { name: "Подробнее об услуге" }).getAttribute("href");
const tab = (name: string) => screen.getByRole("tab", { name });
const options = (scope: HTMLElement) => within(scope).getAllByRole("listitem").map((item) => item.textContent);
const lastPage = () => openBrief.mock.calls.at(-1)?.[1] as string;

describe("services on the home page", () => {
  it("opens on the mobile application with the phone as the only fetched device", () => {
    render(<Services />);
    expect(screen.getAllByRole("tab").map((item) => item.textContent)).toEqual(PAGES.map((page) => page[0]));
    expect(tab("Мобильное приложение")).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("link", { name: "интернет-магазине" })).toHaveAttribute("href", "/uslugi/internet-magazin");
    const layers = [...document.querySelectorAll<HTMLElement>(".pb-service-tablet")];
    expect(layers.map((layer) => layer.dataset["service"])).toEqual(["app", "webapp", "shop", "crm", "corporate"]);
    expect(layers.map((layer) => (layer.querySelector("img")?.getAttribute("src") ? 1 : 0)).join("")).toBe("10000");
    expect(layers[0]?.querySelector("img")?.getAttribute("src")).toContain("service-app-iphone");
    expect(layers[0]?.querySelector("img")).toHaveAttribute("loading", "lazy");
    expect(layers.map((layer) => layer.querySelector<HTMLElement>(".pb-device-motion")?.style.opacity).join("")).toBe("10000");
    expect(screen.getByRole("img", { name: /^Смартфон/ })).toBeInTheDocument();
  });

  it("keeps every tab with its own copy, options, address, device and brief, in any order", async () => {
    render(<Services />);
    const order = [3, 0, 4, 2, 1, 4, 3, 1, 0, 2, 0];
    for (const index of order) {
      const page = PAGES[index];
      if (!page) throw new Error("no page");
      fireEvent.click(tab(page[0]));
      expect(link()).toBe(page[1]);
      expect(panel().getByRole("heading", { level: 3, name: page[2] })).toBeInTheDocument();
      expect(screen.getByRole("tabpanel").querySelector("h3 + p")?.textContent).toBe(page[3]);
      expect(options(screen.getByRole("tabpanel"))).toEqual([...page[4]]);
      expect(tab(page[0])).toHaveAttribute("aria-selected", "true");
      expect(screen.getAllByRole("tab", { selected: true })).toHaveLength(1);
      expect(screen.getByRole("tabpanel")).toHaveAttribute("id", tab(page[0]).getAttribute("aria-controls"));
      const shown = document.querySelector<HTMLElement>('.pb-service-tablet[aria-hidden="false"]');
      expect(shown?.querySelector("img")?.getAttribute("src")).toContain(page[5]);
      // The brief follows the tab chosen last, never the one before it.
      fireEvent.click(stage().getByRole("button", { name: "Обсудить проект" }));
      expect(lastPage()).toBe(page[1]);
      expect(briefPreset(lastPage())?.product).toBe(page[6]);
    }
    // Still correct after the pending decode and animation steps have had their turn.
    await Promise.resolve();
    await Promise.resolve();
    expect(link()).toBe("/uslugi/mobilnoe-prilozhenie");
  });

  it("switches tabs from the keyboard and wraps around", () => {
    render(<Services />);
    fireEvent.keyDown(tab("Мобильное приложение"), { key: "ArrowRight" });
    expect(link()).toBe("/uslugi/veb-prilozheniya");
    expect(tab("Веб-приложение")).toHaveFocus();
    fireEvent.keyDown(tab("Веб-приложение"), { key: "ArrowRight" });
    fireEvent.keyDown(tab("Интернет-магазин"), { key: "ArrowRight" });
    expect(link()).toBe("/uslugi/crm-sistema");
    fireEvent.keyDown(tab("CRM-система"), { key: "ArrowRight" });
    fireEvent.keyDown(tab("Корпоративный сайт"), { key: "ArrowRight" });
    expect(link()).toBe("/uslugi/mobilnoe-prilozhenie");
    fireEvent.keyDown(tab("Мобильное приложение"), { key: "ArrowLeft" });
    expect(link()).toBe("/uslugi/korporativny-sait");
  });

  it("shows landing pages and advertising under any tab, each with its own address and brief", () => {
    render(<Services />);
    fireEvent.click(tab("CRM-система"));
    const landing = screen.getByRole("article", { name: "О чём спрашивают до покупки?" });
    const ads = screen.getByRole("article", { name: "Где вас ищут клиенты?" });
    expect(options(landing)).toEqual(["Прототипирование", "Копирайтинг", "Индивидуальный дизайн", "Формы заявок", "Аналитика"]);
    expect(options(ads)).toEqual(["Яндекс Директ", "Поисковые запросы", "География показов", "Объявления", "Яндекс Метрика", "Аналитика"]);
    expect(landing).toHaveTextContent("Наверняка ваши менеджеры уже знают эти вопросы наизусть. Возьмём их за основу страницы, расскажем о продукте, покажем условия и предложим посетителю оставить заявку или записаться на услугу.");
    expect(ads).toHaveTextContent("Если вы работаете только в трёх районах города, с них и начнём. Подберём поисковые запросы, подготовим объявления для Яндекс Директа и настроим аналитику, чтобы вы видели стоимость каждого обращения.");
    expect(within(landing).getByRole("link", { name: "Разработка лендинга под ключ" })).toHaveAttribute("href", "/uslugi/lending");
    expect(within(ads).getByRole("link", { name: "Подробнее об услуге" })).toHaveAttribute("href", "/uslugi/kontekstnaya-reklama");
    fireEvent.click(within(landing).getByRole("button", { name: "Обсудить проект" }));
    expect(briefPreset(lastPage())?.product).toBe(LANDING_PRODUCT);
    fireEvent.click(within(ads).getByRole("button", { name: "Обсудить рекламу" }));
    expect(briefPreset(lastPage())?.product).toBe(ADS_PRODUCT);
  });

  it("opens the general brief from the closing offer whatever tab is active", () => {
    render(<Services />);
    fireEvent.click(tab("Интернет-магазин"));
    const closing = screen.getByRole("heading", { level: 3, name: "А если нужно всё вместе?" }).parentElement as HTMLElement;
    expect([...closing.querySelectorAll("p")].map((item) => item.textContent)).toEqual([
      "Представьте, что клиент оформил заказ в интернет-магазине, а вечером перенёс доставку в веб-приложении. Менеджер уже видит новую дату в CRM. Звонить и предупреждать его об изменениях не придётся.",
      "Мы можем разработать все три продукта и связать их между собой. Можно начать с корпоративного сайта, а магазин и личный кабинет добавить позже.",
    ]);
    expect(within(closing).getByRole("link", { name: "корпоративного сайта" })).toHaveAttribute("href", "/uslugi/korporativny-sait");
    fireEvent.click(screen.getByRole("button", { name: "Обсудить задачу" }));
    expect(briefPreset(lastPage())).toBeNull();
  });

  it("links all seven services to pages that open a brief preset", () => {
    render(<Services />);
    const pages = [...SERVICES, ...EXTRA_SERVICES].map((item) => item.page);
    expect(new Set(pages).size).toBe(7);
    for (const page of pages) expect(briefPreset(page)).not.toBeNull();
    const heading = screen.getByRole("heading", { level: 2, name: "Что создадим для вас?" });
    expect(heading.nextElementSibling?.textContent).toBe("Можно прийти просто с идеей. Вместе разберёмся, что стоит запустить в первую очередь. Структуру, тексты и подготовку материалов тоже можем взять на себя.");
  });

  it("gives the inactive LUMA picture no priority and reuses the service page file", () => {
    render(<Services />);
    fireEvent.click(tab("Веб-приложение"));
    const image = document.querySelector<HTMLImageElement>('[data-service="webapp"] img');
    expect(image?.getAttribute("src")).toContain("webapp-hero-luma");
    expect(image).not.toHaveAttribute("fetchpriority");
    expect(image).toHaveAttribute("width", "1536");
    expect(image).toHaveAttribute("height", "1024");
    expect(image?.getAttribute("srcset")).toMatch(/-768\.webp 768w/);
  });

  it("fetches the other devices once a tab is used", () => {
    render(<Services />);
    fireEvent.click(tab("CRM-система"));
    expect([...document.querySelectorAll(".pb-device-motion img")].every((image) => image.getAttribute("src"))).toBe(true);
  });

  it("keeps all five panels in one cell so the tallest sets the height, with one shown and no controls inside", () => {
    render(<Services />);
    const panels = [...document.querySelectorAll<HTMLElement>(".pb-service-panels > .pb-service-text")];
    expect(panels.map((item) => item.id)).toEqual(SERVICES.map((item) => `service-panel-${item.id}`));
    for (const name of ["CRM-система", "Мобильное приложение", "Корпоративный сайт"]) {
      fireEvent.click(tab(name));
      expect(panels.filter((item) => item.dataset["active"] === "true")).toHaveLength(1);
      expect(panels.filter((item) => item.getAttribute("aria-hidden") === "false")).toHaveLength(1);
      expect(screen.getByRole("tabpanel")).toHaveAttribute("data-active", "true");
    }
    // Hidden panels hold text only: the single button and link live outside them.
    expect(document.querySelectorAll(".pb-service-panels a, .pb-service-panels button")).toHaveLength(0);
    expect(document.querySelectorAll(".pb-service-copy > button")).toHaveLength(1);
    expect(document.querySelectorAll(".pb-service-copy > a")).toHaveLength(1);
    expect(document.querySelectorAll(".pb-service-panels h3")).toHaveLength(5);
  });
});

describe("services layout rules", () => {
  const css = readFileSync("src/styles.css", "utf8");
  const block = (start: string) => {
    const from = css.indexOf(start);
    expect(from).toBeGreaterThan(-1);
    return css.slice(from, css.indexOf("\n}", from));
  };

  it("lets the phone-width device slot follow the render instead of a fixed 250px", () => {
    const phone = block("@media (max-width: 640px) {\n  .pb-services");
    const slot = /\.pb-service-device \{([^}]*)\}/.exec(phone)?.[1] ?? "";
    expect(slot).toMatch(/height: auto/);
    expect(slot).toMatch(/min-height: 250px/);
    expect(slot).toMatch(/aspect-ratio: 1280 \/ 879/);
    expect(slot).not.toMatch(/[^-]height: \d+px/);
    expect(slot).not.toMatch(/overflow/);
    // The renders keep the centred 560px cap from the wider rule, so nothing overrides it with a full-width copy.
    expect(phone).not.toMatch(/\.pb-service-duo \{ width: 100%/);
  });

  it("pins the landing and advertising buttons to one line on desktop only", () => {
    const desktop = block("@media (min-width: 901px) {\n  .pb-service-more > article");
    expect(desktop).toMatch(/\.pb-service-more > article \{ display: flex; flex-direction: column;/);
    expect(desktop).toMatch(/\.pb-service-more \.pb-service-actions \{ margin-top: auto;/);
  });

  it("stacks the panels in one grid cell and hides the inactive ones without removing their height", () => {
    expect(css).toMatch(/\.pb-service-text \{ grid-area: 1 \/ 1; min-width: 0; visibility: hidden; \}/);
    expect(css).toMatch(/\.pb-service-text\[data-active="true"\] \{ visibility: visible;/);
    expect(css).not.toMatch(/\.pb-service-text[^{]*\{[^}]*(line-clamp|overflow: hidden)/);
  });
});
