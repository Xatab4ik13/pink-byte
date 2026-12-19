import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (dir: string) => readdirSync(join(root, dir), { withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name) && !entry.name.startsWith("admin"))
  .map((entry) => ({ name: entry.name, text: readFileSync(join(root, dir, entry.name), "utf8") }));
const pages = [...read("src/routes"), ...read("src/components/pinkbyte"), { name: "seo.ts", text: readFileSync(join(root, "src/lib/seo.ts"), "utf8") }];

describe("public copy states only what the studio can confirm", () => {
  it("has no ratings, awards or review markup", () => {
    const found = pages.filter((page) => /Рейтинг[а-я]* Рунета|ТОП-\d+ разработчиков|-е место|AggregateRating|"award"/i.test(page.text));
    expect(found.map((page) => page.name)).toEqual([]);
  });

  it("does not promise a ready specification in ten minutes or for free", () => {
    const found = pages.filter((page) => /ТЗ (бесплатно )?за 10 минут|Составим ТЗ бесплатно|Составить ТЗ/.test(page.text));
    expect(found.map((page) => page.name)).toEqual([]);
  });

  it("links every project of the about page to its case page", () => {
    const about = readFileSync(join(root, "src/routes/o-kompanii.tsx"), "utf8");
    const links = [...about.matchAll(/to: "\/portfolio\/([a-z0-9-]+)"/g)].map((match) => match[1]);
    expect(links).toEqual(["rusdoors", "aquarius", "gortrans", "moya-bron", "brionilux"]);
    expect(links.filter((slug) => !existsSync(join(root, "src/routes", `portfolio_.${slug}.tsx`)))).toEqual([]);
  });
});
