// Custom Adobe Target mboxes (at.js 2.x).
// Each entry maps a Target mbox (location) name to a CSS selector on the page.
// A getOffer request is only fired when the selector exists on the current page,
// so this single file can be safely included on every page.
// Any element marked data-mbox-region="<name>" is also requested as mbox <name>
// (the Industries pages mark their regions this way instead of listing them here).
(function () {
  var MBOXES = [
    { mbox: 'home-hero', selector: '#mbox-home-hero' },
    { mbox: 'home-promo', selector: '#mbox-home-promo' },
    { mbox: 'images-reco', selector: '#mbox-images-reco' },
    { mbox: 'video-cta', selector: '#mbox-video-cta' },
    { mbox: 'slider-cta', selector: '#mbox-slider-cta' },
    { mbox: 'shop-hero', selector: '#mbox-shop-hero' },
    { mbox: 'learn-hero', selector: '#mbox-learn-hero' },
    { mbox: 'showcase-hero', selector: '#mbox-showcase-hero' }
  ];

  function pageParams() {
    var d = window.pageDetails || {};
    var p = { page: window.location.pathname };
    if (d.vertical) { p.vertical = d.vertical; }
    if (d.pageType) { p.pageType = d.pageType; }
    if (d.productId) { p.productId = d.productId; }
    if (d.agentPageGroup) { p.agentPageGroup = d.agentPageGroup; }
    if (window.aiReferral) { Object.assign(p, window.aiReferral.params()); }
    return p;
  }

  // Listed mboxes plus every data-mbox-region on the page that isn't listed.
  function allMboxes() {
    var seen = {};
    MBOXES.forEach(function (c) { seen[c.mbox] = true; });
    var found = Array.prototype.slice.call(document.querySelectorAll('[data-mbox-region]')).map(function (el) {
      var name = el.getAttribute('data-mbox-region');
      return { mbox: name, selector: '[data-mbox-region="' + name + '"]' };
    }).filter(function (c) { if (seen[c.mbox]) { return false; } seen[c.mbox] = true; return true; });
    return MBOXES.concat(found);
  }

  function log() {
    if (window.console && console.log) {
      console.log.apply(console, ['[Target]'].concat([].slice.call(arguments)));
    }
  }

  function requestMbox(cfg) {
    var el = document.querySelector(cfg.selector);
    if (!el) { return; } // location not present on this page

    log('getOffer request -> mbox "' + cfg.mbox + '" (' + cfg.selector + ')');
    adobe.target.getOffer({
      mbox: cfg.mbox,
      params: pageParams(),
      success: function (offer) {
        // offer is an array of actions. An empty array = no experience delivered
        // to this mbox (property/audience/activation mismatch), so default stays.
        var count = (offer && offer.length) || 0;
        log('getOffer success -> "' + cfg.mbox + '": ' + count + ' action(s)', offer);
        if (!count) {
          log('No offer for "' + cfg.mbox + '" - default content kept. Check property/audience/activation.');
          return;
        }
        try {
          adobe.target.applyOffer({ mbox: cfg.mbox, selector: cfg.selector, offer: offer });
          log('applyOffer done -> "' + cfg.mbox + '"');
        } catch (e) {
          if (window.console) { console.error('[Target] applyOffer error "' + cfg.mbox + '"', e); }
        }
      },
      error: function (status, error) {
        if (window.console) {
          console.warn('[Target] getOffer failed for "' + cfg.mbox + '"', status, error);
        }
        el.style.visibility = 'visible';
      }
    });
  }

  // ---- Non-visual (form-based) mboxes ------------------------------------------------
  // A non-visual mbox has no element on the page. Target returns a JSON offer (settings)
  // and the page's own code acts on it: change defaults, order, copy or flags.
  // Every page asks for "site-flags"; a page adds its own through
  // window.pageDetails.jsonMboxes = ['pc-config-defaults', ...].
  // The handler for each name is window.jsonOfferHandlers[name](json).
  // Preview without an activity: ?mock=<mbox name> applies window.jsonOfferSamples[name].
  var GLOBAL_JSON_MBOXES = ['site-flags'];

  // site-flags: site-wide switches every page understands.
  //   promoBanner (bool)  show / hide the promo banner (pages with data-toggle="promo")
  //   promoText (string)  replace the promo banner or the Industries top strip text
  //   hideBeta (bool)     hide beta notices (data-toggle="beta")
  //   theme (string)      a CSS colour for buttons and links, e.g. "#0a7a2f"
  window.jsonOfferHandlers = window.jsonOfferHandlers || {};
  window.jsonOfferSamples = window.jsonOfferSamples || {};
  window.jsonOfferHandlers['site-flags'] = function (j) {
    var promos = document.querySelectorAll('[data-toggle="promo"], .ind-strip');
    Array.prototype.forEach.call(promos, function (el) {
      if (j.promoBanner === true) { el.classList.remove('exp-hidden'); el.style.display = ''; }
      if (j.promoBanner === false) { el.style.display = 'none'; }
      if (j.promoText) {
        // Replace the message, keep its link or button.
        var t = el.querySelector('[data-mbox-region]') || el;
        var keep = t.querySelector('a, button');
        t.textContent = j.promoText + ' ';
        if (keep) { t.appendChild(keep); }
      }
    });
    if (j.hideBeta) { Array.prototype.forEach.call(document.querySelectorAll('[data-toggle="beta"]'), function (el) { el.style.display = 'none'; }); }
    if (j.theme) { document.documentElement.style.setProperty('--primary', j.theme); document.body.style.setProperty('--ind', j.theme); }
  };
  window.jsonOfferSamples['site-flags'] = { promoBanner: true, promoText: 'Cyber week: 20% off everything with code CYBER20.', hideBeta: true, theme: '#0a7a2f' };

  function jsonFrom(offer) {
    // at.js 2.x JSON offers arrive as [{ action: 'setJson', content: [ {...} ] }]
    for (var i = 0; i < (offer || []).length; i++) {
      var a = offer[i];
      if (a && a.action === 'setJson') {
        return Array.isArray(a.content) ? a.content[0] : a.content;
      }
      if (a && a.content && typeof a.content === 'object' && !Array.isArray(a.content)) { return a.content; }
    }
    return null;
  }

  // Tells the page that a non-visual mbox is finished: offer applied, no offer, or error.
  function settled(name) { document.dispatchEvent(new CustomEvent('json-mbox-settled', { detail: name })); }

  function applyJson(name, json, source) {
    var fn = (window.jsonOfferHandlers || {})[name];
    if (!fn) { log('No handler for non-visual mbox "' + name + '"', json); return; }
    try {
      fn(json, source);
      log('Applied ' + source + ' JSON for "' + name + '"', json);
      document.documentElement.setAttribute('data-json-' + name, source);
    } catch (e) {
      if (window.console) { console.error('[Target] JSON handler error "' + name + '"', e); }
    }
  }

  function jsonMboxNames() {
    var d = window.pageDetails || {};
    var names = GLOBAL_JSON_MBOXES.concat(d.jsonMboxes || []);
    return names.filter(function (n, i) { return names.indexOf(n) === i; });
  }

  function requestJsonMbox(name) {
    log('getOffer request -> non-visual mbox "' + name + '"');
    adobe.target.getOffer({
      mbox: name,
      params: pageParams(),
      success: function (offer) {
        var json = jsonFrom(offer);
        if (!json) { log('No JSON offer for "' + name + '" - page defaults kept.'); settled(name); return; }
        applyJson(name, json, 'target');
        settled(name);
      },
      error: function (status, error) {
        if (window.console) { console.warn('[Target] getOffer failed for "' + name + '"', status, error); }
        settled(name);
      }
    });
  }

  // ?mock=<mbox> or ?mock=<mbox>:<sample>, comma separated.
  function mockKeys() {
    var m = new URLSearchParams(window.location.search).get('mock');
    return m ? m.split(',') : [];
  }

  function applyMocks() {
    mockKeys().forEach(function (key) {
      var sample = (window.jsonOfferSamples || {})[key];
      var name = key.split(':')[0];
      if (sample) { applyJson(name, sample, 'mock'); } else { log('No sample JSON for "' + key + '"'); }
      settled(name);
    });
  }

  // Conversion tracking: any element with data-track-mbox="<name>" fires a
  // trackEvent click request to Target when clicked. Used to define metrics/goals.
  function initConversionTracking() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-track-mbox]') : null;
      if (!el) { return; }

      var name = el.getAttribute('data-track-mbox');
      if (!(window.adobe && adobe.target && typeof adobe.target.trackEvent === 'function')) {
        if (window.console) {
          console.warn('[Target] at.js not loaded - cannot track "' + name + '".');
        }
        return;
      }

      adobe.target.trackEvent({
        mbox: name,
        type: 'click',
        params: Object.assign({ clickedId: el.id || '' }, pageParams(),
          el.getAttribute('data-product') ? { productId: el.getAttribute('data-product') } : {})
      });
      if (window.console) { console.log('[Target] trackEvent fired: ' + name); }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initConversionTracking();
    // Mocks run after every DOMContentLoaded handler (page scripts register their handlers there).
    setTimeout(applyMocks, 0);

    var ready = window.adobe && adobe.target && typeof adobe.target.getOffer === 'function';
    if (!ready) {
      if (window.console) {
        console.warn('[Target] at.js not loaded - skipping custom mboxes. Add js/at.js.');
      }
      return;
    }
    allMboxes().forEach(requestMbox);
    // A mocked mbox is not requested, so a live activity cannot overwrite the preview
    // and the preview is not counted as a visitor in that activity.
    var mocked = mockKeys().map(function (k) { return k.split(':')[0]; });
    jsonMboxNames().filter(function (n) { return mocked.indexOf(n) === -1; }).forEach(requestJsonMbox);
  });
})();
