import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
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

/** Tab, address, heading, first words of the description, options, device file, product chosen in the brief. */
const PAGES = [
  ["Мобильное приложение", "/uslugi/mobilnoe-prilozhenie", "Для клиентов и сотрудников.", "Клиенты могут оформлять заказы", ["iOS и Android", "UI/UX-дизайн", "Онлайн-оплата", "Push-уведомления", "Геолокация", "Интеграции"], "service-app-iphone", "Приложение"],
  ["Веб-приложение", "/uslugi/veb-prilozheniya", "Всё работает в браузере.", "Это может быть личный кабинет", ["Личные кабинеты", "Онлайн-сервисы", "SaaS-платформы", "Базы данных", "API", "Системы бронирования"], "webapp-hero-luma", WEBAPP_PRODUCT],
  ["Интернет-магазин", "/uslugi/internet-magazin", "От выбора товара до оплаты.", "Подберём фильтры под ваш ассортимент", ["Каталог товаров", "Онлайн-оплата", "Доставка", "Личные кабинеты", "Программы лояльности", "Интеграции"], "service-tablet-ipad", "Интернет-магазин"],
  ["CRM-система", "/uslugi/crm-sistema", "Кто что обещал клиенту?", "Автоматизируем распределение заявок", ["Управление продажами", "Автоматизация", "Аналитика", "Задачи", "Права доступа", "Интеграции"], "service-crm-monitor", "CRM"],
  ["Корпоративный сайт", "/uslugi/korporativny-sait", "Сразу к нужной услуге.", "У компании может быть десять направлений", ["Структура сайта", "Авторский дизайн", "Копирайтинг", "SEO", "Панель управления", "Подключение CRM"], "macbook-lsystems", "Сайт"],
] as const;
const panel = () => within(screen.getByRole("tabpanel"));
const stage = () => within(screen.getByRole("tabpanel").parentElement as HTMLElement);
const link = () => stage().getByRole("link", { name: "Подробнее об услуге" }).getAttribute("href");
const tab = (name: string) => screen.getByRole("tab", { name });
const options = (scope: HTMLElement) => within(scope).getAllByRole("listitem").map((item) => item.textContent);
const lastPage = () => openBrief.mock.calls.at(-1)?.[1] as string;

describe("services on the home page", () => {
  it("opens on the mobile application with the phone as the only fetched device", () => {
    render(<Services />);
    expect(screen.getAllByRole("tab").map((item) => item.textContent)).toEqual(PAGES.map((page) => page[0]));
    expect(tab("Мобильное приложение")).toHaveAttribute("aria-selected", "true");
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
      expect(screen.getByRole("tabpanel")).toHaveTextContent(page[3]);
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
    const landing = screen.getByRole("article", { name: "Одно предложение. Одна страница." });
    const ads = screen.getByRole("article", { name: "Вас уже ищут." });
    expect(options(landing)).toEqual(["Прототипирование", "Копирайтинг", "Индивидуальный дизайн", "Формы заявок", "Аналитика"]);
    expect(options(ads)).toEqual(["Яндекс Директ", "Поисковая реклама", "РСЯ", "Ретаргетинг", "Яндекс Метрика", "Аналитика"]);
    expect(within(landing).getByRole("link", { name: "Подробнее об услуге" })).toHaveAttribute("href", "/uslugi/lending");
    expect(within(ads).getByRole("link", { name: "Подробнее об услуге" })).toHaveAttribute("href", "/uslugi/kontekstnaya-reklama");
    fireEvent.click(within(landing).getByRole("button", { name: "Обсудить проект" }));
    expect(briefPreset(lastPage())?.product).toBe(LANDING_PRODUCT);
    fireEvent.click(within(ads).getByRole("button", { name: "Обсудить рекламу" }));
    expect(briefPreset(lastPage())?.product).toBe(ADS_PRODUCT);
  });

  it("opens the general brief from the closing offer whatever tab is active", () => {
    render(<Services />);
    fireEvent.click(tab("Интернет-магазин"));
    expect(screen.getByRole("heading", { level: 3, name: "А если нужно всё вместе?" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Обсудить задачу" }));
    expect(briefPreset(lastPage())).toBeNull();
  });

  it("links all seven services to pages that open a brief preset", () => {
    render(<Services />);
    const pages = [...SERVICES, ...EXTRA_SERVICES].map((item) => item.page);
    expect(new Set(pages).size).toBe(7);
    for (const page of pages) expect(briefPreset(page)).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Что создадим для вас?" })).toBeInTheDocument();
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
});
