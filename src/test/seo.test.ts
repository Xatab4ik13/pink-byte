import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { pageUrl, SITE_URL } from "@/lib/seo";

type Tag = Record<string, string | undefined>;
type Head = { meta?: Tag[]; links?: Tag[]; scripts?: { type?: string; children?: string }[] };

const sitemap = readFileSync("public/sitemap.xml", "utf8");
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1] ?? "");
const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

function headOf(url: string): Head {
  const path = url.slice(SITE_URL.length) || "/";
  const match = router.matchRoutes(path).at(-1);
  if (!match) throw new Error(`no route for ${path}`);
  const options = router.routesById[match.routeId as keyof typeof router.routesById].options as unknown as {
    loader?: (ctx: { params: unknown }) => unknown;
    head?: (ctx: { loaderData: unknown; params: unknown }) => Head;
  };
  const loaderData = options.loader?.({ params: match.params });
  return options.head?.({ loaderData, params: match.params }) ?? {};
}

describe("search metadata of public pages", () => {
  it("lists all public pages and no private ones in the sitemap", () => {
    expect(pages).toHaveLength(35);
    expect(new Set(pages).size).toBe(pages.length);
    for (const url of pages) {
      expect(url.startsWith(`${SITE_URL}/`)).toBe(true);
      expect(url).not.toMatch(/\/(admin|auth|api)(\/|$)|[?#]/);
    }
  });

  it.each(pages)("%s has its own absolute canonical, og:url and share image", (url) => {
    const head = headOf(url);
    const canonical = (head.links ?? []).filter((link) => link["rel"] === "canonical");
    expect(canonical).toHaveLength(1);
    expect(canonical[0]?.["href"]).toBe(url);
    const ogUrl = (head.meta ?? []).filter((tag) => tag["property"] === "og:url");
    expect(ogUrl).toHaveLength(1);
    expect(ogUrl[0]?.["content"]).toBe(url);
    const image = (head.meta ?? []).find((tag) => tag["property"] === "og:image")?.["content"] ?? "";
    expect(image).toMatch(/^https:\/\/pinkbyte\.pro\/.+\.jpg$/);
    for (const key of ["og:title", "og:description"]) {
      expect((head.meta ?? []).find((tag) => tag["property"] === key)?.["content"]?.length).toBeGreaterThan(10);
    }
  });

  it("serves share images that differ by content, each a 1200x630 JPEG", () => {
    const hashes = new Set<string>();
    for (const url of pages) {
      const meta = headOf(url).meta ?? [];
      const image = meta.find((tag) => tag["property"] === "og:image")?.["content"] ?? "";
      expect(meta.find((tag) => tag["name"] === "twitter:image")?.["content"]).toBe(image);
      const bytes = readFileSync(`public${image.slice(SITE_URL.length)}`);
      expect(bytes.subarray(0, 3).toString("hex")).toBe("ffd8ff");
      // Frame header: FF C0..C2, length, precision, then height and width.
      const frame = bytes.findIndex((byte, at) => byte === 0xff && [0xc0, 0xc1, 0xc2].includes(bytes[at + 1] ?? 0));
      expect([bytes.readUInt16BE(frame + 7), bytes.readUInt16BE(frame + 5)]).toEqual([1200, 630]);
      hashes.add(createHash("sha256").update(bytes).digest("hex"));
    }
    expect(hashes.size).toBe(pages.length);
  });

  it.each(pages.filter((page) => page.includes("/blog/")))("uses the publication date and social image for %s", (page) => {
    const head = headOf(page);
    const data = head.scripts?.map((script) => JSON.parse(script.children ?? "{}")).find((schema) => schema["@type"] === "BlogPosting");
    expect(data.image).toBe(head.meta?.find((tag) => tag["property"] === "og:image")?.["content"]);
    expect(data.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}/);
  });

  it("gives every page a unique title and description", () => {
    const titles = pages.map((url) => (headOf(url).meta ?? []).find((tag) => tag["title"])?.["title"]);
    const descriptions = pages.map((url) => (headOf(url).meta ?? []).find((tag) => tag["name"] === "description")?.["content"]);
    expect(titles.every(Boolean)).toBe(true);
    expect(new Set(titles).size).toBe(pages.length);
    expect(new Set(descriptions).size).toBe(pages.length);
  });

  it("marks up inner pages with breadcrumbs and services with Service", () => {
    const types = (url: string) => (headOf(url).scripts ?? []).map((script) => (JSON.parse(script.children ?? "{}") as { "@type"?: string })["@type"]);
    for (const url of pages.filter((page) => page !== `${SITE_URL}/`)) expect(types(url)).toContain("BreadcrumbList");
    for (const url of pages.filter((page) => page.includes("/uslugi/"))) expect(types(url)).toContain("Service");
    expect(types(`${SITE_URL}/`)).toEqual(expect.arrayContaining(["Organization", "WebSite"]));
    for (const url of pages.filter((page) => page.includes("/blog/"))) expect(types(url)).toContain("BlogPosting");
  });

  it("identifies Pink Byte by its five studio profiles on the homepage", () => {
    const organizations = (headOf(`${SITE_URL}/`).scripts ?? [])
      .map((script) => JSON.parse(script.children ?? "{}") as { "@type"?: string; sameAs?: string[] })
      .filter((record) => record["@type"] === "Organization");
    expect(organizations).toHaveLength(1);
    const profiles = organizations[0]?.sameAs ?? [];
    expect(profiles).toHaveLength(5);
    expect(profiles).toEqual(expect.arrayContaining([
      "https://ruward.ru/catalog/pinkbyte-pro/",
      "https://dprofile.ru/pinkbytepro",
      "https://vc.ru/id6226363",
      "https://yandex.ru/profile/223737255574",
      "https://freelance.ru/studio/id1479",
    ]));
  });

  it("drops campaign parameters and fragments from canonical addresses", () => {
    expect(pageUrl("/uslugi/crm-sistema?utm_source=yandex&yclid=1#top")).toBe("https://pinkbyte.pro/uslugi/crm-sistema");
    expect(pageUrl("/")).toBe("https://pinkbyte.pro/");
    expect(pageUrl("/portfolio/")).toBe("https://pinkbyte.pro/portfolio");
  });

  it("keeps private sections closed to crawlers and the sitemap declared", () => {
    const robots = readFileSync("public/robots.txt", "utf8");
    for (const rule of ["Disallow: /admin", "Disallow: /auth", "Disallow: /api/", "Sitemap: https://pinkbyte.pro/sitemap.xml"]) expect(robots).toContain(rule);
    expect(robots).not.toMatch(/Disallow: \/\s*$/m);
  });

  it("gives only a root 404 Russian noindex metadata and no canonical or share address", () => {
    const options = router.routesById["__root__"].options as unknown as {
      head: (ctx: { match: { _notFound?: boolean } }) => Head;
      headers: (ctx: { match: { _notFound?: boolean } }) => Record<string, string> | undefined;
    };
    const notFound = options.head({ match: { _notFound: true } });
    expect(notFound.meta?.find((tag) => tag["title"])?.["title"]).toBe("Ошибка 404: страница не найдена · Pink Byte");
    expect(notFound.meta?.find((tag) => tag["name"] === "description")?.["content"]).toContain("Перейдите на главную Pink Byte");
    expect(notFound.meta?.find((tag) => tag["name"] === "robots")?.["content"]).toBe("noindex, nofollow");
    expect(notFound.meta?.some((tag) => tag["property"] === "og:url" || tag["property"] === "og:image")).toBe(false);
    expect(notFound.links?.some((link) => link["rel"] === "canonical")).toBe(false);
    expect(options.headers({ match: { _notFound: true } })).toEqual({ "x-robots-tag": "noindex, nofollow" });

    const normal = options.head({ match: {} });
    expect(normal.meta?.find((tag) => tag["title"])?.["title"]).toBe("Pink Byte · разработка сайтов и веб-сервисов");
    expect(normal.meta?.some((tag) => tag["name"] === "robots")).toBe(false);
    expect(options.headers({ match: {} })).toBeUndefined();
  });
});
