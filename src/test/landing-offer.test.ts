import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { LANDING_OFFER, LANDING_FAQ, landingAnswerText } from "@/components/pinkbyte/landing-data";
import { LANDING_PRODUCT, briefPreset, openQuizWith, getQuizQuestions, updateQuizAnswer, createQuizBrief, quizProgress, type QuizState } from "@/components/pinkbyte/brief-quiz-model";

type Head = { meta?: Record<string, string | undefined>[]; links?: Record<string, string | undefined>[]; scripts?: { children?: string }[] };
const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
const options = router.routesById["/uslugi/lending"].options as unknown as { head: () => Head };
const head = options.head();
const ld = (head.scripts ?? []).map((script) => JSON.parse(script.children ?? "{}") as Record<string, unknown>);
const meta = (key: string) => (head.meta ?? []).find((tag) => tag["property"] === key || tag["name"] === key)?.["content"];

describe("Landing page offer", () => {
  it("starts at 25 000 rubles", () => { expect(LANDING_OFFER.priceFrom).toBe(25000); });
  it("takes 5 working days with ready materials", () => { expect(LANDING_OFFER.workingDays).toBe(5); });
  it("hands over source code", () => { expect(LANDING_OFFER.sourceCodeIncluded).toBe(true); });

  it("uses the approved search title, description and canonical address", () => {
    expect((head.meta ?? []).find((tag) => tag["title"])?.["title"]).toBe("Разработка лендинга под ключ от 25 000 ₽ | Pink Byte");
    expect(meta("description")).toBe("Разработка лендинга под ключ от 25 000 ₽. Индивидуальный дизайн, форма заявки, аналитика и исходный код. Срок 5 рабочих дней при готовых материалах.");
    expect((head.links ?? []).find((link) => link["rel"] === "canonical")?.["href"]).toBe("https://pinkbyte.pro/uslugi/lending");
    expect(meta("og:url")).toBe("https://pinkbyte.pro/uslugi/lending");
    expect(meta("og:image")).toMatch(/^https:\/\/pinkbyte\.pro\/.+og-uslugi-lending\.jpg$/);
    expect(meta("twitter:image")).toBe(meta("og:image"));
    expect((head.meta ?? []).some((tag) => tag["name"] === "robots")).toBe(false);
  });

  it("marks 25 000 rubles as a minimum price of a service by the studio", () => {
    const service = ld.find((item) => item["@type"] === "Service") as { name: string; serviceType: string; url: string; provider: { "@id": string }; areaServed: { name: string }; offers: { price?: unknown; priceCurrency: string; priceSpecification: { minPrice: number; priceCurrency: string } } };
    expect(service.name).toBe("Разработка лендингов под ключ");
    expect(service.serviceType).toBe("Разработка лендингов");
    expect(service.url).toBe("https://pinkbyte.pro/uslugi/lending");
    expect(service.provider["@id"]).toBe("https://pinkbyte.pro/#organization");
    expect(service.areaServed.name).toBe("Россия");
    expect(service.offers.priceSpecification).toMatchObject({ minPrice: 25000, priceCurrency: "RUB" });
    expect(service.offers.price).toBeUndefined();
    expect(JSON.stringify(ld)).not.toMatch(/AggregateRating|Review/);
  });

  it("keeps the breadcrumb trail to two real pages", () => {
    const trail = ld.find((item) => item["@type"] === "BreadcrumbList") as { itemListElement: { item: string }[] };
    expect(trail.itemListElement.map((item) => item.item)).toEqual(["https://pinkbyte.pro/", "https://pinkbyte.pro/uslugi/lending"]);
  });

  it("puts the visible questions and answers into the FAQ markup word for word", () => {
    const faq = ld.find((item) => item["@type"] === "FAQPage") as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    expect(faq.mainEntity.map((item) => [item.name, item.acceptedAnswer.text])).toEqual(LANDING_FAQ.map((item) => [item.q, landingAnswerText(item.a)]));
    expect(LANDING_FAQ).toHaveLength(10);
  });

  it("promises no results and uses no long dashes in its copy", () => {
    const copy = JSON.stringify(LANDING_FAQ) + JSON.stringify(head);
    expect(copy).not.toMatch(/—|гарантир|топ-\d/i);
  });
});

describe("Landing brief", () => {
  const empty: QuizState = { step: 0, answers: [], preset: null };
  it("opens from the landing page with the landing chosen and one step fewer", () => {
    const preset = briefPreset("/uslugi/lending?utm_source=yandex".split("?")[0] ?? "");
    expect(preset).toEqual({ product: LANDING_PRODUCT, label: "лендинг", submit: "Запросить расчёт лендинга" });
    const state = openQuizWith(empty, preset);
    expect(state.step).toBe(1);
    expect(quizProgress(state.step, true)).toEqual({ current: 1, total: 6 });
    const questions = getQuizQuestions(state.answers);
    expect(questions[1]?.options).toEqual(["Оставить заявку", "Заказать товар", "Записаться на услугу", "Зарегистрироваться на мероприятие", "Узнать о новом продукте", "Пока не знаю", "Другое"]);
    expect(questions[3]?.options).toEqual(["Логотип и фирменный стиль", "Тексты", "Фотографии и видео", "Готовый дизайн", "Примеры понравившихся сайтов", "Нужна помощь с текстами или фотографиями", "Начинаем с нуля"]);
    expect(questions[4]?.options).toEqual(["В ближайшую неделю", "В течение месяца", "К определённой дате", "Пока изучаю варианты"]);
  });

  it("names the landing in the request and drops its answers when the service changes", () => {
    let answers = openQuizWith(empty, briefPreset("/uslugi/lending")).answers;
    answers = updateQuizAnswer(answers, 1, { selected: ["Записаться на услугу"], text: "" });
    answers = updateQuizAnswer(answers, 3, { selected: ["Тексты", "Готовый дизайн"], text: "" });
    expect(createQuizBrief(answers)).toContain("Продукт: Лендинг");
    const changed = updateQuizAnswer(answers, 0, { selected: ["CRM"], text: "" });
    expect(changed[1]?.selected).toEqual([]);
    expect(changed[3]?.selected).toEqual([]);
    expect(createQuizBrief(changed)).toContain("Продукт: CRM");
  });
});
