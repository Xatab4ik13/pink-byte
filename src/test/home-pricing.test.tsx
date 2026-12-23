import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BriefContext } from "@/components/pinkbyte/brief-context";
import { HomePricing } from "@/components/pinkbyte/HomePricing";

const OFFERS = [
  [
    "Мобильное приложение",
    "150 000",
    "/uslugi/mobilnoe-prilozhenie",
    "От 20 рабочих дней",
    /около 20 экранов/,
  ],
  [
    "Веб-приложение",
    "80 000",
    "/uslugi/veb-prilozheniya",
    "От 15 рабочих дней",
    /одним основным действием/,
  ],
  [
    "Интернет-магазин",
    "60 000",
    "/uslugi/internet-magazin",
    "10 рабочих дней при готовых фото и описаниях",
    /до 100 товаров/,
  ],
  ["CRM-система", "100 000", "/uslugi/crm-sistema", "От 15 рабочих дней", /этапы продаж/],
  [
    "Корпоративный сайт",
    "40 000",
    "/uslugi/korporativny-sait",
    "8 рабочих дней при готовых текстах и фото",
    /пять страниц с формами заявок/,
  ],
  [
    "Лендинг",
    "25 000",
    "/uslugi/lending",
    "5 рабочих дней при готовых текстах и фото",
    /форму заявки и аналитику/,
  ],
  [
    "Настройка Яндекс Директа",
    "20 000",
    "/uslugi/kontekstnaya-reklama",
    "От 5 рабочих дней",
    /14 дней корректировок входят в цену. Рекламный бюджет отдельно/,
  ],
] as const;

function renderPricing() {
  const openBrief = vi.fn();
  render(
    <BriefContext.Provider value={openBrief}>
      <HomePricing />
    </BriefContext.Provider>,
  );
  return openBrief;
}

describe("home page pricing", () => {
  it("links directly to the focusable list of services without counting the general brief", () => {
    renderPricing();
    const group = screen.getByRole("group", { name: "Выберите услугу" });
    const link = screen.getByRole("link", { name: "Все 7 услуг и цены" });
    expect(group.id).toBe("price-choices");
    expect(link).toHaveAttribute("href", `#${group.id}`);
    expect(group).toHaveAttribute("tabindex", "-1");
    expect(group.querySelectorAll("button[aria-pressed]")).toHaveLength(OFFERS.length);
  });

  it("selects the mobile app by default and shows one offer with its own price, terms and brief", () => {
    const openBrief = renderPricing();
    const section = screen.getByRole("region", { name: "Сколько стоит проект?" });
    expect(within(section).getByRole("heading", { level: 2 })).toHaveAttribute("id", "cost-title");
    const group = within(section).getByRole("group", { name: "Выберите услугу" });
    const choices = within(group);
    expect(choices.getAllByRole("button", { pressed: false })).toHaveLength(OFFERS.length - 1);

    OFFERS.forEach(([name, price, page, term, description], index) => {
      const label = new RegExp(`^${name},? от ${price} ₽$`.replaceAll(" ", "\\s+"));
      const choice = choices.getByRole("button", { name: label });
      if (index > 0) fireEvent.click(choice);
      expect(choices.getByRole("button", { pressed: true })).toBe(choice);
      const panel = within(screen.getByRole("article"));
      expect(panel.getByRole("heading", { level: 3 })).toHaveAccessibleName(name);
      expect(panel.getByText(/₽/)).toHaveTextContent(`${price} ₽`);
      expect(panel.getByText(term)).toBeVisible();
      expect(panel.getByText(description)).toHaveAttribute("aria-hidden", "false");
      fireEvent.click(screen.getByRole("button", { name: /^Запросить расчёт/ }));
      expect(openBrief).toHaveBeenNthCalledWith(
        index + 1,
        expect.objectContaining({ type: "click" }),
        page,
      );
    });
  });

  it("separates shop launch preparation from third-party approvals and extra work", () => {
    renderPricing();
    fireEvent.click(screen.getByRole("button", { name: /^Интернет-магазин/ }));
    const offer = within(screen.getByRole("article"));
    const scope = offer.getByText(/Подготовим магазин к запуску/);
    expect(scope).toHaveAttribute("aria-hidden", "false");
    expect(scope).toHaveTextContent("Загрузим до 100 товаров");
    expect(scope).toHaveTextContent(
      "Согласование с платёжными и другими сервисами в срок не входит",
    );
    fireEvent.click(screen.getByRole("button", { name: "Что влияет на цену?" }));
    const extras = offer.getByText(/Если товаров больше 100, загрузку остальных оценим отдельно/);
    expect(extras).toHaveAttribute("aria-hidden", "false");
    expect(extras).toHaveTextContent("Обновление цен из прайсов поставщиков согласуем заранее");
    expect(extras).toHaveTextContent("Домен и хостинг оплачивает заказчик");
  });

  it("switches between the scope and price factors and resets to the scope on selection", () => {
    renderPricing();
    const factors = () => screen.getByRole("button", { name: "Что влияет на цену?" });
    expect(factors()).not.toHaveAttribute("aria-pressed");
    fireEvent.click(factors());
    expect(screen.getByText(/Аккаунты разработчика оплачиваются отдельно/)).toHaveAttribute(
      "aria-hidden",
      "false",
    );
    expect(screen.getByText(/около 20 экранов/)).toHaveAttribute("aria-hidden", "true");
    const back = screen.getByRole("button", { name: "Вернуться к проекту" });
    expect(back).not.toHaveAttribute("aria-pressed");
    fireEvent.click(back);
    expect(screen.getByText(/около 20 экранов/)).toHaveAttribute("aria-hidden", "false");

    fireEvent.click(factors());
    fireEvent.click(screen.getByRole("button", { name: /^Лендинг/ }));
    expect(factors()).toBeVisible();
    const landing = within(screen.getByRole("article"));
    const scope = landing.getByText(/форму заявки и аналитику/);
    expect(scope).toHaveAttribute("aria-hidden", "false");
    expect(scope).toHaveTextContent("до 7 блоков с индивидуальным дизайном");
    expect(scope).toHaveTextContent(
      "При своевременных согласованиях лендинг будет готов к запуску",
    );
    fireEvent.click(factors());
    const extras = landing.getByText(/календарь записи/);
    expect(extras).toHaveAttribute("aria-hidden", "false");
    expect(extras).toHaveTextContent(/дополнительные блоки.*квиз, калькулятор, CRM.*отдельно/);
    expect(extras).toHaveTextContent("Домен и хостинг оплачивает заказчик");
  });

  it("opens the general brief for an undecided visitor regardless of the selected service", () => {
    const openBrief = renderPricing();
    fireEvent.click(screen.getByRole("button", { name: /^Интернет-магазин/ }));
    fireEvent.click(screen.getByRole("button", { name: /Пока выбираю\s+Обсудить идею/ }));
    expect(openBrief).toHaveBeenCalledTimes(1);
    expect(openBrief).toHaveBeenCalledWith(expect.objectContaining({ type: "click" }), "/");
  });
});
