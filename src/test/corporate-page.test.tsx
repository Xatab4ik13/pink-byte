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
const PATH = "/uslugi/korporativny-sait";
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

const normal = (value: string | null | undefined) => value?.replace(/\s+/g, " ").trim();
describe("Corporate website offer", () => {
  it("presents the same starting price and timeline in both places with explicit delivery conditions", () => {
    expect(normal(root.querySelector("h1")?.textContent)).toBe("Разработка корпоративных сайтов");
    for (const id of ["corporate-title", "corporate-price-title"]) {
      const copy = normal(root.querySelector('section[aria-labelledby="' + id + '"]')?.textContent);
      expect(copy).toMatch(/от 40 000 ₽/i);
      expect(copy).toContain("8 рабочих дней");
    }
    const price = normal(
      root.querySelector("#corporate-price-title")?.closest("section")?.textContent,
    );
    for (const phrase of [
      "пяти страниц",
      "подготовим сайт к запуску",
      "согласования",
      "Базовое SEO",
      "Метрика",
      "Вебмастер",
      "Google Search Console",
      "исходный код",
      "первый месяц",
      "сложные интеграции и продвижение",
      "Домен и хостинг оплачиваются отдельно",
    ]) {
      expect(price).toContain(phrase);
    }
    expect(
      normal(root.querySelector("#corporate-title")?.closest("section")?.textContent),
    ).toContain("5 страниц");
    expect(price).not.toMatch(/от пяти страниц|от 8 рабочих/i);
  });
  it("marks up one canonical service with a minimum rather than a fixed price", () => {
    expect(
      head.links?.filter((tag) => tag["rel"] === "canonical").map((tag) => tag["href"]),
    ).toEqual([URL]);
    expect(meta("og:url")).toBe(URL);
    expect(meta("og:image")).toBe(meta("twitter:image"));
    expect(normal(meta("description"))).toContain(
      "от 40 000 ₽. Пять страниц за 8 рабочих дней при готовых материалах.",
    );
    const service = ld.find((item) => item["@type"] === "Service");
    expect(service).toMatchObject({
      url: URL,
      offers: { priceSpecification: { minPrice: 40000, priceCurrency: "RUB" } },
    });
    expect(service?.["offers"]).not.toHaveProperty("price");
  });
  it("keeps all answers, including the brief button label, identical to structured data", () => {
    const faq = ld.find((item) => item["@type"] === "FAQPage")?.["mainEntity"] as {
      name: string;
      acceptedAnswer: { text: string };
    }[];
    const controls = root.querySelectorAll("#corporate-faq-title + div h3 button");
    expect(controls).toHaveLength(10);
    expect(faq).toHaveLength(10);
    controls.forEach((item, i) => {
      const panel = root.querySelector("#" + item.getAttribute("aria-controls"));
      expect(item.textContent).toBe(faq[i]?.name);
      expect(panel?.textContent).toBe(faq[i]?.acceptedAnswer.text);
      expect(panel?.hasAttribute("inert")).toBe(i !== 0);
    });
    expect(
      root.querySelector('#corporate-answer-0 button[aria-haspopup="dialog"]')?.textContent,
    ).toBe("брифе");
  });
  it("makes the cases, related services and guides accessible from the server HTML", () => {
    const hrefs = Array.from(root.querySelectorAll("a"), (a) => a.getAttribute("href"));
    expect(hrefs).toEqual(
      expect.arrayContaining([
        "#corporate-price-title",
        "/portfolio/konczentracziya",
        "/portfolio/citymebel",
        "/portfolio/chinar",
        "/portfolio/nikitsky-6",
        "/uslugi/lending",
        "/uslugi/crm-sistema",
        "/uslugi/veb-prilozheniya",
        "/uslugi/internet-magazin",
        "/blog/struktura-korporativnogo-saita",
        "/blog/redizain-saita-bez-poteri-seo",
      ]),
    );
    expect(root.querySelectorAll(".pb-app-steps details")).toHaveLength(6);
    expect(root.querySelectorAll(".pb-app-steps details[open]")).toHaveLength(1);
    expect(root.querySelectorAll('img[fetchpriority="high"]')).toHaveLength(1);
    expect(Array.from(root.querySelectorAll("#case h3"), (h) => h.textContent)).toEqual([
      "Главная страница",
      "Направления бизнеса",
      "Обращения клиентов",
    ]);
  });
});
