import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Route } from "@/routes/uslugi.kontekstnaya-reklama";
import { DIRECT_FAQ } from "@/components/pinkbyte/direct-data";

vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    params,
    children,
  }: {
    to: string;
    params?: { slug: string };
    children: React.ReactNode;
  }) => <a href={to.replace("$slug", params?.slug ?? "")}>{children}</a>,
}));
vi.mock("@/components/pinkbyte/Hero", () => ({ Header: () => null }));
vi.mock("@/components/pinkbyte/Closing", () => ({
  Contact: ({ title, buttonLabel }: { title: string; buttonLabel: string }) => (
    <section>
      <h2>{title}</h2>
      <button>{buttonLabel}</button>
    </section>
  ),
  Footer: () => null,
}));
vi.mock("@/components/pinkbyte/brief-context", () => ({ useOpenBrief: () => () => {} }));

const Page = Route.options.component as React.ComponentType;
const root = document.createElement("div");
root.innerHTML = renderToStaticMarkup(<Page />);
const section = (id: string) => root.querySelector("#ctx-" + id)!.closest("section")!;
const text = (id: string) => section(id).textContent!.replace(/\s+/g, " ");

describe("Контекстная реклама", () => {
  it("называет услугу и бюджет до брифа", () => {
    expect(root.querySelectorAll("h1")).toHaveLength(1);
    expect(root.querySelector("h1")?.textContent?.trim()).toBe("Настройка Яндекс Директа");
    expect(text("title")).toContain("От 20 000 ₽");
    expect(text("title")).toContain("Рекламный бюджет отдельно");
    expect(section("title").querySelector('a[href="#case"]')).toBeTruthy();
    expect(section("case-title").id).toBe("case");
    expect(root.querySelector("main > section:last-child button")?.textContent).toBe(
      "Запросить расчёт рекламы",
    );
  });
  it("разделяет настройку, ежемесячное ведение, бюджет и аудит", () => {
    const offer = text("price-title");
    for (const item of [
      "Одно направление, один регион",
      "От 20 000 ₽",
      "От 5 рабочих дней",
      "14 дней после запуска",
      "Рекламный бюджет отдельно",
      "От 20 000 ₽ в месяц",
      "От 10 000 ₽",
    ])
      expect(offer).toContain(item);
  });
  it("показывает все этапы и связи с другими услугами", () => {
    expect(section("included-title").querySelectorAll("li")).toHaveLength(6);
    expect(section("formats-title").querySelectorAll("h3")).toHaveLength(4);
    expect(section("path-title").querySelectorAll("ol li")).toHaveLength(4);
    expect(section("steps-title").querySelectorAll("details")).toHaveLength(5);
    expect(section("steps-title").querySelectorAll("details[open]")).toHaveLength(1);
    for (const p of ["lending", "internet-magazin", "crm-sistema"])
      expect(section("path-title").querySelector('a[href="/uslugi/' + p + '"]')).toBeTruthy();
  });
  it("показывает все 8 ответов в исходном HTML и блокирует скрытые ссылки", () => {
    const buttons = section("faq-title").querySelectorAll("button[aria-controls]");
    expect(buttons).toHaveLength(8);
    buttons.forEach((button, i) => {
      const faq = DIRECT_FAQ[i]!;
      const panel = root.querySelector("#" + button.getAttribute("aria-controls"))!;
      expect(button.textContent).toBe(faq.q);
      expect(panel.textContent).toBe(faq.a + (faq.link ?? "") + (faq.end ?? ""));
      expect(panel.hasAttribute("inert")).toBe(i !== 0);
    });
  });
});
