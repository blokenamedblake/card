/* Easter eggs: project fly-bys you can catch, and a camera hand-gesture bonus.
   Settings: config.js → projects and eggs. The camera runs only on the phone; nothing is uploaded. */
(function () {
  const C = window.CARD, P = C.projects || [];
  const E = Object.assign({ flybys: true, flyEvery: [12, 25], cameraBonus: true, gesture: "Victory", gestureEmoji: "✌️" }, C.eggs || {});
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const css = `
  .egg-fly{position:fixed;z-index:55;font-size:38px;cursor:pointer;filter:drop-shadow(0 0 8px rgba(255,255,255,.7));user-select:none;-webkit-tap-highlight-color:transparent;padding:10px}
  .egg-fly svg{width:52px;height:52px;display:block}
  .egg-score{position:fixed;left:12px;top:max(10px,env(safe-area-inset-top));z-index:61;padding:6px 12px;border-radius:999px;background:rgba(0,0,0,.6);color:#fff;font:700 14px system-ui;border:1px solid rgba(255,255,255,.3);display:none}
  .egg-toast{position:fixed;left:50%;bottom:80px;transform:translate(-50%,20px);opacity:0;z-index:70;width:min(92vw,380px);padding:16px 18px;border-radius:16px;background:rgba(11,11,15,.92);color:#fff;font:15px/1.35 system-ui;border:1px solid #2FB4D6;box-shadow:0 0 30px rgba(47,180,214,.45);transition:.35s;backdrop-filter:blur(10px)}
  .egg-toast.show{opacity:1;transform:translate(-50%,0)}
  .egg-toast b{display:block;font-size:18px;margin-bottom:4px;color:#F0508C}
  .egg-toast a{display:inline-block;margin-top:10px;padding:8px 14px;border-radius:999px;background:#2FB4D6;color:#0B0B0F;font-weight:700;text-decoration:none}
  .egg-cam-btn{position:fixed;left:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:60;padding:10px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.55);color:#fff;font:600 14px system-ui;backdrop-filter:blur(8px);cursor:pointer}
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
  function addScore(n) { score += n; localStorage.setItem("bsevenScore", score); badge.textContent = `★ ${score}`; badge.style.display = "block"; }
  if (score) { badge.textContent = `★ ${score}`; badge.style.display = "block"; }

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

  /* ---- Camera hand-gesture bonus ---- */
  async function cameraBonus() {
    const m = document.createElement("div"); m.className = "egg-modal";
    m.innerHTML = `<h3>Bonus round</h3><video playsinline muted></video><p id="eggMsg">Loading… then show ${E.gestureEmoji} to the camera</p><button>Close</button>`;
    document.body.appendChild(m);
    const video = m.querySelector("video"), msg = m.querySelector("#eggMsg");
    let stream, rec, done = false, timer;
    const close = () => { done = true; clearTimeout(timer); stream && stream.getTracks().forEach(t => t.stop()); m.remove(); };
    m.querySelector("button").onclick = close;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 640, height: 480 }, audio: false });
      video.srcObject = stream; await video.play();
      const { FilesetResolver, GestureRecognizer } = await import("./vendor/mediapipe/vision_bundle.mjs");
      const files = await FilesetResolver.forVisionTasks(new URL("vendor/mediapipe/wasm", location.href).href);
      const opts = d => ({ baseOptions: { modelAssetPath: new URL("vendor/mediapipe/gesture_recognizer.task", location.href).href, delegate: d }, runningMode: "VIDEO", numHands: 1 });
      try { rec = await GestureRecognizer.createFromOptions(files, opts("GPU")); } catch { rec = await GestureRecognizer.createFromOptions(files, opts("CPU")); }
      if (done) return;
      msg.textContent = `Show ${E.gestureEmoji} to the camera`;
      timer = setTimeout(() => { if (!done) { close(); toast(`<b>No ${E.gestureEmoji} spotted</b>Try again with your hand closer to the camera.`, 4000); } }, 40000);
      let last = -1;
      (function loop() {
        if (done) return;
        if (video.currentTime !== last) {
          last = video.currentTime;
          const r = rec.recognizeForVideo(video, performance.now());
          const g = r.gestures && r.gestures[0] && r.gestures[0][0];
          if (g && g.categoryName === E.gesture && g.score > .6) return unlock();
        }
        requestAnimationFrame(loop);
      })();
    } catch (err) {
      msg.textContent = "Camera not available. Check the camera permission and try again.";
    }
    function unlock() {
      close(); addScore(500);
      const s = document.createElement("div"); s.className = "egg-modal egg-secret";
      s.innerHTML = `<h3>SECRET LEVEL UNLOCKED</h3><p>+500 ★ · Things ${esc(C.firstName)} has built</p>
        <div class="egg-list">${P.map(p => `<div class="egg-item"><b>${esc(p.icon || "")} ${esc(p.name)}</b><p>${esc(p.text)}</p>${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">Open ↗</a>` : ""}</div>`).join("")}</div><button>Back to the card</button>`;
      document.body.appendChild(s); s.querySelector("button").onclick = () => s.remove();
      confetti(innerWidth / 2, innerHeight / 3, 90);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.body.appendChild(badge);
    if (E.flybys && P.some(p => p.flyby)) { setTimeout(flyby, 6000); loopFly(); }
    if (E.cameraBonus && P.length && navigator.mediaDevices?.getUserMedia) {
      const b = document.createElement("button"); b.className = "egg-cam-btn"; b.textContent = `${E.gestureEmoji} Bonus`;
      b.onclick = cameraBonus; document.body.appendChild(b);
    }
  });
  window.CardEggs = { flyby, toast, confetti };
})();
