import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { Services } from "@/components/pinkbyte/Services";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, preload: _preload, ...rest }: { to: string; children: ReactNode; preload?: string }) => <a href={to} {...rest}>{children}</a>,
}));
const openBrief = vi.fn();
vi.mock("@/components/pinkbyte/brief-context", () => ({ useOpenBrief: () => openBrief }));

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
  // The device animation never finishes here: the copy and the link must not wait for it.
  Element.prototype.animate = (() => ({ finished: new Promise(() => {}), cancel() {} })) as unknown as Element["animate"];
  HTMLImageElement.prototype.decode = () => Promise.resolve();
});
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); });

const PAGES = [
  ["Интернет-магазин", "/uslugi/internet-magazin", "Интернет-магазин под ваш бизнес."],
  ["Корпоративный сайт", "/uslugi/korporativny-sait", "Ваш бизнес, понятно и убедительно."],
  ["CRM-система", "/uslugi/crm-sistema", "Ваши процессы. Одна система."],
  ["Мобильное приложение", "/uslugi/mobilnoe-prilozhenie", "Ваш сервис, всегда под рукой."],
  ["Веб-приложение", "/uslugi/veb-prilozheniya", "Разработка веб-приложений"],
] as const;
const link = () => screen.getByRole("link", { name: "Подробнее об услуге" }).getAttribute("href");
const tab = (name: string) => screen.getByRole("tab", { name });

describe("services on the home page", () => {
  it("points the link, heading and selected tab at the chosen service at once, in any order", async () => {
    render(<Services />);
    expect(link()).toBe("/uslugi/internet-magazin");
    const order = [3, 0, 4, 2, 1, 4, 3, 1, 0, 2, 0];
    for (const index of order) {
      const page = PAGES[index];
      if (!page) throw new Error("no page");
      fireEvent.click(tab(page[0]));
      expect(link()).toBe(page[1]);
      expect(screen.getByRole("heading", { name: page[2] })).toBeInTheDocument();
      expect(tab(page[0])).toHaveAttribute("aria-selected", "true");
      expect(screen.getAllByRole("tab", { selected: true })).toHaveLength(1);
    }
    // Still correct after the pending decode and animation steps have had their turn.
    await Promise.resolve();
    await Promise.resolve();
    expect(link()).toBe("/uslugi/internet-magazin");
  });

  it("updates the link at once when tabs are switched from the keyboard", () => {
    render(<Services />);
    fireEvent.keyDown(tab("Интернет-магазин"), { key: "ArrowRight" });
    expect(link()).toBe("/uslugi/korporativny-sait");
    fireEvent.keyDown(tab("Корпоративный сайт"), { key: "ArrowRight" });
    fireEvent.keyDown(tab("CRM-система"), { key: "ArrowRight" });
    expect(link()).toBe("/uslugi/mobilnoe-prilozhenie");
    fireEvent.keyDown(tab("Мобильное приложение"), { key: "ArrowRight" });
    expect(link()).toBe("/uslugi/veb-prilozheniya");
    expect(tab("Веб-приложение")).toHaveFocus();
    fireEvent.keyDown(tab("Веб-приложение"), { key: "ArrowRight" });
    expect(link()).toBe("/uslugi/internet-magazin");
    fireEvent.keyDown(tab("Интернет-магазин"), { key: "ArrowLeft" });
    expect(link()).toBe("/uslugi/veb-prilozheniya");
  });
  it("offers five services with the shop chosen first, each tab tied to its panel", () => {
    render(<Services />);
    expect(screen.getAllByRole("tab").map((item) => item.textContent)).toEqual(["Интернет-магазин", "Корпоративный сайт", "CRM-система", "Мобильное приложение", "Веб-приложение"]);
    expect(tab("Интернет-магазин")).toHaveAttribute("aria-selected", "true");
    fireEvent.click(tab("Веб-приложение"));
    expect(screen.getByRole("tabpanel")).toHaveAttribute("id", tab("Веб-приложение").getAttribute("aria-controls"));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Создаём личные кабинеты, сервисы бронирования и онлайн-платформы для бизнеса.");
  });
  it("opens the brief with the web application chosen only from its tab", () => {
    render(<Services />);
    fireEvent.click(screen.getByRole("button", { name: "Обсудить решение" }));
    expect(openBrief.mock.calls[0]?.[1]).toBeUndefined();
    fireEvent.click(tab("Веб-приложение"));
    fireEvent.click(screen.getByRole("button", { name: "Обсудить решение" }));
    expect(openBrief.mock.calls[1]?.[1]).toBe("/uslugi/veb-prilozheniya");
  });
  it("gives the inactive LUMA picture no priority and reuses the service page file", () => {
    render(<Services />);
    fireEvent.click(tab("Веб-приложение"));
    const image = [...document.querySelectorAll<HTMLImageElement>(".pb-device-motion img")].at(-1);
    expect(image?.getAttribute("src")).toContain("webapp-hero-luma");
    expect(image).not.toHaveAttribute("fetchpriority");
    expect(image).toHaveAttribute("width", "1536");
    expect(image).toHaveAttribute("height", "1024");
    expect(image?.getAttribute("srcset")).toMatch(/-768\.webp 768w/);
  });
  it("fetches only the visible device at first and the others once a tab is used", () => {
    render(<Services />);
    const fetched = () => [...document.querySelectorAll(".pb-device-motion img")].map((image) => (image.getAttribute("src") ? 1 : 0)).join("");
    expect(fetched()).toBe("10000");
    expect(document.querySelector(".pb-device-motion img")).toHaveAttribute("loading", "lazy");
    fireEvent.click(tab("CRM-система"));
    expect(fetched()).toBe("11111");
    expect(link()).toBe("/uslugi/crm-sistema");
  });
});
