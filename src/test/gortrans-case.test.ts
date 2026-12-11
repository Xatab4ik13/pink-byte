import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { GORTANS_BOT, GORTANS_BOT_NICK, GORTANS_TERM, GORTANS_FACTS, GORTANS_METRICS, GORTANS_FAQ, GORTANS_BEFORE_AFTER } from "@/components/pinkbyte/gortrans-data";

const values = (rows: { k: string; v: string }[]) => rows.map((r) => `${r.k} ${r.v}`);

describe("GorTrans case data", () => {
  it("keeps the launch term the owner gave", () => {
    expect(GORTANS_TERM).toBe("2 недели");
    expect(values(GORTANS_FACTS)).toContain(`Срок ${GORTANS_TERM}`);
  });

  it("keeps the daily finds and monthly request volumes", () => {
    expect(GORTANS_METRICS.map((m) => m.v)).toEqual(["40-50", "600-800", "Меньше звонков"]);
  });

  it("prices the mini app from the studio rate", () => {
    const price = GORTANS_FAQ.find((f) => f.q === "Сколько стоит Telegram Mini App?");
    expect(price?.a).toContain("от 90 000 ₽");
  });

  it("links the case to the bot the app opens in", () => {
    expect(GORTANS_BOT).toBe("https://t.me/GorTrans39_bot");
    expect(GORTANS_BOT_NICK).toBe("@GorTrans39_bot");
    expect(values(GORTANS_FACTS)).toContain(`Приложение ${GORTANS_BOT_NICK}`);
  });

  it("lists the case in the sitemap", () => {
    const sitemap = readFileSync(join(process.cwd(), "public", "sitemap.xml"), "utf8");
    expect(sitemap).toContain("<loc>https://pinkbyte.pro/portfolio/gortrans</loc>");
  });

  it("keeps em dashes out of the visible copy", () => {
    const copy = [...GORTANS_FACTS, ...GORTANS_METRICS].map((r) => `${r.k} ${r.v}`)
      .concat(GORTANS_BEFORE_AFTER.map((r) => `${r.k} ${r.before} ${r.after}`))
      .concat(GORTANS_FAQ.map((f) => `${f.q} ${f.a}`));
    expect(copy.filter((text) => text.includes("—"))).toEqual([]);
  });
});
