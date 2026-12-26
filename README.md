# experimentation

Demo site for Adobe Target experiments (at.js 2.11.8, self-hosted in `js/at.js`).

## Industries

`industries/` has one page shaped like each kind of customer site, with no brands:
PC maker (configurator), telecom (phone plans), beauty retailer (category listing),
department store (product page), bank (credit card application), sports club
(tickets and membership), software (pricing) and travel (hotel results).

Every page:
- loads the pre-hiding snippet, `js/target-settings.js`, `js/target-params.js` and `js/at.js`;
- sends `vertical` and `pageType` with every Target request (from `window.pageDetails`);
- requests each element marked `data-mbox-region="<name>"` as its own mbox (`js/mboxes.js`);
- sends a conversion click for each element with `data-track-mbox="<name>"`.

Add `?mboxes=1` to outline every location, or `?variant=b` for the built-in alternate copy.

The pages are generated: edit `tools/build_industries.py`, then run

    python3 tools/build_industries.py .

## Non-visual mboxes

Every page asks Target for `site-flags`, and each Industries page for one more JSON mbox
(form-based activities). See [NON_VISUAL_MBOXES.md](NON_VISUAL_MBOXES.md) for the list,
sample JSON offers, `?mock=<mbox>` previews and how to set up the activity in Target.

## AI referral experiments

The site detects visitors sent by AI assistants and can change the home page and product pages for
them. Start at **AI test lab** (`ai/index.html`); the Target setup is in
[AI_EXPERIMENTS.md](AI_EXPERIMENTS.md).
