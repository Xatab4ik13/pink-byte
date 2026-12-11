import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  RUSDOORS_SITE,
  RUSDOORS_TERM,
  RUSDOORS_SUPPLIERS,
  RUSDOORS_CATALOG_SIZE,
  RUSDOORS_FACTS,
  RUSDOORS_METRICS,
  RUSDOORS_FAQ,
  RUSDOORS_BEFORE_AFTER,
} from "@/components/pinkbyte/rusdoors-data";

const values = (rows: { k: string; v: string }[]) => rows.map((r) => `${r.k} ${r.v}`);

const copy = [...RUSDOORS_FACTS, ...RUSDOORS_METRICS].map((r) => `${r.k} ${r.v}`)
  .concat(RUSDOORS_BEFORE_AFTER.map((r) => `${r.k} ${r.before} ${r.after}`))
  .concat(RUSDOORS_FAQ.map((f) => `${f.q} ${f.a}`));

describe("RusDoors case data", () => {
  it("keeps the launch term the owner gave", () => {
    expect(RUSDOORS_TERM).toBe("4 недели");
    expect(RUSDOORS_METRICS.map((m) => m.v)).toContain(RUSDOORS_TERM);
  });

  it("keeps the supplier count the owner gave", () => {
    expect(RUSDOORS_SUPPLIERS).toBe("10");
    expect(RUSDOORS_METRICS.map((m) => m.v)).toContain(RUSDOORS_SUPPLIERS);
    expect(copy.some((text) => text.includes("10 поставщиков"))).toBe(true);
  });

  it("keeps the catalog size above ten thousand cards", () => {
    expect(RUSDOORS_CATALOG_SIZE).toBe("10 000+");
    expect(RUSDOORS_METRICS.map((m) => m.v)).toContain(RUSDOORS_CATALOG_SIZE);
    expect(copy.some((text) => text.includes("Более 10 000"))).toBe(true);
  });

  it("keeps the offline sales channel as the starting point", () => {
    expect(RUSDOORS_BEFORE_AFTER.find((r) => r.k === "Канал продаж")?.before).toBe("Только офлайн");
  });

  it("prices the store from the studio rate", () => {
    const price = RUSDOORS_FAQ.find((f) => f.q === "Сколько стоит магазин с каталогом поставщиков?");
    expect(price?.a).toContain("от 40 000 ₽");
  });

  it("links the case to the store", () => {
    expect(RUSDOORS_SITE).toBe("https://rusdoors.su/");
    expect(values(RUSDOORS_FACTS)).toContain("Сайт rusdoors.su");
  });

  it("keeps the management system out of the screenshots", () => {
    expect(copy.filter((text) => text.toLowerCase().includes("скриншот системы"))).toEqual([]);
  });

  it("lists the case in the sitemap", () => {
    const sitemap = readFileSync(join(process.cwd(), "public", "sitemap.xml"), "utf8");
    expect(sitemap).toContain("<loc>https://pinkbyte.pro/portfolio/rusdoors</loc>");
  });

  it("keeps em dashes out of the visible copy", () => {
    expect(copy.filter((text) => text.includes("—"))).toEqual([]);
  });
});
