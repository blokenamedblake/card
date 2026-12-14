/* Shared code for all 3 designs. You should not need to edit this file. */
(function () {
  // Preview from admin.html: use the unpublished draft on this device
  if (/[?&]preview=1/.test(location.search)) { try { const d = JSON.parse(localStorage.getItem("cardDraft")); if (d) window.CARD = d; } catch {} }
  const C = window.CARD;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fullName = () => [C.firstName, C.lastName].filter(Boolean).join(" ");

  /* ---------- Fill simple text fields: <span data-f="company"> ---------- */
  function fillFields() {
    const vals = { ...C, fullName: fullName() };
    $$("[data-f]").forEach(el => {
      const v = vals[el.dataset.f];
      if (v) el.textContent = v; else if (el.hasAttribute("data-hide-empty")) el.remove();
    });
    document.title = `${fullName()} · ${C.company}`;
    const H = C.headings || {};
    $$("[data-h]").forEach(el => { const v = H[el.dataset.h]; if (v) el.textContent = (el.dataset.pre || "") + (el.dataset.pre ? v.toUpperCase() : v); });
  }

  /* ---------- Contact file (.vcf) ---------- */
  async function toBase64(url) {
    try {
      const r = await fetch(url); if (!r.ok) return null;
      const b = await r.blob();
      return await new Promise(res => { const f = new FileReader(); f.onload = () => res(String(f.result).split(",")[1]); f.readAsDataURL(b); });
    } catch { return null; }
  }
  async function saveContact() {
    const L = ["BEGIN:VCARD", "VERSION:3.0",
      `N:${C.lastName || ""};${C.firstName || ""};;;`, `FN:${fullName()}`];
    if (C.company) L.push(`ORG:${C.company}`);
    if (C.title) L.push(`TITLE:${C.title}`);
    if (C.phone) L.push(`TEL;TYPE=CELL:${C.phone}`);
    (C.emails || []).forEach((e, i) => L.push(`EMAIL;TYPE=INTERNET${i ? "" : ",PREF"}:${e.address}`));
    (C.links || []).forEach(l => L.push(`URL:${l.url}`));
    L.push(`URL:${location.href.split("#")[0].replace(/[^/]*$/, "")}`);
    if (C.location) L.push(`ADR;TYPE=WORK:;;;${C.location};;;`);
    const note = [C.tagline, ...(C.thingsIDo || []).map(t => t.title)].filter(Boolean).join(" · ");
    if (note) L.push(`NOTE:${note}`);
    const photo = C.media?.headshot && await toBase64(C.media.headshot);
    if (photo) L.push(`PHOTO;ENCODING=b;TYPE=JPEG:${photo}`);
    L.push("END:VCARD");
    const fold = l => l.length <= 75 ? l : l.match(/.{1,74}/g).join("\r\n ");   // vCard line folding
    const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const blob = new Blob([L.map(fold).join("\r\n") + "\r\n"], { type: iOS ? "text/x-vcard" : "text/vcard" });
    if (iOS) { location.href = URL.createObjectURL(blob); return; }   // iPhone: opens the "Create New Contact" card
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${fullName().replace(/\s+/g, "_") || "contact"}.vcf`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* ---------- Lists ---------- */
  function renderList(sel, items, tpl) { const el = $(sel); if (el) el.innerHTML = (items || []).map(tpl).join(""); }

  /* ---------- Placeholder figure (used until real video exists) ---------- */
  function makePlaceholder(w = 180, h = 320) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const g = cv.getContext("2d");
    function draw(t) {
      g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineCap = "round";
      const sway = Math.sin(t * 1.3) * 3, cx = w / 2 + sway;
      const wave = (t % 8) < 2.2 ? Math.sin(t * 9) * 0.5 : 0;  // waves every 8 s
      // head
      g.beginPath(); g.arc(cx, 52, 20, 0, 7); g.fill();
      // torso
      g.beginPath(); g.moveTo(cx - 26, 82); g.lineTo(cx + 26, 82); g.lineTo(cx + 20, 185); g.lineTo(cx - 20, 185); g.closePath(); g.fill();
      // legs
      g.lineWidth = 15;
      g.beginPath(); g.moveTo(cx - 11, 180); g.lineTo(cx - 15 - sway * .3, 300); g.stroke();
      g.beginPath(); g.moveTo(cx + 11, 180); g.lineTo(cx + 15 - sway * .3, 300); g.stroke();
      // arms
      g.lineWidth = 11;
      g.beginPath(); g.moveTo(cx - 25, 88); g.lineTo(cx - 36, 140); g.lineTo(cx - 32, 190); g.stroke();
      const ax = cx + 25, ay = 88;
      if (wave) { g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + 22, ay - 20); g.lineTo(ax + 28 + wave * 14, ay - 62); g.stroke(); }
      else { g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + 11, 140); g.lineTo(ax + 7, 190); g.stroke(); }
    }
    return { canvas: cv, draw };
  }

  /* ---------- Media source: standing loop, greeting, or placeholder ---------- */
  function makeVideo(src, loop) {
    const v = document.createElement("video");
    Object.assign(v, { src, loop, muted: loop, playsInline: true, preload: "auto", crossOrigin: "anonymous" });
    v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
    return v;
  }
  function createSource() {
    const m = C.media || {};
    const ph = makePlaceholder();
    const S = { mode: "placeholder", hasStanding: false, hasGreeting: false, playing: false };
    let switchAt = 0;
    const standing = makeVideo(m.standing, true);
    const greeting = makeVideo(m.greeting, false);
    standing.addEventListener("loadeddata", () => { S.hasStanding = true; if (S.mode === "placeholder") S.mode = "standing"; });
    greeting.addEventListener("loadeddata", () => { S.hasGreeting = true; document.body.classList.add("has-greeting"); });
    standing.play().catch(() => {});
    greeting.load();
    // iOS sometimes needs a gesture before muted autoplay
    document.addEventListener("pointerdown", () => standing.play().catch(() => {}), { once: true });

    // Glitch strength 0..1: near the loop seam, and just after switching videos
    S.glitch = () => {
      if (C.effects && C.effects.loopGlitch === false) return 0;
      let k = 0;
      if (S.mode === "standing" && standing.duration) {
        const t = standing.currentTime, e = Math.min(t, standing.duration - t);
        if (e < .35) k = 1 - e / .35;
      }
      const s = (performance.now() - switchAt) / 400;
      if (s < 1) k = Math.max(k, 1 - s);
      return k;
    };
    // Demon flicker: a faint image flashes behind you now and then
    const E = C.effects || {}, demon = new Image(), every = E.demonEvery || [4, 12];
    if (E.demon) demon.src = E.demon;
    let flash = null, burst = 0, nextFlash = performance.now() + 3000;
    function demonNow(now) {
      if (!E.demon || !demon.complete || !demon.naturalWidth) return null;
      if (now >= nextFlash) {
        if (!burst) burst = 1 + Math.floor(Math.random() * 3);
        flash = { until: now + 50 + Math.random() * 110, x: Math.random(), s: .75 + Math.random() * .45, flip: Math.random() < .5, a: .08 + Math.random() * .1 };
        burst--;
        nextFlash = burst ? now + 60 + Math.random() * 140 : now + (every[0] + Math.random() * (every[1] - every[0])) * 1000;
      }
      return flash && now < flash.until ? flash : null;
    }
    S.current = () => S.mode === "greeting" ? greeting : S.mode === "standing" ? standing : null;
    // Draw the current frame into ctx (w x h), letterboxed to keep aspect
    S.draw = (ctx, w, h, t, fit) => {          // fit: "cover" fills the box (may trim the sides)
      let el = S.current(), sw, sh;
      let real = false;
      if (el && el.readyState >= 2) { sw = el.videoWidth; sh = el.videoHeight; real = true; }
      else { ph.draw(t); el = ph.canvas; sw = el.width; sh = el.height; }
      const cut = real ? (m.cropBottom || 0) : 0, srcH = sh * (1 - cut);   // trim the bottom of the video
      const s = (fit === "cover" && real ? Math.max : Math.min)(w / sw, h / srcH), dw = sw * s, dh = srcH * s, x = (w - dw) / 2, y = h - dh;
      const f = real && demonNow(performance.now());
      if (f) {
        const ih = dh * f.s, iw = ih * demon.naturalWidth / demon.naturalHeight;
        ctx.save(); ctx.globalAlpha = f.a;
        ctx.translate(x + f.x * (dw - iw) + (f.flip ? iw : 0), y + dh - ih); if (f.flip) ctx.scale(-1, 1);
        ctx.drawImage(demon, 0, 0, iw, ih); ctx.restore();
        ctx.globalCompositeOperation = "lighten";     // you stay in front; the demon shows only through the dark parts
      }
      ctx.drawImage(el, 0, 0, sw, srcH, x, y, dw, dh);
      ctx.globalCompositeOperation = "source-over";
      return { x, y, w: dw, h: dh };
    };
    // Play greeting. Returns false if no greeting file yet.
    S.playGreeting = ({ onPoint, onEnd } = {}) => {
      if (!S.hasGreeting) { onEnd && onEnd(false); return false; }
      if (S.playing) { greeting.pause(); greeting.currentTime = 0; }
      S.mode = "greeting"; S.playing = true; switchAt = performance.now();
      dispatchEvent(new CustomEvent("card:greeting", { detail: true }));
      greeting.currentTime = 0; greeting.muted = false;
      greeting.play().catch(() => {});
      let pointed = false;
      const tick = () => {
        if (!S.playing) return;
        if (!pointed && greeting.currentTime >= (m.pointAt ?? 1e9)) { pointed = true; onPoint && onPoint(m.pointFor || 2.5); }
        requestAnimationFrame(tick);
      };
      tick();
      greeting.onended = () => { S.playing = false; switchAt = performance.now(); dispatchEvent(new CustomEvent("card:greeting", { detail: false })); S.mode = S.hasStanding ? "standing" : "placeholder"; onEnd && onEnd(true); };
      return true;
    };
    return S;
  }

  /* ---------- Glitch burst: torn slices, colour split, static lines ---------- */
  function glitch(ctx, w, h, k) {
    if (k <= 0) return;
    const cv = ctx.canvas, n = 3 + Math.floor(k * 7);
    ctx.save();
    for (let i = 0; i < n; i++) {
      const y = Math.random() * h, hh = 2 + Math.random() * h * .07, dx = (Math.random() - .5) * w * .18 * k;
      ctx.drawImage(cv, 0, y, w, hh, dx, y, w, hh);
    }
    ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .35 * k;
    const off = Math.max(2, w * .012) * k;
    ctx.drawImage(cv, off, 0); ctx.drawImage(cv, -off, 0);
    ctx.globalAlpha = .5 * k; ctx.fillStyle = "#fff";
    for (let i = 0; i < 4; i++) ctx.fillRect(0, Math.random() * h, w, 1 + Math.random() * 2);
    ctx.restore();
  }

  /* ---------- Glow helper for "Save contact" ---------- */
  function glow(el, secs) { if (!el) return; el.classList.add("glow"); setTimeout(() => el.classList.remove("glow"), secs * 1000); }

  /* ---------- Hex colour to rgb ---------- */
  function rgb(hex) { const n = parseInt(hex.replace("#", ""), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }

  window.Card = { C, $, $$, esc, fillFields, saveContact, renderList, createSource, glow, glitch, rgb, fullName };
})();
