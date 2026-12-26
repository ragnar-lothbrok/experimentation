// What the experiment mboxes do to the page. All are non-visual (JSON offers), see AI_EXPERIMENTS.md.
//   ai-referral-experience  home page:     control | category | product landing
//   ai-product-experience   product pages: use-case message, trust block, comparison, button text
//   pdp-buy-box             product pages: an ordinary test for ALL visitors, AI or not
(function () {
  var C = window.LUMEN_CATALOG;
  var H = window.jsonOfferHandlers = window.jsonOfferHandlers || {};
  var S = window.jsonOfferSamples = window.jsonOfferSamples || {};
  var root = document.body.getAttribute('data-nav-root') || '';
  var visit = window.aiReferral.visit;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; });
  }
  function money(n) { return '$' + n.toLocaleString('en-US'); }
  function has(obj, key) { return !!key && Object.prototype.hasOwnProperty.call(obj, key); }
  function pdp(id) { return root + 'shop/products/' + id + '.html'; }
  function was(p) { return p.was ? ' <span class="was">' + money(p.was) + '</span>' : ''; }
  function addButton(id, text) {
    return '<button class="btn btn-sm" data-track-mbox="cart-add" data-product="' + id + '">' + esc(text || 'Add to cart') + '</button>';
  }
  function tags(p) {
    return '<div class="tag-row">' + p.tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div>';
  }

  // ---- Home page -------------------------------------------------------------------
  // JSON: { experience, headline?, text?, category?, product?, intent? }
  // Order of preference for what to show: the offer, then the visit's URL context, then a default.
  // Each arm always renders its own layout, so B and C never collapse into each other.
  function landing(json) {
    var box = document.getElementById('ai-landing');
    var hero = document.querySelector('.hero');
    if (!box) { return; }
    var intentKey = has(C.intents, json.intent) ? json.intent : (has(C.intents, visit.intent) ? visit.intent : '');
    var intent = intentKey ? C.intents[intentKey] : null;
    var wanted = has(C.products, json.product) ? json.product : (has(C.products, visit.product) ? visit.product : '');

    if (json.experience === 'category') {
      var cat = has(C.categories, json.category) ? json.category : (wanted ? C.products[wanted].category : (intent ? intent.category : 'cameras'));
      var ids = Object.keys(C.products).filter(function (id) { return C.products[id].category === cat; });
      if (intent) { // best matches for the use case first
        var rank = function (id) { return id === intent.product ? 2 : (has(C.products[id].reasons, intentKey) ? 1 : 0); };
        ids.sort(function (a, b) { return rank(b) - rank(a); });
      }
      box.innerHTML = '<div class="container">' +
        '<h1>' + esc(json.headline || (intent ? C.categories[cat] + ' for ' + intent.label : 'Find the right ' + C.categories[cat].toLowerCase())) + '</h1>' +
        '<p class="ai-lead">' + esc(json.text || (intent ? intent.text : 'Compare the full range side by side.')) + '</p>' +
        '<div class="product-grid">' + ids.map(function (id) {
          var p = C.products[id];
          return '<div class="card product"><a href="' + pdp(id) + '"><img src="' + p.image + '" alt="' + esc(p.name) + '"></a><div class="card-body">' +
            '<h3><a href="' + pdp(id) + '">' + esc(p.name) + '</a></h3>' + tags(p) +
            '<p>' + esc((intentKey && p.reasons[intentKey]) || p.summary) + '</p>' +
            '<div class="price">' + money(p.price) + was(p) + '</div>' + addButton(id) + '</div></div>';
        }).join('') + '</div></div>';
    } else if (json.experience === 'product') {
      var pid = wanted || (intent ? intent.product : 'lumen-x100');
      var p = C.products[pid];
      box.innerHTML = '<div class="container"><div class="pdp">' +
        '<img src="' + p.image + '" alt="' + esc(p.name) + '"><div class="pdp-info">' +
        '<h1>' + esc(json.headline || p.name) + '</h1>' + tags(p) +
        '<div class="rating">&#9733; ' + p.rating + '</div>' +
        '<p>' + esc(json.text || (intentKey && p.reasons[intentKey]) || p.summary) + '</p>' +
        '<div class="price">' + money(p.price) + was(p) + '</div>' +
        '<ul class="ai-points"><li>30-day returns</li><li>2-year warranty</li><li>Free shipping over $99</li></ul>' +
        '<div class="pdp-actions">' + addButton(pid) +
        '<a class="btn btn-sm btn-outline" href="' + pdp(pid) + '">See full details</a></div>' +
        '</div></div></div>';
    } else {
      box.innerHTML = '';
    }
    var changed = !!box.innerHTML;
    box.classList.toggle('exp-hidden', !changed);
    if (hero) { hero.classList.toggle('exp-hidden', changed); }
  }

  H['ai-referral-experience'] = function (json, source) {
    var known = { control: 1, category: 1, product: 1 };
    if (!known[json.experience]) { throw new Error('experience must be control, category or product'); }
    landing(json);
    window.lumenStore.expose('ai-referral-experience', json.experience, source);
  };
  S['ai-referral-experience'] = { experience: 'category' };
  S['ai-referral-experience:control'] = { experience: 'control' };
  S['ai-referral-experience:category'] = { experience: 'category' };
  S['ai-referral-experience:product'] = { experience: 'product' };

  // ---- Product pages ----------------------------------------------------------------
  // JSON: { experience, useCaseMessage?, trust?, compare?, ctaText? }
  H['ai-product-experience'] = function (json, source) {
    var id = (window.pageDetails || {}).productId;
    var p = C.products[id];
    var box = document.getElementById('ai-product');
    if (!p || !box) { return; }
    var html = '';

    if (json.useCaseMessage) {
      var reason = p.reasons[visit.intent];
      html += '<section class="notice"><strong>' + (reason ? 'For ' + esc(C.intents[visit.intent].label) : 'Best for') + '.</strong> ' +
        esc(reason || p.bestFor) + '</section>';
    }
    if (json.trust) {
      html += '<section><h2 class="section-title">Buy with confidence</h2><div class="stats">' +
        '<div class="stat"><div class="num">' + p.rating + '&#9733;</div><div class="label">Customer rating</div></div>' +
        '<div class="stat"><div class="num">30-day</div><div class="label">Returns</div></div>' +
        '<div class="stat"><div class="num">2-yr</div><div class="label">Warranty</div></div></div></section>';
    }
    if (json.compare) {
      var others = Object.keys(C.products).filter(function (o) { return o !== id && C.products[o].category === p.category; })
        .sort(function (a, b) { return Math.abs(C.products[a].price - p.price) - Math.abs(C.products[b].price - p.price); }).slice(0, 2);
      html += '<section><h2 class="section-title">Compare with similar gear</h2><div class="table-wrap"><table class="compare">' +
        '<thead><tr><th></th>' + [id].concat(others).map(function (o) {
          return '<th>' + (o === id ? esc(p.name) + ' (this one)' : '<a href="' + o + '.html" data-track-mbox="ai-compare-click">' + esc(C.products[o].name) + '</a>') + '</th>';
        }).join('') + '</tr></thead><tbody>' +
        [['Price', function (x) { return money(x.price); }], ['Rating', function (x) { return x.rating + ' / 5'; }],
          ['Key specs', function (x) { return x.tags.join(', '); }], ['Best for', function (x) { return x.bestFor; }]
        ].map(function (row) {
          return '<tr><th>' + row[0] + '</th>' + [id].concat(others).map(function (o) { return '<td>' + esc(row[1](C.products[o])) + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div></section>';
    }
    box.innerHTML = html;

    var cta = document.getElementById('pdp-add');
    if (cta && json.ctaText) { cta.textContent = json.ctaText; }
    window.lumenStore.expose('ai-product-experience', json.experience || 'variant', source);
  };
  S['ai-product-experience'] = { experience: 'all', useCaseMessage: true, trust: true, compare: true };
  S['ai-product-experience:control'] = { experience: 'control' };
  S['ai-product-experience:message'] = { experience: 'message', useCaseMessage: true };
  S['ai-product-experience:trust'] = { experience: 'trust', trust: true };
  S['ai-product-experience:compare'] = { experience: 'compare', compare: true };

  // ---- Product pages, all visitors ---------------------------------------------------
  // JSON: { experience: 'control' | 'reassurance', points?: [text, ...] }
  // Nothing here looks at the AI source: it is only used to split the results afterwards.
  H['pdp-buy-box'] = function (json, source) {
    var box = document.getElementById('buy-box');
    if (!box) { return; }
    if (json.experience !== 'control' && json.experience !== 'reassurance') {
      throw new Error('experience must be control or reassurance');
    }
    var points = Array.isArray(json.points) ? json.points : ['30-day returns', '2-year warranty', 'Free shipping over $99'];
    box.innerHTML = json.experience === 'control' ? '' :
      '<ul class="ai-points">' + points.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    window.lumenStore.expose('pdp-buy-box', json.experience, source);
  };
  S['pdp-buy-box'] = { experience: 'reassurance' };
  S['pdp-buy-box:control'] = { experience: 'control' };
  S['pdp-buy-box:reassurance'] = { experience: 'reassurance' };
})();
