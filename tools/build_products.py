"""Builds shop/products/<id>.html, js/catalog.js and sitemap.xml from the catalogue below.

Run from the repo root:  python3 tools/build_products.py .
The page head and footer are taken from shop/cameras.html, so change them there.
Prices and names on shop/*.html are typed by hand: keep them in step with this list.
"""
import html
import json
import pathlib
import random
import re
import sys

SITE = "https://ragnar-lothbrok.github.io/experimentation/"
IMG = "https://picsum.photos/id/%d/%s"

CATEGORIES = {"cameras": "Cameras", "lenses": "Lenses", "accessories": "Accessories"}

INTENTS = {
    "travel": {"label": "travel photography", "category": "cameras", "product": "lumen-pocket",
               "text": "Starting with the ones that are easiest to carry all day."},
    "portrait": {"label": "portrait photography", "category": "lenses", "product": "lumen-50mm-f14",
                 "text": "Starting with the lenses that separate a face from its background."},
    "video": {"label": "video", "category": "cameras", "product": "lumen-cinema-6k",
              "text": "Starting with the ones that suit video best."},
}


def product(name, category, image, price, rating, tags, summary, best_for, reasons, was=None):
    return {"name": name, "category": category, "imageId": image, "price": price, "was": was, "rating": rating,
            "tags": tags, "summary": summary, "bestFor": best_for, "reasons": reasons}


PRODUCTS = {
    "lumen-x100": product(
        "Lumen X100", "cameras", 250, 899, 4.8, ["APS-C", "24MP", "4K"],
        "An all-round APS-C mirrorless body for stills and 4K video.", "Everyday stills and a first serious camera",
        {"travel": "A compact APS-C body: more image quality than a pocket camera, without a full-frame load.",
         "video": "Records 4K, so one body covers both stills and clips."}),
    "lumen-z7": product(
        "Lumen Z7 Full-Frame", "cameras", 119, 2199, 4.9, ["Full-frame", "45MP", "IBIS"],
        "A 45MP full-frame body with in-body stabilisation.", "Portraits, landscapes and large prints",
        {"portrait": "The full-frame sensor gives softer backgrounds, and 45MP leaves room to crop."}, was=2499),
    "lumen-pocket": product(
        "Lumen Pocket", "cameras", 60, 549, 4.5, ["Compact", "20MP", "Vlog"],
        "A compact 20MP camera that fits in a jacket pocket.", "Travel, day trips and vlogging",
        {"travel": "The smallest camera we sell, so it is the one you will actually carry.",
         "video": "Set up for vlogging: small, quick to start and easy to hold at arm's length."}),
    "lumen-cinema-6k": product(
        "Lumen Cinema 6K", "cameras", 201, 3499, 4.7, ["Cinema", "6K", "RAW"],
        "A cinema body that records 6K RAW.", "Film work and paid video jobs",
        {"video": "6K RAW recording gives you the most room to grade and reframe."}),
    "lumen-35mm-f18": product(
        "Lumen 35mm f/1.8", "lenses", 1074, 399, 4.8, ["Prime", "f/1.8", "Street"],
        "A fast 35mm prime with a natural field of view.", "Street and travel photography",
        {"travel": "One small prime that handles streets, food and dim interiors."}),
    "lumen-50mm-f14": product(
        "Lumen 50mm f/1.4", "lenses", 1080, 629, 4.9, ["Prime", "f/1.4", "Portrait"],
        "An f/1.4 prime made for portraits and low light.", "Portraits and low light",
        {"portrait": "f/1.4 keeps the eyes sharp and lets the background fall away."}, was=699),
    "lumen-24-70mm-f28": product(
        "Lumen 24-70mm f/2.8", "lenses", 1050, 1199, 4.7, ["Zoom", "f/2.8", "Everyday"],
        "The one zoom that covers most days, at a constant f/2.8.", "Events and everyday work",
        {"travel": "Wide to short telephoto in one lens, so you change glass less often.",
         "video": "Constant f/2.8 means exposure stays put while you zoom."}),
    "lumen-70-200mm-f4": product(
        "Lumen 70-200mm f/4", "lenses", 1015, 1049, 4.6, ["Telephoto", "f/4", "Sports"],
        "A telephoto zoom for subjects you cannot walk up to.", "Sports, wildlife and stage",
        {"portrait": "Longer focal lengths flatter faces and compress the background."}),
    "aperture-carbon-tripod": product(
        "Aperture Carbon Tripod", "accessories", 1067, 189, 4.9, ["Carbon", "Tripod"],
        "A carbon fibre tripod for long exposures and steady video.", "Landscapes, night shots and video", {}, was=229),
    "everyday-sling-bag": product(
        "Everyday Sling Bag", "accessories", 1069, 79, 4.4, ["Bag", "Sling"],
        "A sling bag for one body and a couple of lenses.", "Day trips with a small kit", {}),
    "nd-filter-kit": product(
        "ND Filter Kit", "accessories", 1084, 59, 4.6, ["Filters", "ND"],
        "Neutral density filters for bright light and long exposures.", "Video in daylight and long exposures", {}),
}


POLICIES = {"returns": "30-day returns", "warranty": "2-year warranty", "shipping": "Free shipping on orders over $99"}


def page_groups():
    """Page split for AI agents that only read HTML: half of each category gets the facts block (B).

    Every visitor sees the same page at a given URL. The seed is fixed so a rebuild never moves a page.
    """
    rng = random.Random(20261226)
    groups = {}
    for cat in CATEGORIES:
        ids = sorted(i for i, p in PRODUCTS.items() if p["category"] == cat)
        rng.shuffle(ids)
        groups.update({pid: "B" if n < len(ids) // 2 else "A" for n, pid in enumerate(ids)})
    return groups


def facts(pid, p):
    e = html.escape
    others = sorted((i for i, o in PRODUCTS.items() if o["category"] == p["category"] and i != pid),
                    key=lambda i: abs(PRODUCTS[i]["price"] - p["price"]))[:2]
    rows = [("Price", money(p["price"])), ("Rating", f'{p["rating"]} out of 5'), ("Specs", ", ".join(p["tags"])),
            ("Best for", p["bestFor"]), ("Returns", POLICIES["returns"]), ("Warranty", POLICIES["warranty"]),
            ("Shipping", POLICIES["shipping"])]
    body = "".join(f"<tr><th>{e(k)}</th><td>{e(v)}</td></tr>" for k, v in rows)
    compare = "".join(f'<li><a href="{i}.html">{e(PRODUCTS[i]["name"])}</a>: {money(PRODUCTS[i]["price"])}, '
                      f'{e(", ".join(PRODUCTS[i]["tags"]))}. Best for {e(PRODUCTS[i]["bestFor"][0].lower() + PRODUCTS[i]["bestFor"][1:])}.</li>'
                      for i in others)
    return f"""
    <details class="facts">
      <summary>Full details, returns and warranty</summary>
      <table class="compare"><tbody>{body}</tbody></table>
      <h2>Similar products</h2>
      <ul>{compare}</ul>
    </details>
"""


def money(n):
    return f"${n:,}"


def page(pid, p, shell, group):
    e = html.escape
    was = f' <span class="was">{money(p["was"])}</span>' if p["was"] else ""
    cat = CATEGORIES[p["category"]]
    cat_href = "../index.html#accessories" if p["category"] == "accessories" else f'../{p["category"]}.html'
    ld = {"@context": "https://schema.org", "@type": "Product", "sku": pid, "name": p["name"],
          "description": p["summary"], "category": cat, "brand": {"@type": "Brand", "name": "Lumen"},
          "image": IMG % (p["imageId"], "800/500"), "url": f"{SITE}shop/products/{pid}.html",
          "offers": {"@type": "Offer", "price": p["price"], "priceCurrency": "USD",
                     "availability": "https://schema.org/InStock", "url": f"{SITE}shop/products/{pid}.html"}}
    if group == "B":
        ld["offers"]["hasMerchantReturnPolicy"] = {
            "@type": "MerchantReturnPolicy", "applicableCountry": "US", "merchantReturnDays": 30,
            "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow"}
        ld["offers"]["warranty"] = {"@type": "WarrantyPromise", "durationOfWarranty": {
            "@type": "QuantitativeValue", "value": 2, "unitCode": "ANN"}}
        ld["additionalProperty"] = [{"@type": "PropertyValue", "name": "Best for", "value": p["bestFor"]},
                                    {"@type": "PropertyValue", "name": "Specs", "value": ", ".join(p["tags"])}]
    head, crumb_home, foot = shell
    details = json.dumps({"vertical": "photo", "pageType": "product", "productId": pid,
                          "agentPageGroup": group,
                          "jsonMboxes": ["pdp-buy-box", "ai-product-experience", "agent-tools"]})
    head = re.sub(r"\n  <script>window\.pageDetails = .*?</script>", "", head)
    head = re.sub(r"<title>.*?</title>",
                  lambda _: f'<title>{e(p["name"])} | Lumen</title>\n'
                            f'  <meta name="description" content="{e(p["summary"])}">\n'
                            f"  <script>window.pageDetails = {details};</script>\n"
                            f'  <script type="application/ld+json">{json.dumps(ld)}</script>', head)
    tags = "".join(f'<span class="tag">{e(t)}</span>' for t in p["tags"])
    return f"""{head}
  <nav class="crumbs" aria-label="Breadcrumb">
    {crumb_home}
    <span class="crumb-sep">&#x203A;</span>
    <a href="../index.html">Shop</a>
    <span class="crumb-sep">&#x203A;</span>
    <a href="{cat_href}">{cat}</a>
    <span class="crumb-sep">&#x203A;</span>
    <span class="crumb-current">{e(p["name"])}</span>
  </nav>

  <main class="container">
    <div class="pdp">
      <img src="{IMG % (p["imageId"], "800/500")}" alt="{e(p["name"])}">
      <div class="pdp-info">
        <h1>{e(p["name"])}</h1>
        <div class="tag-row">{tags}</div>
        <div class="rating">&#9733; {p["rating"]}</div>
        <p>{e(p["summary"])}</p>
        <div class="price">{money(p["price"])}{was}</div>
        <!-- Filled by the pdp-buy-box mbox (all-visitor test). Empty by default. -->
        <div id="buy-box"></div>
        <div class="pdp-actions">
          <button class="btn" id="pdp-add" data-track-mbox="cart-add" data-product="{pid}">Add to cart</button>
          <a class="btn btn-outline" href="../cart.html">View cart</a>
        </div>
      </div>
    </div>

    <!-- Filled by the ai-product-experience mbox (js/ai-experiences.js). Empty by default. -->
    <div id="ai-product"></div>
{facts(pid, p) if group == "B" else ""}  </main>

{foot}"""


def main(root):
    root = pathlib.Path(root)
    src = (root / "shop/cameras.html").read_text()
    deeper = src.replace('="../', '="../../')
    shell = (deeper[:deeper.index('  <nav class="crumbs"')].rstrip() + "\n",
             re.search(r'<a href="[^"]*" class="crumb-home">.*?</a>', deeper).group(0),
             deeper[deeper.index('  <footer class="footer">'):])
    out = root / "shop/products"
    out.mkdir(parents=True, exist_ok=True)
    groups = page_groups()
    for pid, p in PRODUCTS.items():
        (out / f"{pid}.html").write_text(page(pid, p, shell, groups[pid]))
    products = {pid: {**{k: v for k, v in p.items() if k != "imageId"}, "image": IMG % (p["imageId"], "800/500"),
                      "agentPageGroup": groups[pid]}
                for pid, p in PRODUCTS.items()}
    data = {"categories": CATEGORIES, "intents": INTENTS, "policies": POLICIES, "products": products}
    (root / "js/catalog.js").write_text(
        "// Generated by tools/build_products.py. Do not edit by hand.\n"
        f"window.LUMEN_CATALOG = {json.dumps(data, indent=2, ensure_ascii=False)};\n")
    urls = ["index.html", "shop/index.html", "shop/cameras.html", "shop/lenses.html"]
    urls += [f"shop/products/{pid}.html" for pid in PRODUCTS]
    (root / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{SITE}{u}</loc></url>\n" for u in urls) + "</urlset>\n")
    print(f"{len(PRODUCTS)} product pages and js/catalog.js written")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
