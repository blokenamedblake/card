/* Background music: a synthwave loop made live in the browser (no music files, no licences),
   with short snippets of your greeting voice dropped in. Off until someone taps the ♫ button.
   Settings: config.js → music. */
(function () {
  const C = window.CARD, M = Object.assign({ on: true, volume: 0.5, bpm: 96, everyBars: 4, voices: [] }, C.music || {});
  if (!M.on) return;
  const voices = (M.voices || []).filter(v => v && v.file), bufs = {};

  /* ---- Button ---- */
  const b = document.createElement("button");
  b.id = "musicBtn"; b.textContent = "♫ Music"; b.setAttribute("aria-pressed", "false");
  Object.assign(b.style, { position: "fixed", right: "12px", bottom: "max(12px, env(safe-area-inset-bottom))", zIndex: 60,
    padding: "10px 14px", borderRadius: "999px", border: "1px solid rgba(255,255,255,.35)", background: "rgba(0,0,0,.55)",
    color: "#fff", font: "600 14px system-ui, sans-serif", backdropFilter: "blur(8px)", cursor: "pointer" });
  document.addEventListener("DOMContentLoaded", () => document.body.appendChild(b));

  let ac, master, bus, delay, verb, voiceIn, timer, step = 0, nextT = 0, playing = false;
  const N = n => 440 * Math.pow(2, (n - 69) / 12);                  // MIDI note -> Hz
  const chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];   // Am F C G

  function setup() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = M.volume; master.connect(ac.destination);
    bus = ac.createGain(); bus.connect(master);
    delay = ac.createDelay(1); delay.delayTime.value = 60 / M.bpm * .75;
    const fb = ac.createGain(); fb.gain.value = .3; delay.connect(fb); fb.connect(delay); delay.connect(bus);
    // Voice chain: thin, slightly far away, then ONE soft whispery repeat (no echo-echo-echo)
    const E = Object.assign({ delay: .38, level: .3, room: 1.2 }, M.echo || {});
    const hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 350;
    const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3200;
    voiceIn = ac.createGain(); voiceIn.gain.value = 1.1; voiceIn.connect(hp); hp.connect(lp);
    const dry = ac.createGain(); dry.gain.value = .75; lp.connect(dry); dry.connect(bus);
    verb = ac.createConvolver(); verb.buffer = room(E.room); const wet = ac.createGain(); wet.gain.value = .35;
    lp.connect(verb); verb.connect(wet); wet.connect(bus);
    // Single repeat: no feedback loop; breathy (low end and body cut, airy top kept), quiet, a touch of room
    const echo = ac.createDelay(1.5); echo.delayTime.value = E.delay;
    const whp = ac.createBiquadFilter(); whp.type = "highpass"; whp.frequency.value = 1600;
    const wpk = ac.createBiquadFilter(); wpk.type = "peaking"; wpk.frequency.value = 5000; wpk.gain.value = 6;
    const eg = ac.createGain(); eg.gain.value = E.level;
    hp.connect(echo); echo.connect(whp); whp.connect(wpk); wpk.connect(eg); eg.connect(bus); eg.connect(verb);
    // Load every voice file once
    for (const v of voices) if (!bufs[v.file]) bufs[v.file] = fetch(v.file).then(r => r.arrayBuffer()).then(a => ac.decodeAudioData(a)).catch(() => null);
  }
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function osc(type, f, t, dur, peak, dest, cutoff) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
    let out = o;
    if (cutoff) { const fl = ac.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = cutoff; o.connect(fl); out = fl; }
    out.connect(g); g.connect(dest || bus); env(g, t, .01, peak, dur); o.start(t); o.stop(t + dur + .05);
  }
  function noise(t, dur, peak, freq, type) {
    const len = ac.sampleRate * dur, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; f.type = type; f.frequency.value = freq; s.connect(f); f.connect(g); g.connect(bus); env(g, t, .002, peak, dur); s.start(t);
  }
  function kick(t) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + .25);
    o.connect(g); g.connect(bus); env(g, t, .003, .9, .3); o.start(t); o.stop(t + .35); }
  function room(sec) {                                                    // home-made reverb (no files)
    const len = ac.sampleRate * sec, b = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5); }
    return b;
  }
  let lastVoice = -1;
  async function voice(t) {
    if (!voices.length) return;
    let i; do { i = Math.floor(Math.random() * voices.length); } while (voices.length > 1 && i === lastVoice);
    lastVoice = i;
    const v = voices[i], buf = await bufs[v.file]; if (!buf) return;
    const src = ac.createBufferSource(); src.buffer = buf; src.playbackRate.value = .97 + Math.random() * .05;
    src.connect(voiceIn);
    const s = v.start || 0, e = v.end || buf.duration;
    src.start(Math.max(t, ac.currentTime), s, e - s);
  }
  function schedule() {
    const s16 = 60 / M.bpm / 4;
    while (nextT < ac.currentTime + .15) {
      const bar = Math.floor(step / 16), i = step % 16, ch = chords[bar % 4];
      if (i % 8 === 0) kick(nextT);
      if (i % 8 === 4) noise(nextT, .18, .35, 1800, "bandpass");               // snare
      if (i % 2 === 0) noise(nextT, .04, .12, 8000, "highpass");               // hat
      if (i % 2 === 0) osc("sawtooth", N(ch[0] - 24), nextT, s16 * 1.6, .18, null, 500);   // bass
      osc("triangle", N(ch[i % 3] + 12 * (1 + (i >> 3 & 1))), nextT, s16 * .9, .07, delay); // arp
      if (i === 0) [0, 1, 2].forEach(k => osc("sawtooth", N(ch[k]), nextT, s16 * 15, .025, null, 1400)); // pad
      if (i === 8 && bar % M.everyBars === M.everyBars - 1) voice(nextT);
      step++; nextT += s16;
    }
  }
  function start() { if (!ac) setup(); ac.resume(); nextT = ac.currentTime + .1; timer = setInterval(schedule, 25); playing = true; b.textContent = "❚❚ Music"; b.setAttribute("aria-pressed", "true"); }
  function stop() { clearInterval(timer); playing = false; b.textContent = "♫ Music"; b.setAttribute("aria-pressed", "false"); }
  b.onclick = () => playing ? stop() : start();
  // Duck the music while the greeting plays
  addEventListener("card:greeting", e => { if (master) master.gain.setTargetAtTime(e.detail ? M.volume * .15 : M.volume, ac.currentTime, .2); });
})();
