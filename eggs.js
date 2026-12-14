/* Easter eggs: project fly-bys you can catch, and a camera hand-gesture bonus.
   Settings: config.js → projects and eggs. The camera runs only on the phone; nothing is uploaded. */
(function () {
  const C = window.CARD, P = C.projects || [];
  const E = Object.assign({ flybys: true, flyEvery: [12, 25], secrets: true, gesture: "Middle_Finger", reward: "hearts" }, C.eggs || {});
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const css = `
  .egg-fly{position:fixed;z-index:55;font-size:38px;cursor:pointer;filter:drop-shadow(0 0 8px rgba(255,255,255,.7));user-select:none;-webkit-tap-highlight-color:transparent;padding:10px}
  .egg-fly svg{width:52px;height:52px;display:block}
  .egg-score{position:fixed;left:12px;top:max(10px,env(safe-area-inset-top));z-index:61;padding:6px 12px;border-radius:999px;background:rgba(0,0,0,.6);color:#fff;font:700 14px system-ui;border:1px solid rgba(255,255,255,.3);display:none}
  .egg-toast{position:fixed;left:50%;bottom:80px;transform:translate(-50%,20px);opacity:0;z-index:70;width:min(92vw,380px);padding:16px 18px;border-radius:16px;background:rgba(11,11,15,.92);color:#fff;font:15px/1.35 system-ui;border:1px solid #2FB4D6;box-shadow:0 0 30px rgba(47,180,214,.45);transition:.35s;backdrop-filter:blur(10px)}
  .egg-toast.show{opacity:1;transform:translate(-50%,0)}
  .egg-toast b{display:block;font-size:18px;margin-bottom:4px;color:#F0508C}
  .egg-toast a{display:inline-block;margin-top:10px;padding:8px 14px;border-radius:999px;background:#2FB4D6;color:#0B0B0F;font-weight:700;text-decoration:none}
  .egg-switch{position:fixed;left:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:60;display:flex;align-items:center;gap:8px;padding:6px 12px 6px 8px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.6);color:#fff;font:13px system-ui;backdrop-filter:blur(8px);cursor:pointer;-webkit-tap-highlight-color:transparent}
  .egg-switch.inline{position:relative;left:auto;bottom:auto;z-index:2;display:inline-flex;margin:0 0 12px;font-family:system-ui;text-shadow:none}
  .egg-switch input{position:absolute;opacity:0;pointer-events:none}
  .egg-track{width:36px;height:20px;border-radius:999px;background:#555;position:relative;transition:.2s;flex:none}
  .egg-track i{position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:.2s}
  .egg-switch input:checked+.egg-track{background:#F0508C}.egg-switch input:checked+.egg-track i{left:18px}
  .egg-switch b{display:block;font-size:13px;line-height:1.1}.egg-switch small{display:block;font-size:10px;opacity:.75;line-height:1.1}
  .egg-peek{position:fixed;left:12px;bottom:calc(max(12px,env(safe-area-inset-bottom)) + 48px);z-index:60;width:64px;height:64px;border-radius:50%;overflow:hidden;border:2px solid #F0508C;box-shadow:0 0 14px rgba(240,80,140,.6)}
  .egg-peek video{width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}
  .egg-hearts{position:fixed;inset:0;width:100vw;height:100vh;z-index:85;pointer-events:none}
  .egg-modal{position:fixed;inset:0;z-index:80;background:rgba(5,5,8,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;color:#fff;font:16px system-ui;text-align:center;padding:24px;backdrop-filter:blur(6px)}
  .egg-modal video{width:220px;height:220px;border-radius:50%;object-fit:cover;transform:scaleX(-1);border:3px solid #2FB4D6;box-shadow:0 0 30px rgba(47,180,214,.6)}
  .egg-modal h3{font-size:22px;margin:0}
  .egg-modal button{padding:10px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.4);background:none;color:#fff;font:600 15px system-ui}
  .egg-secret h3{color:#F0508C;font-size:26px;letter-spacing:.06em;text-shadow:0 0 18px #F0508C}
  .egg-list{display:grid;gap:10px;width:min(92vw,380px);text-align:left}
  .egg-item{padding:12px 14px;border-radius:14px;border:1px solid rgba(47,180,214,.5);background:rgba(47,180,214,.08)}
  .egg-item b{font-size:17px}.egg-item p{margin:4px 0 0;color:#C0C4CC;font-size:14px}
  .egg-item a{color:#2FB4D6;font-weight:700;text-decoration:none}
  .egg-bit{position:fixed;z-index:90;width:8px;height:8px;border-radius:2px;pointer-events:none}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---- Score ---- */
  let score = +(localStorage.getItem("bsevenScore") || 0);
  const badge = document.createElement("div"); badge.className = "egg-score";
  const showBadge = () => { if (E.showScore) { badge.textContent = `★ ${score}`; badge.style.display = "block"; } };
  function addScore(n) { score += n; localStorage.setItem("bsevenScore", score); showBadge(); }
  if (score) showBadge();

  /* ---- Confetti ---- */
  function confetti(x, y, n = 40) {
    for (let i = 0; i < n; i++) {
      const d = document.createElement("div"); d.className = "egg-bit";
      d.style.background = ["#2FB4D6", "#F0508C", "#C0C4CC", "#FFFFFF"][i % 4];
      d.style.left = x + "px"; d.style.top = y + "px"; document.body.appendChild(d);
      const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 220;
      d.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 },
        { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v + 200}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }],
        { duration: 1100 + Math.random() * 600, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => d.remove();
    }
  }

  /* ---- Toast ---- */
  let toastTimer;
  function toast(html, ms = 6000) {
    let t = document.querySelector(".egg-toast");
    if (!t) { t = document.createElement("div"); t.className = "egg-toast"; document.body.appendChild(t); }
    t.innerHTML = html; requestAnimationFrame(() => t.classList.add("show"));
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), ms);
  }
  const projHTML = p => `<b>${esc(p.icon || "")} ${esc(p.name)}</b>${esc(p.text)}${p.url ? `<br><a href="${esc(p.url)}" target="_blank" rel="noopener">Check it out ↗</a>` : ""}`;

  /* ---- Fly-bys ---- */
  const plane = `<svg viewBox="0 0 64 64"><polygon points="2,30 62,4 40,60 30,38" fill="#fff"/><polygon points="30,38 62,4 24,46" fill="#C0C4CC"/><polygon points="30,38 24,46 26,36" fill="#2FB4D6"/></svg>`;
  function flyby() {
    const flyers = P.filter(p => p.flyby);
    if (!flyers.length || document.hidden) return;
    const p = flyers[Math.floor(Math.random() * flyers.length)];
    const el = document.createElement("div"); el.className = "egg-fly";
    el.innerHTML = p.flyby === "plane" ? plane : esc(p.flyby);
    document.body.appendChild(el);
    const ltr = Math.random() < .5, y0 = innerHeight * (.15 + Math.random() * .5), dur = 6500, t0 = performance.now();
    if (!ltr) el.style.transform = "scaleX(-1)";
    let caught = false;
    el.onclick = e => {
      if (caught) return; caught = true;
      confetti(e.clientX, e.clientY); addScore(100);
      toast(`<small>+100 ★ You caught it!</small>` + projHTML(p)); el.remove();
    };
    (function step(now) {
      if (caught) return;
      const k = (now - t0) / dur; if (k > 1) return el.remove();
      const x = ltr ? -80 + k * (innerWidth + 160) : innerWidth + 80 - k * (innerWidth + 160);
      const y = y0 + Math.sin(k * Math.PI * 3) * 40;
      el.style.left = x + "px"; el.style.top = y + "px";
      el.style.rotate = `${Math.cos(k * Math.PI * 3) * (ltr ? -12 : 12)}deg`;
      requestAnimationFrame(step);
    })(t0);
  }
  function loopFly() {
    const [a, b] = E.flyEvery; setTimeout(() => { flyby(); loopFly(); }, (a + Math.random() * (b - a)) * 1000);
  }

  /* ---- Secrets: camera watches for a hand gesture (default OFF; camera starts only when switched on) ---- */
  // Is only the middle finger up? Uses hand landmarks: tip further from wrist than its middle joint = finger up.
  function middleFinger(lm) {
    const d = (a, b) => Math.hypot(lm[a].x - lm[b].x, lm[a].y - lm[b].y);
    const up = (tip, pip) => d(tip, 0) > d(pip, 0) * 1.1;
    return up(12, 10) && !up(8, 6) && !up(16, 14) && !up(20, 18);
  }
  let cam = null;   // { stream, video, rec, done }
  async function secretsOn(sw) {
    const wrap = document.createElement("div"); wrap.className = "egg-peek";
    wrap.innerHTML = `<video playsinline muted></video>`;
    const video = wrap.querySelector("video");
    cam = { done: false, video, wrap };
    try {
      cam.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 480, height: 360 }, audio: false });
      if (cam.done) return cam.stream.getTracks().forEach(t => t.stop());
      document.body.appendChild(wrap); video.srcObject = cam.stream; await video.play();
      // Camera taken away (permission removed, another app, tab hidden): hide the circle and flip the switch off
      const mine = cam, lost = () => { if (cam === mine && !cam.done) { secretsOff(); sw.input.checked = false; sw.hint.textContent = "Camera off · switch on to try again"; } };
      cam.stream.getTracks().forEach(t => { t.addEventListener("ended", lost); t.addEventListener("mute", () => setTimeout(() => t.muted && lost(), 1500)); });
      navigator.permissions?.query({ name: "camera" }).then(st => { st.onchange = () => st.state !== "granted" && lost(); }).catch(() => {});
      let seen = video.currentTime, stuck = 0;
      cam.watch = setInterval(() => { if (video.currentTime === seen) { if (++stuck >= 3) lost(); } else { seen = video.currentTime; stuck = 0; } }, 1000);
      sw.hint.textContent = "Loading…";
      const { FilesetResolver, GestureRecognizer } = await import("./vendor/mediapipe/vision_bundle.mjs");
      const files = await FilesetResolver.forVisionTasks(new URL("vendor/mediapipe/wasm", location.href).href);
      const opts = d => ({ baseOptions: { modelAssetPath: new URL("vendor/mediapipe/gesture_recognizer.task", location.href).href, delegate: d }, runningMode: "VIDEO", numHands: 1 });
      try { cam.rec = await GestureRecognizer.createFromOptions(files, opts("GPU")); } catch { cam.rec = await GestureRecognizer.createFromOptions(files, opts("CPU")); }
      if (cam.done) return;
      sw.hint.textContent = "Camera on · try a gesture 😉";
      let last = -1, hold = 0, cooldown = 0;
      const c = cam;
      (function loop() {
        if (c.done) return;
        if (video.currentTime !== last && performance.now() > cooldown) {
          last = video.currentTime;
          const r = c.rec.recognizeForVideo(video, performance.now());
          const lm = r.landmarks && r.landmarks[0];
          const g = r.gestures && r.gestures[0] && r.gestures[0][0];
          const hit = E.gesture === "Middle_Finger" ? (lm && middleFinger(lm)) : (g && g.categoryName === E.gesture && g.score > .6);
          hold = hit ? hold + 1 : 0;
          if (hold >= 4) { hold = 0; cooldown = performance.now() + 9000; reward(); }   // must hold for a few frames
        }
        requestAnimationFrame(loop);
      })();
    } catch (err) {
      secretsOff(); sw.input.checked = false;
      sw.hint.textContent = "Camera blocked · allow it in browser settings";
    }
  }
  function secretsOff() {
    if (!cam) return;
    cam.done = true; clearInterval(cam.watch); cam.stream && cam.stream.getTracks().forEach(t => t.stop()); cam.wrap.remove(); cam = null;
  }
  function reward() { E.reward === "projects" ? secretLevel() : hearts(); }

  // Hearts rushing towards the viewer
  function hearts() {
    addScore(500);
    const cv = document.createElement("canvas"); cv.className = "egg-hearts";
    const dpr = Math.min(devicePixelRatio || 1, 2), W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr;
    document.body.appendChild(cv);
    const g = cv.getContext("2d"), cols = ["#F0508C", "#ff2d6f", "#ff7aa8", "#2FB4D6", "#ffffff"];
    const hs = [], t0 = performance.now(), DUR = 6000; let prev = t0;
    const heart = (x, y, s, c, a) => {
      g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a; g.fillStyle = c;
      g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-14, -4, -8, -16, 0, -8); g.bezierCurveTo(8, -16, 14, -4, 0, 6); g.fill(); g.restore();
    };
    (function step(now) {
      const t = now - t0, dt = Math.min(.05, (now - prev) / 1000); prev = now;
      if (t < DUR - 1200) for (let i = 0; i < 6; i++) hs.push({ x: (Math.random() - .5) * 2, y: (Math.random() - .5) * 2, z: 1, c: cols[Math.floor(Math.random() * cols.length)] });
      g.clearRect(0, 0, W, H);
      g.fillStyle = `rgba(20,0,10,${Math.min(.55, t / 800) * (t > DUR - 800 ? (DUR - t) / 800 : 1)})`; g.fillRect(0, 0, W, H);
      for (let i = hs.length - 1; i >= 0; i--) {
        const h = hs[i]; h.z -= .75 * dt;
        if (h.z <= .02) { hs.splice(i, 1); continue; }
        const p = 1 / h.z, x = W / 2 + h.x * W * .5 * p * .25, y = H / 2 + h.y * H * .5 * p * .25;
        heart(x, y, p * dpr * .9, h.c, Math.min(1, (1 - h.z) * 3));
      }
      if (t < 2600) { g.globalAlpha = Math.min(1, t / 300) * (t > 2000 ? (2600 - t) / 600 : 1); g.fillStyle = "#fff";
        g.font = `800 ${28 * dpr}px system-ui`; g.textAlign = "center"; g.fillText("Right back at ya ❤️", W / 2, H * .18); g.globalAlpha = 1; }
      if (t < DUR) requestAnimationFrame(step); else cv.remove();
    })(t0);
  }

  // Alternative reward: list of projects
  function secretLevel() {
    addScore(500);
    const s = document.createElement("div"); s.className = "egg-modal egg-secret";
    s.innerHTML = `<h3>SECRET LEVEL UNLOCKED</h3><p>+500 ★ · Things ${esc(C.firstName)} has built</p>
      <div class="egg-list">${P.map(p => `<div class="egg-item"><b>${esc(p.icon || "")} ${esc(p.name)}</b><p>${esc(p.text)}</p>${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">Open ↗</a>` : ""}</div>`).join("")}</div><button>Back to the card</button>`;
    document.body.appendChild(s); s.querySelector("button").onclick = () => s.remove();
    confetti(innerWidth / 2, innerHeight / 3, 90);
  }

  // The on/off switch
  function makeSwitch() {
    const w = document.createElement("label"); w.className = "egg-switch";
    w.innerHTML = `<input type="checkbox"><span class="egg-track"><i></i></span><span><b>Secrets</b><small>Requires camera permission</small></span>`;
    const sw = { input: w.querySelector("input"), hint: w.querySelector("small") };
    sw.input.onchange = () => {
      if (sw.input.checked) secretsOn(sw);
      else { secretsOff(); sw.hint.textContent = "Requires camera permission"; }
    };
    const place = E.secretsPlace || "things", list = document.getElementById("things");
    if (place !== "corner" && list) {
      w.classList.add("inline");
      if (place === "list") list.appendChild(w); else list.parentNode.insertBefore(w, list);
    } else document.body.appendChild(w);
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.body.appendChild(badge);
    if (E.flybys && P.some(p => p.flyby)) { setTimeout(flyby, 6000); loopFly(); }
    if (E.secrets && navigator.mediaDevices?.getUserMedia) makeSwitch();
  });
  window.CardEggs = { flyby, toast, confetti, hearts };
})();
