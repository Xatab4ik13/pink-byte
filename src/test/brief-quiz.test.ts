import { describe, expect, it } from "vitest";
import { ADS_PRODUCT, briefPreset, canAdvanceQuiz, needsQuizNext, createQuizBrief, getQuizQuestions, isQuizComplete, openQuizWith, quizProgress, selectQuizOption, updateQuizAnswer, type QuizAnswer, type QuizState } from "../components/pinkbyte/brief-quiz-model";

const completed = (): QuizAnswer[] => [
  { selected: ["Сайт"], text: "" },
  { selected: ["Получать заявки на услуги"], text: "" },
  { selected: [], text: "Продаём мебель" },
  { selected: ["Логотип и фирменный стиль", "Тексты", "Фотографии"], text: "" },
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
    expect(getQuizQuestions(changed)[1]?.options).toContain("Наладить работу отдела продаж");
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

describe("brief opened from a service page", () => {
  const empty: QuizState = { step: 0, answers: [], preset: null };
  it.each([
    ["/uslugi/lending", "Лендинг"],
    ["/uslugi/korporativny-sait", "Сайт"],
    ["/uslugi/internet-magazin", "Интернет-магазин"],
    ["/uslugi/veb-prilozheniya", "Веб-приложение"],
    ["/uslugi/crm-sistema", "CRM"],
    ["/uslugi/mobilnoe-prilozhenie", "Приложение"],
    ["/uslugi/kontekstnaya-reklama", ADS_PRODUCT],
  ])("%s selects %s and skips the product question", (path, product) => {
    const preset = briefPreset(path);
    expect(preset?.product).toBe(product);
    const state = openQuizWith(empty, preset);
    expect(state.step).toBe(1);
    expect(state.answers[0]?.selected).toEqual([product]);
    expect(canAdvanceQuiz(0, state.answers)).toBe(true);
    expect(getQuizQuestions(state.answers)[1]?.options.length).toBeGreaterThan(2);
  });
  it("keeps the general brief unchanged on other pages", () => {
    for (const path of ["/", "/portfolio", "/kontakty", "/blog/mvp-mobilnogo-prilozheniya", "/portfolio/aquarius"]) expect(briefPreset(path)).toBeNull();
    expect(openQuizWith(empty, null)).toEqual(empty);
    expect(getQuizQuestions([])[0]?.options).toEqual(["Лендинг", "Сайт", "Интернет-магазин", "Веб-приложение", "Приложение", "CRM", "Контекстная реклама", "Пока не знаю"]);
  });
  it("does not carry a service choice to a general page, but keeps the other answers", () => {
    const onService = openQuizWith(empty, briefPreset("/uslugi/crm-sistema"));
    const answered = { ...onService, step: 3, answers: updateQuizAnswer(updateQuizAnswer(onService.answers, 1, { selected: ["Автоматизировать работу с заказами"], text: "" }), 2, { selected: [], text: "Клиника" }) };
    const general = openQuizWith(answered, null);
    expect(general.step).toBe(0);
    expect(general.preset).toBeNull();
    expect(general.answers[0]?.selected).toEqual([]);
    expect(general.answers[1]?.selected).toEqual([]);
    expect(general.answers[2]?.text).toBe("Клиника");
  });
  it("keeps the place when the same service page reopens and restarts tasks for another service", () => {
    const first = { ...openQuizWith(empty, briefPreset("/uslugi/crm-sistema")), step: 4 };
    expect(openQuizWith(first, briefPreset("/uslugi/crm-sistema")).step).toBe(4);
    const other = openQuizWith(first, briefPreset("/uslugi/internet-magazin"));
    expect(other.step).toBe(1);
    expect(other.answers[0]?.selected).toEqual(["Интернет-магазин"]);
  });
  it("keeps a product the visitor chose in the general brief", () => {
    const chosen = { step: 2, answers: [{ selected: ["Приложение"], text: "" }], preset: null };
    expect(openQuizWith(chosen, null)).toEqual(chosen);
  });
  it("counts the contact screen and leaves out a preset product", () => {
    expect(quizProgress(0, false)).toEqual({ current: 1, total: 7 });
    expect(quizProgress(6, false)).toEqual({ current: 7, total: 7 });
    expect(quizProgress(1, true)).toEqual({ current: 1, total: 6 });
    expect(quizProgress(6, true)).toEqual({ current: 6, total: 6 });
  });
  it("accepts the mobile app materials, keeps only compatible answers and rejects mixed starting states", () => {
    const answers = updateQuizAnswer(completed(), 0, { selected: ["Приложение"], text: "" });
    const question = getQuizQuestions(answers)[3]!;
    expect(question.multiple).toBe(true);
    expect(question.options).toEqual([
      "Пока есть только идея", "Описание функций или техническое задание", "Готовый дизайн или прототип",
      "Действующий сайт или интернет-магазин", "CRM или другая система учёта", "Приложение, которое нужно доработать",
    ]);
    expect(answers[3]?.selected).toEqual([]);
    answers[1] = { selected: ["Запустить новый сервис"], text: "" };
    answers[3] = { selected: ["Пока есть только идея", "Готовый дизайн или прототип"], text: "" };
    expect(canAdvanceQuiz(3, answers)).toBe(false);
    answers[3] = selectQuizOption(answers[3], "Пока есть только идея", true);
    expect(answers[3].selected).toEqual([]);
    answers[3] = { selected: ["CRM или другая система учёта", "Готовый дизайн или прототип"], text: "" };
    expect(isQuizComplete(answers)).toBe(true);
    expect(createQuizBrief(answers)).toContain("Материалы: CRM или другая система учёта · Готовый дизайн или прототип");
    const site = updateQuizAnswer(answers, 0, { selected: ["Сайт"], text: "" });
    expect(site[3]?.selected).toEqual([]);
    for (const step of [2, 4, 5]) expect(site[step]).toEqual(completed()[step]);
  });
  it("completes an advertising brief and drops materials other products do not offer", () => {
    let answers = openQuizWith(empty, briefPreset("/uslugi/kontekstnaya-reklama")).answers;
    answers = updateQuizAnswer(answers, 1, { selected: ["Запустить рекламу с нуля"], text: "" });
    answers = updateQuizAnswer(answers, 2, { selected: [], text: "Доставка цветов" });
    answers = updateQuizAnswer(answers, 3, { selected: ["Кабинет Яндекс Директа", "Действующий сайт"], text: "цветы.рф" });
    answers = updateQuizAnswer(answers, 4, { selected: ["Как можно скорее"], text: "" });
    answers = updateQuizAnswer(answers, 5, { selected: ["Нужна ваша рекомендация"], text: "" });
    expect(isQuizComplete(answers)).toBe(true);
    expect(createQuizBrief(answers)).toContain("Продукт: Контекстная реклама");
    expect(createQuizBrief(answers)).toContain("Бюджет: Нужна ваша рекомендация");
    expect(createQuizBrief(answers)).toContain("цветы.рф");
    const changed = updateQuizAnswer(answers, 0, { selected: ["Сайт"], text: "" });
    expect(changed[3]?.selected).toEqual(["Действующий сайт"]);
    expect(changed[3]?.text).toBe("");
    expect(changed[5]?.selected).toEqual([]);
    expect(createQuizBrief(changed)).not.toContain("цветы.рф");
    expect(getQuizQuestions(changed)[0]?.options).toContain(ADS_PRODUCT);
  });
  it("offers advertising in the general brief with its own tasks and materials", () => {
    const answers = updateQuizAnswer([], 0, { selected: [ADS_PRODUCT], text: "" });
    expect(canAdvanceQuiz(0, answers)).toBe(true);
    const questions = getQuizQuestions(answers);
    expect(questions[0]?.options.filter((option) => option === ADS_PRODUCT)).toHaveLength(1);
    expect(questions[0]?.options.at(-1)).toBe("Пока не знаю");
    expect(questions[1]?.options).toEqual(["Запустить рекламу с нуля", "Улучшить действующие кампании", "Снизить стоимость обращения", "Разобраться, почему нет заявок", "Другое"]);
    expect(questions[3]?.options).toEqual(["Действующий сайт", "Кабинет Яндекс Директа", "Яндекс Метрика", "Настроенные цели", "CRM", "Начинаем с нуля"]);
  });
  it("only keeps the optional public site address while its checkbox is on", () => {
    const ads = updateQuizAnswer([], 0, { selected: [ADS_PRODUCT], text: "" });
    const site = (text: string) => updateQuizAnswer(ads, 3, { selected: ["Действующий сайт"], text });
    for (const address of ["", "example.ru", "http://пример.рф/цены", "https://example.ru/path#section"]) {
      expect(canAdvanceQuiz(3, site(address))).toBe(true);
    }
    for (const address of ["???", "нет сайта", "ftp://example.ru", "javascript:void(0)", "https://name@example.ru", "https://"]) {
      expect(canAdvanceQuiz(3, site(address))).toBe(false);
      expect(createQuizBrief(site(address))).not.toContain(address);
    }
    const address = "https://example.ru/path?utm_source=test#section";
    const withMetric = selectQuizOption(site(address)[3]!, "Яндекс Метрика", true);
    expect(withMetric.text).toBe(address);
    const brief = createQuizBrief(updateQuizAnswer(ads, 3, withMetric));
    expect(brief).toContain("Материалы: Действующий сайт · Яндекс Метрика · https://example.ru/path");
    expect(brief).not.toContain("utm_source");
    expect(brief).not.toContain("#section");
    expect(selectQuizOption(withMetric, "Действующий сайт", true).text).toBe("");
    expect(selectQuizOption(withMetric, "Начинаем с нуля", true)).toEqual({ selected: ["Начинаем с нуля"], text: "" });
  });
  it("distinguishes monthly ad spend from project budgets and accepts only positive amounts", () => {
    const ads = updateQuizAnswer(completed(), 0, { selected: [ADS_PRODUCT], text: "" });
    expect(ads[5]?.selected).toEqual([]);
    const budget = (text: string) => updateQuizAnswer(ads, 5, { selected: ["Укажу сумму"], text });
    for (const raw of ["", "???", "0", "-100", "1e5", "00 ₽", "30 00", "30.59", "30 000 $"]) {
      expect(canAdvanceQuiz(5, budget(raw))).toBe(false);
    }
    for (const raw of ["30000", "30 000 ₽", "25 000", "10 000₽"]) {
      expect(canAdvanceQuiz(5, budget(raw))).toBe(true);
    }
    const answered = budget("30 000 ₽");
    expect(createQuizBrief(answered)).toContain("Бюджет: 30 000 ₽ в месяц");
    const site = updateQuizAnswer(answered, 0, { selected: ["Сайт"], text: "" });
    expect(site[5]).toEqual({ selected: [], text: "" });
    expect(createQuizBrief(site)).not.toContain("30 000");
  });
  it("keeps the answers another service still offers and clears only the rest", () => {
    let answers = updateQuizAnswer([], 0, { selected: ["Сайт"], text: "" });
    answers = updateQuizAnswer(answers, 1, { selected: ["Другое"], text: "Запись на приём" });
    answers = updateQuizAnswer(answers, 2, { selected: [], text: "Клиника" });
    answers = updateQuizAnswer(answers, 3, { selected: ["Действующий сайт", "ТЗ"], text: "" });
    answers = updateQuizAnswer(answers, 4, { selected: ["Как можно скорее"], text: "" });
    const ads = updateQuizAnswer(answers, 0, { selected: [ADS_PRODUCT], text: "" });
    expect(ads[1]).toEqual({ selected: ["Другое"], text: "Запись на приём" });
    expect(ads[2]?.text).toBe("Клиника");
    expect(ads[3]?.selected).toEqual(["Действующий сайт"]);
    expect(ads[4]?.selected).toEqual(["Как можно скорее"]);
    const shop = updateQuizAnswer(updateQuizAnswer(ads, 1, { selected: ["Снизить стоимость обращения"], text: "" }), 0, { selected: ["Интернет-магазин"], text: "" });
    expect(shop[1]?.selected).toEqual([]);
    expect(canAdvanceQuiz(1, shop)).toBe(false);
  });
  it("keeps a choice the visitor made instead of the page service when the brief reopens there", () => {
    const onCrm = openQuizWith(empty, briefPreset("/uslugi/crm-sistema"));
    // «Изменить» on the CRM page, then the visitor picks a site and answers further.
    const own = { step: 3, answers: updateQuizAnswer(onCrm.answers, 0, { selected: ["Сайт"], text: "" }), preset: null, changedOn: "CRM" };
    expect(openQuizWith(own, briefPreset("/uslugi/crm-sistema"))).toEqual(own);
    expect(openQuizWith(own, null).answers[0]?.selected).toEqual(["Сайт"]);
    const onShop = openQuizWith(own, briefPreset("/uslugi/internet-magazin"));
    expect(onShop.answers[0]?.selected).toEqual(["Интернет-магазин"]);
    expect(onShop.step).toBe(1);
    // Back on the CRM page after another service page, the page's own service applies again.
    expect(openQuizWith(onShop, briefPreset("/uslugi/crm-sistema")).answers[0]?.selected).toEqual(["CRM"]);
  });
  it("replaces a service chosen on one page with the service of the next page", () => {
    const onAds = openQuizWith(empty, briefPreset("/uslugi/kontekstnaya-reklama"));
    const onCrm = openQuizWith({ ...onAds, step: 3 }, briefPreset("/uslugi/crm-sistema"));
    expect(onCrm.answers[0]?.selected).toEqual(["CRM"]);
    expect(onCrm.step).toBe(1);
    expect(openQuizWith(onCrm, null).answers[0]?.selected).toEqual([]);
  });
});
