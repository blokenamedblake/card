/* Joins the code defaults (config.js) with YOUR content (content.js).
   Your content always wins. New features add defaults in config.js and never touch content.js. */
(function () {
  const isObj = v => v && typeof v === "object" && !Array.isArray(v);
  function merge(base, over) {
    const out = Array.isArray(base) ? base.slice() : { ...base };
    for (const k in over) out[k] = isObj(over[k]) && isObj(base && base[k]) ? merge(base[k], over[k]) : over[k];
    return out;
  }
  window.CARD_DEFAULTS = JSON.parse(JSON.stringify(window.CARD || {}));
  window.CARD = merge(window.CARD_DEFAULTS, window.CARD_CONTENT || {});
  window.cardMerge = merge;

  /* Public view (?public=1): used by the homepage contact link.
     Hides the phone number and the Save contact button. */
  if (/[?&]public=1/.test(location.search) || window.CARD.publicView) {
    window.CARD.publicView = true;
    window.CARD.phone = "";
    window.CARD.showPhoneOnPage = false;
    document.write('<style>#save,.savehint{display:none!important}</style>');
  }
})();
