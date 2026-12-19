import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, params, children }: { to: string; params?: { slug?: string }; children: React.ReactNode }) => <a href={to.replace("$slug", params?.slug ?? "")}>{children}</a>,
}));
vi.mock("@/components/pinkbyte/Hero", () => ({ Header: () => null }));
vi.mock("@/components/pinkbyte/Closing", () => ({ Contact: ({ title }: { title: string }) => <h2>{title}</h2>, Footer: () => null }));
vi.mock("@/components/pinkbyte/brief-context", () => ({ useOpenBrief: () => () => {} }));

import { routeTree } from "@/routeTree.gen";
import { Route as MoyaBron } from "@/routes/portfolio_.moya-bron";
import { SERVICE_LINKS } from "@/components/pinkbyte/primitives";
import { WEBAPP_OFFER, WEBAPP_FAQ, webappAnswerText } from "@/components/pinkbyte/webapp-data";
import { WEBAPP_PRODUCT, briefPreset, openQuizWith, getQuizQuestions, updateQuizAnswer, selectQuizOption, canAdvanceQuiz, createQuizBrief, quizProgress, type QuizState } from "@/components/pinkbyte/brief-quiz-model";

const PATH = "/uslugi/veb-prilozheniya";
const URL = `https://pinkbyte.pro${PATH}`;
type Head = { meta?: Record<string, string | undefined>[]; links?: Record<string, string | undefined>[]; scripts?: { children?: string }[] };
const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
const options = router.routesById[PATH].options as unknown as { head: () => Head; component: React.ComponentType };
const head = options.head();
const ld = (head.scripts ?? []).map((script) => JSON.parse(script.children ?? "{}") as Record<string, unknown>);
const meta = (key: string) => (head.meta ?? []).find((tag) => tag["property"] === key || tag["name"] === key)?.["content"];
function page(Page: React.ComponentType) {
  const root = document.createElement("div");
  root.innerHTML = renderToStaticMarkup(<Page />);
  return root;
}
const root = page(options.component);

describe("Web application offer", () => {
  it("starts at 80 000 rubles", () => { expect(WEBAPP_OFFER.priceFrom).toBe(80000); });
  it("takes from 15 working days", () => { expect(WEBAPP_OFFER.workingDaysFrom).toBe(15); });
  it("shows the price and the term on the page", () => {
    expect(root.textContent).toContain("От 80\u00a0000 ₽");
    expect(root.textContent).toContain("От 15 рабочих дней");
  });

  it("uses the approved title, description and clean canonical address", () => {
    expect((head.meta ?? []).find((tag) => tag["title"])?.["title"]).toBe("Разработка веб-приложений на заказ от 80 000 ₽ | Pink Byte");
    expect(meta("description")).toBe("Разработка веб-приложений и онлайн-сервисов под ключ для бизнеса. Индивидуальный дизайн, серверная часть и запуск. От 80 000 ₽ и 15 рабочих дней.");
    const canonical = (head.links ?? []).filter((link) => link["rel"] === "canonical");
    expect(canonical.map((link) => link["href"])).toEqual([URL]);
    expect(meta("og:url")).toBe(URL);
    expect(meta("og:image")).toMatch(/^https:\/\/pinkbyte\.pro\/.+og-uslugi-veb-prilozheniya\.jpg$/);
    expect(meta("og:image:width")).toBe("1200");
    expect(meta("og:image:height")).toBe("630");
    expect(meta("og:image:alt")).toBeTruthy();
    expect(meta("twitter:image")).toBe(meta("og:image"));
    expect(meta("twitter:card")).toBe("summary_large_image");
    expect((head.meta ?? []).some((tag) => tag["name"] === "robots")).toBe(false);
    expect(JSON.stringify(head)).not.toContain("www.pinkbyte.pro");
  });

  it("marks 80 000 rubles as a minimum price of a service by the studio", () => {
    const service = ld.find((item) => item["@type"] === "Service") as { name: string; serviceType: string; url: string; provider: { "@id": string }; areaServed: { name: string }; offers: { price?: unknown; priceSpecification: { minPrice: number; priceCurrency: string } } };
    expect(service.name).toBe("Разработка веб-приложений на заказ");
    expect(service.serviceType).toBe("Разработка веб-приложений и веб-сервисов");
    expect(service.url).toBe(URL);
    expect(service.provider["@id"]).toBe("https://pinkbyte.pro/#organization");
    expect(service.areaServed.name).toBe("Россия");
    expect(service.offers.priceSpecification).toMatchObject({ minPrice: 80000, priceCurrency: "RUB" });
    expect(service.offers.price).toBeUndefined();
    expect(JSON.stringify(ld)).not.toMatch(/AggregateRating|Review/);
  });

  it("keeps the breadcrumb trail to two real pages", () => {
    const trail = ld.find((item) => item["@type"] === "BreadcrumbList") as { itemListElement: { item: string }[] };
    expect(trail.itemListElement.map((item) => item.item)).toEqual(["https://pinkbyte.pro/", URL]);
  });

  it("puts the eight visible questions and answers into the FAQ markup word for word", () => {
    const faq = ld.find((item) => item["@type"] === "FAQPage") as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    expect(faq.mainEntity.map((item) => [item.name, item.acceptedAnswer.text])).toEqual(WEBAPP_FAQ.map((item) => [item.q, webappAnswerText(item.a)]));
    expect(WEBAPP_FAQ).toHaveLength(8);
    for (const item of WEBAPP_FAQ) expect(root.textContent).toContain(webappAnswerText(item.a));
  });

  it("promises no results and keeps the one dash the owner asked for in the definition", () => {
    expect(webappAnswerText(WEBAPP_FAQ[0]?.a ?? [])).toMatch(/^Веб-приложение — это сервис, который работает в браузере на компьютере или смартфоне\./);
    expect((JSON.stringify(WEBAPP_FAQ) + JSON.stringify(head) + root.textContent).replaceAll("Веб-приложение — это сервис", "")).not.toMatch(/—|гарантир|топ-\d/i);
  });
});

describe("Web application page", () => {
  it("has one H1 with spaces between its words and no glued headings", () => {
    expect(root.querySelectorAll("h1")).toHaveLength(1);
    expect(root.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim()).toBe("Разработка веб-приложений на заказ");
    for (const heading of root.querySelectorAll("h1, h2, h3")) expect(heading.textContent).not.toMatch(/[а-яё][А-ЯЁ]|[.,:][А-Яа-яЁё]/);
    expect(root.querySelector("#webapp-included-title")?.textContent).toBe("Что входит в разработку веб-приложения");
    expect(root.querySelector("#webapp-kinds-title")?.textContent).toBe("Какие веб-приложения мы создаём");
  });
  it("links to the case, the related services and the article with real addresses", () => {
    const hrefs = [...root.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    for (const href of ["/portfolio/moya-bron", "https://moyabron.ru/", "/uslugi/crm-sistema", "/uslugi/mobilnoe-prilozhenie", "/blog/mobilnoe-prilozhenie-ili-sait"]) expect(hrefs).toContain(href);
  });
  it("loads only the first picture with high priority and reserves room for every picture", () => {
    const images = [...root.querySelectorAll("img")];
    expect(images.filter((img) => img.getAttribute("fetchpriority") === "high")).toHaveLength(1);
    expect(images.slice(1).every((img) => img.getAttribute("loading") === "lazy")).toBe(true);
    expect(images.every((img) => img.getAttribute("width") && img.getAttribute("height"))).toBe(true);
    expect(images.every((img) => img.getAttribute("src")?.endsWith(".webp"))).toBe(true);
  });
  it("stands between the corporate site and CRM in the service list", () => {
    expect(SERVICE_LINKS.map((item) => item.label)).toEqual(["Лендинг", "Интернет-магазин", "Корпоративный сайт", "Веб-приложение", "CRM-система", "Мобильное приложение", "Контекстная реклама"]);
  });
  it("is linked once from the Moya Bron case", () => {
    expect(page(MoyaBron.options.component as React.ComponentType).querySelectorAll(`a[href="${PATH}"]`)).toHaveLength(1);
  });
});

describe("Web application brief", () => {
  const empty: QuizState = { step: 0, answers: [], preset: null };
  it("opens from the page with the web application chosen and one step fewer", () => {
    const preset = briefPreset(`${PATH}/`);
    expect(preset).toEqual({ product: WEBAPP_PRODUCT, label: "веб-приложение", submit: "Получить расчёт веб-приложения" });
    const state = openQuizWith(empty, preset);
    expect(state.step).toBe(1);
    expect(quizProgress(state.step, true)).toEqual({ current: 1, total: 6 });
    const questions = getQuizQuestions(state.answers);
    expect(questions[1]?.options).toEqual(["Создать личный кабинет", "Разработать сервис бронирования", "Автоматизировать процессы компании", "Создать внутреннюю систему", "Запустить онлайн-сервис", "Разработать MVP", "Доработать существующий продукт", "Пока не знаю", "Другое"]);
    expect(questions[3]?.options).toEqual(["Техническое задание", "Готовый дизайн", "Прототип", "Описание процессов", "Примеры похожих сервисов", "Пока есть только идея"]);
  });
  it("is a product of its own, apart from the mobile app and CRM", () => {
    expect(getQuizQuestions([])[0]?.options).toEqual(expect.arrayContaining([WEBAPP_PRODUCT, "Приложение", "CRM"]));
    expect(briefPreset("/uslugi/mobilnoe-prilozhenie")?.product).toBe("Приложение");
    expect(briefPreset("/uslugi/crm-sistema")?.product).toBe("CRM");
  });
  it("treats «Пока есть только идея» as an answer that excludes the other materials", () => {
    let answer = selectQuizOption({ selected: [], text: "" }, "Прототип", true);
    answer = selectQuizOption(answer, "Готовый дизайн", true);
    expect(answer.selected).toEqual(["Прототип", "Готовый дизайн"]);
    answer = selectQuizOption(answer, "Пока есть только идея", true);
    expect(answer.selected).toEqual(["Пока есть только идея"]);
    const answers = updateQuizAnswer(openQuizWith(empty, briefPreset(PATH)).answers, 3, { selected: ["Пока есть только идея", "Прототип"], text: "" });
    expect(canAdvanceQuiz(3, answers)).toBe(false);
  });
  it("names the web application in the request and drops its answers when the service changes", () => {
    let answers = openQuizWith(empty, briefPreset(PATH)).answers;
    answers = updateQuizAnswer(answers, 1, { selected: ["Разработать MVP"], text: "" });
    answers = updateQuizAnswer(answers, 3, { selected: ["Прототип", "Описание процессов"], text: "" });
    const brief = createQuizBrief(answers);
    expect(brief).toContain("Продукт: Веб-приложение");
    expect(brief).toContain("Задача: Разработать MVP");
    expect(brief).toContain("Материалы: Прототип · Описание процессов");
    const changed = updateQuizAnswer(answers, 0, { selected: ["CRM"], text: "" });
    expect(changed[1]?.selected).toEqual([]);
    expect(changed[3]?.selected).toEqual([]);
  });
  it("does not carry the choice to another page", () => {
    const onPage = openQuizWith(empty, briefPreset(PATH));
    expect(openQuizWith(onPage, null).answers[0]?.selected ?? []).toEqual([]);
    expect(openQuizWith(onPage, briefPreset("/uslugi/lending")).answers[0]?.selected).toEqual(["Лендинг"]);
  });
});
