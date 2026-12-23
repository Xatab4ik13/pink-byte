import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CrmPreview } from "@/components/pinkbyte/CrmPreview";
import panels from "@/assets/crm-panels.webp.asset.json";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("CRM interface", () => {
  it("shows one complete image and three explanations on desktop without opening a brief", () => {
    vi.stubGlobal("innerWidth", 1440);
    render(<CrmPreview />);
    const block = within(
      screen.getByRole("region", { name: "Что происходит с заявкой после первого звонка" }),
    );
    const image = block.getByRole("img");
    expect(image).toHaveAttribute("src", panels.url);
    expect(image).toHaveAttribute("loading", "lazy");
    expect(image).toHaveAttribute("srcset");
    expect(block.getAllByRole("heading", { level: 3 }).map((e) => e.textContent)).toEqual([
      "История клиента",
      "Сделка",
      "Задачи команды",
    ]);
    expect(block.queryByRole("link")).not.toBeInTheDocument();
    expect(block.getAllByRole("button")).toHaveLength(1);
  });
  it("navigates on mobile and returns focus to the correct panel after Escape", async () => {
    vi.stubGlobal("innerWidth", 390);
    render(<CrmPreview />);
    const rail = screen.getByRole("list");
    const scrollTo = vi.fn();
    Object.defineProperty(rail, "scrollTo", { value: scrollTo });
    const buttons = screen.getAllByRole("button", { name: /Увеличить экран/ });
    expect(buttons).toHaveLength(3);
    expect(new Set(screen.getAllByRole("img").map((img) => img.getAttribute("src")))).toEqual(
      new Set([panels.url]),
    );
    const next = screen.getByRole("button", { name: "Следующий экран CRM" });
    fireEvent.click(next);
    expect(screen.getByText("2 из 3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Предыдущий экран CRM" }));
    expect(screen.getByText("1 из 3")).toBeInTheDocument();
    fireEvent.keyDown(buttons[0]!, { key: "ArrowRight" });
    const deal = screen.getByRole("button", { name: "Увеличить экран «Сделка»" });
    expect(deal).toHaveFocus();
    expect(scrollTo).toHaveBeenCalledTimes(3);
    fireEvent.click(deal);
    const modal = await screen.findByRole("dialog", { name: "Сделка" });
    expect(within(modal).getByRole("img")).toHaveAttribute("src", panels.url);
    expect(within(modal).getByRole("button", { name: "Закрыть просмотр" })).toBeInTheDocument();
    fireEvent.keyDown(modal, { key: "ArrowRight" });
    expect(scrollTo).toHaveBeenCalledTimes(3);
    fireEvent.keyDown(modal, { key: "Escape" });
    await waitFor(() => expect(deal).toHaveFocus());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
