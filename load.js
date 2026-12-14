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
  // Phone is stored scrambled ("~…") so bots reading the files can't harvest it. Decoded only in the browser.
  const dec = v => typeof v === "string" && v[0] === "~" ? [...decodeURIComponent(escape(atob(v.slice(1))))].reverse().join("") : v;
  const enc = v => v && v[0] !== "~" ? "~" + btoa(unescape(encodeURIComponent([...v].reverse().join("")))) : v;
  window.cardPhone = { dec, enc };
  window.CARD.phone = dec(window.CARD.phone);

  /* Public view (?public=1): used by the homepage contact link.
     Hides the phone number and the Save contact button. */
  if (/[?&]public=1/.test(location.search) || window.CARD.publicView) {
    window.CARD.publicView = true;
    window.CARD.phone = "";
    window.CARD.phoneLocked = "";
    window.CARD.showPhoneOnPage = false;
    document.write('<style>#save,.savehint{display:none!important}</style>');
  }
})();

/* ---- Locked phone number ----
   The number is stored scrambled (AES-GCM) in phoneLocked. The key is only in the NFC card link:
   https://blokenamedblake.github.io/card/#k=KEY   (the part after # is never sent to any server).
   On a tap, the key is kept for this tab only and removed from the address bar. */
(function () {
  const m = location.hash.match(/[#&]k=([A-Za-z0-9_-]{16,})/);
  if (m) {
    try { sessionStorage.setItem("b7k", m[1]); } catch (e) {}
    history.replaceState(null, "", location.href.split("#")[0]);
  }
  const enc = new TextEncoder(), dec = new TextDecoder();
  const toB = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  const fromB = b => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const imp = k => crypto.subtle.importKey("raw", toB(k), "AES-GCM", false, ["encrypt", "decrypt"]);
  window.b7Phone = {
    key: () => { try { return sessionStorage.getItem("b7k") || ""; } catch (e) { return ""; } },
    // Returns the phone number, or "" if this visitor has no key.
    async unlock(locked) {
      const k = this.key(); if (!locked || !k) return "";
      try {
        const b = toB(locked);
        return dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, await imp(k), b.slice(12)));
      } catch (e) { return ""; }
    },
    // Used by admin. Makes a new key if none is given. Returns { locked, key }.
    async lock(number, key) {
      key = key || fromB(crypto.getRandomValues(new Uint8Array(16)));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await imp(key), enc.encode(number)));
      const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
      return { locked: fromB(out), key };
    }
  };
})();
