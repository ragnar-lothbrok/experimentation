// Behaviour shared by the Industries pages: option tiles, live price totals, tabs,
// monthly/yearly toggles, image galleries, multi-step forms and the ?mboxes=1 outline.
(function () {
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function money(n, cur) { return (cur || '$') + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  // Option tiles: <label class="ind-option"><input type="radio" name="x" data-add="100"> …</label>
  function initOptions() {
    qsa('.ind-option input').forEach(function (input) {
      function paint() {
        qsa('input[name="' + input.name + '"]').forEach(function (o) {
          o.closest('.ind-option').classList.toggle('on', o.checked);
        });
      }
      input.addEventListener('change', function () { paint(); recalc(); });
      if (input.checked) { input.closest('.ind-option').classList.add('on'); }
    });
  }

  // Live total: <[data-total data-base="999" data-cur="$"]> sums the base and every checked data-add.
  function recalc() {
    qsa('[data-total]').forEach(function (el) {
      var scope = el.closest('[data-config]') || document;
      var sum = parseFloat(el.getAttribute('data-base') || '0');
      qsa('input:checked[data-add]', scope).forEach(function (i) { sum += parseFloat(i.getAttribute('data-add')); });
      el.textContent = money(sum, el.getAttribute('data-cur'));
      var monthly = scope.querySelector('[data-monthly]');
      if (monthly) { monthly.textContent = money(sum / parseFloat(monthly.getAttribute('data-monthly')), el.getAttribute('data-cur')); }
    });
  }

  // Tabs: <div class="ind-tabs"><button data-tab="a">…</button></div> + <div class="ind-tab" data-tab-panel="a">
  function initTabs() {
    qsa('.ind-tabs').forEach(function (bar) {
      var group = bar.getAttribute('data-group');
      qsa('button', bar).forEach(function (b) {
        b.addEventListener('click', function () {
          qsa('button', bar).forEach(function (x) { x.classList.toggle('on', x === b); });
          qsa('[data-tab-panel][data-group="' + group + '"]').forEach(function (p) {
            p.classList.toggle('on', p.getAttribute('data-tab-panel') === b.getAttribute('data-tab'));
          });
        });
      });
    });
  }

  // Billing toggle: buttons with data-period; prices with data-month / data-year.
  function initPeriod() {
    qsa('.ind-toggle[data-period-toggle]').forEach(function (bar) {
      qsa('button', bar).forEach(function (b) {
        b.addEventListener('click', function () {
          var p = b.getAttribute('data-period');
          qsa('button', bar).forEach(function (x) { x.classList.toggle('on', x === b); });
          qsa('[data-month]').forEach(function (el) { el.textContent = el.getAttribute(p === 'year' ? 'data-year' : 'data-month'); });
          qsa('[data-period-label]').forEach(function (el) { el.textContent = p === 'year' ? '/user/month, billed yearly' : '/user/month'; });
        });
      });
    });
  }

  // Line count toggle: buttons in [data-line-toggle]; prices with data-lines="1 line,2,3,4+".
  function initLines() {
    qsa('[data-line-toggle]').forEach(function (bar) {
      qsa('button', bar).forEach(function (b, i) {
        b.addEventListener('click', function () {
          qsa('button', bar).forEach(function (x) { x.classList.toggle('on', x === b); });
          qsa('[data-lines]').forEach(function (el) { el.textContent = el.getAttribute('data-lines').split(',')[i]; });
        });
      });
    });
  }

  // Gallery: thumbnails swap the main image.
  function initGallery() {
    qsa('.ind-gallery').forEach(function (g) {
      var main = g.querySelector('.main');
      qsa('.thumbs-v img', g).forEach(function (t) {
        t.addEventListener('click', function () {
          main.src = t.getAttribute('data-full') || t.src;
          qsa('.thumbs-v img', g).forEach(function (x) { x.classList.toggle('on', x === t); });
        });
      });
    });
  }

  // Multi-step form: <form data-steps> with <fieldset data-step="1"> …; buttons data-next / data-back.
  function initSteps() {
    qsa('form[data-steps]').forEach(function (form) {
      var steps = qsa('fieldset[data-step]', form);
      var marks = qsa('.ind-steps span', form);
      var at = 0;
      function show() {
        steps.forEach(function (s, i) { s.style.display = i === at ? '' : 'none'; });
        marks.forEach(function (m, i) { m.classList.toggle('on', i <= at); });
      }
      form.addEventListener('click', function (e) {
        var t = e.target;
        if (t.hasAttribute('data-next')) {
          e.preventDefault();
          var inputs = qsa('input[required], select[required]', steps[at]);
          for (var i = 0; i < inputs.length; i++) { if (!inputs[i].reportValidity()) { return; } }
          at = Math.min(at + 1, steps.length - 1); show();
        } else if (t.hasAttribute('data-back')) {
          e.preventDefault(); at = Math.max(at - 1, 0); show();
        }
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var done = form.querySelector('[data-done]');
        steps.forEach(function (s) { s.style.display = 'none'; });
        if (done) { done.style.display = ''; }
      });
      show();
    });
  }

  // Simple filter facets on listing pages: checkbox data-facet="key:value" vs tile data-key="value".
  function initFacets() {
    var boxes = qsa('input[data-facet]');
    if (!boxes.length) { return; }
    function apply() {
      var want = {};
      boxes.filter(function (b) { return b.checked; }).forEach(function (b) {
        var kv = b.getAttribute('data-facet').split(':');
        (want[kv[0]] = want[kv[0]] || []).push(kv[1]);
      });
      var shown = 0;
      qsa('.ind-tile').forEach(function (t) {
        var ok = Object.keys(want).every(function (k) { return want[k].indexOf(t.getAttribute('data-' + k)) !== -1; });
        t.style.display = ok ? '' : 'none';
        if (ok) { shown++; }
      });
      qsa('[data-count]').forEach(function (c) { c.textContent = shown; });
    }
    boxes.forEach(function (b) { b.addEventListener('change', apply); });
    apply();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initOptions(); recalc(); initTabs(); initPeriod(); initLines(); initGallery(); initSteps(); initFacets();
    if (/[?&]mboxes=1\b/.test(window.location.search)) { document.body.classList.add('show-mboxes'); }
  });
})();

// ---- Non-visual (form-based) mbox handlers ----------------------------------------------
// Each page asks Target for one JSON mbox (window.pageDetails.jsonMboxes). The handler below
// reads the JSON offer and changes the page's behaviour. The matching sample is what to paste
// into a JSON offer in Target; ?mock=<mbox> applies the sample without an activity.
(function () {
  var H = window.jsonOfferHandlers = window.jsonOfferHandlers || {};
  var S = window.jsonOfferSamples = window.jsonOfferSamples || {};
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pick(name, index) {
    var o = qsa('input[name="' + name + '"]')[index];
    if (o && !o.checked) { o.checked = true; o.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  function setText(sel, text) { var el = document.querySelector(sel); if (el && text) { el.textContent = text; } }

  // PC maker: which build is preselected, a badge, the button text.
  H['pc-config-defaults'] = function (j) {
    ['cpu', 'ram', 'ssd', 'war'].forEach(function (k) { if (typeof j[k] === 'number') { pick(k, j[k]); } });
    if (j.badge) { setText('.ind-panel[data-config] .ind-pill', j.badge); }
    setText('#pc-add', j.ctaText);
  };
  S['pc-config-defaults'] = { cpu: 1, ram: 1, ssd: 0, war: 1, badge: 'Most popular build', ctaText: 'Add this build to cart' };

  // Telecom: default line count, plan order, which plan is flagged.
  H['telco-plan-settings'] = function (j) {
    if (j.lines) { var b = qsa('[data-line-toggle] button')[Math.min(j.lines, 4) - 1]; if (b) { b.click(); } }
    var wrap = document.querySelector('.ind-plans');
    var plans = qsa('.ind-plan', wrap);
    function find(n) { return plans.filter(function (p) { return p.querySelector('b').textContent.toLowerCase().indexOf(n.toLowerCase()) !== -1; })[0]; }
    (j.order || []).forEach(function (n) { var p = find(n); if (p) { wrap.appendChild(p); } });
    if (j.highlight) {
      var flag = wrap.querySelector('.flag');
      plans.forEach(function (p) { p.classList.remove('best'); });
      var h = find(j.highlight);
      if (h) { h.classList.add('best'); if (flag) { flag.textContent = j.flagText || flag.textContent; h.insertBefore(flag, h.firstChild); } }
    }
  };
  S['telco-plan-settings'] = { lines: 4, order: ['Max', 'Plus', 'Start'], highlight: 'Max', flagText: 'Best for families' };

  // Beauty: default sort and a pinned product.
  H['beauty-sort'] = function (j) {
    var grid = document.querySelector('.ind-tiles');
    var tiles = qsa('.ind-tile', grid);
    var by = { rating: function (a, b) { return b.dataset.rating - a.dataset.rating; },
               price: function (a, b) { return a.dataset.price - b.dataset.price; },
               new: function (a, b) { return b.dataset.new - a.dataset.new; } }[j.sort];
    if (by) { tiles.sort(by); }
    if (j.pinFirst) { tiles.sort(function (a, b) { return (b.dataset.name === j.pinFirst) - (a.dataset.name === j.pinFirst); }); }
    tiles.forEach(function (t) { grid.appendChild(t); });
    var sel = document.querySelector('.ind-sortbar select');
    if (sel && j.sortLabel) { qsa('option', sel).forEach(function (o, i) { if (o.textContent === j.sortLabel) { sel.selectedIndex = i; } }); }
  };
  S['beauty-sort'] = { sort: 'rating', sortLabel: 'Top rated', pinFirst: 'Daily Mineral SPF 50' };

  // Department store: show the price after the code as the main price.
  H['dept-price-display'] = function (j) {
    if (j.showFinalPrice) {
      var price = document.querySelector('#mbox-dept-price .price');
      if (price) { price.innerHTML = (j.finalPrice || '$117.59') + ' <span class="ind-was">$280.00</span>'; }
      setText('#mbox-dept-price .ind-save', j.note || 'Price after code COZY at checkout');
    }
    setText('[data-track-mbox="dept-add-to-bag"]', j.ctaText);
  };
  S['dept-price-display'] = { showFinalPrice: true, finalPrice: '$117.59', note: 'Includes extra 30% off with code COZY', ctaText: 'Add to bag: $117.59' };

  // Bank: button wording and an optional field.
  H['bank-form-config'] = function (j) {
    setText('[data-track-mbox="bank-hero-apply"]', j.heroCta);
    setText('[data-track-mbox="bank-application-submit"]', j.submitText);
    if (j.hideHousing) { var f = document.querySelector('[data-field="housing"]'); if (f) { f.style.display = 'none'; } }
  };
  S['bank-form-config'] = { heroCta: 'See my offer in 60 seconds', submitText: 'Get my decision', hideHousing: true };

  // Sports club: which section comes first.
  H['club-section-order'] = function (j) {
    var wrap = document.querySelector('[data-sections]');
    var first = wrap && wrap.querySelector('[data-section="' + j.first + '"]');
    if (first) { wrap.insertBefore(first, wrap.firstChild); }
  };
  S['club-section-order'] = { first: 'membership' };

  // Software: monthly or yearly by default, and whether the free trial is the main button.
  H['sw-pricing-config'] = function (j) {
    if (j.defaultPeriod) { var b = document.querySelector('[data-period="' + j.defaultPeriod + '"]'); if (b) { b.click(); } }
    if (j.trialPrimary) {
      qsa('.ind-plan').forEach(function (p) {
        var buy = p.querySelector('[data-track-mbox="sw-plan-buy"]'), trial = p.querySelector('[data-track-mbox="sw-trial-start"]');
        if (buy && trial) { trial.className = 'btn'; trial.textContent = 'Start free trial'; buy.className = 'ind-small'; buy.textContent = 'or buy now'; p.insertBefore(trial, buy); }
      });
    }
  };
  S['sw-pricing-config'] = { defaultPeriod: 'month', trialPrimary: true };

  // Travel: price per night or for the whole stay.
  H['travel-price-display'] = function (j) {
    if (j.mode !== 'total') { return; }
    var n = j.nights || 3;
    qsa('[data-night]').forEach(function (el) { el.textContent = (parseFloat(el.dataset.night) * n).toLocaleString('en-US'); });
    qsa('[data-price-unit]').forEach(function (el) { el.textContent = 'total for ' + n + ' nights, taxes included'; });
  };
  S['travel-price-display'] = { mode: 'total', nights: 3 };
})();
