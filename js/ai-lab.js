// AI test lab page: builds visit links and shows what this browser recorded.
(function () {
  var C = window.LUMEN_CATALOG;
  var $ = function (id) { return document.getElementById('lab-' + id); };
  var HOME = [['', 'Let Target decide'], ['ai-referral-experience:control', 'Preview A: normal home page'],
    ['ai-referral-experience:category', 'Preview B: category landing'], ['ai-referral-experience:product', 'Preview C: product landing']];
  var PDP = [['', 'Let Target decide'], ['ai-product-experience:control', 'Preview: normal product page'],
    ['ai-product-experience:message', 'Preview: use-case message'], ['ai-product-experience:trust', 'Preview: trust block'],
    ['ai-product-experience:compare', 'Preview: comparison'], ['ai-product-experience', 'Preview: all three'],
    ['pdp-buy-box:control', 'Preview: all-visitor test A'], ['pdp-buy-box:reassurance', 'Preview: all-visitor test B']];

  function options(sel, rows) {
    rows.forEach(function (r) { sel.add(new Option(r[1], r[0])); });
  }
  var products = Object.keys(C.products).map(function (id) { return [id, C.products[id].name]; });
  options($('page'), products);
  options($('product'), products);
  options($('intent'), Object.keys(C.intents).map(function (k) { return [k, C.intents[k].label]; }));

  function experiences() { $('exp').length = 0; options($('exp'), $('page').value ? PDP : HOME); }

  function build() {
    var page = $('page').value;
    var url = new URL(page ? '../shop/products/' + page + '.html' : '../index.html', location.href);
    url.searchParams.set('utm_source', $('source').value);
    url.searchParams.set('utm_medium', 'referral');
    if ($('intent').value) { url.searchParams.set('intent', $('intent').value); }
    if (!page && $('product').value) { url.searchParams.set('product', $('product').value); }
    if ($('exp').value) { url.searchParams.set('mock', $('exp').value); }
    if ($('new').checked) { url.searchParams.set('newvisitor', '1'); }
    $('product').disabled = !!page; // landing on a product page already says which product
    $('url').textContent = url.href;
    $('open').href = url.href;
  }

  // Cells are set as text, never as HTML.
  function table(el, head, rows, empty) {
    el.textContent = '';
    if (head) {
      var hr = el.createTHead().insertRow();
      head.forEach(function (h) { var th = document.createElement('th'); th.textContent = h; hr.appendChild(th); });
    }
    var body = el.appendChild(document.createElement('tbody'));
    (rows.length ? rows : [[empty]]).forEach(function (r) {
      var tr = body.insertRow();
      r.forEach(function (c) { tr.insertCell().textContent = c; });
      if (!rows.length && head) { tr.cells[0].colSpan = head.length; }
    });
  }

  // Groups exposures by key(e). For each group: the visits exposed, and what they did afterwards.
  function summarise(events, key) {
    var groups = {};
    events.forEach(function (e) {
      if (e.type !== 'exposure') { return; }
      var k = key(e);
      if (!k) { return; }
      var g = groups[k] = groups[k] || { mbox: e.mbox, experience: e.experience, aiSource: e.aiSource, since: {}, add_to_cart: {}, purchase: {}, revenue: 0 };
      g.since[e.visit] = g.since[e.visit] || e.time;
    });
    Object.keys(groups).forEach(function (k) {
      var g = groups[k];
      events.forEach(function (e) {
        if (!g[e.type] || !g.since[e.visit] || e.time < g.since[e.visit] || (e.experiences || {})[g.mbox] !== g.experience) { return; }
        g[e.type][e.visit] = 1;
        if (e.type === 'purchase') { g.revenue += e.revenue; }
      });
    });
    return groups;
  }
  function count(o) { return Object.keys(o).length; }

  function renderSplit(events) {
    var NAMES = { control: 'A: normal page', reassurance: 'B: returns, warranty, shipping' };
    var groups = summarise(events, function (e) { // AI agents are not people: kept out of this split
      return e.visitorType !== 'agent' && e.mbox === 'pdp-buy-box' && e.experience + '|' + (e.aiSource === 'none' ? 'other' : 'ai');
    });
    var seen = Object.keys(groups).map(function (k) { return k.split('|')[0]; });
    var rows = ['control', 'reassurance'].concat(seen).filter(function (x, i, all) { return all.indexOf(x) === i; }).map(function (exp) {
      var cells = [];
      ['ai', 'other'].forEach(function (who) {
        var g = groups[exp + '|' + who];
        if (!g) { cells.push('0', '-'); return; }
        var n = count(g.since), orders = count(g.purchase);
        cells.push(String(n), orders + ' of ' + n + ' (' + Math.round(100 * orders / n) + '%)');
      });
      var base = exp.replace(' (preview)', '');
      return [(NAMES[base] || base) + (base !== exp ? ' (preview)' : '')].concat(cells);
    });
    table($('split'), ['Version', 'AI visits', 'AI orders', 'Non-AI visits', 'Non-AI orders'], rows);
  }

  function render() {
    var p = window.aiReferral.params();
    table($('visit'), ['Sent to Target as', 'Value'], Object.keys(p).map(function (k) { return [k, p[k]]; }));

    var events = window.lumenStore.events();
    renderSplit(events);
    var groups = summarise(events, function (e) { return [e.mbox, e.experience, e.aiSource].join('|'); });
    table($('report'), ['Mbox', 'Experience', 'AI source', 'Visits', 'Added to cart', 'Ordered', 'Revenue'],
      Object.keys(groups).sort().map(function (k) {
        var g = groups[k];
        return [g.mbox, g.experience, g.aiSource, count(g.since), count(g.add_to_cart), count(g.purchase), '$' + g.revenue.toLocaleString('en-US')];
      }), 'No experience has been shown yet. Start a visit above.');

    table($('events'), ['Time', 'Event', 'AI source', 'Referral type', 'Page', 'Detail'], events.slice(-15).reverse().map(function (e) {
      return [new Date(e.time).toLocaleTimeString(), e.type, e.aiSource, e.aiAttribution, e.page,
        e.type === 'exposure' ? e.mbox + ': ' + e.experience : (e.productId || e.orderId || '')];
    }), 'Nothing recorded yet.');
  }

  $('page').addEventListener('change', function () { experiences(); build(); });
  ['source', 'intent', 'product', 'exp', 'new'].forEach(function (id) { $(id).addEventListener('change', build); });
  [['ai', 'chatgpt.com', 'referral'], ['nonai', 'google', 'organic']].forEach(function (v) {
    $(v[0]).href = '../shop/products/lumen-pocket.html?utm_source=' + v[1] + '&utm_medium=' + v[2] + '&newvisitor=1';
  });
  $('clear').addEventListener('click', function () { window.lumenStore.clearEvents(); render(); });
  window.addEventListener('storage', render); // updates while the test visit runs in another tab
  experiences(); build(); render();
})();
