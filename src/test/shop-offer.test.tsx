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
const PATH = "/uslugi/internet-magazin";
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
describe("Shop offer", () => {
  it("uses the same scope in the hero and in the cost card", () => {
    expect(normal(root.querySelector("h1")?.textContent)).toBe(
      "Разработка интернет-магазинов под ключ",
    );
    for (const id of ["shop-title", "price-title"]) {
      const copy = normal(root.querySelector('section[aria-labelledby="' + id + '"]')?.textContent);
      expect(copy).toContain("От 60 000 ₽");
      expect(copy).toContain("10 рабочих дней");
      expect(copy).toContain("до 100 товаров");
      expect(copy).toMatch(/одобрени/);
      expect(copy).not.toMatch(/от 100 товаров/i);
    }
  });
  it("marks up one canonical service with a minimum rather than a fixed price", () => {
    expect(
      head.links?.filter((tag) => tag["rel"] === "canonical").map((tag) => tag["href"]),
    ).toEqual([URL]);
    expect(meta("og:url")).toBe(URL);
    expect(meta("og:image")).toBe(meta("twitter:image"));
    expect(normal(meta("description"))).toContain("до 100 товаров");
    const service = ld.find((item) => item["@type"] === "Service");
    expect(service).toMatchObject({
      url: URL,
      offers: { priceSpecification: { minPrice: 60000, priceCurrency: "RUB" } },
    });
    expect(service?.["offers"]).not.toHaveProperty("price");
  });
  it("keeps all answers, including the brief button label, identical to structured data", () => {
    const faq = ld.find((item) => item["@type"] === "FAQPage")?.["mainEntity"] as {
      name: string;
      acceptedAnswer: { text: string };
    }[];
    const controls = root.querySelectorAll("#faq-title + div h3 button");
    expect(controls).toHaveLength(10);
    expect(faq).toHaveLength(10);
    controls.forEach((item, i) => {
      const panel = root.querySelector("#" + item.getAttribute("aria-controls"));
      expect(item.textContent).toBe(faq[i]?.name);
      expect(panel?.textContent).toBe(faq[i]?.acceptedAnswer.text);
      expect(panel?.hasAttribute("inert")).toBe(i !== 0);
    });
    expect(root.querySelector('#shop-answer-0 button[aria-haspopup="dialog"]')?.textContent).toBe(
      "брифе",
    );
  });
  it("links to both relevant projects and three guides, and presents five steps", () => {
    const hrefs = Array.from(root.querySelectorAll("a"), (a) => a.getAttribute("href"));
    expect(hrefs).toEqual(
      expect.arrayContaining([
        "/portfolio/brionilux",
        "/portfolio/rusdoors",
        "/blog/struktura-internet-magazina",
        "/blog/integraciya-magazina-s-1c",
        "/blog/internet-magazin-konstruktor-ili-razrabotka",
      ]),
    );
    expect(root.querySelectorAll(".pb-app-steps details")).toHaveLength(5);
    expect(root.querySelectorAll(".pb-app-steps details[open]")).toHaveLength(1);
  });
});
