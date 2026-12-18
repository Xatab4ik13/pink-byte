import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) => <a href={to} className={className}>{children}</a>,
  useRouterState: ({ select }: { select: (state: { location: { pathname: string } }) => unknown }) => select({ location: { pathname: window.location.pathname } }),
}));

const KEY = "pb-cookie-consent";
const VERSION = "2026-12-18";
const DAY = 86_400_000;
const ID = 113930699;
const OFF = `disableYaCounter${ID}`;
const place = (pathname: string, search = "") => ({ hostname: "pinkbyte.pro", pathname, search, origin: "https://pinkbyte.pro" });
const tagScripts = () => [...document.head.querySelectorAll<HTMLScriptElement>('script[src*="mc.yandex.ru"]')];
const flag = () => (window as unknown as Record<string, unknown>)[OFF];
const grant = (at = Date.now()) => window.localStorage.setItem(KEY, JSON.stringify({ v: VERSION, c: "granted", t: at }));
const stops: Array<() => void> = [];
const storageError = (name: string) => () => { throw new DOMException("storage failed", name); };

/** Fresh modules, as on a new page load, wired the way the root layout wires them. `ym` is a stub: nothing reaches the real counter. */
async function load({ stub = true, entry = "" } = {}) {
  vi.resetModules();
  const ym = vi.fn();
  if (stub) vi.stubGlobal("ym", ym);
  const consent = await import("@/lib/cookie-consent");
  const metrika = await import("@/lib/metrika");
  const lead = await import("@/components/pinkbyte/lead-channel");
  const { CookieConsent } = await import("@/components/pinkbyte/CookieConsent");
  metrika.noteEntry(entry);
  const apply = () => {
    if (consent.analyticsAllowed()) { lead.rememberLeadChannel(entry); metrika.trackPage(place(window.location.pathname, entry)); }
    else { metrika.stopAnalytics(); lead.forgetLeadChannel(); }
  };
  apply();
  const stop = consent.onConsentChange(apply);
  stops.push(stop);
  const calls = (kind: string) => ym.mock.calls.filter((call) => call[1] === kind);
  return { ym, calls, consent, metrika, lead, CookieConsent, apply, stop };
}

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal("BroadcastChannel", undefined);
  vi.stubGlobal("location", { ...place("/"), protocol: "http:", reload: vi.fn() });
});
afterEach(() => {
  stops.splice(0).forEach((stop) => stop());
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  window.sessionStorage.clear();
  tagScripts().forEach((script) => script.remove());
  delete (window as unknown as { ym?: unknown }).ym;
  for (const pair of document.cookie.split(";")) document.cookie = `${pair.split("=")[0]?.trim()}=; Max-Age=0; path=/`;
});

describe("withdrawing consent when the browser refuses to save it", () => {
  it.each(["QuotaExceededError", "SecurityError"])("applies a refusal at once when writing fails with %s but the old permission is still readable", async (name) => {
    grant();
    window.localStorage.setItem("pb-lead-channel", "direct");
    const page = await load();
    expect(page.calls("hit")).toHaveLength(1);
    // Writing and removing fail, reading keeps returning the old permission.
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(storageError(name));
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(storageError(name));
    render(<page.CookieConsent />);
    act(() => page.consent.openCookieSettings());
    fireEvent.click(screen.getByRole("button", { name: "Отклонить" }));
    expect(JSON.parse(window.localStorage.getItem(KEY) ?? "{}")).toMatchObject({ c: "granted" });
    expect(page.consent.readConsent()).toBe("denied");
    expect(page.calls("destruct")).toEqual([[ID, "destruct"]]);
    expect(flag()).toBe(true);
    const sent = page.ym.mock.calls.length;
    page.metrika.reachGoal("lead_submit");
    page.metrika.trackPage(place("/blog"));
    window.dispatchEvent(new Event("focus"));
    expect(page.ym.mock.calls).toHaveLength(sent);
    expect(page.lead.readLeadChannel()).toBe("other");
    // The refusal went to the backup cookie, so the card has nothing to report and a new page load stays silent.
    expect(document.cookie).toContain(`${KEY}=`);
    expect(screen.queryByText(/браузер не дал сохранить выбор/)).toBeNull();
    cleanup();
    page.stop();
    const next = await load();
    expect(next.consent.readConsent()).toBe("denied");
    expect(next.ym).not.toHaveBeenCalled();
  });

  it("removes the old permission when only writing fails, and a later saved permission clears the backup", async () => {
    grant();
    const page = await load();
    const write = vi.spyOn(Storage.prototype, "setItem").mockImplementation(storageError("QuotaExceededError"));
    expect(page.consent.saveConsent("denied")).toBe(true);
    expect(window.localStorage.getItem(KEY)).toBeNull();
    expect(page.consent.readConsent()).toBe("denied");
    write.mockRestore();
    expect(page.consent.saveConsent("granted")).toBe(true);
    expect(document.cookie).not.toContain(KEY);
    expect(page.consent.readConsent()).toBe("granted");
  });

  it("keeps a choice for the open tab and says so when neither storage nor cookies can hold it", async () => {
    const broken = storageError("SecurityError");
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(broken);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(broken);
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(broken);
    vi.spyOn(Document.prototype, "cookie", "set").mockImplementation(() => {});
    const page = await load();
    render(<page.CookieConsent />);
    fireEvent.click(screen.getByRole("button", { name: "Принять" }));
    expect(page.calls("hit")).toHaveLength(1);
    expect(screen.getByRole("status")).toHaveTextContent("Аналитика включена, но браузер не дал сохранить выбор. Он действует, пока открыта эта вкладка.");
    fireEvent.click(screen.getByRole("button", { name: "Понятно" }));
    expect(screen.queryByRole("heading", { name: "Используем cookies" })).toBeNull();
    // A refusal in the same tab still wins at once.
    act(() => page.consent.openCookieSettings());
    fireEvent.click(screen.getByRole("button", { name: "Отклонить" }));
    expect(screen.getByRole("status")).toHaveTextContent("Аналитика отключена, но браузер не дал сохранить выбор.");
    expect(page.calls("destruct")).toHaveLength(1);
    page.metrika.reachGoal("brief_open");
    expect(page.calls("reachGoal")).toHaveLength(0);
    cleanup();
    page.stop();
    const next = await load();
    expect(next.consent.readConsent()).toBe("unset");
    expect(next.ym).not.toHaveBeenCalled();
  });

  it.each([
    ["damaged JSON", "{not json"],
    ["an unknown version", JSON.stringify({ v: "2030-01-01", c: "granted", t: Date.now() })],
    ["no date", JSON.stringify({ v: VERSION, c: "granted" })],
    ["a date that is not a number", JSON.stringify({ v: VERSION, c: "granted", t: "yesterday" })],
    ["a date in the future", JSON.stringify({ v: VERSION, c: "granted", t: Date.now() + DAY })],
    ["an unknown choice", JSON.stringify({ v: VERSION, c: "all", t: Date.now() })],
    ["a value from an older site version", "granted"],
    ["an older record shape", JSON.stringify({ analytics: true, date: "2026-10-01" })],
    ["a list", JSON.stringify(["granted"])],
  ])("treats %s as no decision and keeps analytics off", async (_name, raw) => {
    window.localStorage.setItem(KEY, raw);
    const page = await load({ entry: "?utm_source=yandex" });
    expect(page.consent.readConsent()).toBe("unset");
    page.metrika.reachGoal("lead_submit");
    expect(page.ym).not.toHaveBeenCalled();
    expect(tagScripts()).toHaveLength(0);
    expect(window.localStorage.getItem("pb-lead-channel")).toBeNull();
    render(<page.CookieConsent />);
    expect(screen.getByRole("button", { name: "Принять" })).toBeVisible();
  });
});

describe("the 180 days of a choice", () => {
  const start = new Date("2027-01-10T09:00:00Z").getTime();

  it("ends analytics in an open tab the moment the period runs out and asks again", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(start);
    grant(start - 179 * DAY);
    const page = await load({ entry: "?utm_source=yandex" });
    render(<page.CookieConsent />);
    expect(page.calls("hit")).toHaveLength(1);
    expect(page.lead.readLeadChannel()).toBe("direct");
    expect(screen.queryByRole("heading", { name: "Используем cookies" })).toBeNull();
    // No timer is set for more than half a day at once.
    const waits = vi.spyOn(globalThis, "setTimeout");
    act(() => { vi.advanceTimersByTime(DAY - 60_000); });
    expect(page.calls("destruct")).toHaveLength(0);
    act(() => { vi.advanceTimersByTime(120_000); });
    expect(Math.max(...waits.mock.calls.map((call) => Number(call[1] ?? 0)))).toBeLessThanOrEqual(12 * 3_600_000);
    expect(page.consent.readConsent()).toBe("unset");
    expect(page.calls("destruct")).toEqual([[ID, "destruct"]]);
    expect(flag()).toBe(true);
    expect(window.localStorage.getItem("pb-lead-channel")).toBeNull();
    expect(page.lead.readLeadChannel()).toBe("other");
    expect(screen.getByRole("heading", { name: "Используем cookies" })).toBeVisible();
    const sent = page.ym.mock.calls.length;
    for (const goal of ["brief_open", "brief_start", "brief_contacts", "brief_error", "brief_submit", "lead_submit"]) page.metrika.reachGoal(goal);
    page.metrika.trackPage(place("/blog"));
    expect(page.ym.mock.calls).toHaveLength(sent);
    // Only a new explicit choice starts analytics again.
    fireEvent.click(screen.getByRole("button", { name: "Принять" }));
    expect(page.calls("init")).toHaveLength(2);
    expect(JSON.parse(window.localStorage.getItem(KEY) ?? "{}")).toMatchObject({ c: "granted", t: Date.now() });
  });

  it.each([
    ["a goal", (page: Awaited<ReturnType<typeof load>>) => page.metrika.reachGoal("lead_submit")],
    ["a page view", (page: Awaited<ReturnType<typeof load>>) => page.metrika.trackPage(place("/blog"))],
    ["returning to the tab", () => document.dispatchEvent(new Event("visibilitychange"))],
    ["a page restored from the back-forward cache", () => window.dispatchEvent(new Event("pageshow"))],
    ["window focus", () => window.dispatchEvent(new Event("focus"))],
  ])("notices a period that ran out in the background on %s", async (_name, wake) => {
    vi.useFakeTimers();
    vi.setSystemTime(start);
    grant(start - 100 * DAY);
    window.localStorage.setItem("pb-lead-channel", "vk");
    const page = await load();
    expect(page.calls("hit")).toHaveLength(1);
    // The tab slept: the clock moved on, but no timer ran.
    vi.setSystemTime(start + 81 * DAY);
    const sent = page.ym.mock.calls.length;
    wake(page);
    expect(page.calls("destruct")).toHaveLength(1);
    expect(page.ym.mock.calls).toHaveLength(sent + 1);
    expect(page.calls("reachGoal")).toHaveLength(0);
    expect(page.calls("hit")).toHaveLength(1);
    expect(window.localStorage.getItem("pb-lead-channel")).toBeNull();
    expect(page.consent.readConsent()).toBe("unset");
  });

  it("is not extended by visits, navigation or goals", async () => {
    const at = Date.now() - 50 * DAY;
    grant(at);
    const page = await load();
    page.metrika.trackPage(place("/blog"));
    page.metrika.reachGoal("brief_open");
    window.dispatchEvent(new Event("focus"));
    page.apply();
    expect(JSON.parse(window.localStorage.getItem(KEY) ?? "{}")).toEqual({ v: VERSION, c: "granted", t: at });
    expect(document.cookie).not.toContain(KEY);
  });

  it("leaves no timers or listeners behind", async () => {
    vi.useFakeTimers();
    grant();
    const page = await load();
    const armed = vi.getTimerCount();
    page.stop();
    expect(vi.getTimerCount()).toBe(armed - 1);
    const again = page.consent.onConsentChange(() => {});
    expect(vi.getTimerCount()).toBe(armed);
    again();
    expect(vi.getTimerCount()).toBe(armed - 1);
    window.localStorage.removeItem(KEY);
    const sent = page.ym.mock.calls.length;
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
    window.dispatchEvent(new Event("focus"));
    expect(page.ym.mock.calls).toHaveLength(sent);
  });
});

describe("several tabs and quick changes", () => {
  it("stops the counter here when consent is withdrawn in another tab", async () => {
    grant(Date.now() - DAY);
    window.localStorage.setItem("pb-lead-channel", "direct");
    const page = await load();
    render(<page.CookieConsent />);
    page.metrika.trackPage(place("/blog"));
    expect(page.calls("hit")).toHaveLength(2);
    // The other tab saved a refusal.
    window.localStorage.setItem(KEY, JSON.stringify({ v: VERSION, c: "denied", t: Date.now() }));
    act(() => { window.dispatchEvent(new StorageEvent("storage", { key: KEY })); });
    expect(page.calls("destruct")).toHaveLength(1);
    expect(window.localStorage.getItem("pb-lead-channel")).toBeNull();
    page.metrika.reachGoal("telegram_click");
    page.metrika.trackPage(place("/kontakty"));
    expect(page.calls("reachGoal")).toHaveLength(0);
    expect(page.calls("hit")).toHaveLength(2);
    expect(screen.queryByRole("heading", { name: "Используем cookies" })).toBeNull();
    // Repeated notices of the same state change nothing.
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
    window.dispatchEvent(new StorageEvent("storage", { key: null }));
    expect(page.calls("destruct")).toHaveLength(1);
  });

  it("stops even when the other tab only managed to erase the permission", async () => {
    grant();
    const page = await load();
    window.localStorage.removeItem(KEY);
    page.metrika.reachGoal("whatsapp_click");
    expect(page.calls("reachGoal")).toHaveLength(0);
    expect(page.calls("destruct")).toHaveLength(1);
  });

  it("starts here once when permission is given in another tab, without doubling the view", async () => {
    const page = await load();
    expect(page.ym).not.toHaveBeenCalled();
    grant();
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
    window.dispatchEvent(new Event("focus"));
    page.apply();
    expect(page.calls("init")).toHaveLength(1);
    expect(page.calls("hit")).toHaveLength(1);
  });

  it("hears a choice from another tab even when nothing could be stored", async () => {
    const rooms: Array<{ onmessage: ((event: { data: unknown }) => void) | null }> = [];
    vi.stubGlobal("BroadcastChannel", class {
      onmessage: ((event: { data: unknown }) => void) | null = null;
      constructor() { rooms.push(this); }
      addEventListener(_type: string, listener: (event: { data: unknown }) => void) { this.onmessage = listener; }
      postMessage(data: unknown) { rooms.filter((room) => room !== this).forEach((room) => room.onmessage?.({ data })); }
      close() { rooms.splice(rooms.indexOf(this), 1); }
    });
    grant(Date.now() - DAY);
    const here = await load();
    expect(here.calls("hit")).toHaveLength(1);
    const other = await load();
    const broken = storageError("SecurityError");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(broken);
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(broken);
    vi.spyOn(Document.prototype, "cookie", "set").mockImplementation(() => {});
    other.consent.saveConsent("denied");
    expect(here.consent.readConsent()).toBe("denied");
    here.metrika.reachGoal("lead_submit");
    expect(here.calls("reachGoal")).toHaveLength(0);
    // Both page copies share the one stub: each stopped its own counter once.
    expect(other.calls("destruct")).toHaveLength(2);
  });

  it("drops the waiting calls when consent is withdrawn while the script is still loading", async () => {
    const page = await load({ stub: false });
    const queue = () => (window as unknown as { ym?: { a?: unknown[][] } }).ym?.a ?? [];
    page.consent.saveConsent("granted");
    expect(tagScripts()).toHaveLength(1);
    expect(queue().map((call) => call[1])).toEqual(["init", "hit"]);
    page.consent.saveConsent("denied");
    expect(queue()).toEqual([]);
    expect(flag()).toBe(true);
    page.metrika.reachGoal("lead_submit");
    page.metrika.trackPage(place("/blog"));
    expect(queue()).toEqual([]);
    // Accept, refuse and accept again in a row: one script, one start and one view are left waiting.
    page.consent.saveConsent("granted");
    page.consent.saveConsent("denied");
    page.consent.saveConsent("granted");
    expect(tagScripts()).toHaveLength(1);
    expect(queue().map((call) => call[1])).toEqual(["init", "hit"]);
    expect(flag()).toBe(false);
    page.metrika.reachGoal("max_click");
    expect(queue().map((call) => call[1])).toEqual(["init", "hit", "reachGoal"]);
  });
});

describe("card and footer wording", () => {
  it("shows the short approved text and names the footer links", async () => {
    const page = await load();
    render(<page.CookieConsent />);
    expect(screen.getByRole("heading", { name: "Используем cookies" })).toBeVisible();
    expect(screen.getByText(/С вашего согласия мы анализируем посещаемость, чтобы сделать сайт удобнее\./)).toBeVisible();
    expect(screen.getByRole("link", { name: "Подробнее о cookies" })).toHaveAttribute("href", "/cookies");
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Принять", "Отклонить"]);
    expect(document.body.textContent).not.toMatch(/Метрик|Вебвизор|Яндекс/);
    const { LEGAL_LINKS } = await import("@/components/pinkbyte/legal-docs");
    expect(LEGAL_LINKS.map((link) => link.label)).toEqual(["Политика конфиденциальности", "Согласие на обработку персональных данных", "Политика cookies"]);
  });

  it("gives one rule for the end of processing in the policy and in the consent", async () => {
    const { LEGAL_DOCS } = await import("@/components/pinkbyte/legal-docs");
    const policy = JSON.stringify(LEGAL_DOCS["/privacy-policy"]);
    const consent = JSON.stringify(LEGAL_DOCS["/consent"]);
    const done = "работа по обращению завершена: договор заключён либо одна из сторон отказалась от дальнейшего обсуждения";
    for (const text of [policy, consent]) {
      expect(text).toContain(done);
      expect(text).toContain("смотря что наступит раньше");
      expect(text).toContain("не более тридцати дней");
      expect(text).not.toMatch(/далее до отзыва согласия|бессрочн/);
    }
    const cookies = JSON.stringify(LEGAL_DOCS["/cookies"]);
    for (const key of ["pb-cookie-consent", "pb-lead-channel", "pb-reload-at", "tanstack_router_reload:*", "tsr-scroll-restoration-v1_3", "pb_crm"]) expect(cookies).toContain(key);
  });
});
