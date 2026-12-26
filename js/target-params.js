// Adobe Target: page-level parameters. at.js calls targetPageParams() on every
// delivery request and merges the returned values in. Used here to send the
// Target property token so activities are scoped to this property, plus the
// page's vertical and page type when a page sets window.pageDetails (Industries
// pages do), so audiences and reports can split by them.
// Must be defined before at.js loads.
function targetPageParams() {
  var params = {
    "at_property": "3810f24e-505c-36e1-c310-831c178162b0"
  };
  var d = window.pageDetails || {};
  if (d.vertical) { params.vertical = d.vertical; }
  if (d.pageType) { params.pageType = d.pageType; }
  if (d.productId) { params.productId = d.productId; }
  if (d.agentPageGroup) { params.agentPageGroup = d.agentPageGroup; }
  // AI referral context (js/ai-referral.js): aiReferral, aiSource, aiAttribution, aiIntent...
  if (window.aiReferral) { Object.assign(params, window.aiReferral.params()); }
  return params;
}
