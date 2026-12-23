import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a>,
}));
vi.mock("@/components/pinkbyte/Hero", () => ({ Header: () => null }));
vi.mock("@/components/pinkbyte/Closing", () => ({ Contact: () => null, Footer: () => null }));
vi.mock("@/components/pinkbyte/brief-context", () => ({ useOpenBrief: () => () => {} }));

import { Route as Landing } from "@/routes/uslugi.lending";
import { Route as Aquarius } from "@/routes/portfolio_.aquarius";
import { Route as CityMebel } from "@/routes/portfolio_.citymebel";

const routes = join(process.cwd(), "src/routes");
const pages = readdirSync(routes).filter((name) => name.startsWith("uslugi.")).map((name) => ({ name, code: readFileSync(join(routes, name), "utf8") }));
const css = readFileSync(join(process.cwd(), "src/styles.css"), "utf8");

function page(route: { options: { component?: unknown } }) {
  const Page = route.options.component as React.ComponentType;
  const root = document.createElement("div");
  root.innerHTML = renderToStaticMarkup(<Page />);
  return root;
}

describe("landing page headings", () => {
  const root = page(Landing);
  it("keeps a space between the words of the H1", () => {
    expect(root.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim()).toBe("Разработка лендингов под ключ");
  });
  it("has no glued words in any heading", () => {
    for (const heading of root.querySelectorAll("h1, h2, h3")) expect(heading.textContent).not.toMatch(/[а-яё][А-ЯЁ]|[.,:][А-Яа-яЁё]/);
    expect(root.querySelector("#landing-included-title")?.textContent).toBe("Что входит в разработку лендинга");
  });
});

describe("service cost card on narrow phones", () => {
  const cards = pages.filter((item) => item.code.includes("pb-cost-title"));
  // Самая длинная цена («От 40 000 ₽») занимает 6,17 высоты шрифта; берём с запасом.
  const PRICE_EMS = 6.2;
  const rule = /\.pb-cost-price \{ font-size: clamp\(([\d.]+)rem, calc\(([\d.]+)vw - ([\d.]+)px\), ([\d.]+)rem\); \}/.exec(css);
  const size = (width: number) => {
    const [min, vw, px, max] = (rule ?? []).slice(1).map(Number) as [number, number, number, number];
    return Math.min(max * 16, Math.max(min * 16, (vw * width) / 100 - px));
  };

  it("covers every page that shows the card", () => {
    expect(cards.map((item) => item.name).sort()).toEqual(["uslugi.crm-sistema.tsx", "uslugi.internet-magazin.tsx", "uslugi.kontekstnaya-reklama.tsx", "uslugi.korporativny-sait.tsx", "uslugi.lending.tsx", "uslugi.mobilnoe-prilozhenie.tsx", "uslugi.veb-prilozheniya.tsx"]);
  });
  it.each(cards)("$name keeps the price on one line, scaled to the card, in cells that may shrink", ({ code }) => {
    const price = /<p className="([^"]*pb-cost-price[^"]*)"/.exec(code)?.[1] ?? "";
    expect(price).toContain("whitespace-nowrap");
    expect(code).toMatch(/<h2 id="[\w-]*price-title" className="[^"]*pb-cost-title/);
    expect(code.match(/className="min-w-0[ "]/g)?.length).toBeGreaterThanOrEqual(2);
  });
  it.each([320, 340, 350, 360, 375, 389])("the price fits inside the card padding at %i px", (width) => {
    expect(rule).not.toBeNull();
    // Поля страницы 20 px и поля карточки 24 px с каждой стороны.
    expect(size(width) * PRICE_EMS).toBeLessThanOrEqual(width - 88);
  });
  it("leaves the price at 48 px from 390 px", () => {
    expect(size(390)).toBe(48);
    expect(size(430)).toBe(48);
  });
});

describe("hero image preload", () => {
  // React сам ставит preload для картинки с fetchPriority="high"; второй в head() его дублирует.
  it.each(pages)("$name declares no second preload", ({ code }) => {
    expect(code).not.toContain('rel: "preload"');
    expect(code.match(/fetchPriority="high"/g)).toHaveLength(1);
  });
});

describe("Aquarius case", () => {
  it("links to the landing service once, inside the site description", () => {
    const links = [...page(Aquarius).querySelectorAll('a[href="/uslugi/lending"]')];
    expect(links).toHaveLength(1);
    expect(links[0]?.closest("p")?.textContent).toContain("Сайт собрали одной страницей");
  });
});

describe("CityMebel case", () => {
  it("keeps the corporate project and offers a shop only for ready-made furniture", () => {
    const root = page(CityMebel);
    expect(root.querySelector("dl")).toHaveTextContent("Корпоративный сайт");
    expect(root.querySelector('main a[href="/uslugi/korporativny-sait"]')).toBeTruthy();
    const shops = root.querySelectorAll('main a[href="/uslugi/internet-magazin"]');
    expect(shops).toHaveLength(1);
    expect(shops[0]?.closest("p")).toHaveTextContent("Если вы продаёте готовую мебель");
  });
});
