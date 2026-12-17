import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LoadErrorScreen } from "@/components/pinkbyte/LoadErrorScreen";
import { BriefProvider } from "@/components/pinkbyte/BriefProvider";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import { hasUnsavedInput, isChunkLoadError, recoverFromStaleChunk, resetChunkRecovery, setUnsavedWork, watchStaleChunks } from "@/lib/chunk-recovery";

const { reachGoal } = vi.hoisted(() => ({ reachGoal: vi.fn() }));
vi.mock("@/lib/metrika", () => ({ reachGoal }));
vi.mock("@/components/pinkbyte/BriefDialog", () => { throw new TypeError("Failed to fetch dynamically imported module: https://pinkbyte.pro/assets/BriefDialog-pb_old.js"); });

const reload = vi.fn();
let online = true;
beforeEach(() => {
  online = true;
  vi.stubGlobal("location", { origin: "https://pinkbyte.pro", pathname: "/blog", href: "https://pinkbyte.pro/blog", reload });
  vi.spyOn(window.navigator, "onLine", "get").mockImplementation(() => online);
  window.sessionStorage.clear();
  resetChunkRecovery();
});
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.restoreAllMocks(); vi.unstubAllGlobals(); document.body.innerHTML = ""; });

const STALE = "Failed to fetch dynamically imported module: https://pinkbyte.pro/assets/portfolio-pb_old.js";
function preloadError() {
  const event = new Event("vite:preloadError", { cancelable: true });
  Object.assign(event, { payload: new TypeError(STALE) });
  window.dispatchEvent(event);
  return event;
}

describe("outdated module recovery", () => {
  it("recognises failed module loads of every browser and nothing else", () => {
    for (const message of [
      "Failed to fetch dynamically imported module: https://pinkbyte.pro/assets/portfolio-pb_old.js",
      "error loading dynamically imported module: https://pinkbyte.pro/assets/blog-pb_old.js",
      "Importing a module script failed.",
      "Unable to preload CSS for /assets/styles-pb_old.css",
    ]) expect(isChunkLoadError(new TypeError(message))).toBe(true);
    expect(isChunkLoadError(new Error("Cannot read properties of undefined (reading 'title')"))).toBe(false);
    expect(isChunkLoadError(new Error("Failed to fetch"))).toBe(false);
    expect(isChunkLoadError(null)).toBe(false);
  });

  it("reloads the current address once and never loops", () => {
    expect(recoverFromStaleChunk()).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(recoverFromStaleChunk()).toBe(false);
    expect(recoverFromStaleChunk()).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
    // Only the time of the reload is stored.
    expect(window.sessionStorage.length).toBe(1);
    expect(window.sessionStorage.getItem("pb-reload-at")).toMatch(/^\d+$/);
    expect(window.localStorage.length).toBe(0);
  });

  it("does not reload without a connection", () => {
    online = false;
    expect(recoverFromStaleChunk()).toBe(false);
    expect(reload).not.toHaveBeenCalled();
    expect(window.sessionStorage.length).toBe(0);
  });

  it("does not reload over a filled field, an open brief or unsent brief answers", () => {
    document.body.innerHTML = '<input name="name" value="" /><input type="checkbox" checked /><textarea></textarea>';
    expect(hasUnsavedInput()).toBe(false);
    const field = document.querySelector("textarea");
    if (!field) throw new Error("no field");
    field.value = "pb_draft text";
    expect(hasUnsavedInput()).toBe(true);
    expect(recoverFromStaleChunk()).toBe(false);
    // The refusal holds after the page with the field has been replaced by the error screen.
    document.body.innerHTML = "";
    expect(recoverFromStaleChunk()).toBe(false);

    resetChunkRecovery();
    document.body.innerHTML = '<div class="pb-brief-dialog"></div>';
    expect(recoverFromStaleChunk()).toBe(false);

    resetChunkRecovery();
    document.body.innerHTML = "";
    setUnsavedWork("brief", true);
    expect(recoverFromStaleChunk()).toBe(false);
    setUnsavedWork("brief", false);
    expect(reload).not.toHaveBeenCalled();
    expect(window.sessionStorage.length).toBe(0);
  });

  it("reloads when a module fails during a navigation and leaves background preloads alone", () => {
    let navigating = false;
    const stop = watchStaleChunks(() => navigating);
    expect(preloadError().defaultPrevented).toBe(false);
    expect(reload).not.toHaveBeenCalled();
    navigating = true;
    expect(preloadError().defaultPrevented).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(preloadError().defaultPrevented).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
    stop();
  });

  it("takes the reload decision over from the router, also without a connection", () => {
    online = false;
    const stop = watchStaleChunks(() => true);
    expect(preloadError().defaultPrevented).toBe(false);
    expect(reload).not.toHaveBeenCalled();
    // The router skips its own unconditional reload for an error that carries this mark.
    expect(window.sessionStorage.getItem(`tanstack_router_reload:${STALE}`)).toBe("1");
    stop();
  });

  it("hands links to other pages to the browser once the version is known to be outdated", () => {
    document.body.innerHTML = '<a id="other" href="https://pinkbyte.pro/portfolio">Портфолио</a><a id="same" href="https://pinkbyte.pro/blog#top">Наверх</a><a id="out" href="https://example.com/">Сайт</a>';
    const seen = vi.fn((event: Event) => event.preventDefault());
    document.addEventListener("click", seen);
    const stop = watchStaleChunks(() => false);
    const click = (id: string) => fireEvent.click(document.getElementById(id) ?? document.body);
    click("other");
    expect(seen).toHaveBeenCalledTimes(1);
    preloadError();
    click("other");
    expect(seen).toHaveBeenCalledTimes(1);
    click("same");
    click("out");
    expect(seen).toHaveBeenCalledTimes(3);
    stop();
    document.removeEventListener("click", seen);
  });

  it("shows the Russian error screen with a reload button and a link home", () => {
    render(<LoadErrorScreen />);
    expect(screen.getByRole("heading", { name: "Не удалось загрузить страницу" })).toBeInTheDocument();
    expect(screen.getByText("Возможно, сайт обновился или временно пропало соединение. Попробуйте обновить страницу.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "На главную" })).toHaveAttribute("href", "/");
    fireEvent.click(screen.getByRole("button", { name: "Обновить страницу" }));
    expect(reload).toHaveBeenCalledTimes(1);
  });
});

function Page() {
  const open = useOpenBrief();
  return <><input aria-label="Сообщение" /><button onClick={open}>Обсудить проект</button></>;
}

describe("brief whose code no longer loads", () => {
  it("keeps the page and its filled field, reports no opening and offers a reload", async () => {
    render(<BriefProvider><Page /></BriefProvider>);
    fireEvent.change(screen.getByLabelText("Сообщение"), { target: { value: "pb_draft text" } });
    fireEvent.click(screen.getByRole("button", { name: "Обсудить проект" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Не удалось открыть бриф");
    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Сообщение")).toHaveValue("pb_draft text");
    expect(reachGoal).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Обновить страницу" }));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("reloads once by itself when nothing on the page would be lost", async () => {
    render(<BriefProvider><Page /></BriefProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Обсудить проект" }));
    await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(reachGoal).not.toHaveBeenCalled();
  });
});
