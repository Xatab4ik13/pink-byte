import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import manifest from "@/lib/responsive-manifest.json";
import { pic, srcSet } from "@/lib/responsive";
import slide from "@/assets/slide-nikitsky.webp.asset.json";
import telegram from "@/assets/telegram-icon.webp.asset.json";
import eye from "@/assets/robot-gaze-eye-0.png.asset.json";
import robot from "@/assets/robot-hero.webp";

const root = process.cwd();
const copies = join(root, "public", "assets", "r");
const widths: Record<string, number[]> = manifest;
const pointers = readdirSync(join(root, "src", "assets"), { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith(".asset.json"))
  .map((entry) => JSON.parse(readFileSync(join(entry.parentPath, entry.name), "utf8")) as { asset_id: string; url: string });

describe("smaller copies of the site images", () => {
  it("keeps a file for every copy the pages can ask for, and no stray ones", () => {
    const expected = Object.entries(widths).flatMap(([id, list]) => list.slice(0, -1).map((width) => `${id}-${width}.webp`));
    expect(expected.filter((name) => !existsSync(join(copies, name)))).toEqual([]);
    expect(readdirSync(copies).filter((name) => !expected.includes(name))).toEqual([]);
  });

  it("ties every copy to an existing asset, so a replaced image gets new addresses", () => {
    const ids = new Set(pointers.map((pointer) => pointer.asset_id));
    expect(Object.keys(widths).filter((id) => !ids.has(id))).toEqual([]);
  });

  it("never offers a copy wider than the original and lists the original last", () => {
    for (const list of Object.values(widths)) {
      expect([...list].sort((a, b) => a - b)).toEqual(list);
      expect(new Set(list).size).toBe(list.length);
    }
    const set = srcSet(slide.url) ?? "";
    expect(set.split(", ").map((part) => part.split(" ")[1])).toEqual(["320w", "480w", "768w", "1024w", "1280w", "1600w"]);
    expect(set.endsWith(`${slide.url} 1600w`)).toBe(true);
  });

  it("serves contact icons in 48, 96 and 144 pixels", () => {
    const set = srcSet(telegram.url) ?? "";
    for (const width of [48, 96, 144]) expect(set).toContain(`-${width}.webp ${width}w`);
  });

  it("leaves the open graph pictures and the robot eyes at their original size", () => {
    const untouched = pointers.filter((pointer) => pointer.url.includes("/og-") || pointer.url.includes("robot-gaze-eye"));
    expect(untouched.length).toBeGreaterThan(30);
    expect(untouched.filter((pointer) => pointer.asset_id in widths)).toEqual([]);
    expect(pic(eye.url, "50px")).toEqual({ src: eye.url });
  });

  it("offers the hero robot in three widths with the original as the fallback", () => {
    const attributes = pic(robot, "360px");
    expect(attributes.src).toBe(robot);
    expect(attributes.srcSet?.split(", ").map((part) => part.split(" ")[1])).toEqual(["480w", "720w", "900w"]);
    expect(attributes.sizes).toBe("360px");
  });
});
