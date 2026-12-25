import { describe, expect, it } from "vitest";
import { BLOG_POSTS, filterPosts, postBySlug } from "@/components/pinkbyte/blog-data";

describe("Blog publication rules", () => {
  it("publishes thirteen articles at unique URLs", () => {
    expect(BLOG_POSTS).toHaveLength(13);
    expect(new Set(BLOG_POSTS.map((post) => post.slug)).size).toBe(BLOG_POSTS.length);
  });
  it("links to all five services covered in the blog", () => {
    expect([...new Set(BLOG_POSTS.map((post) => post.service))].sort()).toEqual([
      "/uslugi/crm-sistema", "/uslugi/internet-magazin", "/uslugi/korporativny-sait", "/uslugi/mobilnoe-prilozhenie", "/uslugi/veb-prilozheniya",
    ]);
  });
  it.each(["stoimost-internet-magazina", "chto-podgotovit-pered-razrabotkoj-sajta", "gotovaya-crm-ili-svoya", "kak-podgotovit-prilozhenie-k-publikacii", "chto-dolzhno-byt-v-tehnicheskom-zadanii", "peredacha-sajta-posle-zapuska"])("keeps removed article %s unpublished", (slug) => {
    expect(postBySlug(slug)).toBeUndefined();
  });
  it("links the app-or-site article to the web application service inside its text", () => {
    const section = postBySlug("mobilnoe-prilozhenie-ili-sait")?.sections.find((item) => item.link);
    expect(section?.link).toEqual({ text: "веб-приложения", to: "/uslugi/veb-prilozheniya" });
    expect(section?.paragraphs.filter((paragraph) => paragraph.includes("веб-приложения"))).toEqual([expect.stringContaining("может хватить веб-приложения с личным кабинетом в браузере.")]);
  });
  it.each([
    ["Приложения", "бронирования", "stoimost-veb-prilozheniya"],
    ["CRM", "нужна", "gotovaya-crm-ili-razrabotka-na-zakaz"],
    ["Приложения", "покупателя", "mobilnoe-prilozhenie-internet-magazina"],
  ] as const)("finds the new %s article by %s", (category, word, slug) => {
    expect(filterPosts(category, word).map((post) => post.slug)).toContain(slug);
    expect(postBySlug(slug)?.seoTitle).toContain("Pink Byte");
  });
  it("combines topic filtering and search", () => {
    expect(filterPosts("CRM", "интеграции").map((post) => post.slug)).toEqual(["integracii-crm-karta-dannyh"]);
    expect(filterPosts("Сайты", "CRM")).toHaveLength(0);
    expect(filterPosts("Все статьи", "   MVP  ").map((post) => post.slug)).toEqual(["mvp-mobilnogo-prilozheniya"]);
  });
});