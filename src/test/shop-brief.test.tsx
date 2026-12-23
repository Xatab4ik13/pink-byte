import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BriefDialog from "@/components/pinkbyte/BriefDialog";
import { briefPreset, SHOP_PRODUCT } from "@/components/pinkbyte/brief-quiz-model";

const { send, reachGoal } = vi.hoisted(() => ({ send: vi.fn(), reachGoal: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => send }));
vi.mock("@/components/pinkbyte/brief-contact.functions", () => ({ submitBriefContact: vi.fn() }));
vi.mock("@/lib/metrika", () => ({ reachGoal }));

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Element.prototype.scrollTo = () => {};
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 0;
  });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

const preset = briefPreset("/uslugi/internet-magazin");
const submit = "Получить расчёт интернет-магазина";
const button = (name: string) => screen.getByRole("button", { name });
const click = (name: string) => fireEvent.click(button(name));
const options = () =>
  screen.getAllByRole("button", { pressed: false }).map((node) => node.textContent);
const change = (name: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } });
const noop = () => {};
const shop = (id: number, open = true) => (
  <BriefDialog open={open} onOpenChange={noop} visit={{ id, preset }} />
);

async function reachContacts() {
  click("Запустить интернет-магазин");
  await screen.findByRole("heading", { name: "Что продаёте и сколько товаров в каталоге?" });
  change("Товары и количество", "Лампы, 350 товаров, оплата картой");
  click("Далее");
  click("Фотографии товаров");
  click("1С");
  click("Далее");
  click("В ближайшие месяцы");
  fireEvent.click(await screen.findByRole("button", { name: "Нужна ваша оценка" }));
  await screen.findByRole("button", { name: submit });
  change("Имя", "Тест");
  change("Почта", "test@example.invalid");
  change(/Телефон/, "89990000000");
}

describe("shop brief", () => {
  it("uses the compact six-step flow, the shop catalogue and mutually exclusive starting options", () => {
    render(shop(1));
    expect(screen.getByRole("dialog")).toHaveAttribute("data-web-brief", "auto");
    expect(screen.getByText("Шаг 1 из 6")).toBeInTheDocument();
    expect(screen.getByText("Вы выбрали интернет-магазин")).toBeInTheDocument();
    expect(options()).toEqual([
      "Запустить интернет-магазин",
      "Обновить действующий магазин",
      "Перенести магазин на другую платформу",
      "Связать магазин с 1С или МойСклад",
      "Автоматизировать продажи",
      "Пока не знаю",
      "Другое",
    ]);
    click("Другое");
    expect(button("Далее")).toBeDisabled();
    change("Ваша задача", "Перенос каталога");
    click("Далее");
    expect(screen.getByText(/способы оплаты и доставки/)).toBeInTheDocument();
    change("Товары и количество", "  ");
    expect(button("Далее")).toBeDisabled();
    change("Товары и количество", "Мебель, 250 позиций");
    click("Далее");
    expect(options()).toEqual([
      "Фотографии товаров",
      "Описания товаров",
      "Таблица с товарами",
      "Действующий интернет-магазин",
      "1С",
      "МойСклад",
      "CRM",
      "Начинаем с нуля",
    ]);
    expect(button("Далее")).toBeDisabled();
    click("CRM");
    click("Начинаем с нуля");
    expect(button("CRM")).toHaveAttribute("aria-pressed", "false");
    click("МойСклад");
    expect(button("Начинаем с нуля")).toHaveAttribute("aria-pressed", "false");
    click("Назад");
    expect(screen.getByLabelText("Товары и количество")).toHaveValue("Мебель, 250 позиций");
    click("Назад");
    expect(screen.getByLabelText("Ваша задача")).toHaveValue("Перенос каталога");
    expect(send).not.toHaveBeenCalled();
  });

  it("restores fields only in memory on the same page, requires fresh consent and clears them after success", async () => {
    send.mockResolvedValueOnce({ id: "test" });
    const view = render(shop(1));
    await reachContacts();
    expect(screen.getByText("Шаг 6 из 6")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox"));
    expect(button(submit)).toBeEnabled();
    view.rerender(shop(1, false));
    view.rerender(shop(2));
    expect(screen.getByLabelText("Имя")).toHaveValue("Тест");
    expect(screen.getByLabelText("Почта")).toHaveValue("test@example.invalid");
    expect(screen.getByLabelText(/Телефон/)).toHaveValue("+7 (999) 000 00 00");
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    expect(button(submit)).toBeDisabled();
    fireEvent.submit(button(submit).closest("form")!);
    expect(send).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("checkbox"));
    click(submit);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Заявка отправлена"));
    expect(send).toHaveBeenCalledTimes(1);
    const { brief, consent } = send.mock.calls[0]![0].data;
    expect(brief).toContain(`Продукт: ${SHOP_PRODUCT}`);
    expect(brief).toContain("Бизнес: Лампы, 350 товаров, оплата картой");
    expect(brief).toContain("Материалы: Фотографии товаров · 1С");
    expect(consent).toBe(true);
    for (const goal of ["brief_start", "brief_contacts", "brief_submit"]) {
      expect(reachGoal.mock.calls.filter(([name]) => name === goal)).toHaveLength(1);
    }
    view.rerender(shop(2, false));
    view.rerender(shop(3));
    expect(screen.getByText("Шаг 1 из 6")).toBeInTheDocument();
    expect(screen.queryByDisplayValue("test@example.invalid")).toBeNull();
  });

  it("keeps a pending request locked when reopened and ignores its result on another service", async () => {
    let finish!: () => void;
    send.mockReturnValueOnce(
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
    );
    const view = render(shop(1));
    await reachContacts();
    fireEvent.click(screen.getByRole("checkbox"));
    click(submit);
    view.rerender(shop(1, false));
    view.rerender(shop(2));
    const busy = button("Отправляем…");
    expect(busy).toBeDisabled();
    fireEvent.submit(busy.closest("form")!);
    expect(send).toHaveBeenCalledTimes(1);
    view.rerender(
      <BriefDialog
        open
        onOpenChange={noop}
        visit={{ id: 3, preset: briefPreset("/uslugi/crm-sistema") }}
      />,
    );
    await act(async () => finish());
    expect(screen.getByText("Шаг 1 из 6")).toBeInTheDocument();
    expect(screen.queryByText("Заявка отправлена")).toBeNull();
    expect(screen.queryByDisplayValue("test@example.invalid")).toBeNull();
  });

  it("clears a contact draft on leaving the page and cannot carry it to a different service", async () => {
    const view = render(shop(1));
    await reachContacts();
    view.rerender(shop(1, false));
    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
    view.rerender(shop(2));
    expect(screen.getByLabelText("Почта")).toHaveValue("");
    change("Имя", "Тест");
    change("Почта", "shop@example.invalid");
    view.rerender(
      <BriefDialog
        open
        onOpenChange={noop}
        visit={{ id: 3, preset: briefPreset("/uslugi/crm-sistema") }}
      />,
    );
    expect(screen.getByText("Вы выбрали CRM-систему")).toBeInTheDocument();
    expect(screen.queryByDisplayValue("shop@example.invalid")).toBeNull();
    expect(send).not.toHaveBeenCalled();
  });
});
