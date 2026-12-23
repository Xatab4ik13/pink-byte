import type { ComponentProps } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BriefContext } from "@/components/pinkbyte/brief-context";
import { CorporateProjects } from "@/components/pinkbyte/CorporateProjects";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, preload, ...props }: ComponentProps<"a"> & { to: string; preload: string }) => (
    <a href={to} data-preload={preload} {...props} />
  ),
}));

function renderProjects(width: number) {
  vi.stubGlobal("innerWidth", width);
  const open = vi.fn();
  render(
    <BriefContext.Provider value={open}>
      <CorporateProjects />
    </BriefContext.Provider>,
  );
  return open;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Corporate projects", () => {
  it("provides three distinct, responsive case links and one independent brief button", () => {
    const open = renderProjects(1440);
    expect(
      screen.getByRole("region", { name: "Какие задачи решает сайт компании" }),
    ).toHaveAttribute("aria-labelledby", "corporate-projects-title");
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(3);
    const cases = [
      ["CityMebel", "citymebel"],
      ["CHINAR", "chinar"],
      ["Никитский, 6", "nikitsky-6"],
    ] as const;
    expect(screen.getAllByRole("link")).toHaveLength(cases.length);
    for (const [name, slug] of cases) {
      const link = screen.getByRole("link", { name: "Смотреть " + name });
      expect(link).toHaveAttribute("href", "/portfolio/" + slug);
      expect(link).toHaveAttribute("data-preload", "intent");
      expect(link.tabIndex).toBe(0);
      const image = link.querySelector("img");
      expect(image).toHaveAttribute("alt", expect.stringContaining(name));
      expect(image).toHaveAttribute("width", "1600");
      expect(image).toHaveAttribute("height", "900");
      expect(image).toHaveAttribute("loading", "lazy");
      expect(image).toHaveAttribute("srcset");
      expect(image).toHaveAttribute("sizes");
    }
    expect(screen.getAllByRole("button")).toHaveLength(1);
    const brief = screen.getByRole("button", { name: "Обсудить мой проект" });
    expect(brief).toHaveAttribute("aria-haspopup", "dialog");
    expect(open).not.toHaveBeenCalled();
    fireEvent.click(brief);
    expect(open).toHaveBeenCalledTimes(1);
  });

  it("keeps the mobile counter, visible link and keyboard focus in sync", () => {
    const open = renderProjects(390);
    const track = screen.getByRole("list");
    const scrollTo = vi.fn();
    Object.defineProperty(track, "scrollTo", { value: scrollTo });
    screen.getAllByRole("listitem").forEach((card, i) => {
      Object.defineProperty(card, "offsetLeft", { value: i * 366 });
    });
    const links = screen.getAllByRole("link");
    const check = (index: number) => {
      expect(screen.getByText(index + 1 + " из 3")).toBeInTheDocument();
      expect(links.filter((el) => el.tabIndex === 0)).toEqual([links[index]]);
    };
    check(0);
    const prev = screen.getByRole("button", { name: "Предыдущий проект" });
    prev.focus();
    fireEvent.click(prev);
    check(2);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 732 });
    expect(prev).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Следующий проект" }));
    check(0);
    fireEvent.scroll(track, { target: { scrollLeft: 365 } });
    check(1);
    fireEvent.keyDown(links[1]!, { key: "ArrowRight" });
    check(2);
    expect(links[2]).toHaveFocus();
    fireEvent.keyDown(links[2]!, { key: "Home" });
    check(0);
    expect(links[0]).toHaveFocus();
    fireEvent.keyDown(links[0]!, { key: "ArrowLeft" });
    check(2);
    expect(links[2]).toHaveFocus();
    expect(open).not.toHaveBeenCalled();
  });
});
