import type { ComponentType, ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { postBySlug } from "@/components/pinkbyte/blog-data";
import { Route as Home } from "@/routes/index";
import { Route as Ads } from "@/routes/uslugi.kontekstnaya-reklama";
import { Route as WebApp } from "@/routes/uslugi.veb-prilozheniya";
import { Route as Crm } from "@/routes/uslugi.crm-sistema";
import { Route as Shop } from "@/routes/uslugi.internet-magazin";
import { Route as Corporate } from "@/routes/uslugi.korporativny-sait";
import { Route as Aquarius } from "@/routes/portfolio_.aquarius";
import { Route as Chinar } from "@/routes/portfolio_.chinar";
import { Route as Rusdoors } from "@/routes/portfolio_.rusdoors";
import { Route as Article } from "@/routes/blog_.$slug";
import { Route as Portfolio } from "@/routes/portfolio";

vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children, preload }: { to: string; children: ReactNode; preload?: string }) => (
    <a href={to} data-preload={preload}>
      {children}
    </a>
  ),
  useNavigate: () => vi.fn(),
}));
vi.mock("@/components/pinkbyte/Hero", () => ({ Header: () => null, Hero: () => null }));
vi.mock("@/components/pinkbyte/Closing", () => ({ Contact: () => null, Footer: () => null }));
vi.mock("@/components/pinkbyte/brief-context", () => ({ useOpenBrief: () => vi.fn() }));

function renderPage(route: { options: { component?: unknown } }) {
  const Page = route.options.component as ComponentType;
  const root = document.createElement("div");
  root.innerHTML = renderToStaticMarkup(<Page />);
  return root;
}

describe("Web application links in server-rendered content", () => {
  it.each([
    ["Home", Home, "веб-приложении"],
    ["CRM", Crm, "личный кабинет"],
    ["Shop", Shop, "кабинет дилера"],
    ["Corporate", Corporate, "веб-приложение с личным кабинетом"],
    ["Aquarius", Aquarius, "веб-приложение"],
    ["CHINAR", Chinar, "веб-приложение"],
    ["RusDoors", Rusdoors, "личный кабинет"],
    ["CRM integrations", Article, "веб-приложении"],
  ] as const)(
    "%s links to the service without opening menus or switching tabs",
    (_, route, label) => {
      if (route === Article) {
        vi.spyOn(Article, "useLoaderData").mockReturnValue(
          postBySlug("integracii-crm-karta-dannyh")!,
        );
      }
      const root = renderPage(route);
      const links = [...root.querySelectorAll('main p a[href="/uslugi/veb-prilozheniya"]')];
      const link = links.find((item) => item.textContent === label);
      expect(link).toHaveAttribute("data-preload", "intent");
      expect(link?.closest('[hidden], [aria-hidden="true"]')).toBeNull();
    },
  );
});

describe("Landing page links in server-rendered content", () => {
  it.each([
    ["Home", Home, "Разработка лендинга под ключ"],
    ["Ads", Ads, "лендинг для Яндекс Директа"],
    ["Web apps", WebApp, "лендинг с калькулятором"],
    ["Shop", Shop, "лендинг для одного товара"],
    ["Site structure", Article, "Когда достаточно лендинга"],
  ] as const)("%s offers a direct link outside collapsible content", (_, route, label) => {
    if (route === Article) {
      vi.spyOn(Article, "useLoaderData").mockReturnValue(
        postBySlug("struktura-korporativnogo-saita")!,
      );
    }
    const root = renderPage(route);
    const link = root.querySelector('main a[href="/uslugi/lending"]');
    expect(link).toHaveTextContent(label);
    expect(link).toHaveAttribute("data-preload", "intent");
    expect(
      link?.closest('[hidden], [aria-hidden="true"], .hidden, details:not([open])'),
    ).toBeNull();
  });
});

describe("Web application portfolio", () => {
  function portfolio(filter: string) {
    vi.spyOn(Portfolio, "useSearch").mockReturnValue({ filter });
    vi.spyOn(Portfolio, "useNavigate").mockReturnValue(vi.fn());
    return renderPage(Portfolio);
  }

  it("shows the booking case under the dedicated filter, with both platform tags", () => {
    const root = portfolio("webapp");
    expect(root.querySelector('[role="tab"][aria-selected="true"]')).toHaveTextContent(
      "Веб-приложения",
    );
    expect(root.querySelectorAll("article")).toHaveLength(1);
    expect(root.querySelector('article a[href="/portfolio/moya-bron"]')).toBeTruthy();
    expect(root.querySelector("article")).toHaveTextContent("Мобильное приложение");
    expect(root.querySelector("article")).toHaveTextContent("Веб-приложение");
  });

  it.each(["all", "app"])("keeps a single booking case under %s", (filter) => {
    expect(
      portfolio(filter).querySelectorAll('article a[href="/portfolio/moya-bron"]'),
    ).toHaveLength(1);
  });
});
