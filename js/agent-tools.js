// Actions a browser-based AI agent can call directly instead of guessing at buttons (WebMCP).
// Spec: https://webmachinelearning.github.io/webmcp/ (a draft: window.toolManager may be missing
// or change). Offered only when Target sends {"experience": "tools"} to the agent-tools mbox.
(function () {
  var C = window.LUMEN_CATALOG;
  var H = window.jsonOfferHandlers = window.jsonOfferHandlers || {};
  var S = window.jsonOfferSamples = window.jsonOfferSamples || {};
  var registered = false;

  function view(id) {
    var p = C.products[id];
    return {
      id: id, name: p.name, category: p.category, priceUsd: p.price, rating: p.rating, specs: p.tags,
      summary: p.summary, bestFor: p.bestFor, returns: C.policies.returns, warranty: C.policies.warranty,
      shipping: C.policies.shipping, url: new URL((document.body.getAttribute('data-nav-root') || '') + 'shop/products/' + id + '.html', location.href).href
    };
  }
  function known(id) { return Object.prototype.hasOwnProperty.call(C.products, id); }
  function cartView() {
    return { items: window.lumenStore.cart().map(function (i) { return { id: i.id, quantity: i.qty }; }), totalUsd: window.lumenStore.total() };
  }

  // Ordering is left out on purpose: an agent can fill the cart, a person places the order.
  var TOOLS = [
    { name: 'find_products', title: 'Find products', effect: 'none',
      description: 'List Lumen products, cheapest first. All filters are optional.',
      input: { type: 'object', properties: {
        category: { type: 'string', enum: Object.keys(C.categories) },
        maxPriceUsd: { type: 'number' },
        spec: { type: 'string', description: 'A spec the product must list, for example 4K or Zoom' } } },
      output: { type: 'object', properties: { products: { type: 'array', items: { type: 'object' } } } },
      run: function (a) {
        return { products: Object.keys(C.products).filter(function (id) {
          var p = C.products[id];
          return (!a.category || p.category === a.category) && (typeof a.maxPriceUsd !== 'number' || p.price <= a.maxPriceUsd) &&
            (!a.spec || p.tags.some(function (t) { return t.toLowerCase() === String(a.spec).toLowerCase(); }));
        }).sort(function (x, y) { return C.products[x].price - C.products[y].price; }).map(view) };
      } },
    { name: 'get_product', title: 'Get product details', effect: 'none',
      description: 'Price, specs, returns, warranty and shipping for one product id.',
      input: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] },
      output: { type: 'object' },
      run: function (a) { if (!known(a.id)) { throw new Error('Unknown product id'); } return view(a.id); } },
    { name: 'add_to_cart', title: 'Add to cart', effect: 'modifies',
      description: 'Add one unit of a product to the cart. Does not place an order.',
      input: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] },
      output: { type: 'object' },
      run: function (a) { if (!known(a.id)) { throw new Error('Unknown product id'); } window.lumenStore.add(a.id); return cartView(); } },
    { name: 'view_cart', title: 'View cart', effect: 'none', description: 'Items in the cart and the total.',
      input: { type: 'object', properties: {} }, output: { type: 'object' }, run: cartView }
  ];

  H['agent-tools'] = function (json, source) {
    if (json.experience !== 'control' && json.experience !== 'tools') { throw new Error('experience must be control or tools'); }
    if (json.experience === 'tools' && !registered && window.toolManager) {
      registered = true;
      TOOLS.forEach(function (t) {
        Promise.resolve(window.toolManager.registerTool({
          name: t.name,
          naturalLanguageProperties: {
            title: t.title, description: t.description, inputSchema: t.input, outputSchema: t.output,
            annotations: { effectHint: t.effect, outputTrustHint: 'trusted', audienceHint: 'user' }
          },
          execute: function (input) {
            return Promise.resolve().then(function () {
              var out = t.run(input || {});
              window.lumenStore.track('agent_tool', { tool: t.name });
              return out;
            });
          }
        })).catch(function (e) { console.warn('[Agent tools] could not register ' + t.name, e); });
      });
    }
    window.lumenStore.expose('agent-tools', json.experience, source);
  };
  S['agent-tools'] = { experience: 'tools' };
  S['agent-tools:control'] = { experience: 'control' };
  S['agent-tools:tools'] = { experience: 'tools' };
})();
