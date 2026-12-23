import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ComponentType, ReactNode } from "react";
import { Route } from "@/routes/uslugi.mobilnoe-prilozhenie";
import { BriefContext } from "@/components/pinkbyte/brief-context";
import { APP_PATH } from "@/components/pinkbyte/app-data";

vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    params,
    children,
  }: {
    to: string;
    params?: { slug?: string };
    children: ReactNode;
  }) => <a href={to.replace("$slug", params?.slug ?? "")}>{children}</a>,
}));
vi.mock("@/components/pinkbyte/Hero", () => ({ Header: () => null }));
vi.mock("@/components/pinkbyte/Closing", () => ({ Contact: () => null, Footer: () => null }));

function offer() {
  const open = vi.fn();
  const Page = Route.options.component as ComponentType;
  const { container } = render(
    <BriefContext.Provider value={open}>
      <Page />
    </BriefContext.Provider>,
  );
  return { container, open };
}
afterEach(cleanup);

describe("Mobile app service", () => {
  it("marks up the minimum price and separates delivery from moderation", () => {
    const { container } = offer();
    const head = (
      Route.options.head as () => { scripts: { children: string }[]; links: { href: string }[] }
    )();
    const service = JSON.parse(head.scripts[0]!.children);
    expect(head.links[0]?.href).toBe("https://pinkbyte.pro" + APP_PATH);
    expect(service.offers.priceSpecification).toMatchObject({
      priceCurrency: "RUB",
      minPrice: 150000,
    });
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelector("h1")).toHaveTextContent(
      "Разработка мобильных приложений на заказ",
    );
    const price = container.querySelector(".pb-app-price")!;
    expect(price).toHaveTextContent("От 150 000 ₽");
    expect(price).toHaveTextContent("От 20 рабочих дней");
    expect(price).toHaveTextContent("Время модерации в этот срок не входит");
    expect(container.querySelectorAll(".pb-app-steps details")).toHaveLength(5);
    expect(container.querySelector(".pb-app-steps")).toHaveTextContent("Согласуем прототип");
    expect(container.querySelectorAll(".pb-app-topic")).toHaveLength(6);
  });
  it("opens the app brief from pricing and the FAQ, making closed answers inert", () => {
    const { container, open } = offer();
    const triggers = screen.getAllByRole("button", { name: "Запросить расчёт" });
    expect(triggers).toHaveLength(2);
    for (const button of triggers) fireEvent.click(button);
    fireEvent.click(screen.getByRole("button", { name: "брифе" }));
    expect(open).toHaveBeenCalledTimes(3);
    expect(open.mock.calls.every((c) => c[1] === undefined)).toBe(true);
    const faq = container.querySelectorAll(".pb-app-faq h3 button");
    expect(faq).toHaveLength(9);
    fireEvent.click(faq[1]!);
    expect(container.querySelector("#app-answer-0")).toHaveAttribute("inert");
    expect(container.querySelector("#app-answer-1")).not.toHaveAttribute("inert");
  });
  it("links to related services and all three articles", () => {
    const { container } = offer();
    const links = Array.from(container.querySelectorAll("main a"), (a) => a.getAttribute("href"));
    expect(links).toEqual(
      expect.arrayContaining([
        "/uslugi/veb-prilozheniya",
        "/uslugi/crm-sistema",
        "/uslugi/internet-magazin",
        "/blog/mvp-mobilnogo-prilozheniya",
        "/blog/mobilnoe-prilozhenie-ili-sait",
        "/blog/nativnoe-ili-krossplatformennoe-prilozhenie",
      ]),
    );
  });
});
