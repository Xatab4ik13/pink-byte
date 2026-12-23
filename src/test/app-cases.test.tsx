import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppCases } from "@/components/pinkbyte/AppCases";
import { APP_STORE_URL } from "@/components/pinkbyte/app-data";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));

afterEach(cleanup);

describe("mobile development projects", () => {
  it("keeps both cases linked but loads only the active gallery and follows the keyboard selection", async () => {
    const { container } = render(<AppCases />);
    expect(container.querySelector('a[href="/portfolio/moya-bron"]')).toBeInTheDocument();
    expect(container.querySelectorAll("img")).toHaveLength(3);
    const wash = within(screen.getByRole("tabpanel", { name: "Aquarius" }));
    expect(wash.getByRole("link", { name: "Подробнее о проекте" })).toHaveAttribute(
      "href",
      "/portfolio/aquarius",
    );
    expect(wash.getByRole("link", { name: /RuStore/ })).toHaveAttribute(
      "href",
      "https://www.rustore.ru/catalog/app/ru.aquariuswash.app",
    );
    for (const img of wash.getAllByRole("img")) {
      expect(img).toHaveAttribute("loading", "lazy");
      expect(img).toHaveAttribute("srcset");
    }
    const first = screen.getByRole("tab", { name: "Aquarius" });
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    const hotel = within(await screen.findByRole("tabpanel", { name: "Моя Бронь" }));
    expect(hotel.getByRole("link", { name: "Подробнее о проекте" })).toHaveAttribute(
      "href",
      "/portfolio/moya-bron",
    );
    expect(hotel.getByRole("link", { name: /App Store/ })).toHaveAttribute("href", APP_STORE_URL);
    expect(hotel.getAllByRole("button", { name: /Увеличить экран/ })).toHaveLength(3);
    expect(container.querySelectorAll("img")).toHaveLength(3);
  });

  it("opens the requested screenshot and returns focus on Escape", async () => {
    render(<AppCases />);
    const trigger = screen.getByRole("button", { name: /Увеличить экран «Запись и оплата»/ });
    fireEvent.click(trigger);
    const modal = await screen.findByRole("dialog", { name: "Запись и оплата" });
    expect(within(modal).getByRole("img")).toHaveAttribute(
      "src",
      trigger.querySelector("img")?.getAttribute("src"),
    );
    fireEvent.keyDown(modal, { key: "Escape" });
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
