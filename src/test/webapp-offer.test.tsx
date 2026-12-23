import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    params,
    children,
  }: {
    to: string;
    params?: { slug?: string };
    children: React.ReactNode;
  }) => <a href={to.replace("$slug", params?.slug ?? "")}>{children}</a>,
}));
vi.mock("@/components/pinkbyte/Hero", () => ({ Header: () => null }));
vi.mock("@/components/pinkbyte/Closing", () => ({
  Contact: ({ title }: { title: string }) => <h2>{title}</h2>,
  Footer: () => null,
}));
vi.mock("@/components/pinkbyte/brief-context", () => ({ useOpenBrief: () => () => {} }));

import { routeTree } from "@/routeTree.gen";
import { Route as MoyaBron } from "@/routes/portfolio_.moya-bron";
import { SERVICE_LINKS } from "@/components/pinkbyte/primitives";
import { WEBAPP_OFFER, WEBAPP_FAQ, webappAnswerText } from "@/components/pinkbyte/webapp-data";

const PATH = "/uslugi/veb-prilozheniya";
const URL = `https://pinkbyte.pro${PATH}`;
type Head = {
  meta?: Record<string, string | undefined>[];
  links?: Record<string, string | undefined>[];
  scripts?: { children?: string }[];
};
const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
const options = router.routesById[PATH].options as unknown as {
  head: () => Head;
  component: React.ComponentType;
};
const head = options.head();
const ld = (head.scripts ?? []).map(
  (script) => JSON.parse(script.children ?? "{}") as Record<string, unknown>,
);
const meta = (key: string) =>
  (head.meta ?? []).find((tag) => tag["property"] === key || tag["name"] === key)?.["content"];
function page(Page: React.ComponentType) {
  const root = document.createElement("div");
  root.innerHTML = renderToStaticMarkup(<Page />);
  return root;
}
const root = page(options.component);

describe("Web application offer", () => {
  it("starts at 80 000 rubles", () => {
    expect(WEBAPP_OFFER.priceFrom).toBe(80000);
  });
  it("takes from 15 working days", () => {
    expect(WEBAPP_OFFER.workingDaysFrom).toBe(15);
  });
  it("shows the price and the term on the page", () => {
    expect(root.textContent).toContain("От 80\u00a0000 ₽");
    expect(root.textContent).toContain("От 15 рабочих дней");
  });

  it("uses the approved title, description and clean canonical address", () => {
    expect((head.meta ?? []).find((tag) => tag["title"])?.["title"]).toBe(
      "Разработка веб-приложений на заказ от 80 000 ₽ | Pink Byte",
    );
    expect(meta("description")).toBe(
      "Разработка веб-приложений под ключ от 80 000 ₽. Личные кабинеты, сервисы бронирования и онлайн-платформы. Первая версия от 15 рабочих дней. Pink Byte.",
    );
    const canonical = (head.links ?? []).filter((link) => link["rel"] === "canonical");
    expect(canonical.map((link) => link["href"])).toEqual([URL]);
    expect(meta("og:url")).toBe(URL);
    expect(meta("og:image")).toMatch(
      /^https:\/\/pinkbyte\.pro\/.+og-uslugi-veb-prilozheniya\.jpg$/,
    );
    expect(meta("og:image:width")).toBe("1200");
    expect(meta("og:image:height")).toBe("630");
    expect(meta("og:image:alt")).toBeTruthy();
    expect(meta("twitter:image")).toBe(meta("og:image"));
    expect(meta("twitter:card")).toBe("summary_large_image");
    expect((head.meta ?? []).some((tag) => tag["name"] === "robots")).toBe(false);
    expect(JSON.stringify(head)).not.toContain("www.pinkbyte.pro");
  });

  it("marks 80 000 rubles as a minimum price of a service by the studio", () => {
    const service = ld.find((item) => item["@type"] === "Service") as {
      name: string;
      serviceType: string;
      url: string;
      provider: { "@id": string };
      areaServed: { name: string };
      offers: { price?: unknown; priceSpecification: { minPrice: number; priceCurrency: string } };
    };
    expect(service.name).toBe("Разработка веб-приложений на заказ");
    expect(service.serviceType).toBe("Разработка веб-приложений и веб-сервисов");
    expect(service.url).toBe(URL);
    expect(service.provider["@id"]).toBe("https://pinkbyte.pro/#organization");
    expect(service.areaServed.name).toBe("Россия");
    expect(service.offers.priceSpecification).toMatchObject({
      minPrice: 80000,
      priceCurrency: "RUB",
    });
    expect(service.offers.price).toBeUndefined();
    expect(JSON.stringify(ld)).not.toMatch(/AggregateRating|Review/);
  });

  it("keeps the breadcrumb trail to two real pages", () => {
    const trail = ld.find((item) => item["@type"] === "BreadcrumbList") as {
      itemListElement: { item: string }[];
    };
    expect(trail.itemListElement.map((item) => item.item)).toEqual(["https://pinkbyte.pro/", URL]);
  });

  it("puts the ten visible questions and answers into the FAQ markup word for word", () => {
    const faq = ld.find((item) => item["@type"] === "FAQPage") as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };
    expect(faq.mainEntity.map((item) => [item.name, item.acceptedAnswer.text])).toEqual(
      WEBAPP_FAQ.map((item) => [item.q, webappAnswerText(item.a)]),
    );
    expect(WEBAPP_FAQ).toHaveLength(10);
    for (const item of WEBAPP_FAQ) expect(root.textContent).toContain(webappAnswerText(item.a));
  });

  it("promises no results and keeps the one dash the owner asked for in the definition", () => {
    expect(webappAnswerText(WEBAPP_FAQ[3]?.a ?? [])).toMatch(
      /^Веб-приложение — это сервис, который работает в браузере на компьютере или смартфоне\./,
    );
    expect(
      (JSON.stringify(WEBAPP_FAQ) + JSON.stringify(head) + root.textContent).replaceAll(
        "Веб-приложение — это сервис",
        "",
      ),
    ).not.toMatch(/—|гарантир|топ-\d/i);
  });
});

describe("Web application page", () => {
  it("has one H1 with spaces between its words and no glued headings", () => {
    expect(root.querySelectorAll("h1")).toHaveLength(1);
    expect(root.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim()).toBe(
      "Разработка веб-приложений на заказ",
    );
    for (const heading of root.querySelectorAll("h1, h2, h3"))
      expect(heading.textContent).not.toMatch(/[а-яё][А-ЯЁ]|[.,:][А-Яа-яЁё]/);
    expect(root.querySelector("#webapp-included-title")?.textContent).toBe(
      "Разработка веб-приложений под ключ",
    );
    expect(root.querySelector("#webapp-kinds-title")?.textContent).toBe(
      "Какие веб-приложения мы разрабатываем",
    );
  });
  it("keeps the offer, examples, process and entry points in reading order", () => {
    const blocks = Array.from(root.querySelectorAll("main section")).map((s) =>
      s.getAttribute("aria-labelledby"),
    );
    expect(blocks).toEqual([
      "webapp-title",
      "webapp-kinds-title",
      "webapp-case-title",
      "webapp-included-title",
      "webapp-steps-title",
      "webapp-price-title",
      "webapp-faq-title",
    ]);
    expect(root.querySelector('a[href="#webapp-price-title"]')).toBeTruthy();
    expect(root.querySelectorAll(".pb-web-kind")).toHaveLength(6);
    expect(root.querySelectorAll(".pb-app-steps details")).toHaveLength(5);
    expect(root.querySelectorAll('button[aria-haspopup="dialog"]')).toHaveLength(4);
    expect(root.querySelector(".pb-faq-brief")?.textContent).toEqual("брифе");
    for (const button of root.querySelectorAll("button[aria-controls]")) {
      expect(root.querySelector("#" + button.getAttribute("aria-controls"))).toBeTruthy();
    }
  });
  it("links to the case, the related services and the article with real addresses", () => {
    const hrefs = [...root.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    for (const href of [
      "/portfolio/moya-bron",
      "https://moyabron.ru/",
      "/uslugi/crm-sistema",
      "/uslugi/mobilnoe-prilozhenie",
      "/blog/mobilnoe-prilozhenie-ili-sait",
    ])
      expect(hrefs).toContain(href);
  });
  it("loads only the first picture with high priority and reserves room for every picture", () => {
    const images = [...root.querySelectorAll("img")];
    expect(images.filter((img) => img.getAttribute("fetchpriority") === "high")).toHaveLength(1);
    expect(images.slice(1).every((img) => img.getAttribute("loading") === "lazy")).toBe(true);
    expect(images.every((img) => img.getAttribute("width") && img.getAttribute("height"))).toBe(
      true,
    );
    expect(images.every((img) => img.getAttribute("src")?.endsWith(".webp"))).toBe(true);
  });
  it("stands between the corporate site and CRM in the service list", () => {
    expect(SERVICE_LINKS.map((item) => item.label)).toEqual([
      "Лендинг",
      "Интернет-магазин",
      "Корпоративный сайт",
      "Веб-приложение",
      "CRM-система",
      "Мобильное приложение",
      "Контекстная реклама",
    ]);
  });
  it("is linked once from the Moya Bron case", () => {
    expect(
      page(MoyaBron.options.component as React.ComponentType).querySelectorAll(`a[href="${PATH}"]`),
    ).toHaveLength(1);
  });
});
