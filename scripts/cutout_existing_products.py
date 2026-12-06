"""Cut the backgrounds out of the photos of products ALREADY on the shop.

Reads the public product list (default: the live site's /api/products), downloads each
photo, removes its background with rembg and saves a transparent WebP. It never writes
to any database. Review the results, then decide how to point products at the new files.

    pip install -r scripts/requirements.txt
    python scripts/cutout_existing_products.py
Output: cutouts/<slug>.webp and cutouts/index.html (contact sheet, cutouts flagged for a look).
"""
import argparse
import html
import io
import sys
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import url2pathname

import requests
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from import_dummyjson import cut_out  # noqa: E402  (same cutout + floor placement as the importer)

DEFAULT_API = "https://shop-vibe-pearl.vercel.app/api/products?per_page=100"


def fetch(url, allow_file):
    parsed = urlparse(url)
    if parsed.scheme == "file" and allow_file:
        return Image.open(Path(url2pathname(parsed.path))).convert("RGBA")
    if parsed.scheme != "https":
        raise ValueError(f"refusing non-https image URL: {url}")
    response = requests.get(url, timeout=60)
    response.raise_for_status()
    return Image.open(io.BytesIO(response.content)).convert("RGBA")


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--api", default=DEFAULT_API)
    parser.add_argument("--out", default="cutouts")
    parser.add_argument("--only", help="comma-separated slugs")
    parser.add_argument("--json-file", help="offline products JSON (allows file:// images)")
    args = parser.parse_args()

    from rembg import new_session
    import json
    data = json.loads(Path(args.json_file).read_text()) if args.json_file else requests.get(args.api, timeout=30).json()
    products = data["items"] if isinstance(data, dict) else data
    if args.only:
        wanted = set(args.only.split(","))
        products = [p for p in products if p["slug"] in wanted]
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    session = new_session("u2net")

    cells, failed = [], []
    for n, p in enumerate(products, 1):
        print(f"[{n}/{len(products)}] {p['name']}")
        try:
            image, suspect = cut_out(fetch(p["image_url"], bool(args.json_file)), session)
            image.save(out / f"{p['slug']}.webp", "WEBP", quality=90)
            flag = "<i>check</i>" if suspect else ""
            cells.append(f'<figure>{flag}<img src="{html.escape(p["slug"])}.webp"><figcaption>{html.escape(p["name"])}</figcaption></figure>')
        except Exception as exc:  # one bad photo must not stop the run
            print(f"  failed: {exc}", file=sys.stderr)
            failed.append(f"{p['name']}: {exc}")
    sheet = ('<!doctype html><meta charset=utf-8><title>Cutouts</title><body style="background:#070B14;color:#cbd5e1;'
             'font:13px system-ui;display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;padding:16px">'
             "<style>figure{margin:0;position:relative}img{width:100%;aspect-ratio:1;object-fit:contain;"
             "background:radial-gradient(circle at 50% 45%,#14B8A6,#070B14 70%)}i{position:absolute;background:#F59E0B;"
             "color:#000;padding:2px 8px;border-radius:9px}</style>" + "".join(cells) +
             "".join(f"<p>FAILED {html.escape(f)}</p>" for f in failed))
    (out / "index.html").write_text(sheet, encoding="utf-8")
    print(f"{len(cells)} ok, {len(failed)} failed. Open {out / 'index.html'}")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
