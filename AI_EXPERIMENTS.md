# AI referral experiments

Do visitors who arrive from ChatGPT, Perplexity, Gemini, Copilot or Claude buy more when the
landing page picks up where the assistant left off? The site detects these visitors, tells
Target about them, and changes the page when Target sends a JSON offer.

## What Target receives

`js/ai-referral.js` sets these once per visit. They go out as mbox parameters with every request.

| Parameter | Values |
|---|---|
| `aiReferral` | `yes`, `no` |
| `aiSource` | `chatgpt`, `perplexity`, `gemini`, `copilot`, `claude`, `none` |
| `aiAttribution` | `observed_referral` (from the referrer), `tagged_referral` (from `utm_source`), `none` |
| `aiIntent` | `travel`, `portrait`, `video`, `unknown` (from `?intent=` or a word in `utm_campaign`) |
| `aiProduct` | a product id such as `lumen-pocket`, or `unknown` |
| `landingPage` | path of the first page in the visit |

A referral does not reveal what the visitor asked the assistant. If the link carries no intent or
product, those stay `unknown` and the page uses general wording. Visitors whose referrer was
removed and whose link has no tag count as non-AI.

## Activity 1: AI referral landing experience

| Setting | Value |
|---|---|
| Type | A/B test, Form-Based Experience Composer |
| Property | the one in `js/target-params.js` |
| Location | `ai-referral-experience` (home page) |
| Audience | custom (mbox) parameter `aiReferral` equals `yes` |
| Goal | Revenue or orders from `orderConfirmPage` |
| Extra metric | Clicked / viewed mbox `cart-add` |

| Experience | Traffic | JSON offer |
|---|---|---|
| A: normal home page | 33% | `{"experience": "control"}` |
| B: category landing | 33% | `{"experience": "category"}` |
| C: product landing | 34% | `{"experience": "product"}` |

Give A the JSON offer rather than default content. The page looks the same, but the site can then
record that the visitor was in the control group.

Optional keys for B and C: `headline`, `text`, `intent`; `category` for B; `product` for either.

## Activity 2: AI product page

Same settings, location `ai-product-experience` (every page in `shop/products/`).

| Experience | JSON offer |
|---|---|
| Control | `{"experience": "control"}` |
| Use-case message | `{"experience": "message", "useCaseMessage": true}` |
| Trust block | `{"experience": "trust", "trust": true}` |
| Comparison | `{"experience": "compare", "compare": true}` |

`ctaText` changes the Add to cart wording. Avoid running both activities on the same visitors
at first: a visitor who sees both makes it unclear which one caused the order.

## Activity 3: one test for all visitors, split by AI and non-AI

An ordinary product page test. Everyone can enter, and the AI source is used only to split the results.

| Setting | Value |
|---|---|
| Type | A/B test, Form-Based Experience Composer |
| Location | `pdp-buy-box` (every page in `shop/products/`) |
| Audience | All Visitors |
| Traffic | 50 / 50 |
| Goal | Viewed an mbox, `orderConfirmPage` |
| Audiences for reporting | `AI visits`: `aiReferral` equals `yes`. `Non-AI visits`: `aiReferral` equals `no` |

| Experience | JSON offer |
|---|---|
| A: normal page | `{"experience": "control"}` |
| B: returns, warranty and shipping by the button | `{"experience": "reassurance"}` |

Add the reporting audiences before activating. In the report, switch between them to compare how
each group responded. B can take its own wording with `"points": ["...", "..."]`.

The AI test lab has the same split for the current browser. Its links open as a new visitor
(`newvisitor=1` clears the Target cookie and the demo cart), so each one counts as a visitor in
Target. Do not run this together with activity 2, which changes the same pages.

## AI agents

People sent by an assistant and agents acting for a person are different audiences. Keep their
results apart. Open **AI test lab › AI agents** for the questions and expected answers.

**Agents that only read the HTML.** They never run Target's script, so an activity cannot change
what they see. The test splits pages: `tools/build_products.py` puts half of each category in group B,
which has a details block and fuller schema.org data in the HTML. Everyone sees the same page at a
given address. Compare how completely assistants answer about A and B products, and compare orders
from AI-referred people by the `agentPageGroup` mbox parameter. With 11 products this shows the
method; it is far too few pages to prove an effect on traffic.

**Agents that use a browser.** These can be in a Target activity:

| Setting | Value |
|---|---|
| Type | A/B test, Form-Based Experience Composer, 50 / 50 |
| Location | `agent-tools` (shop, product and cart pages) |
| Audience | `visitorType` equals `agent` |
| A | `{"experience": "control"}` |
| B | `{"experience": "tools"}` (offers WebMCP actions) |
| Goal | Viewed an mbox, `cart-add` or `orderConfirmPage` |

`visitorType` is `agent` only when the browser declares an AI agent or says it is automated. An agent
in an ordinary browser looks like a person. Exclude `visitorType` equals `agent` from tests meant for people.

WebMCP is a draft. The tools use `window.toolManager` as in the 24 December 2026 draft and do nothing where it is missing.

## Testing

Open **AI test lab** in the menu. It builds visit links, shows what this tab sends to Target, and
counts what this browser recorded. "Preview" links use `?mock=` and never ask Target for that
mbox, so they do not count as visitors in an activity.

- Tagged referral: use a link from the lab.
- Real AI link: ask an assistant about a page and click its link. ChatGPT adds `utm_source=chatgpt.com` and
  sends no referrer (checked 26 December 2026), so it counts as a tagged referral.
- Not AI: choose Google search in the lab. The page should stay as it is.

The lab's table covers one browser only. Use the Target report for results.

## Tracking

Events `lumen.visit_start`, `lumen.exposure`, `lumen.add_to_cart` and `lumen.purchase` are pushed
to `window.adobeDataLayer` with the AI context and the experience seen. Nothing sends them to CJA
yet: that needs the Web SDK and a datastream.

## Changing products

Edit `tools/build_products.py`, then run `python3 tools/build_products.py .`. It writes the product
pages (with schema.org product data) and `js/catalog.js`.
