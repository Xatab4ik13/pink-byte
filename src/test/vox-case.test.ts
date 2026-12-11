import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { VOX_SITE, VOX_INSTAGRAM, VOX_TERM, VOX_SALES_GROWTH, VOX_CATALOG_SIZE, VOX_FACTS, VOX_METRICS, VOX_FAQ, VOX_BEFORE_AFTER } from "@/components/pinkbyte/vox-data";

const values = (rows: { k: string; v: string }[]) => rows.map((r) => `${r.k} ${r.v}`);

const copy = [...VOX_FACTS, ...VOX_METRICS].map((r) => `${r.k} ${r.v}`)
  .concat(VOX_BEFORE_AFTER.map((r) => `${r.k} ${r.before} ${r.after}`))
  .concat(VOX_FAQ.map((f) => `${f.q} ${f.a}`));

describe("VOX case data", () => {
  it("keeps the launch term the owner gave", () => {
    expect(VOX_TERM).toBe("2-3 недели");
    expect(VOX_METRICS.map((m) => m.v)).toContain(VOX_TERM);
  });

  it("keeps the sales growth over the Instagram volume", () => {
    expect(VOX_SALES_GROWTH).toBe("+30%");
    expect(VOX_METRICS.map((m) => m.v)).toContain(VOX_SALES_GROWTH);
    expect(VOX_BEFORE_AFTER.find((r) => r.k === "Объём продаж")?.after).toContain("30%");
  });

  it("keeps the catalog size shown on the store", () => {
    expect(VOX_CATALOG_SIZE).toBe("163");
    expect(VOX_METRICS.map((m) => m.v)).toContain(VOX_CATALOG_SIZE);
    expect(copy.some((text) => text.includes(VOX_CATALOG_SIZE))).toBe(true);
  });

  it("prices the store from the studio rate", () => {
    const price = VOX_FAQ.find((f) => f.q === "Сколько стоит интернет-магазин одежды?");
    expect(price?.a).toContain("от 40 000 ₽");
  });

  it("links the case to the store and the brand profile", () => {
    expect(VOX_SITE).toBe("https://voxmiss.ru/");
    expect(VOX_INSTAGRAM).toBe("https://www.instagram.com/vox_alisalanskaja/");
    expect(values(VOX_FACTS)).toContain("Сайт voxmiss.ru");
  });

  it("keeps the admin panel out of the case", () => {
    expect(copy.filter((text) => text.toLowerCase().includes("админк"))).toEqual([]);
  });

  it("lists the case in the sitemap", () => {
    const sitemap = readFileSync(join(process.cwd(), "public", "sitemap.xml"), "utf8");
    expect(sitemap).toContain("<loc>https://pinkbyte.pro/portfolio/vox</loc>");
  });

  it("keeps em dashes out of the visible copy", () => {
    expect(copy.filter((text) => text.includes("—"))).toEqual([]);
  });
});
