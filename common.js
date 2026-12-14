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
    // Card link (e.g. in PLAYER 1): tap = share sheet, or copy if sharing isn't available
    const url = C.cardUrl || new URL("./", location.href).href;
    $$("[data-share]").forEach(el => {
      if (C.showCardLink === false) return el.remove();
      el.textContent = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
      el.onclick = async e => {
        e.preventDefault();
        try { if (navigator.share) return await navigator.share({ title: fullName(), url }); } catch (x) { if (x.name === "AbortError") return; }
        try { await navigator.clipboard.writeText(url); const o = el.textContent; el.textContent = "✓ LINK COPIED"; setTimeout(() => el.textContent = o, 1600); } catch {}
      };
    });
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
        const F = C.effects || {}, d = standing.duration, t = standing.currentTime;
        const half = (F.glitchLen ?? .35) / 2;                     // seconds each side of a crackle point
        const pts = [0, d, ...(F.glitchAt || []).map(f => f * d)];  // loop seam + extra points (fractions of the clip)
        for (const p of pts) { const e = Math.abs(t - p); if (e < half) k = Math.max(k, 1 - e / half); }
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
    S.shake = 0; S.boom = 0;                     // shake strength (px share); boom start time (ms)
    S.current = () => S.mode === "greeting" ? greeting : S.mode === "standing" ? standing : null;
    // Draw the current frame into ctx (w x h), letterboxed to keep aspect
    S.draw = (ctx, w, h, t, fit) => {          // fit: "cover" fills the box (may trim the sides)
      let el = S.current(), sw, sh;
      const now = performance.now();
      if (S.boom && now - S.boom < BOOM_MS) { drawBoom(ctx, w, h, (now - S.boom) / BOOM_MS); return { x: 0, y: 0, w, h }; }
      if (S.boom) { S.boom = 0; switchAt = now; }    // respawn with a glitch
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
      const jx = S.shake ? (Math.random() - .5) * dw * S.shake : 0, jy = S.shake ? (Math.random() - .5) * dh * S.shake * .5 : 0;
      ctx.drawImage(el, 0, 0, sw, srcH, x + jx, y + jy, dw, dh);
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
    if (window.Card) window.Card.lastSource = S; else setTimeout(() => window.Card.lastSource = S);
    return S;
  }

  /* ---------- Retro explosion (drawn inside the video box) ---------- */
  const BOOM_MS = 2600;
  let parts = null;
  function drawBoom(ctx, w, h, k) {
    const px = Math.max(3, Math.round(w / 36)), cx = w / 2, cy = h * .45;
    if (!parts || k < .02 && parts.k > .5) parts = null;
    if (!parts) {
      parts = { k: 0, list: Array.from({ length: 140 }, () => { const a = Math.random() * 6.283, v = .25 + Math.random() * .9;
        return { a, v, c: ["#ffffff", "#ffe14d", "#ffa31a", "#ff4d1a", "#b3001b"][Math.floor(Math.random() * 5)], s: 1 + Math.floor(Math.random() * 2) }; }) };
    }
    parts.k = k;
    ctx.save();
    const snap = v => Math.round(v / px) * px;                                  // chunky pixels
    if (k < .12) { ctx.fillStyle = `rgba(255,255,255,${1 - k / .12})`; ctx.fillRect(0, 0, w, h); }   // flash
    const r = Math.min(w, h) * (.08 + k * .55);
    if (k < .5) {                                                               // fireball rings
      [["#ffffff", .35], ["#ffe14d", .6], ["#ff7a1a", .85], ["#c4161c", 1]].reverse().forEach(([c, f]) => {
        ctx.fillStyle = c; const rr = r * f * (1 - k);
        for (let yy = -rr; yy <= rr; yy += px) { const half = Math.sqrt(Math.max(0, rr * rr - yy * yy)); ctx.fillRect(snap(cx - half), snap(cy + yy), snap(half * 2), px); }
      });
    }
    const g = k * k * h * .5;                                                    // debris with gravity
    for (const p of parts.list) {
      const d = p.v * k * Math.max(w, h) * .7, x = cx + Math.cos(p.a) * d, y = cy + Math.sin(p.a) * d + g;
      ctx.globalAlpha = Math.max(0, 1 - k * 1.1); ctx.fillStyle = p.c; ctx.fillRect(snap(x), snap(y), px * p.s, px * p.s);
    }
    if (k > .35) {                                                                // smoke puffs
      ctx.globalAlpha = Math.max(0, .6 - (k - .35)); ctx.fillStyle = "#777";
      for (let i = 0; i < 9; i++) { const a = i * .7, d = r * .7; ctx.fillRect(snap(cx + Math.cos(a) * d), snap(cy + Math.sin(a) * d - k * h * .15), px * 3, px * 2); }
    }
    if (k > .55) {                                                                // GAME OVER text
      ctx.globalAlpha = Math.min(1, (k - .55) * 4) * (k > .92 ? (1 - k) / .08 : 1); ctx.fillStyle = "#fff";
      ctx.font = `700 ${Math.round(w / 9)}px "Press Start 2P", monospace`; ctx.textAlign = "center"; ctx.fillText("K.O.!", cx, h * .2);
    }
    ctx.restore();
  }

  /* ---------- Touch the video: tap = tickle, hold 1 s = "no no no" + explosion ---------- */
  function attachTouch(el, S) {
    if (!el) return;
    const m = C.media || {}, mk = src => { if (!src) return null; const a = new Audio(src); a.preload = "auto"; a.setAttribute("playsinline", ""); return a; };
    const tickle = mk(m.tickle), nonono = mk(m.nonono);
    Object.assign(el.style, { webkitTouchCallout: "none", userSelect: "none", webkitUserSelect: "none", touchAction: "manipulation", cursor: "pointer" });
    el.addEventListener("contextmenu", e => e.preventDefault());
    let downAt = 0, timer, held = false, primed = false, sx = 0, sy = 0, busy = false;
    const prime = () => {                      // iPhone: unlock sounds during the touch so they can play later
      if (primed) return; primed = true;
      [tickle, nonono].forEach(a => { if (a) { a.muted = true; a.play().then(() => { a.pause(); a.currentTime = 0; a.muted = false; }).catch(() => { a.muted = false; }); } });
    };
    el.addEventListener("pointerdown", e => {
      if (S.mode === "greeting" || busy) return;
      prime(); downAt = performance.now(); held = false; sx = e.clientX; sy = e.clientY;
      timer = setTimeout(() => {
        held = true; busy = true;
        if (nonono) { nonono.currentTime = 0; nonono.play().catch(() => {}); }
        S.shake = .03;
        let fired = false;
        const go = () => { if (fired) return; fired = true; S.shake = 0; S.boom = performance.now(); setTimeout(() => busy = false, BOOM_MS); };
        if (nonono) { nonono.onended = go; setTimeout(go, 2500); } else go();
      }, 1000);
    });
    const cancel = () => clearTimeout(timer);
    el.addEventListener("pointermove", e => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 12) cancel(); });
    el.addEventListener("pointercancel", cancel);
    el.addEventListener("pointerleave", cancel);
    el.addEventListener("pointerup", () => {
      cancel();
      if (!held && downAt && !busy && S.mode !== "greeting" && performance.now() - downAt < 1000) {
        if (tickle) { tickle.currentTime = 0; tickle.play().catch(() => {}); }
        S.shake = .02; setTimeout(() => S.shake = 0, 450);
      }
      downAt = 0;
    });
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

  /* ---------- Hologram look: see-through, glowing, flickering projection ----------
     pic = canvas with the finished (tinted) picture. Draws onto ctx. */
  let flickUntil = 0, flickK = 0;
  const small = document.createElement("canvas");
  function holo(ctx, pic, w, h, ms, colour) {
    const F = C.effects || {}, a = F.holoAlpha ?? .78;
    ctx.save();
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
    const [r, g, b] = rgb(colour);
    // projector backdrop: soft beam from below + faint grid, which shows THROUGH the person
    const beam = ctx.createRadialGradient(w / 2, h * 1.05, 4, w / 2, h * .9, h * .9);
    beam.addColorStop(0, `rgba(${r},${g},${b},.35)`); beam.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = beam; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = `rgba(${r},${g},${b},.16)`; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = 0; x <= w; x += 20) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, h); }
    for (let y = (ms / 60) % 20; y <= h; y += 20) { ctx.moveTo(0, y + .5); ctx.lineTo(w, y + .5); }
    ctx.stroke();
    // flicker: the projector dips now and then
    if (ms > flickUntil && Math.random() < (F.holoFlicker ?? .012)) { flickUntil = ms + 40 + Math.random() * 90; flickK = .35 + Math.random() * .45; }
    const f = ms < flickUntil ? 1 - flickK : .92 + Math.sin(ms / 70) * .04 + Math.random() * .04;
    // glow: blurred copy (cheap blur = shrink then stretch)
    small.width = w / 6 | 0; small.height = h / 6 | 0;
    const sc = small.getContext("2d"); sc.clearRect(0, 0, small.width, small.height); sc.drawImage(pic, 0, 0, small.width, small.height);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = .55 * f; ctx.imageSmoothingEnabled = true; ctx.drawImage(small, 0, 0, w, h);
    // the person, see-through (added light, not painted over)
    ctx.globalAlpha = a * f; ctx.drawImage(pic, 0, 0);
    // scanlines
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = .28; ctx.fillStyle = "#000";
    for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
    ctx.restore();
  }

  /* ---------- Glow helper for "Save contact" ---------- */
  function glow(el, secs) { if (!el) return; el.classList.add("glow"); setTimeout(() => el.classList.remove("glow"), secs * 1000); }

  /* ---------- Hex colour to rgb ---------- */
  function rgb(hex) { const n = parseInt(hex.replace("#", ""), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }

  window.Card = { C, $, $$, esc, fillFields, saveContact, renderList, createSource, glow, glitch, rgb, fullName, attachTouch, holo };
})();
