"""Writes experimentation/industries/*.html: one unbranded page per kind of customer site, each with
the same Adobe Target head as the rest of the site (pre-hiding, settings, page params, at.js)."""
import pathlib, sys

ROOT = pathlib.Path(sys.argv[1]) / "industries"
ROOT.mkdir(exist_ok=True)

PREHIDE = """  <script>
    ;(function (win, doc, style, timeout) {
      var STYLE_ID = 'at-body-style';
      function getParent() { return doc.getElementsByTagName('head')[0]; }
      function addStyle(parent, id, def) {
        if (!parent) { return; }
        var s = doc.createElement('style');
        s.id = id; s.innerHTML = def; parent.appendChild(s);
      }
      function removeStyle(parent, id) {
        if (!parent) { return; }
        var s = doc.getElementById(id);
        if (!s) { return; }
        parent.removeChild(s);
      }
      addStyle(getParent(), STYLE_ID, style);
      setTimeout(function () { removeStyle(getParent(), STYLE_ID); }, timeout);
    }(window, document, 'body {opacity: 0 !important}', 3000));
  </script>"""

HOME_SVG = '<svg viewBox="0 0 20 20"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/></svg>'


def page(file, title, vertical, page_type, colors, body, crumb=None, json_mbox=None):
    ind, dark, soft = colors
    crumbs = f"""  <nav class="crumbs" aria-label="Breadcrumb">
    <a href="../index.html" class="crumb-home">{HOME_SVG}Home</a>
    <span class="crumb-sep">&#x203A;</span>
""" + (f"""    <a href="index.html">Industries</a>
    <span class="crumb-sep">&#x203A;</span>
    <span class="crumb-current">{crumb}</span>
""" if crumb else """    <span class="crumb-current">Industries</span>
""") + "  </nav>\n"
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title}</title>

  <!-- Adobe Target: pre-hiding snippet (prevents content flicker). Must load before at.js. -->
{PREHIDE}

  <!-- Adobe Target: page details sent with every request (read by js/target-params.js). -->
  <script>window.pageDetails = {{ vertical: '{vertical}', pageType: '{page_type}', jsonMboxes: [{"'" + json_mbox + "'" if json_mbox else ''}] }};</script>
  <script src="../js/target-settings.js"></script>
  <script src="../js/ai-referral.js"></script>
  <script src="../js/target-params.js"></script>
  <script src="../js/at.js"></script>
  <link rel="stylesheet" href="../css/style.css">
  <link rel="stylesheet" href="../css/industries.css">
</head>
<body class="ind" data-nav-root="../" data-nav-active="industries" style="--ind: {ind}; --ind-dark: {dark}; --ind-soft: {soft};">

{crumbs}
{body.strip()}

  <footer class="footer">
    <div class="foot-inner">
      <p><strong>Lumen Industries</strong> &middot; sample pages shaped like real customer sites, no brands.</p>
      <p class="muted">Demo experimentation site &middot; add <code>?mboxes=1</code> to outline every Target location</p>
    </div>
  </footer>

  <script src="../js/nav.js"></script>
  <script src="../js/main.js"></script>
  <script src="../js/mboxes.js"></script>
  <script src="../js/params.js"></script>
  <script src="../js/industries.js"></script>
</body>
</html>
"""
    (ROOT / file).write_text(html)


def box(name, inner, tag="div", cls=""):
    """A Target location: the mbox name is the element's data-mbox-region; js/mboxes.js requests it."""
    c = f' class="{cls}"' if cls else ""
    return f'<{tag} id="mbox-{name}" data-mbox-region="{name}"{c}>{inner}</{tag}>'


def img(id_, w=600, h=400, alt=""):
    return f'<img src="https://picsum.photos/id/{id_}/{w}/{h}" alt="{alt}" loading="lazy">'


PAGES = []

# 1. PC maker: product page with a configurator ------------------------------------------------------------
PAGES.append(dict(
    file="pc-configurator.html", json="pc-config-defaults", crumb="PC maker: configure a laptop", vertical="pc", page_type="product",
    title="Northbay | Pro 14 Gen 5 Business Laptop", colors=("#e2231a", "#a3150f", "#fdecea"),
    card=("PC maker", "Product page with a build-your-own configurator, eCoupon, financing and model comparison.", 0),
    body=f"""
  <div class="ind-strip">{box('pc-strip', 'Black Friday early access: up to 40% off select laptops with eCoupon <b>BFEARLY</b>. <a href="#" data-track-mbox="pc-strip-click">See deals</a>', 'span')}</div>
  <div class="ind-site-head"><div class="in">
    <a class="ind-logo" href="#">northbay</a>
    <nav class="ind-site-nav"><a href="#">Laptops</a><a href="#">Desktops</a><a href="#">Workstations</a><a href="#">Monitors</a><a href="#">Accessories</a><a href="#">Business</a><a href="#">Deals</a></nav>
    <input class="ind-search" placeholder="Search products" aria-label="Search">
  </div></div>

  <main class="container">
    <p class="ind-muted ind-small">Laptops &rsaquo; Business &rsaquo; Pro series</p>
    <div class="ind-two">
      <div>
        <div class="ind-gallery">
          <div class="thumbs-v">
            <img class="on" src="https://picsum.photos/id/0/140/104" data-full="https://picsum.photos/id/0/900/640" alt="Front">
            <img src="https://picsum.photos/id/2/140/104" data-full="https://picsum.photos/id/2/900/640" alt="Side">
            <img src="https://picsum.photos/id/3/140/104" data-full="https://picsum.photos/id/3/900/640" alt="Keyboard">
            <img src="https://picsum.photos/id/6/140/104" data-full="https://picsum.photos/id/6/900/640" alt="Ports">
          </div>
          <img class="main" src="https://picsum.photos/id/0/900/640" alt="Pro 14 Gen 5 laptop">
        </div>
        {box('pc-badges', '<p style="margin-top:14px;"><span class="ind-pill">MIL-STD 810H tested</span> <span class="ind-pill">Up to 18 hr battery</span> <span class="ind-pill">1.2 kg</span></p>')}
      </div>
      <div class="ind-panel" data-config>
        <span class="ind-pill">Best seller</span>
        <h1 style="margin:8px 0 4px;font-size:1.6rem;">Pro 14 Gen 5 (14" Intel)</h1>
        <div class="rating">&#9733;&#9733;&#9733;&#9733;&#9734; 4.6 <span class="ind-muted">(1,284 reviews)</span></div>
        <p class="ind-muted ind-small">Part no. 21MLS0EX00 &middot; Ships in 3&ndash;5 business days</p>
        {box('pc-price', '<div class="price" style="font-size:1.8rem;">$<span>1,149.00</span><span class="ind-was">$1,899.00</span></div><p class="ind-save">You save $750.00 with eCoupon BFEARLY</p>')}

        <h3>1. Processor</h3>
        <div class="ind-options">
          <label class="ind-option"><input type="radio" name="cpu" data-add="0" checked><span class="grow">Core Ultra 5 125U<br><span class="ind-muted ind-small">12 cores, up to 4.3 GHz</span></span><span class="add">Included</span></label>
          <label class="ind-option"><input type="radio" name="cpu" data-add="180"><span class="grow">Core Ultra 7 155U<br><span class="ind-muted ind-small">12 cores, up to 4.8 GHz</span></span><span class="add">+ $180</span></label>
          <label class="ind-option"><input type="radio" name="cpu" data-add="320"><span class="grow">Core Ultra 7 165H vPro<br><span class="ind-muted ind-small">16 cores, up to 5.0 GHz, remote management</span></span><span class="add">+ $320</span></label>
        </div>
        <h3>2. Memory</h3>
        <div class="ind-options">
          <label class="ind-option"><input type="radio" name="ram" data-add="0" checked><span class="grow">16 GB LPDDR5x</span><span class="add">Included</span></label>
          <label class="ind-option"><input type="radio" name="ram" data-add="150"><span class="grow">32 GB LPDDR5x</span><span class="add">+ $150</span></label>
        </div>
        <h3>3. Storage</h3>
        <div class="ind-options">
          <label class="ind-option"><input type="radio" name="ssd" data-add="0" checked><span class="grow">512 GB PCIe Gen4 SSD</span><span class="add">Included</span></label>
          <label class="ind-option"><input type="radio" name="ssd" data-add="110"><span class="grow">1 TB PCIe Gen4 SSD</span><span class="add">+ $110</span></label>
        </div>
        <h3>4. Warranty</h3>
        <div class="ind-options">
          <label class="ind-option"><input type="radio" name="war" data-add="0" checked><span class="grow">1 year depot</span><span class="add">Included</span></label>
          <label class="ind-option"><input type="radio" name="war" data-add="129"><span class="grow">3 years premier support, next business day onsite</span><span class="add">+ $129</span></label>
        </div>
        <p style="font-size:1.1rem;">Your build: <b data-total data-base="1149" data-cur="$">$1,149.00</b><br>
          <span class="ind-muted ind-small">or <b data-monthly="24">$47.88</b>/mo for 24 months with financing</span></p>
        {box('pc-cta', '<button class="btn" id="pc-add" data-track-mbox="pc-add-to-cart" style="width:100%;">Add to cart</button>')}
        <p class="ind-small ind-muted" style="text-align:center;">Free shipping &middot; 30-day returns &middot; Price match</p>
      </div>
    </div>

    {box('pc-bundle', '<div class="ind-panel"><h3 style="margin-top:0;">Complete your setup</h3><div class="ind-tiles"><div class="ind-tile"><img src="https://picsum.photos/id/160/300/300" alt="Dock"><div class="b"><span class="name">USB-C Universal Dock</span><span class="price">$179</span></div></div><div class="ind-tile"><img src="https://picsum.photos/id/180/300/300" alt="Monitor"><div class="b"><span class="name">27" QHD USB-C Monitor</span><span class="price">$299</span></div></div><div class="ind-tile"><img src="https://picsum.photos/id/96/300/300" alt="Backpack"><div class="b"><span class="name">Business Backpack 15.6"</span><span class="price">$59</span></div></div></div></div>', cls="ind-section")}

    <div class="ind-section">
      <div class="ind-tabs" data-group="pc"><button class="on" data-tab="specs">Tech specs</button><button data-tab="compare">Compare models</button><button data-tab="reviews">Reviews</button></div>
      <div class="ind-tab on" data-group="pc" data-tab-panel="specs">
        <table class="ind-specs">
          <tr><th>Display</th><td>14" WUXGA (1920 x 1200) IPS, anti-glare, 400 nits</td></tr>
          <tr><th>Graphics</th><td>Integrated Intel Graphics</td></tr>
          <tr><th>Battery</th><td>57 Wh, Rapid Charge (80% in 1 hr)</td></tr>
          <tr><th>Ports</th><td>2 x Thunderbolt 4, 2 x USB-A, HDMI 2.1, headphone</td></tr>
          <tr><th>Security</th><td>dTPM 2.0, fingerprint reader, IR camera, privacy shutter</td></tr>
          <tr><th>Weight</th><td>Starting at 1.2 kg</td></tr>
        </table>
      </div>
      <div class="ind-tab" data-group="pc" data-tab-panel="compare">
        <table class="ind-specs ind-compare">
          <tr><th></th><th>Pro 14 Gen 5</th><th>Pro 16 Gen 2</th><th>Air 13 Gen 3</th></tr>
          <tr><td>From</td><td>$1,149</td><td>$1,399</td><td>$899</td></tr>
          <tr><td>Weight</td><td>1.2 kg</td><td>1.7 kg</td><td>0.99 kg</td></tr>
          <tr><td>Battery</td><td>18 hr</td><td>15 hr</td><td>20 hr</td></tr>
          <tr><td></td><td><b>Viewing</b></td><td><a href="#" data-track-mbox="pc-compare-click">View</a></td><td><a href="#" data-track-mbox="pc-compare-click">View</a></td></tr>
        </table>
      </div>
      <div class="ind-tab" data-group="pc" data-tab-panel="reviews">
        <p>&#9733;&#9733;&#9733;&#9733;&#9733; <b>Great keyboard, all-day battery.</b> &ldquo;Replaced my old work laptop and it lasts a full travel day.&rdquo; &mdash; IT manager</p>
        <p>&#9733;&#9733;&#9733;&#9733;&#9734; <b>Solid build.</b> &ldquo;Wish the base model had 32 GB.&rdquo; &mdash; Developer</p>
      </div>
    </div>

    <div class="notice" data-hide-if="variant=b"><strong>Default:</strong> configurator open on the page.</div>
    <div class="notice notice-alt exp-hidden" data-show-if="variant=b"><strong>Variant B:</strong> &ldquo;Most popular build&rdquo; preselected (shown with <code>?variant=b</code>).</div>
  </main>
"""))

# 2. Telecom: phone plans ---------------------------------------------------------------------------------
PAGES.append(dict(
    file="mobile-plans.html", json="telco-plan-settings", crumb="Telecom: compare phone plans", vertical="telecom", page_type="plans",
    title="Wavelink | Unlimited Phone Plans", colors=("#d6001c", "#8f0013", "#fde8eb"),
    card=("Telecom", "Plan comparison with line-count pricing, a phone deal, bring-your-own-phone check and switch offer.", 1),
    body=f"""
  <div class="ind-site-head"><div class="in">
    <a class="ind-logo" href="#">wavelink</a>
    <nav class="ind-site-nav"><a href="#">Phones</a><a href="#">Plans</a><a href="#">Home internet</a><a href="#">Deals</a><a href="#">Support</a></nav>
    <a href="#" class="ind-small" style="margin-left:auto;">Sign in</a>
  </div></div>

  <section class="ind-hero"><div class="in">
    <div>
      {box('telco-hero', '<div class="ind-eyebrow">Switch &amp; save</div><h1>Get 4 lines of unlimited for $25/line.</h1><p>With AutoPay. Keep your number, bring your phone, and get up to $800 toward a new one when you switch.</p>')}
      <button class="btn btn-light" data-track-mbox="telco-hero-click">See plans</button>
      <button class="btn btn-ghost" data-track-mbox="telco-byod-click">Check my phone</button>
    </div>
    {img(1, 700, 460, 'Phones')}
  </div></section>

  <main class="container">
    <h2 class="section-title">Pick your unlimited plan</h2>
    <p class="ind-muted">Price per line with AutoPay and paper-free billing. Taxes and fees extra.</p>
    <div class="ind-toggle" data-line-toggle>
      <button class="on" type="button">1 line</button><button type="button">2 lines</button><button type="button">3 lines</button><button type="button">4+ lines</button>
    </div>
    {box('telco-plans', '''<div class="ind-plans">
      <div class="ind-plan"><b>Unlimited Start</b><div class="amt">$<span data-lines="65,55,45,35">65</span><small>/line/mo</small></div><ul><li>Unlimited 5G data</li><li>Video at 480p</li><li>5 GB hotspot</li></ul><button class="btn btn-outline" data-track-mbox="telco-plan-select">Select</button></div>
      <div class="ind-plan best"><span class="flag">Most popular</span><b>Unlimited Plus</b><div class="amt">$<span data-lines="80,70,55,45">80</span><small>/line/mo</small></div><ul><li>Premium 5G data, 100 GB</li><li>HD video</li><li>30 GB hotspot</li><li>Streaming bundle included</li></ul><button class="btn" data-track-mbox="telco-plan-select">Select</button></div>
      <div class="ind-plan"><b>Unlimited Max</b><div class="amt">$<span data-lines="90,80,65,55">90</span><small>/line/mo</small></div><ul><li>Unlimited premium data</li><li>4K UHD video</li><li>60 GB hotspot</li><li>Travel pass in 20 countries</li></ul><button class="btn btn-outline" data-track-mbox="telco-plan-select">Select</button></div>
    </div>''')}

    <div class="ind-section ind-two">
      {box('telco-device-deal', '<div class="ind-panel"><span class="ind-pill">Phone deal</span><h3>New flagship phone on us</h3><p>Get it for $0/mo with a new line on Unlimited Plus or Max. $1,099.99 credited over 36 months.</p><button class="btn" data-track-mbox="telco-device-click">Shop phones</button></div>')}
      <div class="ind-panel">
        <h3 style="margin-top:0;">Bring your own phone</h3>
        <p class="ind-muted">Check if your phone works on our network.</p>
        <form class="ind-form" onsubmit="return false;">
          <label for="imei">IMEI number</label><input id="imei" placeholder="Dial *#06# to find it" inputmode="numeric">
          <button class="btn" style="margin-top:12px;" data-track-mbox="telco-byod-check">Check compatibility</button>
        </form>
      </div>
    </div>

    <div class="ind-trust">
      <div><b>Fastest 5G</b>in independent tests</div><div><b>Price lock</b>for 3 years</div><div><b>30-day</b>test drive</div><div><b>24/7</b>support in app</div>
    </div>

    <div class="faq ind-section">
      <h2 class="section-title">Questions</h2>
      <details><summary>Can I keep my number?</summary><p>Yes, bring it when you switch; it usually moves within an hour.</p></details>
      <details><summary>What does AutoPay save?</summary><p>$10 per line each month with a debit card or bank account.</p></details>
    </div>
    <div class="notice" data-hide-if="variant=b"><strong>Default:</strong> three plans.</div>
    <div class="notice notice-alt exp-hidden" data-show-if="variant=b"><strong>Variant B:</strong> plans with total monthly price for 4 lines first.</div>
  </main>
"""))

# 3. Beauty retailer: listing page with facets ------------------------------------------------------------
beauty_items = [
    ("Lumière", "Hydra Glow Serum", 38, "skincare", "4.7", 237, "new"),
    ("Petal & Co", "Velvet Matte Lipstick", 24, "makeup", "4.5", 92, ""),
    ("Dermaline", "Daily Mineral SPF 50", 32, "skincare", "4.8", 410, ""),
    ("Aurae", "Repair Hair Mask", 29, "hair", "4.6", 155, "sale"),
    ("Petal & Co", "Brow Sculpt Pencil", 19, "makeup", "4.4", 61, ""),
    ("Nocturne", "Eau de Parfum 50 ml", 88, "fragrance", "4.9", 74, "new"),
    ("Dermaline", "Gentle Foam Cleanser", 18, "skincare", "4.6", 302, "sale"),
    ("Aurae", "Heat Shield Spray", 26, "hair", "4.3", 48, ""),
]
tiles = "".join(
    f'<div class="ind-tile" data-cat="{c}" data-brand="{b.replace(" ", "")}" data-rating="{r}" data-price="{p}" data-new="{1 if tag == "new" else 0}" data-name="{n}">{img(1060 + i, 300, 300, n)}<div class="b">'
    f'{"<span class=ind-pill>New</span>" if tag == "new" else "<span class=ind-pill>Sale</span>" if tag == "sale" else ""}'
    f'<span class="brand-n">{b}</span><span class="name">{n}</span><span class="rating">&#9733; {r} <span class="ind-muted">({cnt})</span></span>'
    f'<span class="price">${p}.00</span><button class="btn btn-sm" data-track-mbox="beauty-add-to-bag">Add to bag</button></div></div>'
    for i, (b, n, p, c, r, cnt, tag) in enumerate(beauty_items))
PAGES.append(dict(
    file="beauty-listing.html", json="beauty-sort", crumb="Beauty retailer: shop by category", vertical="beauty", page_type="listing",
    title="Glowhaus | Skincare, Makeup & Hair", colors=("#f15a24", "#b23a0d", "#fff0e8"),
    card=("Beauty retailer", "Category listing with facets, sort, loyalty points banner and free-gift threshold.", 2),
    body=f"""
  <div class="ind-strip">{box('beauty-strip', 'Members earn 3x points this week. <a href="#" data-track-mbox="beauty-join-click">Join free</a>', 'span')}</div>
  <div class="ind-site-head"><div class="in">
    <a class="ind-logo" href="#">glowhaus</a>
    <nav class="ind-site-nav"><a href="#">New</a><a href="#">Makeup</a><a href="#">Skincare</a><a href="#">Hair</a><a href="#">Fragrance</a><a href="#">Gifts</a><a href="#">Sale</a></nav>
    <input class="ind-search" placeholder="Search beauty" aria-label="Search">
  </div></div>

  <main class="container">
    {box('beauty-hero', '<div class="ind-panel" style="margin:18px 0;display:flex;gap:18px;align-items:center;flex-wrap:wrap;"><div style="flex:1;min-width:220px;"><h1 style="margin:0;">Holiday beauty, gifted</h1><p class="ind-muted">Free 7-piece gift with any $75 purchase.</p></div><button class="btn" data-track-mbox="beauty-hero-click">Shop gifts</button></div>')}
    <div class="ind-plp">
      <aside class="ind-facets">
        <h4>Category</h4>
        <label><input type="checkbox" data-facet="cat:skincare"> Skincare</label>
        <label><input type="checkbox" data-facet="cat:makeup"> Makeup</label>
        <label><input type="checkbox" data-facet="cat:hair"> Hair</label>
        <label><input type="checkbox" data-facet="cat:fragrance"> Fragrance</label>
        <h4>Brand</h4>
        <label><input type="checkbox" data-facet="brand:Dermaline"> Dermaline</label>
        <label><input type="checkbox" data-facet="brand:Petal&amp;Co"> Petal &amp; Co</label>
        <label><input type="checkbox" data-facet="brand:Aurae"> Aurae</label>
        <label><input type="checkbox" data-facet="brand:Lumière"> Lumière</label>
        <label><input type="checkbox" data-facet="brand:Nocturne"> Nocturne</label>
        {box('beauty-facet-promo', '<div class="ind-panel ind-small" style="margin-top:16px;">Take the skin quiz and get a routine in 2 minutes. <a href="#" data-track-mbox="beauty-quiz-click">Start</a></div>')}
      </aside>
      <section>
        <div class="ind-sortbar"><span><b data-count>8</b> results</span>
          <label class="ind-small">Sort <select><option>Best sellers</option><option>Top rated</option><option>Price low to high</option><option>New</option></select></label></div>
        {box('beauty-grid-top', '')}
        <div class="ind-tiles">{tiles}</div>
        {box('beauty-reco', '<div class="ind-section"><h3>Recommended for you</h3><p class="ind-muted">Default recommendations; Target can replace this row.</p></div>')}
      </section>
    </div>
    <div class="notice" data-hide-if="variant=b"><strong>Default:</strong> sorted by best sellers.</div>
    <div class="notice notice-alt exp-hidden" data-show-if="variant=b"><strong>Variant B:</strong> ratings shown first on tiles.</div>
  </main>
"""))

# 4. Department store: product detail ---------------------------------------------------------------------
PAGES.append(dict(
    file="department-store-product.html", json="dept-price-display", crumb="Department store: product detail", vertical="retail", page_type="product",
    title="Harlow & Pike | Women's Wool-Blend Coat", colors=("#c8102e", "#86091d", "#fbe9ec"),
    card=("Department store", "Apparel product page with colour and size pickers, deal stack, pickup in store and 'complete the look'.", 3),
    body=f"""
  <div class="ind-strip">{box('dept-strip', 'Extra 30% off with code <b>COZY</b> &middot; Free shipping on $49+ <a href="#" data-track-mbox="dept-strip-click">Details</a>', 'span')}</div>
  <div class="ind-site-head"><div class="in">
    <a class="ind-logo" href="#">Harlow &amp; Pike</a>
    <nav class="ind-site-nav"><a href="#">Women</a><a href="#">Men</a><a href="#">Kids</a><a href="#">Home</a><a href="#">Beauty</a><a href="#">Shoes</a><a href="#">Gifts</a><a href="#">Sale</a></nav>
    <input class="ind-search" placeholder="What are you looking for?" aria-label="Search">
  </div></div>

  <main class="container" style="margin-top:20px;">
    <div class="ind-two">
      <div class="ind-gallery">
        <div class="thumbs-v">
          <img class="on" src="https://picsum.photos/id/64/140/180" data-full="https://picsum.photos/id/64/720/920" alt="Front">
          <img src="https://picsum.photos/id/65/140/180" data-full="https://picsum.photos/id/65/720/920" alt="Back">
          <img src="https://picsum.photos/id/91/140/180" data-full="https://picsum.photos/id/91/720/920" alt="Detail">
        </div>
        <img class="main" src="https://picsum.photos/id/64/720/920" alt="Wool-blend coat">
      </div>
      <div class="ind-panel ind-sticky" data-config>
        <p class="ind-small ind-muted" style="margin:0;">Atelier Line</p>
        <h1 style="margin:4px 0;font-size:1.5rem;">Women's Double-Breasted Wool-Blend Coat</h1>
        <div class="rating">&#9733;&#9733;&#9733;&#9733;&#9734; 4.4 <span class="ind-muted">(318)</span></div>
        {box('dept-price', '<div class="price" style="font-size:1.6rem;">$167.99 <span class="ind-was">$280.00</span></div><p class="ind-save">Sale 40% off. Extra 30% with code COZY: $117.59</p>')}
        <h3>Color: Camel</h3>
        <div class="ind-swatches" style="gap:8px;"><i style="background:#c19a6b;width:26px;height:26px;"></i><i style="background:#222;width:26px;height:26px;"></i><i style="background:#7b1f2f;width:26px;height:26px;"></i><i style="background:#9aa3ad;width:26px;height:26px;"></i></div>
        <h3>Size</h3>
        <div class="ind-options" style="grid-template-columns:repeat(4,1fr);">
          <label class="ind-option"><input type="radio" name="size">XS</label><label class="ind-option"><input type="radio" name="size" checked>S</label>
          <label class="ind-option"><input type="radio" name="size">M</label><label class="ind-option"><input type="radio" name="size">L</label>
        </div>
        <p class="ind-small"><a href="#">Size chart</a> &middot; Fits true to size</p>
        <div class="ind-options">
          <label class="ind-option"><input type="radio" name="ship" checked><span class="grow"><b>Ship it</b><br><span class="ind-muted ind-small">Arrives Thu, Dec 3</span></span></label>
          <label class="ind-option"><input type="radio" name="ship"><span class="grow"><b>Pick up today</b><br><span class="ind-muted ind-small">Ready in 2 hours at Downtown store</span></span></label>
        </div>
        {box('dept-cta', '<button class="btn" style="width:100%;" data-track-mbox="dept-add-to-bag">Add to bag</button>')}
        <p class="ind-small ind-muted">Pay in 4 interest-free payments of $29.40.</p>
        {box('dept-card-offer', '<div class="ind-panel ind-small" style="background:var(--ind-soft);">Save 20% today when you open a store card. <a href="#" data-track-mbox="dept-card-click">Apply</a></div>')}
      </div>
    </div>

    {box('dept-complete-look', '<div class="ind-section"><h2 class="section-title">Complete the look</h2><div class="ind-tiles"><div class="ind-tile">' + img(21, 300, 300, 'Boots') + '<div class="b"><span class="name">Leather Ankle Boots</span><span class="price">$89.99</span></div></div><div class="ind-tile">' + img(103, 300, 300, 'Scarf') + '<div class="b"><span class="name">Cashmere Scarf</span><span class="price">$59.99</span></div></div><div class="ind-tile">' + img(26, 300, 300, 'Bag') + '<div class="b"><span class="name">Structured Tote</span><span class="price">$129.00</span></div></div></div></div>')}

    <div class="ind-section">
      <div class="ind-tabs" data-group="dept"><button class="on" data-tab="details">Details</button><button data-tab="ship">Shipping &amp; returns</button></div>
      <div class="ind-tab on" data-group="dept" data-tab-panel="details"><ul class="ind-check"><li>Wool/polyester blend, fully lined</li><li>Notch lapels, six-button front</li><li>Dry clean</li></ul></div>
      <div class="ind-tab" data-group="dept" data-tab-panel="ship"><p>Free shipping over $49. Free returns by mail or in store within 90 days.</p></div>
    </div>
    <div class="notice" data-hide-if="variant=b"><strong>Default:</strong> sale price and code shown separately.</div>
    <div class="notice notice-alt exp-hidden" data-show-if="variant=b"><strong>Variant B:</strong> final price after code shown as the main price.</div>
  </main>
"""))

# 5. Bank: credit card application -------------------------------------------------------------------------
PAGES.append(dict(
    file="bank-card-apply.html", json="bank-form-config", crumb="Bank: credit card application", vertical="banking", page_type="application",
    title="Meridian Bank | Cash Back Credit Card", colors=("#1f4e9c", "#122f61", "#e8eef9"),
    card=("Bank", "Credit card landing with offer, rates, card comparison and a 3-step application (account open as the goal).", 4),
    body=f"""
  <div class="ind-site-head"><div class="in">
    <a class="ind-logo" href="#">Meridian Bank</a>
    <nav class="ind-site-nav"><a href="#">Checking</a><a href="#">Savings</a><a href="#">Credit cards</a><a href="#">Mortgages</a><a href="#">Loans</a><a href="#">Investing</a></nav>
    <a href="#" class="btn btn-sm" style="margin-left:auto;">Sign on</a>
  </div></div>

  <section class="ind-hero"><div class="in">
    <div>
      {box('bank-hero', '<div class="ind-eyebrow">Cash back card</div><h1>Earn a $200 bonus after $500 in purchases in 3 months.</h1><p>Unlimited 2% cash back. $0 annual fee. 0% intro APR for 15 months on purchases and balance transfers.</p>')}
      <a href="#apply" class="btn btn-light" data-track-mbox="bank-hero-apply">Apply now</a>
      <p class="ind-small" style="margin-top:12px;opacity:0.85;">Checking won't affect your credit score: <a href="#" style="color:#fff;" data-track-mbox="bank-preapproval-click">see if you're pre-approved</a></p>
    </div>
    {img(1048, 700, 440, 'Credit card')}
  </div></section>

  <main class="container">
    <div class="ind-trust ind-section">
      <div><b>2%</b>cash back on every purchase</div><div><b>$0</b>annual fee</div><div><b>0% intro APR</b>15 months</div><div><b>19.24%&ndash;29.24%</b>variable APR after</div>
    </div>

    {box('bank-compare', '''<div class="ind-section"><h2 class="section-title">Compare cards</h2><div class="ind-plans">
      <div class="ind-plan best"><span class="flag">Selected</span><b>Cash Back</b><div class="amt">2%<small> unlimited</small></div><ul><li>$200 bonus</li><li>$0 annual fee</li></ul></div>
      <div class="ind-plan"><b>Travel Rewards</b><div class="amt">3x<small> on travel</small></div><ul><li>60,000-point bonus</li><li>$95 annual fee</li></ul><a href="#" data-track-mbox="bank-compare-click">See card</a></div>
      <div class="ind-plan"><b>Balance Transfer</b><div class="amt">0%<small> for 21 months</small></div><ul><li>No bonus</li><li>$0 annual fee</li></ul><a href="#" data-track-mbox="bank-compare-click">See card</a></div>
    </div></div>''')}

    <div class="ind-two ind-section" id="apply">
      <div class="ind-panel">
        <h2 style="margin-top:0;">Apply in about 5 minutes</h2>
        <form class="ind-form" data-steps>
          <div class="ind-steps"><span>1. About you</span><span>2. Income</span><span>3. Review</span></div>
          <fieldset data-step="1" style="border:0;padding:0;">
            <div class="row"><div><label for="fn">First name</label><input id="fn" required autocomplete="off"></div><div><label for="ln">Last name</label><input id="ln" required autocomplete="off"></div></div>
            <label for="em">Email</label><input id="em" type="email" required autocomplete="off">
            <label for="zip">ZIP code</label><input id="zip" inputmode="numeric" required autocomplete="off">
            <button class="btn" style="margin-top:14px;" data-next data-track-mbox="bank-step1-complete">Continue</button>
          </fieldset>
          <fieldset data-step="2" style="border:0;padding:0;">
            <label for="emp">Employment</label><select id="emp" required><option value="">Choose</option><option>Employed</option><option>Self-employed</option><option>Retired</option><option>Student</option></select>
            <label for="inc">Total annual income</label><input id="inc" inputmode="numeric" placeholder="$" required autocomplete="off">
            <div data-field="housing"><label for="hous">Monthly housing payment</label><input id="hous" inputmode="numeric" placeholder="$" autocomplete="off"></div>
            <button class="btn btn-outline" style="margin-top:14px;" data-back>Back</button> <button class="btn" data-next data-track-mbox="bank-step2-complete">Continue</button>
          </fieldset>
          <fieldset data-step="3" style="border:0;padding:0;">
            <p>Review your details and the card terms. This demo sends nothing anywhere.</p>
            <label style="font-weight:normal;"><input type="checkbox" required style="width:auto;"> I agree to the terms and conditions</label>
            <button class="btn btn-outline" style="margin-top:14px;" data-back>Back</button> <button class="btn" type="submit" data-track-mbox="bank-application-submit">Submit application</button>
          </fieldset>
          <div data-done style="display:none;">{box('bank-confirmation', '<h3>Application received</h3><p>Demo only: nothing was sent. In a real flow this is the account-open conversion.</p>')}</div>
        </form>
      </div>
      <div>
        {box('bank-side-offer', '<div class="ind-panel"><h3 style="margin-top:0;">Already a customer?</h3><p>Sign on to apply with your details filled in, and get a decision in seconds.</p><a href="#" data-track-mbox="bank-signon-apply">Sign on to apply</a></div>')}
        <div class="ind-panel" style="margin-top:16px;"><h3 style="margin-top:0;">What you need</h3><ul class="ind-check"><li>Social Security number</li><li>Annual income</li><li>Home address</li></ul></div>
      </div>
    </div>
    <div class="notice" data-hide-if="variant=b"><strong>Default:</strong> three-step form.</div>
    <div class="notice notice-alt exp-hidden" data-show-if="variant=b"><strong>Variant B:</strong> pre-approval check before the form.</div>
  </main>
"""))

# 6. Sports club: tickets and membership -------------------------------------------------------------------
fixtures = [("SAT", "Dec 6", "FC Aurora vs Real Ostra", "League &middot; 21:00 &middot; Aurora Stadium", "From &euro;45"),
            ("WED", "Dec 10", "FC Aurora vs Sporting Lume", "Champions Cup &middot; 21:00", "From &euro;75"),
            ("SUN", "Dec 14", "FC Aurora vs Atlético Brisa", "League &middot; 18:30", "Members only")]
fx = "".join(f'<div class="ind-fixture"><div class="date">{d}<small>{m}</small></div><div><b>{t}</b><div class="ind-muted ind-small">{w}</div></div>'
             f'<button class="btn btn-sm" data-track-mbox="club-ticket-click">{p}</button></div>' for d, m, t, w, p in fixtures)
PAGES.append(dict(
    file="sports-club.html", json="club-section-order", crumb="Sports club: tickets & membership", vertical="sports", page_type="tickets",
    title="FC Aurora | Tickets, Membership & Store", colors=("#3a2e8f", "#221a5c", "#ecebf8"),
    card=("Sports club", "Match tickets, membership tiers, stadium tour and kit store: several goals on one page.", 5),
    body=f"""
  <div class="ind-site-head"><div class="in">
    <a class="ind-logo" href="#">FC AURORA</a>
    <nav class="ind-site-nav"><a href="#">News</a><a href="#">Team</a><a href="#">Tickets</a><a href="#">Membership</a><a href="#">Stadium tour</a><a href="#">Store</a><a href="#">TV</a></nav>
    <select class="ind-small" aria-label="Language" style="margin-left:auto;"><option>English</option><option>Español</option><option>Français</option></select>
  </div></div>

  <section class="ind-hero"><div class="in">
    <div>
      {box('club-hero', '<div class="ind-eyebrow">Matchday</div><h1>Be there on Saturday.</h1><p>Tickets for the league clash are on general sale now. Members get priority until Thursday.</p>')}
      <button class="btn btn-light" data-track-mbox="club-hero-tickets">Buy tickets</button>
      <button class="btn btn-ghost" data-track-mbox="club-hero-membership">Become a member</button>
    </div>
    {img(1058, 700, 440, 'Stadium')}
  </div></section>

  <main class="container">
    <div data-sections>
    <section data-section="fixtures"><h2 class="section-title">Upcoming matches</h2>
    {box('club-fixtures', f'<div class="ind-fixtures">{fx}</div>')}</section>

    <section data-section="membership"><h2 class="section-title" style="margin-top:40px;">Membership</h2>
    {box('club-membership', '''<div class="ind-plans">
      <div class="ind-plan"><b>Digital</b><div class="amt">&euro;0<small>/yr</small></div><ul><li>Club newsletter</li><li>Highlights</li></ul><button class="btn btn-outline" data-track-mbox="club-member-select">Join free</button></div>
      <div class="ind-plan best"><span class="flag">Best value</span><b>Supporter</b><div class="amt">&euro;49<small>/yr</small></div><ul><li>Ticket priority window</li><li>10% off in store</li><li>Member card and welcome pack</li></ul><button class="btn" data-track-mbox="club-member-select">Join</button></div>
      <div class="ind-plan"><b>Premium</b><div class="amt">&euro;129<small>/yr</small></div><ul><li>Everything in Supporter</li><li>Stadium tour for two</li><li>Club TV included</li></ul><button class="btn btn-outline" data-track-mbox="club-member-select">Join</button></div>
    </div>''')}</section>
    </div>

    <div class="ind-section ind-two">
      {box('club-store', '<div class="ind-panel"><span class="ind-pill">Official store</span><h3>New home kit 2026/27</h3>' + img(177, 600, 340, 'Home kit') + '<p>Personalise with any player name. &euro;95</p><button class="btn" data-track-mbox="club-store-click">Shop the kit</button></div>')}
      {box('club-tour', '<div class="ind-panel"><span class="ind-pill">Stadium tour</span><h3>Walk the tunnel</h3>' + img(1031, 600, 340, 'Stadium tour') + '<p>Museum, dressing room and pitchside. From &euro;28.</p><button class="btn" data-track-mbox="club-tour-click">Book a tour</button></div>')}
    </div>
    <div class="notice" data-hide-if="variant=b"><strong>Default:</strong> tickets first.</div>
    <div class="notice notice-alt exp-hidden" data-show-if="variant=b"><strong>Variant B:</strong> membership first, tickets after.</div>
  </main>
"""))

# 7. Software: subscription pricing ------------------------------------------------------------------------
PAGES.append(dict(
    file="software-pricing.html", json="sw-pricing-config", crumb="Software: plans & pricing", vertical="software", page_type="pricing",
    title="Stratus Suite | Plans & Pricing for Business", colors=("#0f6cbd", "#0a4a82", "#e6f1fb"),
    card=("Software company", "Subscription pricing with monthly/yearly toggle, free trial, plan comparison and contact sales.", 6),
    body=f"""
  <div class="ind-site-head"><div class="in">
    <a class="ind-logo" href="#">Stratus Suite</a>
    <nav class="ind-site-nav"><a href="#">Products</a><a href="#">Solutions</a><a href="#">Pricing</a><a href="#">Resources</a><a href="#">Support</a></nav>
    <a href="#" class="ind-small" style="margin-left:auto;" data-track-mbox="sw-contact-sales">Contact sales</a>
  </div></div>

  <main class="container">
    {box('sw-hero', '<div style="text-align:center;margin:36px 0 18px;"><h1 style="margin:0;">Find the right plan for your business</h1><p class="ind-muted">Email, documents, meetings and storage in one subscription. Try free for one month.</p></div>')}
    <div style="text-align:center;">
      <div class="ind-toggle" data-period-toggle><button class="on" type="button" data-period="year">Yearly (save 16%)</button><button type="button" data-period="month">Monthly</button></div>
    </div>
    {box('sw-plans', '''<div class="ind-plans">
      <div class="ind-plan"><b>Basic</b><div class="amt">$<span data-year="6.00" data-month="7.20">6.00</span><small data-period-label>/user/month, billed yearly</small></div><ul><li>Web and mobile apps</li><li>Business email</li><li>1 TB storage per user</li></ul><button class="btn btn-outline" data-track-mbox="sw-plan-buy">Buy now</button><a href="#" class="ind-small" data-track-mbox="sw-trial-start">Try free for one month</a></div>
      <div class="ind-plan best"><span class="flag">Most popular</span><b>Standard</b><div class="amt">$<span data-year="12.50" data-month="15.00">12.50</span><small data-period-label>/user/month, billed yearly</small></div><ul><li>Everything in Basic</li><li>Desktop apps</li><li>Webinars and attendee registration</li><li>AI assistant add-on available</li></ul><button class="btn" data-track-mbox="sw-plan-buy">Buy now</button><a href="#" class="ind-small" data-track-mbox="sw-trial-start">Try free for one month</a></div>
      <div class="ind-plan"><b>Premium</b><div class="amt">$<span data-year="22.00" data-month="26.40">22.00</span><small data-period-label>/user/month, billed yearly</small></div><ul><li>Everything in Standard</li><li>Advanced security</li><li>Device management</li></ul><button class="btn btn-outline" data-track-mbox="sw-plan-buy">Buy now</button><a href="#" class="ind-small" data-track-mbox="sw-trial-start">Try free for one month</a></div>
    </div>''')}
    <p class="ind-small ind-muted" style="text-align:center;">Prices exclude tax. Up to 300 users. Need more? <a href="#" data-track-mbox="sw-contact-sales">Talk to sales</a>.</p>

    {box('sw-addon', '<div class="ind-panel ind-section" style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;"><div style="flex:1;min-width:220px;"><span class="ind-pill">Add-on</span><h3 style="margin:6px 0;">AI assistant for work</h3><p class="ind-muted" style="margin:0;">Draft, summarise and analyse across your apps. $30/user/month.</p></div><button class="btn" data-track-mbox="sw-addon-click">Add to plan</button></div>')}

    <div class="ind-section">
      <h2 class="section-title">Compare plans</h2>
      <table class="ind-specs ind-compare">
        <tr><th>Feature</th><th>Basic</th><th>Standard</th><th>Premium</th></tr>
        <tr><td>Web and mobile apps</td><td>&#10003;</td><td>&#10003;</td><td>&#10003;</td></tr>
        <tr><td>Desktop apps</td><td></td><td>&#10003;</td><td>&#10003;</td></tr>
        <tr><td>Meetings up to 300 people</td><td>&#10003;</td><td>&#10003;</td><td>&#10003;</td></tr>
        <tr><td>Advanced threat protection</td><td></td><td></td><td>&#10003;</td></tr>
        <tr><td>Device management</td><td></td><td></td><td>&#10003;</td></tr>
      </table>
    </div>
    <div class="ind-trust"><div><b>99.9%</b>uptime guarantee</div><div><b>24/7</b>phone and web support</div><div><b>Cancel</b>any time on monthly</div></div>
    <div class="notice ind-section" data-hide-if="variant=b"><strong>Default:</strong> yearly prices selected.</div>
    <div class="notice notice-alt exp-hidden" data-show-if="variant=b"><strong>Variant B:</strong> free trial as the main button.</div>
  </main>
"""))

# 8. Travel: hotel search results ---------------------------------------------------------------------------
hotels = [("Harbourview Hotel", "City centre &middot; 0.4 km from the old town", "8.9 Excellent", 1201, 189, 159, "Free cancellation"),
          ("Casa Lumen Suites", "Beachfront &middot; pool &middot; breakfast included", "9.2 Superb", 842, 245, 219, "Only 2 rooms left"),
          ("Parkside Inn", "Near the station &middot; free Wi-Fi", "8.1 Very good", 2310, 119, 99, "Pay at the property")]
hl = "".join(f'<div class="ind-panel ind-hotel">{img(164 + i * 7, 400, 280, n)}'
             f'<div><h3 style="margin:0;">{n}</h3><p class="ind-muted ind-small">{d}</p><span class="ind-pill">{tag}</span></div>'
             f'<div class="ind-hotel-price"><b>{s}</b><div class="ind-small ind-muted">{r:,} reviews</div><div class="price" style="font-size:1.4rem;">$<span data-night="{p2}">{p2}</span><span class="ind-was">$<span data-night="{p}">{p}</span></span></div>'
             f'<div class="ind-small ind-muted" data-price-unit>per night</div><button class="btn btn-sm" data-track-mbox="travel-select-room">See rooms</button></div></div>'
             for i, (n, d, s, r, p, p2, tag) in enumerate(hotels))
PAGES.append(dict(
    file="travel-hotels.html", json="travel-price-display", crumb="Travel: hotel search results", vertical="travel", page_type="search",
    title="Roamly | Hotels in Lisbon", colors=("#00838f", "#005a63", "#e0f4f5"),
    card=("Travel", "Hotel search results with a search bar, urgency badges, member prices and map toggle.", 7),
    body=f"""
  <div class="ind-site-head"><div class="in">
    <a class="ind-logo" href="#">roamly</a>
    <nav class="ind-site-nav"><a href="#">Stays</a><a href="#">Flights</a><a href="#">Cars</a><a href="#">Packages</a><a href="#">Trips</a></nav>
    <a href="#" class="ind-small" style="margin-left:auto;">Sign in for member prices</a>
  </div></div>

  <main class="container" style="margin-top:18px;">
    <form class="ind-panel ind-form ind-searchbar" onsubmit="return false;">
      <div><label for="dest">Where to?</label><input id="dest" value="Lisbon, Portugal"></div>
      <div><label for="in">Check-in</label><input id="in" value="Fri, Dec 12"></div>
      <div><label for="out">Check-out</label><input id="out" value="Mon, Dec 15"></div>
      <div><label for="guests">Guests</label><select id="guests"><option>2 adults, 1 room</option><option>1 adult</option><option>Family</option></select></div>
      <button class="btn" data-track-mbox="travel-search">Search</button>
    </form>
    {box('travel-member-banner', '<div class="ind-panel ind-section" style="background:var(--ind-soft);">Members save 10% or more on over 100,000 hotels. <a href="#" data-track-mbox="travel-member-join">Sign in or join free</a></div>')}
    <div class="ind-sortbar"><span><b>612 properties</b> in Lisbon</span><label class="ind-small">Sort <select><option>Recommended</option><option>Price (low to high)</option><option>Guest rating</option><option>Distance from centre</option></select></label></div>
    {box('travel-results-top', '')}
    {hl}
    {box('travel-xsell', '<div class="ind-panel ind-section"><h3 style="margin-top:0;">Add a flight and save up to $240</h3><p class="ind-muted">Book your hotel and flight together.</p><button class="btn btn-outline" data-track-mbox="travel-bundle-click">See packages</button></div>')}
    <div class="notice" data-hide-if="variant=b"><strong>Default:</strong> recommended sort.</div>
    <div class="notice notice-alt exp-hidden" data-show-if="variant=b"><strong>Variant B:</strong> total price for the stay instead of per night.</div>
  </main>
"""))

for p in PAGES:
    page(p["file"], p["title"], p["vertical"], p["page_type"], p["colors"], p["body"], p["crumb"], p.get("json"))

# Landing page for the section
cards = "".join(
    f'<div class="card">{img(p["card"][2] * 13 + 1015, 400, 220, p["card"][0])}<div class="card-body"><h3>{p["card"][0]}</h3>'
    f'<p>{p["card"][1]}</p><p class="ind-mbox-list">Page type: {p["page_type"]} &middot; vertical: {p["vertical"]}</p>'
    f'<p><a href="{p["file"]}">Open page &rarr;</a></p></div></div>' for p in PAGES)
page("index.html", "Lumen | Industries", "hub", "hub", ("#007BFF", "#0056b3", "#e6f0ff"), f"""
  <header class="hero hero-sub">
    <h1>Industries</h1>
    <p>One page shaped like each kind of customer site, without any brand, so tests can be built and checked on realistic layouts.</p>
  </header>
  <main class="container">
    <p>Every page loads <b>at.js 2.11.8</b> with the same Target property, sends <code>vertical</code> and <code>pageType</code> with every request,
       asks Target for each marked region as its own location (mbox), and sends a conversion click for each main button.
       Add <code>?mboxes=1</code> to outline the locations, or <code>?variant=b</code> to see the built-in alternate copy.</p>
    <div class="ind-industries">{cards}</div>
  </main>
""")
print("wrote", len(PAGES) + 1, "pages to", ROOT)
