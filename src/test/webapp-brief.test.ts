import { describe, expect, it } from "vitest";
import {
  WEBAPP_PRODUCT, briefPreset, openQuizWith, getQuizQuestions, updateQuizAnswer,
  selectQuizOption, canAdvanceQuiz, createQuizBrief, quizProgress, isQuizComplete, type QuizState,
} from "@/components/pinkbyte/brief-quiz-model";

const PATH = "/uslugi/veb-prilozheniya";

describe("Web application brief", () => {
  const empty: QuizState = { step: 0, answers: [], preset: null };
  it("opens from the page with the web application chosen and one step fewer", () => {
    const preset = briefPreset(`${PATH}/`);
    expect(preset).toEqual({ product: WEBAPP_PRODUCT, label: "веб-приложение", submit: "Получить расчёт веб-приложения" });
    const state = openQuizWith(empty, preset);
    expect(state.step).toBe(1);
    expect(quizProgress(state.step, true)).toEqual({ current: 1, total: 6 });
    const questions = getQuizQuestions(state.answers);
    expect(questions[1]?.question).toBe("Что хотите разработать?");
    expect(questions[1]?.options).toEqual([
      "Личный кабинет для клиентов", "Сервис записи или бронирования",
      "Систему для сотрудников", "Калькулятор или конфигуратор",
      "Онлайн-платформу или SaaS", "Доработать существующий сервис", "Пока не знаю", "Другое",
    ]);
    expect(questions[2]?.hint).toBe("Например, сдаём фотостудии в аренду, продаём оборудование или организуем доставку.");
    expect(questions[3]?.question).toBe("Что у вас уже есть?");
    expect(questions[3]?.multiple).toBe(true);
    expect(questions[3]?.options).toEqual([
      "Пока есть только идея", "Техническое задание", "Дизайн или прототип", "Действующий сайт",
      "CRM или система учёта", "Таблицы с данными", "Существующее веб-приложение", "API для подключения",
    ]);
  });
  it("is a product of its own, apart from the mobile app and CRM", () => {
    expect(getQuizQuestions([])[0]?.options).toEqual(expect.arrayContaining([WEBAPP_PRODUCT, "Приложение", "CRM"]));
    expect(briefPreset("/uslugi/mobilnoe-prilozhenie")?.product).toBe("Приложение");
    expect(briefPreset("/uslugi/crm-sistema")?.product).toBe("CRM");
  });
  it("treats «Пока есть только идея» as an answer that excludes the other materials", () => {
    let answer = selectQuizOption({ selected: [], text: "" }, "Дизайн или прототип", true);
    answer = selectQuizOption(answer, "Техническое задание", true);
    expect(answer.selected).toEqual(["Дизайн или прототип", "Техническое задание"]);
    answer = selectQuizOption(answer, "Пока есть только идея", true);
    expect(answer.selected).toEqual(["Пока есть только идея"]);
    answer = selectQuizOption(answer, "API для подключения", true);
    expect(answer.selected).toEqual(["API для подключения"]);
    const answers = updateQuizAnswer(openQuizWith(empty, briefPreset(PATH)).answers, 3, { selected: ["Пока есть только идея", "Дизайн или прототип"], text: "" });
    expect(canAdvanceQuiz(3, answers)).toBe(false);
  });
  it("summarises the brief and keeps only compatible answers when the service changes", () => {
    let answers = openQuizWith(empty, briefPreset(PATH)).answers;
    answers = updateQuizAnswer(answers, 1, { selected: ["Сервис записи или бронирования"], text: "" });
    answers = updateQuizAnswer(answers, 2, { selected: [], text: "Фотостудия" });
    answers = updateQuizAnswer(answers, 3, { selected: ["Действующий сайт", "Таблицы с данными"], text: "" });
    answers = updateQuizAnswer(answers, 4, { selected: ["В ближайшие месяцы"], text: "" });
    answers = updateQuizAnswer(answers, 5, { selected: ["Нужна ваша оценка"], text: "" });
    expect(isQuizComplete(answers)).toBe(true);
    const brief = createQuizBrief(answers);
    expect(brief).toContain("Продукт: Веб-приложение");
    expect(brief).toContain("Задача: Сервис записи или бронирования");
    expect(brief).toContain("Материалы: Действующий сайт · Таблицы с данными");
    const changed = updateQuizAnswer(answers, 0, { selected: ["CRM"], text: "" });
    expect(changed[1]?.selected).toEqual([]);
    expect(changed[3]?.selected).toEqual([]);
    const site = updateQuizAnswer(answers, 0, { selected: ["Сайт"], text: "" });
    expect(site[3]?.selected).toEqual(["Действующий сайт"]);
    for (const step of [2, 4, 5]) expect(changed[step]).toEqual(answers[step]);
  });
  it("does not carry the choice to another page", () => {
    const onPage = openQuizWith(empty, briefPreset(PATH));
    expect(openQuizWith(onPage, null).answers[0]?.selected ?? []).toEqual([]);
    expect(openQuizWith(onPage, briefPreset("/uslugi/lending")).answers[0]?.selected).toEqual(["Лендинг"]);
  });
});
