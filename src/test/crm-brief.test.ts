import { describe, expect, it } from "vitest";
import {
  briefPreset,
  getQuizQuestions,
  canAdvanceQuiz,
  createQuizBrief,
  isQuizComplete,
  openQuizWith,
  quizProgress,
  selectQuizOption,
  updateQuizAnswer,
} from "@/components/pinkbyte/brief-quiz-model";

const preset = briefPreset("/uslugi/crm-sistema");
const start = () => openQuizWith({ step: 0, answers: [], preset: null }, preset);
describe("CRM brief", () => {
  it("uses the same CRM questions from the service, pricing and the general brief", () => {
    expect(preset).toEqual({
      product: "CRM",
      label: "CRM-систему",
      submit: "Запросить расчёт CRM",
    });
    const state = start();
    const qs = getQuizQuestions(state.answers);
    expect(state.step).toBe(1);
    expect(quizProgress(state.step, true)).toEqual({ current: 1, total: 6 });
    expect(getQuizQuestions([{ selected: ["CRM"], text: "" }])).toEqual(qs);
    expect(qs[1]?.question).toBe("Что хотите наладить в первую очередь?");
    expect(qs[1]?.options).toEqual([
      "Создать CRM с нуля",
      "Наладить работу отдела продаж",
      "Собирать заявки из разных каналов",
      "Автоматизировать работу с заказами",
      "Наладить отчётность",
      "Перенести данные из другой CRM",
      "Пока не знаю",
      "Другое",
    ]);
    expect(qs[2]?.question).toBe("Как вы сейчас работаете с клиентами и заказами?");
    expect(qs[2]?.hint).toContain("сколько человек участвует");
    expect(qs[2]?.example).toContain("Даты сверяем в общем чате.");
    expect(qs[3]?.question).toBe("Где сейчас ведёте клиентов и заказы?");
    expect(qs[3]?.options).toEqual([
      "Excel или Google Таблицы",
      "Битрикс24",
      "amoCRM",
      "Другая CRM",
      "1С или МойСклад",
      "Почта и мессенджеры",
      "Сайт и формы заявок",
      "Бумажные журналы",
      "Начинаем с нуля",
    ]);
  });
  it("excludes a blank start when data sources exist and keeps the submission contract", () => {
    const a = start().answers;
    a[1] = { selected: ["Другое"], text: "" };
    expect(canAdvanceQuiz(1, a)).toBe(false);
    a[1] = { selected: ["Пока не знаю"], text: "" };
    a[2] = { selected: [], text: "Записи в журнале" };
    a[3] = { selected: ["Начинаем с нуля", "amoCRM"], text: "" };
    expect(canAdvanceQuiz(3, a)).toBe(false);
    a[3] = selectQuizOption({ selected: ["Начинаем с нуля"], text: "" }, "Бумажные журналы", true);
    a[3] = selectQuizOption(a[3], "Почта и мессенджеры", true);
    expect(a[3].selected).toEqual(["Бумажные журналы", "Почта и мессенджеры"]);
    expect(selectQuizOption(a[3], "Начинаем с нуля", true).selected).toEqual(["Начинаем с нуля"]);
    a[4] = { selected: ["В ближайшие месяцы"], text: "" };
    a[5] = { selected: ["Нужна ваша оценка"], text: "" };
    expect(isQuizComplete(a)).toBe(true);
    expect(createQuizBrief(a)).toContain("Материалы: Бумажные журналы · Почта и мессенджеры");
    expect(updateQuizAnswer(a, 0, { selected: ["Сайт"], text: "" })[3]?.selected).toEqual([]);
  });
});
