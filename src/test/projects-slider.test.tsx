import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { Projects, SLIDES } from "@/components/pinkbyte/Projects";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, preload: _preload, ...rest }: { to: string; children: ReactNode; preload?: string }) => <a href={to} {...rest}>{children}</a>,
}));

const showModal = vi.fn();
beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { callback(0); return 0; });
  HTMLDialogElement.prototype.showModal = showModal;
});
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); });

// Both layouts render their own button; every copy must point at the same case.
const targets = () => [...new Set(screen.getAllByRole("link", { name: /Смотреть проект/ }).map((link) => link.getAttribute("href")))];
const next = () => fireEvent.click(screen.getByRole("button", { name: "Следующий проект" }));
const previous = () => fireEvent.click(screen.getByRole("button", { name: "Предыдущий проект" }));
function settle() {
  const track = document.querySelector(".pb-project-track");
  if (!track) throw new Error("no track");
  const event = new Event("transitionend", { bubbles: true });
  Object.defineProperty(event, "propertyName", { value: "transform" });
  fireEvent(track, event);
}

describe("project slider", () => {
  it("gives every project its own case address", () => {
    expect(SLIDES.map((slide) => [slide.title, slide.to])).toEqual([
      ["CityMebel", "/portfolio/citymebel"],
      ["Никитский, 6", "/portfolio/nikitsky-6"],
      ["CHINAR", "/portfolio/chinar"],
      ["Brionilux", "/portfolio/brionilux"],
    ]);
  });

  it("links the button to the case of the active slide through the whole cycle", () => {
    render(<Projects />);
    for (const slide of [...SLIDES, SLIDES[0]]) {
      expect(targets()).toEqual([slide?.to]);
      expect(screen.getByText(slide?.title ?? "")).toBeInTheDocument();
      next();
      settle();
    }
  });

  it("goes back from the first project to the last one", () => {
    render(<Projects />);
    previous();
    expect(targets()).toEqual(["/portfolio/brionilux"]);
    settle();
    expect(targets()).toEqual(["/portfolio/brionilux"]);
    previous();
    expect(targets()).toEqual(["/portfolio/chinar"]);
  });

  it("follows the latest request at once while the previous movement is still running", () => {
    render(<Projects />);
    next();
    expect(targets()).toEqual(["/portfolio/nikitsky-6"]);
    next();
    expect(targets()).toEqual(["/portfolio/chinar"]);
    expect(screen.getByText("CHINAR")).toBeInTheDocument();
    settle();
    expect(targets()).toEqual(["/portfolio/chinar"]);
    settle();
    expect(targets()).toEqual(["/portfolio/chinar"]);
  });

  it("switches with the arrow keys and enlarges the picture without leaving the page", () => {
    render(<Projects />);
    const zoom = screen.getByRole("button", { name: "Увеличить изображение: CityMebel" });
    fireEvent.keyDown(zoom, { key: "ArrowRight" });
    expect(targets()).toEqual(["/portfolio/nikitsky-6"]);
    settle();
    fireEvent.keyDown(zoom, { key: "ArrowLeft" });
    expect(targets()).toEqual(["/portfolio/citymebel"]);
    expect(showModal).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Увеличить изображение/ }));
    expect(showModal).toHaveBeenCalledTimes(1);
  });

  it("treats a swipe as a switch, not as a tap on the picture", () => {
    render(<Projects />);
    const zoom = screen.getByRole("button", { name: /Увеличить изображение/ });
    // jsdom has no PointerEvent, so a touch is a mouse event carrying the pointer type.
    const touch = (type: string, clientX: number) => {
      const event = new MouseEvent(type, { bubbles: true, clientX });
      Object.defineProperty(event, "pointerType", { value: "touch" });
      fireEvent(zoom, event);
    };
    touch("pointerdown", 300);
    touch("pointerup", 120);
    fireEvent.click(zoom);
    expect(targets()).toEqual(["/portfolio/nikitsky-6"]);
    expect(showModal).not.toHaveBeenCalled();
  });
  // Frames in the rail: clone of the last slide, the four slides, clone of the first one.
  const frames = () => [...document.querySelectorAll<HTMLImageElement>(".pb-project-track img")];
  const fetched = () => frames().map((image) => (image.getAttribute("src") ? 1 : 0)).join("");
  const arrive = (index: number) => { const image = frames()[index]; if (image) fireEvent.load(image); };

  it("loads the first slide alone, then its neighbours, and reuses a picture for a clone only after it has loaded", () => {
    let near: (() => void) | undefined;
    vi.stubGlobal("IntersectionObserver", class {
      constructor(callback: (entries: Array<{ isIntersecting: boolean }>) => void) { near = () => callback([{ isIntersecting: true }]); }
      observe() {} unobserve() {} disconnect() {}
    });
    render(<Projects />);
    expect(fetched()).toBe("010000");
    expect(frames()[1]).toHaveAttribute("loading", "lazy");
    expect(frames()[1]?.getAttribute("srcset")).toContain("480w");
    act(() => near?.());
    arrive(1);
    // Neighbours of the first slide: the second and the last one. The clone of the first slide reuses
    // the loaded picture; the clone of the last one waits for its original.
    expect(fetched()).toBe("011011");
    arrive(4);
    expect(fetched()).toBe("111011");
    next();
    expect(fetched()).toBe("111111");
  });

  it("keeps the full-size original for the enlarged view and does not fetch it before that", () => {
    render(<Projects />);
    const enlarged = screen.getByAltText("CityMebel, увеличенный вид");
    expect(enlarged).not.toHaveAttribute("src");
    fireEvent.click(screen.getByRole("button", { name: /Увеличить изображение/ }));
    expect(enlarged).toHaveAttribute("src", SLIDES[0].src);
    expect(enlarged).not.toHaveAttribute("srcset");
  });
});
