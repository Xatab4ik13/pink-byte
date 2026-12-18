import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const place = (pathname: string, search = "", hostname = "pinkbyte.pro") => ({ hostname, pathname, search, origin: `https://${hostname}` });

async function load() {
  vi.resetModules();
  const ym = vi.fn();
  vi.stubGlobal("ym", ym);
  return { ym, metrika: await import("@/lib/metrika") };
}
const calls = (ym: ReturnType<typeof vi.fn>, kind: string) => ym.mock.calls.filter((call) => call[1] === kind);

const tagScripts = () => [...document.head.querySelectorAll<HTMLScriptElement>('script[src*="mc.yandex.ru"]')];
const setReferrer = (value: string) => Object.defineProperty(document, "referrer", { value, configurable: true });

// These cases describe the counter itself, so the visitor has already allowed analytics; consent has its own tests.
beforeEach(() => {
  window.history.replaceState(null, "", "/");
  window.localStorage.setItem("pb-cookie-consent", JSON.stringify({ v: "2026-12-18", c: "granted", t: Date.now() }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  window.localStorage.clear();
  tagScripts().forEach((script) => script.remove());
  delete (window as unknown as { ym?: unknown }).ym;
  delete (document as unknown as { referrer?: string }).referrer;
});

describe("metrika", () => {
  it("counts only public pages of the live site", async () => {
    const { metrika } = await load();
    expect(metrika.isTrackedPage("pinkbyte.pro", "/kontakty")).toBe(true);
    expect(metrika.isTrackedPage("www.pinkbyte.pro", "/")).toBe(true);
    expect(metrika.isTrackedPage("pinkbyte.pro", "/admin")).toBe(false);
    expect(metrika.isTrackedPage("pinkbyte.pro", "/auth")).toBe(false);
    expect(metrika.isTrackedPage("localhost", "/")).toBe(false);
    expect(metrika.isTrackedPage("id-preview--x.lovable.app", "/")).toBe(false);
    expect(metrika.isTrackedPage("notpinkbyte.pro", "/")).toBe(false);
  });

  it("starts one counter and sends one view per page change", async () => {
    const { ym, metrika } = await load();
    metrika.trackPage(place("/"));
    metrika.trackPage(place("/"));
    metrika.trackPage(place("/", "?category=shop"));
    metrika.trackPage(place("/blog"));
    expect(calls(ym, "init")).toHaveLength(1);
    expect(calls(ym, "init")[0]?.[0]).toBe(113930699);
    expect(calls(ym, "init")[0]?.[2]).toMatchObject({ defer: true });
    expect(calls(ym, "hit").map((call) => call[2])).toEqual(["https://pinkbyte.pro/", "https://pinkbyte.pro/blog"]);
    expect(calls(ym, "hit")[1]?.[3]).toEqual({ referer: "https://pinkbyte.pro/" });
  });

  it("loads the tag with the counter id, which ssr: true requires, exactly once", async () => {
    vi.resetModules();
    const metrika = await import("@/lib/metrika");
    metrika.trackPage(place("/"));
    metrika.trackPage(place("/blog"));
    metrika.trackPage(place("/kontakty"));
    const scripts = tagScripts();
    expect(scripts).toHaveLength(1);
    expect(scripts[0]?.src).toBe("https://mc.yandex.ru/metrika/tag.js?id=113930699");
    const queued = (window as unknown as { ym: { a: unknown[][] } }).ym.a;
    const inits = queued.filter((call) => call[1] === "init");
    expect(inits).toHaveLength(1);
    expect(inits[0]?.[0]).toBe(113930699);
    expect(inits[0]?.[2]).toMatchObject({ ssr: true, defer: true, webvisor: true, clickmap: true, trackLinks: true, accurateTrackBounce: true });
    // The shared tag.js without an id ignores init when ssr is on: the two must never be combined.
    for (const call of inits) {
      if ((call[2] as { ssr?: boolean }).ssr) expect(scripts[0]?.src).toMatch(/\/tag\.js\?id=113930699$/);
    }
    expect(queued.filter((call) => call[1] === "hit").map((call) => call[2]))
      .toEqual(["https://pinkbyte.pro/", "https://pinkbyte.pro/blog", "https://pinkbyte.pro/kontakty"]);
  });

  it("starts the counter with cleaned page and referrer addresses", async () => {
    setReferrer("https://user:pass@yandex.ru/search/?text=ivan@mail.ru&utm_source=yandex#frag");
    const { ym, metrika } = await load();
    metrika.trackPage(place("/blog", "?q=ivan@mail.ru&token=abc&utm_medium=cpc&ysclid=9"));
    const options = calls(ym, "init")[0]?.[2];
    expect(options).toMatchObject({
      url: "https://pinkbyte.pro/blog?utm_medium=cpc&ysclid=9",
      referrer: "https://yandex.ru/search/?utm_source=yandex",
    });
    expect(calls(ym, "hit")[0]).toEqual([113930699, "hit", "https://pinkbyte.pro/blog?utm_medium=cpc&ysclid=9", { referer: "https://yandex.ru/search/?utm_source=yandex" }]);
    expect(JSON.stringify(ym.mock.calls)).not.toMatch(/ivan|token|pass|frag/);
  });

  it("keeps an absent referrer empty and reduces private pages to the site root", async () => {
    const { metrika } = await load();
    expect(metrika.cleanReferrer("")).toBe("");
    expect(metrika.cleanReferrer("not a url")).toBe("");
    expect(metrika.cleanReferrer("android-app://com.app/?token=1")).toBe("");
    expect(metrika.cleanReferrer("https://pinkbyte.pro/auth?extra=pb_ref")).toBe("https://pinkbyte.pro/");
    expect(metrika.cleanReferrer("https://pinkbyte.pro/admin/deals?id=5")).toBe("https://pinkbyte.pro/");
    expect(metrika.cleanReferrer("https://pinkbyte.pro/api/crm/files?token=pb_token")).toBe("https://pinkbyte.pro/");
    expect(metrika.cleanReferrer("https://crm.pinkbyte.pro/auth/confirm#private")).toBe("https://crm.pinkbyte.pro/");
    expect(metrika.cleanReferrer("https://google.com/search?q=secret&gclid=4")).toBe("https://google.com/search?gclid=4");
  });

  it.each([
    ["https://pinkbyte.pro/auth?extra=pb_ref", "https://pinkbyte.pro/"],
    ["https://pinkbyte.pro/admin", "https://pinkbyte.pro/"],
    ["https://pinkbyte.pro/api?token=pb_token", "https://pinkbyte.pro/"],
    ["https://pinkbyte.pro/admin/deals/42?secret=pb_secret", "https://pinkbyte.pro/"],
    ["https://pinkbyte.pro/auth/confirm?code=pb_code", "https://pinkbyte.pro/"],
    ["https://pinkbyte.pro/api/crm/files?token=pb_token", "https://pinkbyte.pro/"],
    ["https://yandex.ru/search/?text=pb_query&utm_source=yandex", "https://yandex.ru/search/?utm_source=yandex"],
  ])("passes a safe referrer to init and the first hit: %s", async (referrer, expected) => {
    setReferrer(referrer);
    const { ym, metrika } = await load();
    metrika.trackPage(place("/kontakty"));
    expect(calls(ym, "init")).toHaveLength(1);
    expect(calls(ym, "init")[0]?.[2]).toMatchObject({ referrer: expected });
    expect(calls(ym, "hit")).toHaveLength(1);
    expect(calls(ym, "hit")[0]?.[3]).toEqual({ referer: expected });
  });

  it("sends every existing goal by its identifier", async () => {
    const { ym, metrika } = await load();
    vi.stubGlobal("location", { ...place("/kontakty"), reload: vi.fn() });
    metrika.trackPage(place("/kontakty"));
    const goals = ["brief_open", "brief_submit", "lead_submit"];
    goals.forEach((goal) => metrika.reachGoal(goal));
    const stop = metrika.watchMessengerClicks();
    for (const href of ["https://t.me/pinkbyt", "https://wa.me/79992167676", "https://max.ru/u/f9LHodD0cOLBwIyoEd-ExnzQMqCzTx9VtKyn2HKENvXJMpsSyVQZz6EjQ4s", "https://t.me/GorTrans39_bot"]) {
      const link = document.createElement("a");
      link.href = href;
      link.addEventListener("click", (event) => event.preventDefault());
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
    stop();
    expect(calls(ym, "reachGoal").map((call) => call[2]))
      .toEqual([...goals, "telegram_click", "whatsapp_click", "max_click"]);
  });

  it("keeps campaign markers and drops other query values from the address", async () => {
    const { metrika } = await load();
    expect(metrika.cleanPageUrl("https://pinkbyte.pro", "/blog", "?q=ivan@mail.ru&utm_source=yandex&yclid=7&token=abc"))
      .toBe("https://pinkbyte.pro/blog?utm_source=yandex&yclid=7");
  });

  it("sends nothing on previews, localhost, CRM and sign-in", async () => {
    const { ym, metrika } = await load();
    metrika.trackPage(place("/", "", "localhost"));
    metrika.trackPage(place("/admin"));
    metrika.trackPage(place("/auth"));
    metrika.trackPage(place("/api"));
    metrika.trackPage(place("/admin/deals/42"));
    metrika.reachGoal("brief_open");
    expect(ym).not.toHaveBeenCalled();
  });

  it("sends goals only after the counter started on a public page", async () => {
    const { ym, metrika } = await load();
    vi.stubGlobal("location", { ...place("/kontakty"), reload: vi.fn() });
    metrika.reachGoal("lead_submit");
    expect(calls(ym, "reachGoal")).toHaveLength(0);
    metrika.trackPage(place("/kontakty"));
    metrika.reachGoal("lead_submit");
    expect(calls(ym, "reachGoal")).toEqual([[113930699, "reachGoal", "lead_submit"]]);
  });

  it("keeps the site working when the tag is blocked or fails", async () => {
    vi.resetModules();
    const metrika = await import("@/lib/metrika");
    vi.stubGlobal("location", { ...place("/kontakty"), reload: vi.fn() });
    // The script never loads: calls only queue up, nothing throws and no second script appears.
    expect(() => { metrika.trackPage(place("/kontakty")); metrika.reachGoal("lead_submit"); metrika.trackPage(place("/blog")); }).not.toThrow();
    expect(tagScripts()).toHaveLength(1);
    const broken = vi.fn(() => { throw new Error("blocked"); });
    (window as unknown as { ym: unknown }).ym = broken;
    expect(() => { metrika.trackPage(place("/")); metrika.reachGoal("brief_open"); }).not.toThrow();
    expect(broken).toHaveBeenCalled();
  });

  it("works without cookies and never reads them itself", async () => {
    const { ym, metrika } = await load();
    const cookie = vi.spyOn(document, "cookie", "get").mockImplementation(() => { throw new Error("cookies are blocked"); });
    metrika.trackPage(place("/"));
    expect(calls(ym, "hit")).toHaveLength(1);
    expect(cookie).not.toHaveBeenCalled();
    cookie.mockRestore();
  });

  it("hides typed and attached data from the session recorder", async () => {
    const { readFileSync } = await import("node:fs");
    const read = (file: string) => readFileSync(file, "utf8");
    expect(read("src/components/ui/input.tsx")).toContain("ym-disable-keys");
    expect(read("src/components/ui/textarea.tsx")).toContain("ym-disable-keys");
    const contacts = read("src/routes/kontakty.tsx");
    expect(contacts).toMatch(/className="ym-hide-content[^"]*">\{files\.map/);
    // Every text field of the public forms goes through the shared protected components.
    for (const file of ["src/routes/kontakty.tsx", "src/components/pinkbyte/BriefContactForm.tsx", "src/components/pinkbyte/BriefDialog.tsx"]) {
      const raw = read(file).match(/<(input|textarea)\b[^>]*>/g) ?? [];
      expect(raw.filter((tag) => !/type="(file|checkbox)"/.test(tag))).toEqual([]);
    }
  });

  it("names goals only for the studio's own messengers", async () => {
    const { metrika } = await load();
    expect(metrika.messengerGoal("https://t.me/pinkbyt")).toBe("telegram_click");
    expect(metrika.messengerGoal("https://t.me/pinkbyt/?start=1")).toBe("telegram_click");
    expect(metrika.messengerGoal("https://wa.me/79992167676")).toBe("whatsapp_click");
    expect(metrika.messengerGoal("https://max.ru/u/f9LHodD0cOLBwIyoEd-ExnzQMqCzTx9VtKyn2HKENvXJMpsSyVQZz6EjQ4s")).toBe("max_click");
    expect(metrika.messengerGoal("https://t.me/GorTrans39_bot")).toBeNull();
    expect(metrika.messengerGoal("https://wa.me/79000000000")).toBeNull();
    expect(metrika.messengerGoal("mailto:info@pinkbyte.pro")).toBeNull();
  });
});
