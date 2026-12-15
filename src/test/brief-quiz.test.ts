import { describe, expect, it } from "vitest";
import { canAdvanceQuiz, needsQuizNext, createQuizBrief, getQuizQuestions, isQuizComplete, selectQuizOption, updateQuizAnswer, type QuizAnswer } from "../components/pinkbyte/brief-quiz-model";

const completed = (): QuizAnswer[] => [
  { selected: ["Сайт"], text: "" },
  { selected: ["Получать заявки"], text: "" },
  { selected: [], text: "Продаём мебель" },
  { selected: ["Логотип и стиль", "Тексты и фото"], text: "" },
  { selected: ["Пока изучаю варианты"], text: "" },
  { selected: ["Нужна ваша оценка"], text: "" },
];

describe("project quiz", () => {
  it("requires an answer before advancing", () => {
    expect(canAdvanceQuiz(0, [])).toBe(false);
    expect(canAdvanceQuiz(0, [{ selected: ["Пока не знаю"], text: "" }])).toBe(true);
  });
  it("requires a short business description", () => {
    const answers = completed();
    answers[2] = { selected: [], text: "   " };
    expect(canAdvanceQuiz(2, answers)).toBe(false);
    expect(canAdvanceQuiz(2, completed())).toBe(true);
  });
  it("requires a description of another task", () => {
    const answers = completed();
    answers[1] = { selected: ["Другое"], text: "" };
    expect(canAdvanceQuiz(1, answers)).toBe(false);
    answers[1].text = "Сервис записи";
    expect(canAdvanceQuiz(1, answers)).toBe(true);
  });
  it("allows multiple materials but makes starting from scratch exclusive", () => {
    let answer = selectQuizOption({ selected: ["Логотип и стиль"], text: "" }, "Тексты и фото", true);
    expect(answer.selected).toEqual(["Логотип и стиль", "Тексты и фото"]);
    answer = selectQuizOption(answer, "Начинаем с нуля", true);
    expect(answer.selected).toEqual(["Начинаем с нуля"]);
    expect(selectQuizOption(answer, "ТЗ", true).selected).toEqual(["ТЗ"]);
  });
  it("requires an amount only if the visitor chooses to provide it", () => {
    const answers = completed();
    expect(canAdvanceQuiz(5, answers)).toBe(true);
    answers[5] = { selected: ["Да, укажу сумму"], text: "" };
    expect(canAdvanceQuiz(5, answers)).toBe(false);
    answers[5].text = "150 000 ₽";
    expect(canAdvanceQuiz(5, answers)).toBe(true);
  });
  it("adapts tasks and clears only the dependent answer when product changes", () => {
    const answers = completed();
    const changed = updateQuizAnswer(answers, 0, { selected: ["CRM"], text: "" });
    expect(getQuizQuestions(changed)[1]?.options).toContain("Управлять клиентами и сделками");
    expect(changed[1]?.selected).toEqual([]);
    expect(changed[2]).toEqual(answers[2]);
    expect(changed[5]).toEqual(answers[5]);
    expect(isQuizComplete(changed)).toBe(false);
  });
  it("preserves answers when revisiting an unchanged product", () => {
    const answers = completed();
    expect(updateQuizAnswer(answers, 0, { selected: ["Сайт"], text: "" })[1]).toEqual(answers[1]);
  });
  it("completes only after all six valid answers and includes them in the submission", () => {
    expect(isQuizComplete(completed().slice(0, 5))).toBe(false);
    expect(isQuizComplete(completed())).toBe(true);
    const brief = createQuizBrief(completed());
    for (const answer of completed()) {
      for (const value of answer.selected) expect(brief).toContain(value);
      if (answer.text) expect(brief).toContain(answer.text);
    }
  });
  it("shows the next button only for several options or typed text", () => {
    const questions = getQuizQuestions(completed());
    const pick = (value: string) => ({ selected: [value], text: "" });
    expect(needsQuizNext(questions[0]!, 0, pick("Сайт"))).toBe(false);
    expect(needsQuizNext(questions[4]!, 4, pick("Как можно скорее"))).toBe(false);
    expect(needsQuizNext(questions[5]!, 5, pick("Нужна ваша оценка"))).toBe(false);
    expect(needsQuizNext(questions[1]!, 1, pick("Другое"))).toBe(true);
    expect(needsQuizNext(questions[2]!, 2, { selected: [], text: "" })).toBe(true);
    expect(needsQuizNext(questions[3]!, 3, { selected: [], text: "" })).toBe(true);
    expect(needsQuizNext(questions[5]!, 5, pick("Да, укажу сумму"))).toBe(true);
  });
});
