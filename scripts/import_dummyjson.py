"""Fetch ~30 DummyJSON products, cut out image backgrounds and build a preview page.

This script never connects to a database. It only writes files to --out:
    products.json   rows shaped like the backend's ProductCreate schema
    images/*.webp   transparent cutouts
    preview.html    one page to review them

Usage:
    pip install -r scripts/requirements.txt
    python scripts/import_dummyjson.py
"""
import argparse
import html
import io
import json
import re
import sys
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import url2pathname

import requests
from PIL import Image

API = "https://dummyjson.com/products/category/{}?limit=0"

# group -> (how many, DummyJSON categories, existing ShopVibe category slug)
GROUPS = {
    "Shoes": (6, ["mens-shoes", "womens-shoes"], "apparel"),
    "Phones": (8, ["smartphones"], "electronics"),
    "Laptops": (5, ["laptops"], "electronics"),
    "Bags": (5, ["womens-bags"], "apparel"),
    "Watches": (6, ["mens-watches", "womens-watches"], "electronics"),
}
CANVAS = 800
PADDING = 60


def interleave(lists):
    """Take from each list in turn, so men's and women's items are both picked."""
    out = []
    for i in range(max((len(x) for x in lists), default=0)):
        out.extend(x[i] for x in lists if i < len(x))
    return out


def load_catalog(source_file):
    if source_file:
        return json.loads(Path(source_file).read_text(encoding="utf-8"))["products"]
    products = []
    for _, categories, _ in GROUPS.values():
        for category in categories:
            response = requests.get(API.format(category), timeout=30)
            response.raise_for_status()
            products.extend(response.json()["products"])
    return products


def select(products):
    for group, (count, categories, shop_category) in GROUPS.items():
        pools = [[p for p in products if p.get("category") == c] for c in categories]
        chosen = interleave(pools)[:count]
        if len(chosen) < count:
            print(f"warning: {group}: wanted {count}, found {len(chosen)}", file=sys.stderr)
        for product in chosen:
            yield group, shop_category, product


def read_image(url, allow_file):
    parsed = urlparse(url)
    if parsed.scheme == "file" and allow_file:
        data = Path(url2pathname(parsed.path)).read_bytes()
    elif parsed.scheme == "https" and (parsed.hostname or "").endswith("dummyjson.com"):
        response = requests.get(url, timeout=60)
        response.raise_for_status()
        data = response.content
    else:
        raise ValueError(f"refusing image URL: {url}")
    return Image.open(io.BytesIO(data)).convert("RGBA")


def cut_out(image, session):
    """Remove the background, crop to the object and centre it on a square canvas."""
    from rembg import remove

    # Flatten any existing transparency onto white so the model sees a normal photo.
    flat = Image.new("RGBA", image.size, "white")
    flat.alpha_composite(image)
    result = remove(flat.convert("RGB"), session=session).convert("RGBA")

    mask = result.getchannel("A").point(lambda a: 255 if a > 20 else 0)
    box = mask.getbbox()
    if not box:
        raise ValueError("background removal left nothing visible")
    coverage = mask.histogram()[255] / (mask.width * mask.height)

    result = result.crop(box)
    scale = (CANVAS - 2 * PADDING) / max(result.size)
    size = (max(1, round(result.width * scale)), max(1, round(result.height * scale)))
    result = result.resize(size, Image.LANCZOS)
    canvas = Image.new("RGBA", (CANVAS, CANVAS), (0, 0, 0, 0))
    canvas.alpha_composite(result, ((CANVAS - size[0]) // 2, (CANVAS - size[1]) // 2))
    return canvas, coverage < 0.03 or coverage > 0.9


def to_row(product, shop_category):
    name = str(product["title"]).strip()[:200]
    base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:180]
    slug = f"{base or 'product'}-dj{int(product['id'])}"
    price = round(float(product["price"]), 2)
    discount = float(product.get("discountPercentage") or 0)
    original = round(price / (1 - discount / 100), 2) if 0 < discount < 100 else None
    return {
        "name": name,
        "slug": slug,
        "description": product.get("description"),
        "price": price,
        "original_price": original if original and original > price else None,
        "image_url": f"images/{slug}.webp",
        "category_slug": shop_category,
        "stock_quantity": max(0, int(product.get("stock") or 0)),
        "is_featured": False,
        "rating": round(float(product.get("rating") or 0), 1),
        "review_count": len(product.get("reviews") or []),
        "brand": (product.get("brand") or "")[:100] or None,
        "tags": ",".join(product.get("tags") or []) or None,
    }


def render_preview(items, failures):
    e = html.escape
    sections = []
    for group in GROUPS:
        cards = []
        for item in (i for i in items if i["group"] == group):
            row = item["row"]
            flag = '<span class="flag">check cutout</span>' if item["suspect"] else ""
            was = f'<s>${row["original_price"]:.2f}</s>' if row["original_price"] else ""
            cards.append(
                f'<article><div class="stage">{flag}<img src="{e(row["image_url"])}" '
                f'alt="{e(row["name"])}"></div><h3>{e(row["name"])}</h3>'
                f'<p>{e(row["brand"] or "")}</p><p><b>${row["price"]:.2f}</b> {was}</p></article>'
            )
        if cards:
            sections.append(f'<h2>{group} ({len(cards)})</h2><div class="grid">{"".join(cards)}</div>')
    errors = "".join(f"<li>{e(f)}</li>" for f in failures)
    if errors:
        sections.append(f"<h2>Failed ({len(failures)})</h2><ul>{errors}</ul>")
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ShopVibe import preview</title>
<style>
body{{margin:0;padding:32px 16px;background:#0b0912;color:#f4f1fa;font-family:Inter,system-ui,sans-serif}}
main{{max-width:1120px;margin:auto}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}}
article{{background:#161221;border:1px solid #2a2340;border-radius:20px;padding:14px}}
.stage{{position:relative;aspect-ratio:1;background:radial-gradient(circle at 50% 40%,#3a2860,#161221 70%)}}
img{{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 18px 16px #000a);transition:transform .3s}}
article:hover img{{transform:translateY(-8px)}}
h3{{font-size:15px;margin:10px 0 4px}} p{{margin:4px 0;color:#b9b0d0;font-size:13px}} b{{color:#f950ab;font-size:17px}}
.flag{{position:absolute;z-index:1;background:#f59e0b;color:#000;font-size:11px;border-radius:99px;padding:3px 8px}}
@media(prefers-reduced-motion:reduce){{img{{transition:none}}}}
</style></head><body><main>
<h1>ShopVibe import preview</h1><p>{len(items)} products. Nothing has been written to any database.</p>
{"".join(sections)}
</main></body></html>"""


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--out", default="import_preview", help="output folder")
    parser.add_argument("--model", default="u2net", help="rembg model name")
    parser.add_argument("--source-file", help="offline DummyJSON-shaped JSON file (allows file:// images)")
    args = parser.parse_args()

    from rembg import new_session

    selected = list(select(load_catalog(args.source_file)))
    if not selected:
        sys.exit("no matching products found")
    out = Path(args.out)
    (out / "images").mkdir(parents=True, exist_ok=True)
    session = new_session(args.model)

    items, failures = [], []
    for number, (group, shop_category, product) in enumerate(selected, 1):
        title = str(product.get("title", product.get("id")))
        print(f"[{number}/{len(selected)}] {title}")
        try:
            row = to_row(product, shop_category)
            url = (product.get("images") or [product.get("thumbnail")])[0]
            image, suspect = cut_out(read_image(url, bool(args.source_file)), session)
            image.save(out / row["image_url"], "WEBP", quality=90)
            items.append({"group": group, "suspect": suspect, "row": row})
        except Exception as exc:  # one bad product must not stop the run
            print(f"  failed: {exc}", file=sys.stderr)
            failures.append(f"{title}: {exc}")

    rows = [i["row"] for i in items]
    (out / "products.json").write_text(json.dumps(rows, indent=2), encoding="utf-8")
    (out / "preview.html").write_text(render_preview(items, failures), encoding="utf-8")
    print(f"\n{len(items)} ok, {len(failures)} failed. Open {out / 'preview.html'}")
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
