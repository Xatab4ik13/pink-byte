#!/usr/bin/env python3
"""Builds the smaller WebP copies listed in src/lib/responsive-manifest.json.

The manifest maps an asset id to the widths it is served in; the last number is the
width of the original, which stays untouched under public/__l5e/assets-v1/.
Copies go to public/assets/r/<asset id>-<width>.webp, so the address changes with the asset.

  python3 scripts/responsive-images.py                 rebuild missing copies
  python3 scripts/responsive-images.py <pointer> 480,768   add or replace an entry
"""
import glob, io, json, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, "src/lib/responsive-manifest.json")
OUT = os.path.join(ROOT, "public/assets/r")
QUALITY = 80


def encode(image, width):
    w, h = image.size
    copy = image.resize((width, round(h * width / w)), Image.LANCZOS)
    data = io.BytesIO()
    copy.save(data, "WEBP", quality=QUALITY, method=6, alpha_quality=100)
    return data.getvalue()


def load(path):
    image = Image.open(path)
    alpha = "A" in image.mode or image.mode == "P" or "transparency" in image.info
    return image.convert("RGBA" if alpha else "RGB")


def pointers():
    found = {}
    for path in glob.glob(os.path.join(ROOT, "src/assets/**/*.asset.json"), recursive=True):
        pointer = json.load(open(path))
        found[pointer["asset_id"]] = os.path.join(ROOT, "public", pointer["url"].lstrip("/"))
    return found


def build(asset_id, source, widths):
    """Writes the copies and returns the widths worth keeping, the original last."""
    image = load(source)
    limit = os.path.getsize(source) * 0.9
    kept = []
    for width in sorted(w for w in widths if w < image.size[0]):
        target = os.path.join(OUT, f"{asset_id}-{width}.webp")
        if not os.path.exists(target):
            data = encode(image, width)
            if len(data) >= limit:
                break
            open(target, "wb").write(data)
        kept.append(width)
    return kept + [image.size[0]]


def main():
    os.makedirs(OUT, exist_ok=True)
    manifest = json.load(open(MANIFEST)) if os.path.exists(MANIFEST) else {}
    sources = pointers()
    if len(sys.argv) == 3:
        asset_id = json.load(open(sys.argv[1]))["asset_id"]
        for old in glob.glob(os.path.join(OUT, f"{asset_id}-*.webp")):
            os.remove(old)
        manifest[asset_id] = [int(w) for w in sys.argv[2].split(",")] + [0]
    for asset_id, widths in sorted(manifest.items()):
        manifest[asset_id] = build(asset_id, sources[asset_id], widths[:-1])
    manifest = {k: v for k, v in manifest.items() if len(v) > 1}
    json.dump(manifest, open(MANIFEST, "w"), separators=(",", ":"), sort_keys=True)
    print(len(manifest), "images,", sum(len(v) - 1 for v in manifest.values()), "copies")


main()
