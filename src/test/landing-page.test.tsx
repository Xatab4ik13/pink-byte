import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Route } from "@/routes/uslugi.lending";
import { LANDING_OFFER, LANDING_FAQ, landingAnswerText } from "@/components/pinkbyte/landing-data";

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
const block = (id: string) => root.querySelector("#landing-" + id)?.closest("section");
const text = (id: string) => block(id)?.textContent?.replace(/\s+/g, " ");

describe("Landing service rendered for visitors and search robots", () => {
  it("states the agreed limits and separates the extensions from the base offer", () => {
    expect(LANDING_OFFER.includedBlocks).toBe(7);
    for (const id of ["title", "price-title"]) {
      expect(text(id)).toContain("От 25 000 ₽");
      expect(text(id)).toContain("5 рабочих дней");
    }
    expect(text("case-title")).toContain("возможности оцениваем отдельно");
    const price = text("price-title")!;
    expect(price).toContain("до 7 блоков");
    expect(price).toContain("согласования проходят вовремя");
    expect(price).toContain("Месяц поддержки и небольших правок");
    const [included, extra] = price.split("Оценим отдельно");
    expect(included).toContain("Форма заявки");
    for (const item of ["дополнительные блоки", "калькуляторы", "квизы", "онлайн-запись", "CRM"]) {
      expect(extra).toContain(item);
      expect(included).not.toContain(item);
    }
  });
  it("includes a named case, six tasks, six deliverables, six steps and links to relevant pages", () => {
    expect(root.querySelectorAll("main > section")).toHaveLength(8);
    expect(block("title")?.querySelector('a[href="#case"]')).toBeTruthy();
    expect(block("case-title")?.id).toBe("case");
    for (const id of ["tasks-title", "included-title"])
      expect(block(id)?.querySelectorAll("li")).toHaveLength(6);
    expect(block("steps-title")?.querySelectorAll("details")).toHaveLength(6);
    expect(block("steps-title")?.querySelectorAll("details[open]")).toHaveLength(1);
    const paths = Array.from(root.querySelectorAll("main a"), (a) => a.getAttribute("href"));
    expect(paths).toEqual(
      expect.arrayContaining([
        "/portfolio/aquarius",
        "/uslugi/korporativny-sait",
        "/uslugi/internet-magazin",
        "/uslugi/veb-prilozheniya",
        "/uslugi/kontekstnaya-reklama",
        "/uslugi/crm-sistema",
        "/blog/struktura-korporativnogo-saita",
      ]),
    );
    expect(
      root.querySelector("#contact h2")?.textContent ??
        root.querySelector("main > section:last-child h2")?.textContent,
    ).toBe("Что будем продавать?");
  });
  it("keeps the clickable text in the FAQ and makes closed answers inert", () => {
    const controls = block("faq-title")!.querySelectorAll("button[aria-controls]");
    expect(controls).toHaveLength(10);
    controls.forEach((button, i) => {
      const question = LANDING_FAQ[i]!;
      const panel = root.querySelector("#" + button.getAttribute("aria-controls"))!;
      expect(panel.hasAttribute("inert")).toBe(i !== 0);
      expect(button.textContent).toBe(question.q);
      expect(panel.textContent).toBe(landingAnswerText(question.a));
    });
    expect(block("faq-title")?.querySelector('button[aria-haspopup="dialog"]')?.textContent).toBe(
      "брифе",
    );
    expect(block("steps-title")?.querySelector('button[aria-haspopup="dialog"]')?.textContent).toBe(
      "брифа",
    );
  });
});
