import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DirectCase } from "@/components/pinkbyte/DirectCase";
import stats from "@/assets/ctx-stats.webp.asset.json";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderCase() {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  render(<DirectCase />);
}

describe("СТО «Автомото»", () => {
  it("разделяет общие результаты за два года и данные Директа без периода", () => {
    renderCase();
    const allChannels = screen.getByRole("heading", {
      name: /Результаты за два года/,
    }).parentElement!;
    const direct = screen.getByRole("heading", {
      name: "Статистика Яндекс Директа",
    }).parentElement!;
    expect(allChannels).toHaveTextContent("Яндекс Директ, Авито и таргетированная реклама");
    expect(
      within(allChannels)
        .getAllByRole("definition")
        .map((v) => v.textContent),
    ).toEqual(["1 500+", "1 150 ₽", "Более 10 000 ₽"]);
    expect(direct).toHaveTextContent("Период в отчёте не указан");
    expect(
      within(direct)
        .getAllByRole("definition")
        .map((v) => v.textContent),
    ).toEqual(["581 427", "5 762", "39,92 ₽"]);
    expect(direct).not.toHaveTextContent("1 150 ₽");
    expect(screen.getByRole("link", { name: "Посмотреть сайт автосервиса" })).toHaveAttribute(
      "href",
      "https://automotospb.ru/",
    );
  });

  it("показывает полноразмерный отчёт и возвращает фокус после Escape", async () => {
    renderCase();
    const trigger = screen.getByRole("button", { name: "Увеличить статистику Яндекс Директа" });
    expect(within(trigger).getByRole("img")).toHaveAttribute("loading", "lazy");
    fireEvent.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Яндекс Директ · СТО «Автомото»" });
    const image = within(dialog).getByRole("img");
    expect(image).toHaveAttribute("src", stats.url);
    expect(image).toHaveAttribute("sizes", "1284px");
    expect(within(dialog).getByRole("region")).toHaveFocus();
    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
