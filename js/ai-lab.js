// AI test lab page: builds visit links and shows what this browser recorded.
(function () {
  var C = window.LUMEN_CATALOG;
  var $ = function (id) { return document.getElementById('lab-' + id); };
  var HOME = [['', 'Let Target decide'], ['ai-referral-experience:control', 'Preview A: normal home page'],
    ['ai-referral-experience:category', 'Preview B: category landing'], ['ai-referral-experience:product', 'Preview C: product landing']];
  var PDP = [['', 'Let Target decide'], ['ai-product-experience:control', 'Preview: normal product page'],
    ['ai-product-experience:message', 'Preview: use-case message'], ['ai-product-experience:trust', 'Preview: trust block'],
    ['ai-product-experience:compare', 'Preview: comparison'], ['ai-product-experience', 'Preview: all three']];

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

  function render() {
    var p = window.aiReferral.params();
    table($('visit'), ['Sent to Target as', 'Value'], Object.keys(p).map(function (k) { return [k, p[k]]; }));

    var events = window.lumenStore.events();
    var groups = {};
    events.forEach(function (e) {
      if (e.type !== 'exposure') { return; }
      var key = [e.mbox, e.experience, e.aiSource].join('|');
      var g = groups[key] = groups[key] || { row: [e.mbox, e.experience, e.aiSource], since: {} };
      g.since[e.visit] = g.since[e.visit] || e.time;
    });
    table($('report'), ['Mbox', 'Experience', 'AI source', 'Visits', 'Added to cart', 'Ordered', 'Revenue'],
      Object.keys(groups).sort().map(function (k) {
        var g = groups[k];
        // Only what happened after the visit saw this experience.
        var after = events.filter(function (e) {
          return g.since[e.visit] && e.time >= g.since[e.visit] && (e.experiences || {})[g.row[0]] === g.row[1];
        });
        var visits = function (type) {
          var s = {}; after.forEach(function (e) { if (e.type === type) { s[e.visit] = 1; } }); return Object.keys(s).length;
        };
        var revenue = after.reduce(function (n, e) { return n + (e.type === 'purchase' ? e.revenue : 0); }, 0);
        return g.row.concat(Object.keys(g.since).length, visits('add_to_cart'), visits('purchase'), '$' + revenue.toLocaleString('en-US'));
      }), 'No experience has been shown yet. Start a visit above.');

    table($('events'), ['Time', 'Event', 'AI source', 'Referral type', 'Page', 'Detail'], events.slice(-15).reverse().map(function (e) {
      return [new Date(e.time).toLocaleTimeString(), e.type, e.aiSource, e.aiAttribution, e.page,
        e.type === 'exposure' ? e.mbox + ': ' + e.experience : (e.productId || e.orderId || '')];
    }), 'Nothing recorded yet.');
  }

  $('page').addEventListener('change', function () { experiences(); build(); });
  ['source', 'intent', 'product', 'exp'].forEach(function (id) { $(id).addEventListener('change', build); });
  $('clear').addEventListener('click', function () { window.lumenStore.clearEvents(); render(); });
  window.addEventListener('storage', render); // updates while the test visit runs in another tab
  experiences(); build(); render();
})();
