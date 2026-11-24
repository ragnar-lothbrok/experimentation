# Non-visual mboxes (form-based activities)

A non-visual mbox has no element on the page. Target sends back a **JSON offer** (settings),
and the page's own code acts on it: preselect options, reorder plans, change wording, switch
features on or off. Use these with Target's **Form-Based Experience Composer**.

## The mboxes on this site

| Mbox | Page | What the JSON changes | Sample JSON offer |
|---|---|---|---|
| `site-flags` | every page | promo banner on or off, its text, hide beta notices, button colour | `{"promoBanner": true, "promoText": "Cyber week: 20% off everything with code CYBER20.", "hideBeta": true, "theme": "#0a7a2f"}` |
| `pc-config-defaults` | Industries › PC maker | which build is preselected (0-based option index per group), badge, button text | `{"cpu": 1, "ram": 1, "ssd": 0, "war": 1, "badge": "Most popular build", "ctaText": "Add this build to cart"}` |
| `telco-plan-settings` | Industries › Telecom | default line count, plan order, flagged plan | `{"lines": 4, "order": ["Max", "Plus", "Start"], "highlight": "Max", "flagText": "Best for families"}` |
| `beauty-sort` | Industries › Beauty retailer | default sort (`rating`, `price`, `new`), pinned product | `{"sort": "rating", "sortLabel": "Top rated", "pinFirst": "Daily Mineral SPF 50"}` |
| `dept-price-display` | Industries › Department store | show the price after the code as the main price | `{"showFinalPrice": true, "finalPrice": "$117.59", "note": "Includes extra 30% off with code COZY", "ctaText": "Add to bag: $117.59"}` |
| `bank-form-config` | Industries › Bank | button wording, drop an optional form field | `{"heroCta": "See my offer in 60 seconds", "submitText": "Get my decision", "hideHousing": true}` |
| `club-section-order` | Industries › Sports club | which section comes first (`membership` or `fixtures`) | `{"first": "membership"}` |
| `sw-pricing-config` | Industries › Software | monthly or yearly by default, free trial as the main button | `{"defaultPeriod": "month", "trialPrimary": true}` |
| `travel-price-display` | Industries › Travel | price per night or for the whole stay | `{"mode": "total", "nights": 3}` |

Preview any of them without an activity: add `?mock=<mbox>` to the page URL, e.g.
`industries/pc-configurator.html?mock=pc-config-defaults` (several: `?mock=site-flags,beauty-sort`).

## Running one as a Target activity

1. **Let Target see the mbox.** Open the page once (on the published site). Target lists an mbox
   as a location only after it has received a request for it.
2. **Create the offer.** Offers › Code offers › Create › **JSON offer**. Paste the JSON from the
   table (change the values for your variant). Make one offer per experience.
3. **Create the activity.** Activities › Create activity › A/B test › Web ›
   **Form** (Form-Based Experience Composer). Choose the workspace and the property
   (`at_property` on this site is `3810f24e-505c-36e1-c310-831c178162b0`).
4. **Location:** pick the mbox (e.g. `pc-config-defaults`). Experience A: *Default content*
   (keeps the page as it is). Experience B: your JSON offer.
5. **Audience (optional):** every request carries `vertical` and `pageType` as mbox
   parameters, so an audience like *mbox parameter `pageType` equals `product`* works.
6. **Goal:** Conversion › *Viewed an mbox* › pick a click mbox from the page, e.g.
   `pc-add-to-cart`, `telco-plan-select`, `bank-application-submit`, `sw-trial-start`
   (every `data-track-mbox` name on the pages is sent when clicked).
7. Save and activate. Open the page: the browser console logs
   `[Target] Applied target JSON for "<mbox>"`, and `<html data-json-<mbox>="target">` is set.

## Adding a non-visual mbox to a page

1. Name it in the page's details, before at.js loads:
   `window.pageDetails = { vertical: 'pc', pageType: 'product', jsonMboxes: ['my-mbox'] };`
   (Industries pages: set `json=` for the page in `tools/build_industries.py` and rebuild.)
2. Write what it does, in a script on that page:
   `window.jsonOfferHandlers['my-mbox'] = function (json) { /* change the page */ };`
   and a sample for previews: `window.jsonOfferSamples['my-mbox'] = { ... };`
3. `js/mboxes.js` requests it with `adobe.target.getOffer`, reads the JSON from the
   `setJson` action and calls the handler. With no activity, nothing changes.

For a mbox that should be on every page, add its name to `GLOBAL_JSON_MBOXES` in `js/mboxes.js`
and put its handler there too.
