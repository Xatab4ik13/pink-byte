import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BriefDialog from "@/components/pinkbyte/BriefDialog";
import {
  briefPreset,
  createQuizBrief,
  getQuizQuestions,
  isQuizComplete,
  openQuizWith,
  selectQuizOption,
  updateQuizAnswer,
  type QuizAnswer,
} from "@/components/pinkbyte/brief-quiz-model";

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

const preset = briefPreset("/uslugi/korporativny-sait");
const submit = "Запросить расчёт сайта";
const tasks = [
  "Получать заявки на услуги",
  "Показывать продукцию и принимать запросы цен",
  "Представить компанию партнёрам",
  "Показывать выполненные проекты",
  "Обновить существующий сайт",
  "Пока не знаю",
  "Другое",
];
const materials = [
  "Действующий сайт",
  "Логотип и фирменный стиль",
  "Описания услуг",
  "Тексты",
  "Фотографии",
  "Каталог продукции",
  "Примеры выполненных работ",
  "Техническое задание",
  "Нужна помощь с подготовкой",
];
const times = [
  "Как можно скорее",
  "В ближайший месяц",
  "В течение нескольких месяцев",
  "Пока изучаю варианты",
];
const visit = (id: number, open = true, page = preset) => (
  <BriefDialog open={open} onOpenChange={() => {}} visit={{ id, preset: page }} />
);
const button = (name: string) => screen.getByRole("button", { name });
const click = (name: string) => fireEvent.click(button(name));
const fill = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const heading = (name: string) => screen.findByRole("heading", { name });

async function toContacts() {
  click("Показывать выполненные проекты");
  await heading("Чем занимается компания и кто ваши клиенты?");
  fill("О вашем бизнесе", "Мебель на заказ");
  click("Далее");
  click("Фотографии");
  click("Нужна помощь с подготовкой");
  click("Далее");
  click("В ближайший месяц");
  await heading("Бюджет уже определён?");
  click("Нужна ваша оценка");
  await heading("Куда прислать расчёт сайта?");
}

describe("corporate website brief", () => {
  it("offers the corporate flow from the service, price panel and product picker", () => {
    expect(preset).toEqual({ product: "Сайт", label: "корпоративный сайт", submit });
    const start = openQuizWith({ answers: [], step: 0, preset: null }, preset);
    expect(start.step).toBe(1);
    const qs = getQuizQuestions(start.answers);
    expect(qs).toEqual(getQuizQuestions([{ selected: ["Сайт"], text: "" }]));
    expect(qs.slice(1).map((q) => q.question)).toEqual([
      "Для чего вам нужен сайт компании?",
      "Чем занимается компания и кто ваши клиенты?",
      "Какие материалы уже есть?",
      "Когда хотите запустить сайт?",
      "Бюджет уже определён?",
    ]);
    expect(qs[1]?.options).toEqual(tasks);
    expect(qs[2]?.hint).toContain("Работаем с частными покупателями и дизайнерами.");
    expect(qs[3]?.options).toEqual(materials);
    expect(qs[4]?.options).toEqual(times);
  });

  it("combines partial materials with help and drops only incompatible options after switching", () => {
    const a: QuizAnswer[] = [
      { selected: ["Сайт"], text: "" },
      { selected: ["Обновить существующий сайт"], text: "" },
      { selected: [], text: "Архитектурное бюро" },
      { selected: ["Тексты", "Нужна помощь с подготовкой"], text: "" },
      { selected: ["В ближайший месяц"], text: "" },
      { selected: ["Нужна ваша оценка"], text: "" },
    ];
    expect(isQuizComplete(a)).toBe(true);
    expect(createQuizBrief(a)).toContain("Материалы: Тексты · Нужна помощь с подготовкой");
    const landing = updateQuizAnswer(a, 0, { selected: ["Лендинг"], text: "" });
    expect(landing[1]?.selected).toEqual([]);
    expect(landing[3]?.selected).toEqual(["Тексты"]);
    expect(landing[4]?.selected).toEqual([]);
    expect(landing[5]).toEqual(a[5]);
    const due = updateQuizAnswer(landing, 4, {
      selected: ["К определённой дате"],
      text: "2099-09-01",
    });
    expect(updateQuizAnswer(due, 0, a[0]!)[4]?.selected).toEqual([]);
    expect(updateQuizAnswer(due, 0, a[0]!)[4]?.text).toBe("");
  });

  it("preserves custom answers on repeated taps and cancels obsolete automatic steps", async () => {
    render(visit(1));
    expect(screen.getByRole("dialog")).toHaveAttribute("data-web-brief", "auto");
    expect(screen.getByText("Шаг 1 из 6")).toBeInTheDocument();
    expect(reachGoal).not.toHaveBeenCalled();
    click("Получать заявки на услуги");
    click("Другое");
    expect(button("Далее")).toBeDisabled();
    fill("Ваша задача", "Найти дилеров");
    click("Другое");
    await new Promise((resolve) => setTimeout(resolve, 240));
    expect(screen.getByLabelText("Ваша задача")).toHaveValue("Найти дилеров");
    click("Далее");
    fill("О вашем бизнесе", "Производим мебель");
    click("Далее");
    click("Нужна помощь с подготовкой");
    click("Далее");
    click("В течение нескольких месяцев");
    await heading("Бюджет уже определён?");
    click("Да, укажу сумму");
    fill("Ориентир по бюджету", "40000");
    click("Да, укажу сумму");
    expect(screen.getByLabelText("Ориентир по бюджету")).toHaveValue("40000");
    expect(button("К контактам")).toBeEnabled();
    expect(
      selectQuizOption({ selected: ["Другое"], text: "Найти дилеров" }, "Пока не знаю", false).text,
    ).toBe("");
    expect(send).not.toHaveBeenCalled();
  });

  it("keeps contact fields in memory within this service and requires new consent on each visit", async () => {
    const view = render(visit(1));
    await toContacts();
    expect(screen.getByText("Шаг 6 из 6")).toBeInTheDocument();
    expect(screen.getByText(/предложим структуру сайта/)).toBeInTheDocument();
    fill("Имя", "Тест");
    fill("Почта", "test@example.invalid");
    fireEvent.click(screen.getByRole("checkbox"));
    expect(button(submit)).toBeEnabled();
    click("Назад");
    click("Нужна ваша оценка");
    await heading("Куда прислать расчёт сайта?");
    expect(screen.getByLabelText("Почта")).toHaveValue("test@example.invalid");
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    fireEvent.click(screen.getByRole("checkbox"));
    view.rerender(visit(1, false));
    view.rerender(visit(2));
    expect(screen.getByLabelText("Имя")).toHaveValue("Тест");
    expect(screen.getByLabelText("Почта")).toHaveValue("test@example.invalid");
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    expect(button(submit)).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox"));
    click("Изменить");
    click("Лендинг");
    await heading("Что посетитель должен сделать на странице?");
    click("Оставить заявку");
    await heading("Что вы предлагаете и кому?");
    click("Далее");
    click("Готовый дизайн");
    click("Далее");
    click("В ближайшую неделю");
    await heading("Бюджет уже определён?");
    click("Нужна ваша оценка");
    await heading("Куда прислать расчёт лендинга?");
    expect(screen.getByLabelText("Имя")).toHaveValue("");
    expect(screen.getByLabelText("Почта")).toHaveValue("");
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    expect(button("Запросить расчёт лендинга")).toBeDisabled();
    expect(send).not.toHaveBeenCalled();
  });

  it("uses the same contact label and existing request format from the general brief", async () => {
    send.mockResolvedValueOnce({ ok: true });
    render(visit(1, true, null));
    click("Сайт");
    await heading("Для чего вам нужен сайт компании?");
    await toContacts();
    expect(screen.getByText("Шаг 7 из 7")).toBeInTheDocument();
    fill("Имя", "Тест");
    fill("Почта", "test@example.invalid");
    fireEvent.click(screen.getByRole("checkbox"));
    click(submit);
    await screen.findByText("Спасибо! Мы получили ваши ответы и контакты.");
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0]?.[0].data.brief).toContain("Продукт: Сайт");
    expect(send.mock.calls[0]?.[0].data.brief).toContain(
      "Материалы: Фотографии · Нужна помощь с подготовкой",
    );
  });
});
