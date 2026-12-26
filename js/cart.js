// Cart page: lists the cart and places a demo order (no payment, no personal details).
(function () {
  var box = document.getElementById('cart');
  var C = window.LUMEN_CATALOG.products;
  function money(n) { return '$' + n.toLocaleString('en-US'); }

  function render() {
    var items = window.lumenStore.cart().filter(function (i) { return Object.prototype.hasOwnProperty.call(C, i.id); });
    if (!items.length) {
      box.innerHTML = '<p>Your cart is empty.</p><p><a class="btn" href="index.html">Shop the gear</a></p>';
      return;
    }
    box.innerHTML = '<div class="table-wrap"><table class="compare"><thead><tr><th>Product</th><th class="num">Quantity</th><th class="num">Price</th><th></th></tr></thead><tbody>' +
      items.map(function (i) {
        return '<tr><td><a href="products/' + i.id + '.html">' + C[i.id].name + '</a></td><td class="num">' + Number(i.qty) + '</td><td class="num">' +
          money(C[i.id].price * i.qty) + '</td><td><button class="btn btn-sm btn-outline" data-remove="' + i.id + '">Remove</button></td></tr>';
      }).join('') + '</tbody><tfoot><tr><th>Total</th><td></td><th class="num">' + money(window.lumenStore.total()) + '</th><td></td></tr></tfoot></table></div>' +
      '<p><button class="btn" id="place-order">Place demo order</button></p><p>No payment is taken and nothing is shipped.</p>';
  }

  box.addEventListener('click', function (e) {
    var id = e.target.getAttribute('data-remove');
    if (id) { window.lumenStore.remove(id); render(); return; }
    if (e.target.id === 'place-order') {
      var o = window.lumenStore.placeOrder();
      if (o) {
        box.innerHTML = '<div class="notice notice-alt"><strong>Demo order placed.</strong> Order ' + o.orderId + ', total ' + money(o.orderTotal) + '.</div>' +
          '<p><a class="btn" href="index.html">Keep shopping</a></p>';
      }
    }
  });
  render();
})();
