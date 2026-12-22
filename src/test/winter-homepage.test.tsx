import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import leftEye from "@/assets/robot-gaze-eye-0.png.asset.json";
import rightEye from "@/assets/robot-gaze-eye-1.png.asset.json";
import regularRobot from "@/assets/robot-hero.webp";
import winterRobot from "@/assets/winter-hero.webp";
import { BriefContext } from "@/components/pinkbyte/brief-context";
import { Hero } from "@/components/pinkbyte/Hero";
import { Contact } from "@/components/pinkbyte/Closing";
import { StudioSections } from "@/components/pinkbyte/StudioSections";
import gift from "@/assets/winter-gift.webp";
import seated from "@/assets/robot-brief-seated.webp";
import panels from "@/assets/studio-process-seamless.webp.asset.json";
import winterPanels from "@/assets/winter-process.webp";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
  useRouterState: () => ({ pathname: "/", hash: "" }),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function expectRobot(container: HTMLElement, source: string) {
  const robot = container.querySelector(".pb-hero-robot");
  expect(robot?.querySelector("img")).toHaveAttribute("src", source);
  const eyes = robot?.querySelectorAll(".pb-gaze img.pb-eye");
  expect(Array.from(eyes ?? [], (eye) => eye.getAttribute("src"))).toEqual([
    leftEye.url,
    rightEye.url,
  ]);
}

describe("homepage hero", () => {
  it("uses the original eye sprites with the winter robot even when snowfall is disabled", () => {
    // jsdom does not draw canvas layers. Their visibility is controlled by the real snow switch.
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { container } = render(
      <BriefContext.Provider value={vi.fn()}>
        <Hero winter />
      </BriefContext.Provider>,
    );
    const snow = screen.getByRole("button", { name: "Снегопад", pressed: true });
    expectRobot(container, winterRobot);
    expect(container.querySelector(".pb-winter-sky")).toBeVisible();

    fireEvent.click(snow);
    expect(snow).toHaveAttribute("aria-pressed", "false");
    expect(container.querySelector(".pb-winter-sky")).not.toBeVisible();
    expect(container.querySelector(".pb-winter-drift")).toBeVisible();
    expectRobot(container, winterRobot);
  });

  it("defaults to the ordinary robot with the same eyes and no winter controls", () => {
    const { container } = render(
      <BriefContext.Provider value={vi.fn()}>
        <Hero />
      </BriefContext.Provider>,
    );
    expectRobot(container, regularRobot);
    expect(screen.queryByRole("button", { name: "Снегопад" })).not.toBeInTheDocument();
    expect(container.querySelector(".pb-winter-sky, .pb-winter-drift, .pb-winter-wish")).toBeNull();
  });
});

it("keeps a single contact action and restores the original illustrations when winter ends", () => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  const openBrief = vi.fn();
  const sections = (winter: boolean) => (
    <BriefContext.Provider value={openBrief}>
      <StudioSections winter={winter} />
      <Contact winter={winter} />
    </BriefContext.Provider>
  );
  const { container, rerender } = render(sections(true));
  const contact = container.querySelector("#contact")!;
  expect(container.querySelector(".pb-process-image")).toHaveAttribute("src", winterPanels);
  expect(contact.querySelector("img")).toHaveAttribute("src", gift);
  expect(contact.querySelectorAll("button, a")).toHaveLength(1);
  expect(contact.querySelector("dialog, [download]")).toBeNull();
  fireEvent.click(contact.querySelector("button")!);
  expect(openBrief).toHaveBeenCalledTimes(1);

  rerender(sections(false));
  expect(container.querySelector(".pb-process-image")).toHaveAttribute("src", panels.url);
  expect(contact.querySelector("img")).toHaveAttribute("src", seated);
  expect(contact).toHaveTextContent(/Расскажите,/);
  expect(contact).not.toHaveClass("pb-winter-contact");
});
