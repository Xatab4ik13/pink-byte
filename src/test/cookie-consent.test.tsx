import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) => <a href={to} className={className}>{children}</a>,
  useRouterState: ({ select }: { select: (state: { location: { pathname: string } }) => unknown }) => select({ location: { pathname: window.location.pathname } }),
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => vi.fn() }));
vi.mock("@/components/pinkbyte/brief-contact.functions", () => ({ submitBriefContact: vi.fn() }));

const KEY = "pb-cookie-consent";
const DAY = 86_400_000;
const ID = 113930699;
const place = (pathname: string, search = "", hostname = "pinkbyte.pro") => ({ hostname, pathname, search, origin: `https://${hostname}` });
const tagScripts = () => [...document.head.querySelectorAll<HTMLScriptElement>('script[src*="mc.yandex.ru"]')];
const stored = () => JSON.parse(window.localStorage.getItem(KEY) ?? "null") as { v: string; c: string; t: number } | null;

/** Fresh modules, as on a new page load; `ym` is a stub, nothing reaches the real counter. */
async function load() {
  vi.resetModules();
  const ym = vi.fn();
  vi.stubGlobal("ym", ym);
  const consent = await import("@/lib/cookie-consent");
  const metrika = await import("@/lib/metrika");
  const lead = await import("@/components/pinkbyte/lead-channel");
  const { CookieConsent } = await import("@/components/pinkbyte/CookieConsent");
  // The same wiring the root layout uses.
  const apply = (entry = "") => {
    if (consent.analyticsAllowed()) { lead.rememberLeadChannel(entry); metrika.trackPage(place(window.location.pathname, entry)); }
    else { metrika.stopAnalytics(); lead.forgetLeadChannel(); }
  };
  const calls = (kind: string) => ym.mock.calls.filter((call) => call[1] === kind);
  return { ym, calls, consent, metrika, lead, CookieConsent, apply };
}

beforeEach(() => { window.history.replaceState(null, "", "/"); vi.stubGlobal("BroadcastChannel", undefined); vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} }); });
afterEach(() => {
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

describe("cookie consent", () => {
  it("asks on the first visit and keeps analytics off until the visitor decides", async () => {
    const { ym, consent, metrika, apply, CookieConsent } = await load();
    expect(consent.readConsent()).toBe("unset");
    apply("?utm_source=yandex&yclid=7");
    render(<CookieConsent />);
    expect(screen.getByRole("heading", { name: "Используем cookies" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Принять" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Отклонить" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Подробнее о cookies" })).toHaveAttribute("href", "/cookies");
    expect(document.body.textContent).not.toMatch(/Метрик|Вебвизор|Яндекс/);
    // Navigation and goals before a decision: no script, no call, nothing kept for later.
    metrika.trackPage(place("/blog"));
    metrika.reachGoal("brief_open");
    expect(tagScripts()).toHaveLength(0);
    expect(ym).not.toHaveBeenCalled();
    expect(window.localStorage.getItem("pb-lead-channel")).toBeNull();
    expect(stored()).toBeNull();
  });

  it("starts the counter once on accept, with one view of the current page and the entry campaign", async () => {
    const { calls, apply, consent, metrika, lead, CookieConsent } = await load();
    const entry = "?utm_source=yandex&yclid=7&secret=1";
    apply(entry);
    consent.onConsentChange(() => apply(entry));
    window.history.replaceState(null, "", "/kontakty");
    metrika.trackPage(place("/kontakty"));
    render(<CookieConsent />);
    fireEvent.click(screen.getByRole("button", { name: "Принять" }));
    expect(screen.queryByRole("heading", { name: "Используем cookies" })).toBeNull();
    expect(stored()).toMatchObject({ v: consent.CONSENT_VERSION, c: "granted" });
    expect(Object.keys(stored() ?? {}).sort()).toEqual(["c", "t", "v"]);
    expect(calls("init")).toHaveLength(1);
    expect(calls("init")[0]?.[0]).toBe(ID);
    expect(calls("init")[0]?.[2]).toMatchObject({ ssr: true, defer: true, webvisor: true, clickmap: true, trackLinks: true, accurateTrackBounce: true });
    expect(calls("hit").map((call) => call[2])).toEqual(["https://pinkbyte.pro/kontakty?utm_source=yandex&yclid=7"]);
    expect(lead.readLeadChannel()).toBe("direct");
    // Later pages are counted once each, and the campaign is not repeated.
    metrika.trackPage(place("/kontakty"));
    metrika.trackPage(place("/blog"));
    expect(calls("init")).toHaveLength(1);
    expect(calls("hit").map((call) => call[2])).toEqual(["https://pinkbyte.pro/kontakty?utm_source=yandex&yclid=7", "https://pinkbyte.pro/blog"]);
    // Existing goals keep their names.
    vi.stubGlobal("location", { ...place("/blog"), reload: vi.fn() });
    for (const goal of ["brief_open", "brief_start", "brief_contacts", "brief_error", "brief_submit", "lead_submit"]) metrika.reachGoal(goal);
    expect(calls("reachGoal").map((call) => call[2])).toEqual(["brief_open", "brief_start", "brief_contacts", "brief_error", "brief_submit", "lead_submit"]);
  });

  it("stays silent after a refusal and does not ask again", async () => {
    const first = await load();
    first.apply("?utm_source=vk");
    first.consent.onConsentChange(() => first.apply("?utm_source=vk"));
    render(<first.CookieConsent />);
    fireEvent.click(screen.getByRole("button", { name: "Отклонить" }));
    expect(stored()).toMatchObject({ c: "denied" });
    first.metrika.trackPage(place("/blog"));
    first.metrika.reachGoal("lead_submit");
    expect(first.ym).not.toHaveBeenCalled();
    expect(tagScripts()).toHaveLength(0);
    expect(first.lead.readLeadChannel()).toBe("other");
    cleanup();
    // Next visit: the choice is remembered, the card is not shown and analytics is still off.
    const next = await load();
    next.apply("?utm_source=vk");
    render(<next.CookieConsent />);
    expect(screen.queryByRole("heading", { name: "Используем cookies" })).toBeNull();
    expect(next.ym).not.toHaveBeenCalled();
    expect(window.localStorage.getItem("pb-lead-channel")).toBeNull();
  });

  it("starts analytics on a repeat visit after acceptance without asking", async () => {
    window.localStorage.setItem(KEY, JSON.stringify({ v: "2026-12-18", c: "granted", t: Date.now() - 30 * DAY }));
    const { calls, apply, CookieConsent } = await load();
    apply();
    render(<CookieConsent />);
    expect(screen.queryByRole("heading", { name: "Используем cookies" })).toBeNull();
    expect(calls("init")).toHaveLength(1);
    expect(calls("hit")).toHaveLength(1);
    expect(tagScripts()).toHaveLength(0); // the stub stands for an already loaded tag
  });

  it("lets the visitor change the decision from the footer and withdraw consent", async () => {
    window.localStorage.setItem(KEY, JSON.stringify({ v: "2026-12-18", c: "granted", t: Date.now() }));
    window.localStorage.setItem("pb-lead-channel", "direct");
    window.localStorage.setItem("_ym113930699_lsid", "1");
    window.localStorage.setItem("pb-keep", "1");
    window.sessionStorage.setItem("pb-reload-at", "1");
    document.cookie = "_ym_uid=1; path=/";
    document.cookie = "pb_other=1; path=/";
    const { calls, apply, consent, metrika, lead, CookieConsent } = await load();
    apply();
    consent.onConsentChange(() => apply());
    render(<CookieConsent />);
    fireEvent.click(document.body.appendChild(Object.assign(document.createElement("button"), { onclick: consent.openCookieSettings })));
    expect(await screen.findByText("Сейчас аналитические cookies разрешены.")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Отклонить" }));
    expect(stored()).toMatchObject({ c: "denied" });
    expect(calls("destruct")).toEqual([[ID, "destruct"]]);
    expect((window as unknown as Record<string, unknown>)[`disableYaCounter${ID}`]).toBe(true);
    expect(document.cookie).not.toContain("_ym_uid");
    expect(document.cookie).toContain("pb_other");
    expect(window.localStorage.getItem("_ym113930699_lsid")).toBeNull();
    expect(window.localStorage.getItem("pb-lead-channel")).toBeNull();
    // Necessary records stay.
    expect(window.localStorage.getItem("pb-keep")).toBe("1");
    expect(window.sessionStorage.getItem("pb-reload-at")).toBe("1");
    const sent = calls("hit").length;
    metrika.trackPage(place("/blog"));
    metrika.reachGoal("lead_submit");
    expect(calls("hit")).toHaveLength(sent);
    expect(calls("reachGoal")).toHaveLength(0);
    expect(lead.readLeadChannel()).toBe("other");
    // Accepting again restarts the counter in the same page.
    consent.openCookieSettings();
    fireEvent.click(await screen.findByRole("button", { name: "Принять" }));
    expect(calls("init")).toHaveLength(2);
    expect((window as unknown as Record<string, unknown>)[`disableYaCounter${ID}`]).toBe(false);
    expect(calls("hit")).toHaveLength(sent + 1);
  });

  it("asks again after 180 days and after a change of terms", async () => {
    const { consent } = await load();
    const now = Date.now();
    expect(consent.CONSENT_DAYS).toBe(180);
    consent.saveConsent("granted", now);
    expect(consent.readConsent(now + 180 * DAY - 1000)).toBe("granted");
    expect(consent.readConsent(now + 180 * DAY + 1000)).toBe("unset");
    consent.saveConsent("denied", now);
    expect(consent.readConsent(now + 181 * DAY)).toBe("unset");
    // A new page load reads only what is stored: other terms, damage or an unknown choice mean no decision.
    for (const raw of [JSON.stringify({ v: "2020-01-01", c: "granted", t: now }), "not json", JSON.stringify({ v: consent.CONSENT_VERSION, c: "yes", t: now })]) {
      window.localStorage.setItem(KEY, raw);
      expect((await load()).consent.readConsent(now)).toBe("unset");
    }
  });

  it("keeps analytics off when storage is unavailable and honours a choice only for the open page", async () => {
    const broken = () => { throw new Error("storage is blocked"); };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(broken);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(broken);
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(broken);
    const first = await load();
    expect(() => first.apply("?utm_source=yandex")).not.toThrow();
    expect(first.consent.readConsent()).toBe("unset");
    expect(first.ym).not.toHaveBeenCalled();
    render(<first.CookieConsent />);
    expect(screen.getByRole("button", { name: "Принять" })).toBeVisible();
    first.consent.onConsentChange(() => first.apply());
    fireEvent.click(screen.getByRole("button", { name: "Принять" }));
    expect(first.calls("hit")).toHaveLength(1);
    expect(first.lead.readLeadChannel()).toBe("other");
    cleanup();
    // A new page load has no confirmed permission.
    const next = await load();
    next.apply();
    expect(next.consent.readConsent()).toBe("unset");
    expect(next.ym).not.toHaveBeenCalled();
  });

  it("never counts service pages and shows no card there, even with permission", async () => {
    window.localStorage.setItem(KEY, JSON.stringify({ v: "2026-12-18", c: "granted", t: Date.now() }));
    const { ym, metrika, CookieConsent, consent } = await load();
    for (const path of ["/admin", "/admin/deals/42", "/auth", "/api"]) metrika.trackPage(place(path));
    metrika.trackPage(place("/", "", "localhost"));
    expect(ym).not.toHaveBeenCalled();
    window.localStorage.clear();
    window.history.replaceState(null, "", "/admin");
    render(<CookieConsent />);
    expect(consent.readConsent()).toBe("unset");
    expect(screen.queryByRole("heading", { name: "Используем cookies" })).toBeNull();
  });

  it("survives a blocked analytics server after acceptance", async () => {
    vi.resetModules();
    const consent = await import("@/lib/cookie-consent");
    const metrika = await import("@/lib/metrika");
    consent.saveConsent("granted");
    expect(() => { metrika.trackPage(place("/")); metrika.reachGoal("lead_submit"); metrika.trackPage(place("/blog")); }).not.toThrow();
    expect(tagScripts()).toHaveLength(1);
    (window as unknown as { ym: unknown }).ym = () => { throw new Error("blocked"); };
    expect(() => { metrika.trackPage(place("/kontakty")); metrika.stopAnalytics(); }).not.toThrow();
  });

  it("sends the brief with a neutral channel after a refusal and opens documents in a new tab", async () => {
    window.localStorage.setItem(KEY, JSON.stringify({ v: "2026-12-18", c: "denied", t: Date.now() }));
    window.localStorage.setItem("pb-lead-channel", "direct");
    vi.resetModules();
    const send = vi.fn().mockResolvedValue({ id: "1" });
    vi.doMock("@tanstack/react-start", () => ({ useServerFn: () => send }));
    const { BriefContactForm } = await import("@/components/pinkbyte/BriefContactForm");
    const brief = "Заявка на обсуждение проекта\n\nБизнес: Продаём мебель";
    render(<BriefContactForm brief={brief} onBack={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Имя"), { target: { value: "Андрей" } });
    fireEvent.change(screen.getByLabelText("Почта"), { target: { value: "test@example.ru" } });
    const box = screen.getByRole("checkbox");
    expect(box).not.toBeChecked();
    expect(screen.getByRole("button", { name: "Обсудить проект" })).toBeDisabled();
    const consentLink = screen.getByRole("link", { name: "согласие на обработку персональных данных" });
    expect(consentLink).toHaveAttribute("href", "/consent");
    expect(consentLink).toHaveAttribute("target", "_blank");
    const policy = screen.getByRole("link", { name: "Политика обработки персональных данных" });
    expect(policy).toHaveAttribute("href", "/privacy-policy");
    expect(policy).toHaveAttribute("target", "_blank");
    // Opening a document does not tick the box or clear the fields.
    fireEvent.click(consentLink);
    expect(box).not.toBeChecked();
    expect(screen.getByLabelText("Имя")).toHaveValue("Андрей");
    fireEvent.click(box);
    fireEvent.click(screen.getByRole("button", { name: "Обсудить проект" }));
    await screen.findByText("Заявка отправлена");
    expect(send).toHaveBeenCalledWith({ data: { name: "Андрей", email: "test@example.ru", phone: "", consent: true, brief, channel: "other" } });
    vi.doUnmock("@tanstack/react-start");
  });
});

describe("personal data consent in forms and documents", () => {
  const contacts = readFileSync("src/routes/kontakty.tsx", "utf8");
  const briefForm = readFileSync("src/components/pinkbyte/BriefContactForm.tsx", "utf8");

  it("replaces the fold-out texts with links to the documents in both forms", () => {
    for (const source of [contacts, briefForm]) {
      expect(source).not.toMatch(/<details|<summary/);
      expect(source).toMatch(/Даю\{" "\}\s*<a href="\/consent" target="_blank"[^>]*>согласие на обработку персональных данных<\/a>/);
      expect(source).toMatch(/<a href="\/privacy-policy" target="_blank"/);
      expect(source).toContain("useState(false)");
    }
    expect(contacts).toContain("ym-hide-content");
  });

  it("records the current consent version with both kinds of requests", async () => {
    const server = readFileSync("src/components/pinkbyte/brief-contact.functions.ts", "utf8");
    expect(server.match(/consent_version/g)).toHaveLength(2);
    expect(server.match(/\$\{PERSONAL_CONSENT_VERSION\}/g)).toHaveLength(2);
    const { PERSONAL_CONSENT_VERSION, LEGAL_DOCS } = await import("@/components/pinkbyte/legal-docs");
    expect(PERSONAL_CONSENT_VERSION).toMatch(/^\d{4}-\d{2}-\d{2}(-\d+)?$/);
    expect(JSON.stringify(LEGAL_DOCS["/consent"])).toContain(PERSONAL_CONSENT_VERSION);
  });

  it("publishes three complete documents with the operator's real details and no long dashes", async () => {
    const { LEGAL_DOCS } = await import("@/components/pinkbyte/legal-docs");
    const { INN, OGRNIP, EMAIL } = await import("@/components/pinkbyte/company-data");
    expect(INN).toBe("183212358703");
    expect(OGRNIP).toBe("324784700132872");
    expect(Object.keys(LEGAL_DOCS).sort()).toEqual(["/consent", "/cookies", "/privacy-policy"]);
    for (const doc of Object.values(LEGAL_DOCS)) {
      const text = JSON.stringify(doc);
      expect(text).toContain("Ходотович Алена Андреевна");
      expect(text).toContain(INN);
      expect(text).toContain(EMAIL);
      expect(text).not.toMatch(/Смирнов|772570384204|326774600300980|Садовники|40802810400009583370/);
      expect(text).not.toMatch(/[—–]|undefined|\[\.\.\.\]|XXXX|___/);
      const ids = doc.sections.map((section) => section.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const section of doc.sections) expect(section.blocks.length).toBeGreaterThan(0);
    }
    expect(JSON.stringify(LEGAL_DOCS["/privacy-policy"])).toContain(OGRNIP);
    expect(LEGAL_DOCS["/privacy-policy"].sections).toHaveLength(20);
    const consent = JSON.stringify(LEGAL_DOCS["/consent"]);
    expect(consent).not.toMatch(/Метрик|Вебвизор/);
    const cookies = JSON.stringify(LEGAL_DOCS["/cookies"]);
    for (const name of ["pb-cookie-consent", "pb-lead-channel", "_ym_uid", "Вебвизор", "180 дней"]) expect(cookies).toContain(name);
  });
});
