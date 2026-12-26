// Demo cart, demo orders and the event log behind the AI test lab.
// Everything stays in this browser (localStorage). There is no payment and no backend.
(function () {
  var CART = 'lumen.cart', EVENTS = 'lumen.events', MAX_EVENTS = 1000;

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage blocked */ }
  }
  function visit() { return (window.aiReferral && window.aiReferral.visit) || { id: 'none', source: 'none', experiences: {} }; }

  // Event names: visit_start, exposure, add_to_cart, purchase.
  // Also pushed to window.adobeDataLayer, so a Web SDK / CJA setup can pick them up later.
  function track(type, data) {
    var v = visit();
    var ev = Object.assign({
      type: type, time: new Date().toISOString(), visit: v.id,
      aiSource: v.source, aiAttribution: v.attribution, aiIntent: v.intent || '',
      landingPage: v.landingPage, page: location.pathname,
      visitorType: window.aiReferral && window.aiReferral.isAgent ? 'agent' : 'person_or_unknown',
      agentPageGroup: (window.pageDetails || {}).agentPageGroup || '',
      experiences: Object.assign({}, v.experiences)
    }, data || {});
    write(EVENTS, read(EVENTS, []).concat(ev).slice(-MAX_EVENTS));
    window.adobeDataLayer = window.adobeDataLayer || [];
    window.adobeDataLayer.push({ event: 'lumen.' + type, lumen: ev });
    document.dispatchEvent(new CustomEvent('lumen:event', { detail: ev }));
    return ev;
  }

  // One exposure per visit, mbox and experience. source is 'target' or 'mock' (a preview).
  function expose(mbox, experience, source) {
    var v = visit();
    var label = experience + (source === 'mock' ? ' (preview)' : '');
    if (v.experiences[mbox] === label) { return; }
    v.experiences[mbox] = label;
    if (window.aiReferral) { window.aiReferral.save(); }
    track('exposure', { mbox: mbox, experience: label });
  }

  function cart() { return read(CART, []); }
  function setCart(items) {
    write(CART, items);
    document.dispatchEvent(new CustomEvent('lumen:cart'));
  }
  function add(id) {
    var p = window.LUMEN_CATALOG.products[id];
    if (!p) { return; }
    var items = cart();
    var line = items.filter(function (i) { return i.id === id; })[0];
    if (line) { line.qty += 1; } else { items.push({ id: id, qty: 1 }); }
    setCart(items);
    track('add_to_cart', { productId: id, price: p.price });
  }
  function remove(id) { setCart(cart().filter(function (i) { return i.id !== id; })); }
  function total() {
    return cart().reduce(function (sum, i) {
      var p = window.LUMEN_CATALOG.products[i.id];
      return sum + (p ? p.price * i.qty : 0);
    }, 0);
  }

  // Target order call: mbox orderConfirmPage with orderId, orderTotal and productPurchasedId
  // is what fills Revenue and Orders in a Target report.
  function placeOrder() {
    var items = cart();
    if (!items.length) { return null; }
    var order = {
      orderId: 'LUM-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase(),
      orderTotal: total(),
      productPurchasedId: items.map(function (i) { return i.id; }).join(',')
    };
    if (window.adobe && adobe.target && adobe.target.trackEvent) {
      adobe.target.trackEvent({
        mbox: 'orderConfirmPage',
        params: Object.assign({}, window.aiReferral ? window.aiReferral.params() : {}, {
          orderId: order.orderId, orderTotal: String(order.orderTotal), productPurchasedId: order.productPurchasedId
        })
      });
    }
    track('purchase', { orderId: order.orderId, revenue: order.orderTotal, products: order.productPurchasedId });
    setCart([]);
    return order;
  }

  window.lumenStore = {
    track: track, expose: expose, add: add, remove: remove, cart: cart, total: total, placeOrder: placeOrder,
    events: function () { return read(EVENTS, []); },
    clearEvents: function () { write(EVENTS, []); }
  };

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-track-mbox="cart-add"][data-product]') : null;
    if (!b) { return; }
    add(b.getAttribute('data-product'));
    if (!b.dataset.label) { b.dataset.label = b.textContent; }
    b.textContent = 'Added ✓';
    clearTimeout(b._t);
    b._t = setTimeout(function () { b.textContent = b.dataset.label; }, 1500);
  });

  if (window.aiReferral && window.aiReferral.isNewVisit) { track('visit_start'); }
})();
