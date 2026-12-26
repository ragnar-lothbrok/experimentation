// AI referral detection. Load BEFORE target-params.js and at.js on every page, so the very
// first Target request already carries the visitor's AI context.
//
// Only observed signals are used, never guesses:
//   observed_referral  the browser sent a Referer from an AI assistant (chatgpt.com, ...)
//   tagged_referral    no such Referer, but utm_source names an AI assistant
//   none               neither
// The referral says where the visitor came from, not what they asked. Intent and product come
// only from the URL (?intent=, ?product=, or a use-case word in utm_campaign).
//
// The context is kept for the visit (sessionStorage), so later pages and the order still have it.
(function () {
  var KEY = 'lumen.visit';
  var SOURCES = [
    { name: 'chatgpt', hosts: ['chatgpt.com', 'chat.openai.com'] },
    { name: 'perplexity', hosts: ['perplexity.ai'] },
    { name: 'gemini', hosts: ['gemini.google.com'] },
    { name: 'copilot', hosts: ['copilot.microsoft.com'] },
    { name: 'claude', hosts: ['claude.ai'] }
  ];
  var INTENTS = ['travel', 'portrait', 'video'];

  function sourceOf(value) {
    var v = (value || '').toLowerCase();
    if (!v) { return ''; }
    for (var i = 0; i < SOURCES.length; i++) {
      var s = SOURCES[i];
      if (v === s.name) { return s.name; }
      for (var j = 0; j < s.hosts.length; j++) {
        if (v === s.hosts[j] || v.slice(-s.hosts[j].length - 1) === '.' + s.hosts[j]) { return s.name; }
      }
    }
    return '';
  }

  function clean(value) { return (value || '').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 60); }

  function read() {
    try { return JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return null; }
  }
  function save(v) {
    try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* storage blocked: this page only */ }
  }

  var q = new URLSearchParams(window.location.search);
  var refHost = '';
  try { refHost = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) { /* keep '' */ }
  if (refHost === window.location.hostname) { refHost = ''; }

  var navEntry = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
  var isArrival = !!(refHost || q.get('utm_source')) && (navEntry.type || 'navigate') === 'navigate';

  // ?newvisitor=1 (AI test lab links): forget the Target visitor and the cart, so Target picks
  // an experience again. Without this a browser always gets the same one.
  if (isArrival && q.get('newvisitor') === '1') {
    ['mbox', 'mboxEdgeCluster'].forEach(function (name) {
      ['', '; domain=' + location.hostname, '; domain=.' + location.hostname].forEach(function (d) {
        document.cookie = name + '=; path=/; max-age=0' + d;
      });
    });
    try { localStorage.removeItem('lumen.cart'); } catch (e) { /* storage blocked */ }
  }

  // Is this browser driven by an AI agent? Only declared or detectable signals:
  //   declared    the user agent names an AI agent
  //   automation  the browser says it is automated (AI agents, but also test scripts)
  // An agent using an ordinary browser is not detectable here and counts as 'none'. Agents that
  // only fetch the HTML never run this script, so they are not counted at all.
  var AGENT_UA = /ChatGPT-User|OAI-SearchBot|GPTBot|Claude-User|Claude-SearchBot|ClaudeBot|Perplexity-User|PerplexityBot/i;
  var agentSignal = AGENT_UA.test(navigator.userAgent) ? 'declared' : (navigator.webdriver ? 'automation' : 'none');

  var visit = read();
  var isNew = !visit || isArrival;
  if (isNew) {
    var fromRef = sourceOf(refHost);
    var fromUtm = sourceOf(q.get('utm_source'));
    var campaign = clean(q.get('utm_campaign'));
    var intent = clean(q.get('intent'));
    if (INTENTS.indexOf(intent) === -1) {
      intent = INTENTS.filter(function (i) { return campaign.indexOf(i) !== -1; })[0] || '';
    }
    visit = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      source: fromRef || fromUtm || 'none',
      attribution: fromRef ? 'observed_referral' : (fromUtm ? 'tagged_referral' : 'none'),
      landingPage: window.location.pathname,
      campaign: campaign,
      intent: intent,
      product: clean(q.get('product')) || (window.pageDetails || {}).productId || '',
      experiences: {}
    };
    save(visit);
  }

  window.aiReferral = {
    visit: visit,
    isNewVisit: isNew,
    isAi: visit.source !== 'none',
    isAgent: agentSignal !== 'none',
    save: function () { save(visit); },
    // Sent as mbox parameters with every Target request. Build audiences on these.
    params: function () {
      return {
        aiReferral: visit.source !== 'none' ? 'yes' : 'no',
        aiSource: visit.source,
        aiAttribution: visit.attribution,
        aiIntent: visit.intent || 'unknown',
        aiProduct: visit.product || 'unknown',
        landingPage: visit.landingPage,
        visitorType: agentSignal === 'none' ? 'person_or_unknown' : 'agent',
        agentSignal: agentSignal
      };
    }
  };

  // Stop the default hero flashing before ai-referral-experience answers (AI visitors only).
  // Released when the mbox settles, or after 2.5s whatever happens.
  if (window.aiReferral.isAi) {
    var root = document.documentElement;
    var release = function () { root.classList.remove('ai-pending'); };
    root.classList.add('ai-pending');
    document.addEventListener('json-mbox-settled', function (e) {
      if (e.detail === 'ai-referral-experience') { release(); }
    });
    setTimeout(release, 2500);
  }
})();
