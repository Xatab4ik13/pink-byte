import manifest from "./responsive-manifest.json";

/**
 * Smaller copies of the site images. Asset pointers keep theirs under /assets/r/<asset id>-<width>.webp
 * (built by scripts/responsive-images.py); images bundled from src/assets keep theirs in src/assets/responsive.
 * The original always stays the largest candidate, so nothing is ever upscaled.
 */
const POINTER_WIDTHS: Record<string, number[] | undefined> = manifest;
const bundled = import.meta.glob<string>("../assets/*.webp", { eager: true, import: "default", query: "?url" });
const bundledCopies = import.meta.glob<string>("../assets/responsive/*.webp", { eager: true, import: "default", query: "?url" });

const fileName = (path: string) => path.slice(path.lastIndexOf("/") + 1);
const BUNDLED_SETS = new Map<string, string>();
for (const [path, url] of Object.entries(bundled)) {
  const name = fileName(path).replace(/\.webp$/, "");
  const copies: Array<[number, string]> = [];
  let full = 0;
  for (const [copyPath, copyUrl] of Object.entries(bundledCopies)) {
    const match = /^(.+)-(\d+)-of-(\d+)\.webp$/.exec(fileName(copyPath));
    if (!match || match[1] !== name) continue;
    copies.push([Number(match[2]), copyUrl]);
    full = Number(match[3]);
  }
  if (!copies.length) continue;
  copies.sort((a, b) => a[0] - b[0]);
  BUNDLED_SETS.set(url, [...copies.map(([width, copy]) => `${copy} ${width}w`), `${url} ${full}w`].join(", "));
}

/** The candidates for an image address, or undefined when it has no smaller copies. */
export function srcSet(url: string): string | undefined {
  const local = BUNDLED_SETS.get(url);
  if (local) return local;
  const id = /^\/__l5e\/assets-v1\/([^/]+)\//.exec(url)?.[1];
  const widths = id ? POINTER_WIDTHS[id] : undefined;
  if (!id || !widths) return undefined;
  return widths.map((width, index) => `${index === widths.length - 1 ? url : `/assets/r/${id}-${width}.webp`} ${width}w`).join(", ");
}

/**
 * Attributes for an <img>: `sizes` is the width the image takes in the layout.
 * `src` comes last on purpose: React applies attributes in this order, and a browser that sees `src`
 * before `srcSet` on a freshly created image starts fetching the original as well.
 */
export function pic(url: string, sizes: string): { sizes?: string; srcSet?: string; src: string } {
  const set = srcSet(url);
  return set ? { sizes, srcSet: set, src: url } : { src: url };
}

/** Layout widths shared by many pages: the page container is 92vw wide up to 1200px. */
export const SIZES = {
  full: "(min-width: 1280px) 1200px, 92vw",
  bleed: "(min-width: 1280px) 1200px, 100vw",
  phone: "92vw",
  half: "(min-width: 1280px) 588px, (min-width: 768px) 45vw, 92vw",
  third: "(min-width: 1280px) 380px, (min-width: 1024px) 30vw, (min-width: 768px) 45vw, 92vw",
  pair: "(min-width: 1280px) 256px, (min-width: 1024px) 20vw, 45vw",
  split: "(min-width: 1280px) 584px, (min-width: 1024px) 45vw, 92vw",
  panel: "(min-width: 1280px) 886px, (min-width: 1024px) 62vw, 97vw",
} as const;
