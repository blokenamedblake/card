/* Anonymous visit counts + skill voting. Settings: config.js > stats. Server: stats/Code.gs (Google Apps Script).
   Nothing runs until stats.url is set. Stores no names, emails or IP addresses.
   Blake's own phones: open the page once with ?me=1 and that browser is never counted (?me=0 undoes it). */
(function () {
  const ready = f => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", f) : f();
  ready(() => {
    const C = window.CARD || {}, S = C.stats || {};
    const url = String(S.url || "").trim();
    if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(url)) return;
    const q = location.search, LS = window.localStorage, SS = window.sessionStorage;
    const get = (s, k) => { try { return s.getItem(k); } catch { return null; } };
    const set = (s, k, v) => { try { s.setItem(k, v); } catch {} };
    if (/[?&]me=1/.test(q)) set(LS, "cardMe", "1");
    if (/[?&]me=0/.test(q)) { try { LS.removeItem("cardMe"); } catch {} }
    const preview = /[?&]preview=1/.test(q), me = get(LS, "cardMe") === "1";

    let vid = get(LS, "cardVid");
    if (!vid || !/^[a-z0-9-]{8,40}$/i.test(vid)) {
      vid = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12));
      set(LS, "cardVid", vid);
    }
    const send = body => fetch(url, { method: "POST", mode: "no-cors", keepalive: true, body: JSON.stringify({ ...body, vid }) }).catch(() => {});

    /* ---- 1. Count the visit (once per browser tab session; never Blake or admin preview) ---- */
    if (!preview && !me && !get(SS, "cardVisit")) {
      set(SS, "cardVisit", "1");
      const design = (location.pathname.match(/([a-e])\.html$/) || [])[1] || "";
      let from = "";
      try { const r = document.referrer && new URL(document.referrer).hostname; if (r && r !== location.hostname) from = r; } catch {}
      send({
        type: "visit", design, from,
        device: /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? "phone" : "computer",
        tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || "").slice(0, 40),
        lang: (navigator.language || "").slice(0, 10)
      });
    }

    const list = document.getElementById("things");
    const skills = (C.thingsIDo || []).filter(t => t && t.title);
    if (!list) return;
    const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    /* ---- Styles (neutral: picks up each design's font and colour) ---- */
    const css = document.createElement("style");
    css.textContent = `
      .st-wrap{margin:14px 0 4px;text-align:center}
      .st-btn{font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:999px;padding:9px 18px;cursor:pointer;opacity:.9}
      .st-note{font-size:11px;opacity:.55;margin:8px 0 0;line-height:1.35}
      .st-crowd{display:block;font-size:.8em;opacity:.7;margin-top:2px}
      .st-modal{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:12px}
      .st-box{background:#0d0d12;color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:16px;max-width:440px;width:100%;max-height:86vh;overflow:auto;padding:16px;font:inherit}
      .st-box h3{margin:0 0 4px;font-size:1.1em}
      .st-row{margin:12px 0}
      .st-row label{display:flex;justify-content:space-between;gap:8px;font-size:.95em}
      .st-row input{width:100%;accent-color:#F0508C}
      .st-row small{opacity:.6}
      .st-act{display:flex;gap:8px;justify-content:flex-end;margin-top:12px;position:sticky;bottom:-16px;background:#0d0d12;padding:10px 0}
      .st-act button{font:inherit;padding:9px 16px;border-radius:999px;border:1px solid #555;background:#1c1c24;color:#fff;cursor:pointer}
      .st-act .go{background:#F0508C;border:0;color:#0B0B0F;font-weight:700}`;
    document.head.append(css);

    /* ---- 2. Averages from other visitors (optional) ---- */
    let avg = {};
    const showAvg = () => {
      if (!S.showAverage) return;
      const min = Math.max(1, +S.minVotes || 1);
      [...list.children].forEach((el, i) => {
        const t = skills[i], a = t && avg[t.title];
        el.querySelector(".st-crowd")?.remove();
        if (a && a.n >= min) el.insertAdjacentHTML("beforeend", `<span class="st-crowd">👥 Visitors say ${Math.round(a.avg)} (${a.n} vote${a.n === 1 ? "" : "s"})</span>`);
      });
    };
    if (S.showAverage || S.voting !== false) {
      fetch(url + (url.includes("?") ? "&" : "?") + "action=avg").then(r => r.json()).then(j => { avg = (j && j.skills) || {}; showAvg(); }).catch(() => {});
    }

    /* ---- 3. Vote button + privacy note ---- */
    const wrap = document.createElement("div");
    wrap.className = "st-wrap";
    if (S.voting !== false && skills.length) wrap.innerHTML = `<button type="button" class="st-btn">${esc(S.voteButton || "⭐ Rate my skills")}</button>`;
    if (S.privacyNote) wrap.insertAdjacentHTML("beforeend", `<p class="st-note">${esc(S.privacyNote)}</p>`);
    if (!wrap.innerHTML) return;
    list.after(wrap);

    const btn = wrap.querySelector(".st-btn");
    if (!btn) return;
    btn.onclick = () => {
      let mine = {};
      try { mine = JSON.parse(get(LS, "cardVotes") || "{}") || {}; } catch {}
      const clamp = v => Math.max(1, Math.min(99, Math.round(+v || 50)));
      const m = document.createElement("div");
      m.className = "st-modal";
      m.innerHTML = `<div class="st-box" role="dialog" aria-label="Rate my skills">
        <h3>${esc(S.voteButton || "Rate my skills")}</h3><small style="opacity:.65">Drag each slider: 1 = rubbish, 99 = legend. ${esc(C.firstName || "")}'s own score is where it starts.</small>
        ${skills.map((t, i) => {
          const v = clamp(mine[t.title] ?? t.level ?? 50), a = avg[t.title];
          return `<div class="st-row"><label for="st${i}"><span>${esc(t.icon || "")} ${esc(t.title)}</span><b id="sv${i}">${v}</b></label>
            <input type="range" id="st${i}" min="1" max="99" value="${v}">
            ${S.showAverage && a && a.n >= Math.max(1, +S.minVotes || 1) ? `<small>Visitors so far: ${Math.round(a.avg)} (${a.n})</small>` : ""}</div>`;
        }).join("")}
        <div class="st-act"><button type="button" class="no">Cancel</button><button type="button" class="go">Send my scores</button></div></div>`;
      document.body.append(m);
      skills.forEach((t, i) => { const r = m.querySelector("#st" + i); r.oninput = () => { m.querySelector("#sv" + i).textContent = r.value; }; });
      const close = () => m.remove();
      m.onclick = e => { if (e.target === m) close(); };
      m.querySelector(".no").onclick = close;
      m.querySelector(".go").onclick = () => {
        const votes = skills.map((t, i) => ({ skill: t.title.slice(0, 60), level: clamp(m.querySelector("#st" + i).value) }));
        votes.forEach(v => { mine[v.skill] = v.level; });
        set(LS, "cardVotes", JSON.stringify(mine));
        if (!preview) send({ type: "vote", votes });
        m.querySelector(".st-box").innerHTML = `<h3>Thanks! 🙌</h3><p>Scores sent. Change them any time.</p><div class="st-act"><button type="button" class="go">Close</button></div>`;
        m.querySelector(".go").onclick = close;
        btn.textContent = "✓ Thanks! Change my scores";
      };
    };
  });
})();
