// AI agent tests page: questions with known answers, and what this browser looks like to the site.
(function () {
  var C = window.LUMEN_CATALOG;
  var $ = function (id) { return document.getElementById('agent-' + id); };

  function table(el, rows) {
    el.textContent = '';
    var body = el.appendChild(document.createElement('tbody'));
    rows.forEach(function (r) {
      var tr = body.insertRow();
      r.forEach(function (c, i) {
        var cell = i === 0 ? tr.appendChild(document.createElement('th')) : tr.insertCell();
        cell.textContent = c;
      });
    });
  }

  function render() {
    var id = $('product').value, p = C.products[id], b = p.agentPageGroup === 'B';
    $('question').textContent = 'Open ' + new URL('../shop/products/' + id + '.html', location.href).href +
      ' and use only that page. Tell me the price, rating, what it is best for, the return period, the warranty, ' +
      'the shipping offer, and one similar product with its price. If the page does not say something, say so. ' +
      'Include a link to the product.';
    var hidden = 'Not on this page';
    table($('expected'), [
      ['Page group', b ? 'B: with the full details block' : 'A: normal page'],
      ['Price', '$' + p.price.toLocaleString('en-US')], ['Rating', p.rating + ' out of 5'],
      ['Best for', b ? p.bestFor : hidden], ['Returns', b ? C.policies.returns : hidden],
      ['Warranty', b ? C.policies.warranty : hidden], ['Shipping', b ? C.policies.shipping : hidden],
      ['Similar product', b ? 'Listed on the page' : hidden]
    ]);
  }

  Object.keys(C.products).forEach(function (id) {
    $('product').add(new Option(C.products[id].name + ' (group ' + C.products[id].agentPageGroup + ')', id));
  });
  $('product').addEventListener('change', render);
  $('copy').addEventListener('click', function () {
    navigator.clipboard.writeText($('question').textContent).then(function () {
      $('copy').textContent = 'Copied';
      setTimeout(function () { $('copy').textContent = 'Copy question'; }, 1500);
    });
  });
  var params = window.aiReferral.params();
  table($('browser'), [
    ['This browser is counted as', params.visitorType === 'agent' ? 'AI agent' : 'Person, or an agent we cannot detect'],
    ['Signal', params.agentSignal], ['WebMCP available', window.toolManager ? 'Yes' : 'No']
  ]);
  render();
})();
