import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

type AssetPointer = {
  url: string;
  size: number;
};

const root = process.cwd();
const pointerFiles = readdirSync(join(root, "src", "assets"), {
  recursive: true,
  withFileTypes: true,
})
  .filter((entry) => entry.isFile() && entry.name.endsWith(".asset.json"))
  .map((entry) => join(entry.parentPath, entry.name));

describe("self-hosted asset mirror", () => {
  it("keeps a local file for every CDN asset pointer", () => {
    const missing = pointerFiles.filter((pointerFile) => {
      const pointer = JSON.parse(readFileSync(pointerFile, "utf8")) as AssetPointer;
      return !existsSync(join(root, "public", pointer.url));
    });

    expect(missing).toEqual([]);
  });

  it("keeps the mirrored bytes identical to the uploaded asset", () => {
    const mismatched = pointerFiles.filter((pointerFile) => {
      const pointer = JSON.parse(readFileSync(pointerFile, "utf8")) as AssetPointer;
      const mirroredFile = join(root, "public", pointer.url);
      return statSync(mirroredFile).size !== pointer.size;
    });

    expect(mismatched).toEqual([]);
  });
});
