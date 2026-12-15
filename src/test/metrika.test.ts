import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const place = (pathname: string, search = "", hostname = "pinkbyte.pro") => ({ hostname, pathname, search, origin: `https://${hostname}` });

async function load() {
  vi.resetModules();
  const ym = vi.fn();
  vi.stubGlobal("ym", ym);
  return { ym, metrika: await import("@/lib/metrika") };
}
const calls = (ym: ReturnType<typeof vi.fn>, kind: string) => ym.mock.calls.filter((call) => call[1] === kind);

beforeEach(() => { window.history.replaceState(null, "", "/"); });
afterEach(() => { vi.unstubAllGlobals(); });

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
