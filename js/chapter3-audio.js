/* Chapter 3 — generated music + sound effects (Web Audio API, no audio files).
   Hooks into the existing page DOM/scroll state; does not touch the inline page script.
   ✏️ 2026-12-05, brought into the site: on/off is the site's shared mute (js/audio-settings.js) and its button in
   the navbar, instead of this page's own #snd button and 'snd' key. */
(() => {
  'use strict';

  /* ===== tweak these by ear ===== */
  const MUSIC_VOL = 0.30;   // background bed
  const SFX_VOL   = 0.85;   // one-shot effects
  const MASTER    = 0.9;
  const DEBUG     = /[?&]audiodebug/.test(location.search);

  const $  = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const log = (...a) => { if (DEBUG) console.log('[audio]', ...a); };

  const AS = window.AudioSettings;
  let ctx = null, master, musicBus, sfxBus, noiseBuf, ready = false;
  let on = !(AS && AS.muted);                      // the site's shared mute
  let scene = null;

  /* ---------- helpers ---------- */
  const now = () => ctx.currentTime;

  function makeReverb(seconds, decay) {
    const len = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    const cv = ctx.createConvolver(); cv.buffer = buf; return cv;
  }

  function noiseSrc(loop = true) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = loop;
    s.loopStart = 0; s.loopEnd = noiseBuf.duration;
    return s;
  }

  // enveloped oscillator
  function tone(freq, o = {}) {
    if (!ready) return;
    const t = now() + (o.delay || 0), dur = o.dur || .3, a = o.attack || .004;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(o.gain || .2, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(o.dest || sfxBus);
    osc.start(t); osc.stop(t + dur + .05);
  }

  // enveloped filtered noise
  function noise(o = {}) {
    if (!ready) return;
    const t = now() + (o.delay || 0), dur = o.dur || .1, a = o.attack || .003;
    const s = noiseSrc(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = o.filter || 'bandpass'; f.Q.value = o.q || 1;
    f.frequency.setValueAtTime(o.freq || 2000, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(o.gain || .2, t + a);
    if (o.hold) g.gain.setValueAtTime(o.gain || .2, t + o.hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(o.dest || sfxBus);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + .05);
  }

  // rate limit per effect name
  const last = {};
  const gate = (name, ms) => {
    const t = performance.now();
    if (last[name] && t - last[name] < ms) return false;
    last[name] = t; return true;
  };
  const live = () => ready && on && ctx.state === 'running';

  /* ---------- sound effects ---------- */
  const SFX = {
    arrow() {
      if (!gate('arrow', 1200)) return;
      tone(210, { type: 'triangle', to: 95, dur: .55, gain: .5 });          // string twang
      tone(420, { type: 'sine', to: 190, dur: .4, gain: .18 });
      noise({ filter: 'bandpass', freq: 3200, q: 1.4, dur: .08, gain: .35 }); // release snap
      noise({ filter: 'bandpass', freq: 500, to: 3200, q: .8, dur: .35, gain: .30, delay: .04 }); // whoosh up
      noise({ filter: 'bandpass', freq: 3200, to: 380, q: .8, dur: .9, gain: .26, delay: .38 });  // whoosh away
    },
    quill() {
      if (!gate('quill', 55)) return;
      noise({ filter: 'bandpass', freq: rnd(3800, 6200), q: 2.2, dur: rnd(.04, .09), gain: rnd(.10, .17) });
      noise({ filter: 'highpass', freq: 2500, dur: .03, gain: .05, delay: rnd(.02, .05) });
    },
    bell() {
      if (!gate('bell', 6000)) return;
      const base = 196;                                                    // G3
      [[1, .5, 6], [2, .30, 4.6], [2.4, .22, 3.8], [3, .20, 3.2], [4.2, .12, 2.4], [5.4, .08, 1.8]]
        .forEach(([r, g, d]) => tone(base * r, { dur: d, gain: g * .7, attack: .006 }));
      noise({ filter: 'bandpass', freq: 1800, q: 1, dur: .05, gain: .22 });   // clapper
    },
    tick(hi) {
      if (!gate('tick', 25)) return;
      noise({ filter: 'bandpass', freq: hi ? 2300 : 1500, q: 3, dur: .028, gain: .30 });
      tone(hi ? 1250 : 760, { type: 'square', dur: .022, gain: .05 });
    },
    count() {
      if (!gate('count', 60)) return;
      noise({ filter: 'bandpass', freq: 2800, q: 4, dur: .018, gain: .16 });
      tone(1600 + rnd(0, 200), { type: 'triangle', dur: .03, gain: .06 });
    },
    pour() {
      noise({ filter: 'highpass', freq: 2200, to: 6000, q: .7, dur: 1.5, gain: .20, attack: .15 });
      noise({ filter: 'bandpass', freq: 900, q: .6, dur: 1.4, gain: .08, attack: .2 });
    },
    clink() {
      tone(2350, { dur: .5, gain: .20 });
      tone(3560, { dur: .35, gain: .12, delay: .004 });
      tone(5100, { dur: .2, gain: .06, delay: .004 });
      noise({ filter: 'bandpass', freq: 5000, q: 2, dur: .02, gain: .2 });
    },
    creak() {
      tone(70, { type: 'sawtooth', to: 48, dur: 1.1, gain: .10, attack: .25 });
      noise({ filter: 'bandpass', freq: 380, to: 160, q: 7, dur: 1.1, gain: .10, attack: .2 });
      noise({ filter: 'bandpass', freq: 1400, to: 700, q: 9, dur: .9, gain: .05, attack: .3, delay: .1 });
    },
    thud(big) {
      tone(big ? 78 : 95, { type: 'sine', to: 32, dur: big ? .55 : .4, gain: big ? .95 : .7 });
      noise({ filter: 'lowpass', freq: 380, q: .7, dur: .22, gain: big ? .55 : .4 });
      noise({ filter: 'bandpass', freq: 2500, q: 1, dur: .04, gain: .12 });
    },
    coin() {
      if (!gate('coin', 140)) return;
      const f = rnd(1750, 2050);
      tone(f, { dur: .7, gain: .15 });
      tone(f * 1.51, { dur: .55, gain: .10, delay: .006 });
      tone(f * 2.76, { dur: .3, gain: .05, delay: .006 });
    },
    paper(open) {
      if (!gate('paper', 120)) return;
      noise({ filter: 'bandpass', freq: open ? 2600 : 1800, q: .9, dur: open ? .22 : .14, gain: .13, attack: .02 });
      tone(open ? 520 : 380, { type: 'triangle', dur: .08, gain: .05 });
    },
    step() {
      if (!gate('step', 170)) return;
      noise({ filter: 'bandpass', freq: rnd(900, 1500), q: 4, dur: .05, gain: .05 });
      tone(rnd(150, 210), { type: 'triangle', dur: .07, gain: .05 });
    },
    key() {
      if (!gate('key', 40)) return;
      noise({ filter: 'bandpass', freq: rnd(1800, 2800), q: 3, dur: .02, gain: .06 });
      tone(rnd(900, 1300), { type: 'square', dur: .014, gain: .012 });
    },
    click() { if (gate('click', 80)) noise({ filter: 'bandpass', freq: 2200, q: 3, dur: .03, gain: .12 }); }
  };

  /* ---------- music + ambience ---------- */
  const N = { D1: 36.71, A1: 55, D2: 73.42, G2: 98, A2: 110, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196, A3: 220, B3: 246.94,
              C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, A4: 440 };
  // per-scene: drone pair, 4-note pad chord, pad filter, pad level, metal-partial level, wind level + centre freq, crackle
  const SCENES = {
    top:   { drone: [N.D2, N.A2], chord: [N.D3, N.F3, N.A3, N.D4], cut: 900,  pad: .55, metal: 0,   wind: .55, wf: 420, crackle: .5, lute: 0,   crowd: 0 },
    s1:    { drone: [N.D2, N.A2], chord: [N.D3, N.A3, N.C4, N.E4], cut: 1300, pad: .75, metal: 0,   wind: .12, wf: 320, crackle: 1, lute: .55, crowd: 0 },
    s2:    { drone: [N.A1, N.E3 / 2], chord: [N.A2, N.E3, N.B3, N.E4], cut: 700,  pad: .45, metal: 0, wind: .65, wf: 650, crackle: 0, lute: .45, crowd: 0 },
    s3:    { drone: [N.G2 / 2, N.G2], chord: [N.G2, N.D3, N.F3, N.A3], cut: 1000, pad: .6,  metal: .5, wind: .10, wf: 300, crackle: .3, lute: .75, crowd: .45 },
    s4:    { drone: [N.D2, N.A2], chord: [N.F3, N.A3, N.C4, N.E4], cut: 2200, pad: .8,  metal: .15, wind: .15, wf: 500, crackle: 0, lute: 1, crowd: .8 },
    smoke: { drone: [N.D1, N.A1], chord: [N.D2, N.A2, N.D3, N.F3], cut: 500,  pad: .45, metal: .25, wind: .40, wf: 220, crackle: 0, lute: 0, crowd: 0 }
  };
  const M = { drones: [], pads: [], metals: [], padGain: null, metalGain: null, windGain: null, windF: null, rumble: null };

  function buildMusic() {
    const lp = (f, q = .7) => { const x = ctx.createBiquadFilter(); x.type = 'lowpass'; x.frequency.value = f; x.Q.value = q; return x; };

    // drone: two detuned saws per note through a heavy lowpass
    const droneBus = ctx.createGain(); droneBus.gain.value = .22;
    const droneLp = lp(260); droneBus.connect(musicBus); droneLp.connect(droneBus);
    for (let i = 0; i < 2; i++) for (const det of [-6, 6]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.detune.value = det; o.frequency.value = 100;
      o.connect(droneLp); o.start(); M.drones.push({ o, i });
    }
    M.droneLp = droneLp;

    // pad: four voices, two detuned triangles each, slow swell per voice
    M.padGain = ctx.createGain(); M.padGain.gain.value = 0;
    M.padLp = lp(900, .5); M.padLp.connect(M.padGain); M.padGain.connect(musicBus);
    for (let v = 0; v < 4; v++) {
      const vg = ctx.createGain(); vg.gain.value = .16; vg.connect(M.padLp);
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = .05 + v * .031; lg.gain.value = .09; lfo.connect(lg); lg.connect(vg.gain); lfo.start();
      for (const det of [-5, 5]) {
        const o = ctx.createOscillator(); o.type = 'triangle'; o.detune.value = det; o.frequency.value = 200;
        o.connect(vg); o.start(); M.pads.push({ o, v });
      }
    }

    // metallic partials: inharmonic sines under the pad (workshop / smoke)
    M.metalGain = ctx.createGain(); M.metalGain.gain.value = 0; M.metalGain.connect(musicBus);
    for (let i = 0; i < 2; i++) {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 300;
      const g = ctx.createGain(); g.gain.value = .05;
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .2 + i * .13; lg.gain.value = .04;
      lfo.connect(lg); lg.connect(g.gain); lfo.start();
      o.connect(g); g.connect(M.metalGain); o.start(); M.metals.push({ o, i });
    }

    // wind: noise through a slowly wandering bandpass
    const w = noiseSrc(); M.windF = ctx.createBiquadFilter(); M.windF.type = 'bandpass'; M.windF.Q.value = .7; M.windF.frequency.value = 400;
    M.windGain = ctx.createGain(); M.windGain.gain.value = 0;
    const wl = ctx.createOscillator(), wlg = ctx.createGain(); wl.frequency.value = .09; wlg.gain.value = 140; wl.connect(wlg); wlg.connect(M.windF.frequency); wl.start();
    const wl2 = ctx.createOscillator(), wlg2 = ctx.createGain(); wl2.frequency.value = .13; wlg2.gain.value = .12; wl2.connect(wlg2); wlg2.connect(M.windGain.gain); wl2.start();
    w.connect(M.windF); M.windF.connect(M.windGain); M.windGain.connect(musicBus); w.start();

    // rumble: coal-age low noise, level driven by --s in #smoke
    const r = noiseSrc(), rf = lp(110, 1.2); M.rumble = ctx.createGain(); M.rumble.gain.value = 0;
    r.connect(rf); rf.connect(M.rumble); M.rumble.connect(musicBus); r.start();

    // lute: plucked notes (see luteLoop) go through their own level control
    M.lute = ctx.createGain(); M.lute.gain.value = 0; M.lute.connect(musicBus);

    // crowd murmur: two soft voice-ish bands of noise that swell and fade, like a busy street behind the workshop
    M.crowd = ctx.createGain(); M.crowd.gain.value = 0; M.crowd.connect(musicBus);
    [[520, .31], [1250, .47]].forEach(([f, rate]) => {
      const src = noiseSrc(), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = .9;
      const vg = ctx.createGain(); vg.gain.value = .05;
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = rate; lg.gain.value = .035; lfo.connect(lg); lg.connect(vg.gain); lfo.start();
      src.connect(bp); bp.connect(vg); vg.connect(M.crowd); src.start(0, Math.random());
    });
  }

  function setScene(id) {
    const c = SCENES[id]; if (!c || !ready) return;
    const t = now(), glide = 2.2, ramp = 1.6;
    c.drone.forEach((f, i) => M.drones.filter(d => d.i === i).forEach(d => d.o.frequency.setTargetAtTime(f, t, glide)));
    M.pads.forEach(p => p.o.frequency.setTargetAtTime(c.chord[p.v], t, glide));
    M.metals.forEach(m => m.o.frequency.setTargetAtTime(c.chord[m.i] * 2.76, t, glide));
    M.droneLp.frequency.setTargetAtTime(c.cut * .3, t, ramp);
    M.padLp.frequency.setTargetAtTime(c.cut, t, ramp);
    M.padGain.gain.setTargetAtTime(c.pad, t, ramp);
    M.metalGain.gain.setTargetAtTime(c.metal, t, ramp);
    M.windGain.gain.setTargetAtTime(c.wind * .5, t, ramp);
    M.windF.frequency.setTargetAtTime(c.wf, t, ramp);
    if (id !== 'smoke') M.rumble.gain.setTargetAtTime(0, t, ramp);
    M.lute.gain.setTargetAtTime((c.lute || 0) * .9, t, ramp);
    M.crowd.gain.setTargetAtTime(c.crowd || 0, t, ramp);
  }

  /* ---------- a lute that tells the story: a slow modal tune in D Dorian, new every time ---------- */
  const DORIAN = [0, 2, 3, 5, 7, 9, 10];                       // semitones above the tonic
  const LUTE_CFG = {                                           // seconds per step, chance a step sounds, loudness
    s1: { step: .70, dens: .46, vel: .50 },                    // monastery: sparse, chant-like
    s2: { step: .80, dens: .40, vel: .44 },                    // night: a few high, slow notes
    s3: { step: .46, dens: .70, vel: .56 },                    // workshop: steady working rhythm
    s4: { step: .36, dens: .82, vel: .62 }                     // busy towns: a lively dance (accent every 3rd step)
  };
  const toneAt = d => 146.83 * Math.pow(2, (DORIAN[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7)) / 12);   // degree 0 = D3
  let luteT = 0, luteDeg = 4, luteStep = 0;
  const stats = DEBUG ? (window.__ch3audio = { plucks: 0 }) : null;

  function pluck(freq, vel, dur) {
    const t = now() + .02;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass';
    f.frequency.setValueAtTime(Math.min(5200, freq * 9), t); f.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 1.5), t + dur * .55);
    const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vel * .5, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    [['triangle', 1, 1], ['sawtooth', 1.004, .22], ['triangle', 2, .1]].forEach(([type, mul, lvl]) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq * mul;
      const og = ctx.createGain(); og.gain.value = lvl; o.connect(og); og.connect(f); o.start(t); o.stop(t + dur + .05);
    });
    f.connect(g); g.connect(M.lute);
    noise({ filter: 'bandpass', freq: 2600, q: 1.2, dur: .018, gain: vel * .12, dest: M.lute });   // the pick on the string
    if (stats) stats.plucks++;
  }

  function luteLoop() {
    clearTimeout(luteT);
    const cfg = LUTE_CFG[scene]; if (!cfg || !ready) return;
    if (live()) {
      const st = luteStep++, bar = st % 8, accent = scene === 's4' ? (st % 3 === 0) : (bar === 0);
      if (bar === 0) pluck(toneAt(-7), cfg.vel * .8, 3.2);                       // a low D under each bar
      if (bar === 4 && scene !== 's2') pluck(toneAt(-3), cfg.vel * .55, 2.4);    // and the fifth below, halfway
      if (Math.random() < cfg.dens || bar === 0) {
        const r = Math.random();
        luteDeg += r < .32 ? 1 : r < .64 ? -1 : r < .78 ? 2 : r < .9 ? -2 : r < .95 ? 0 : (Math.random() < .5 ? 3 : -3);
        if (bar === 0 && Math.random() < .6) luteDeg = [0, 2, 4, 7][Math.floor(Math.random() * 4)] + (luteDeg > 5 ? 7 : 0);   // land on D, F, A
        if (st % 32 === 31) luteDeg = 0;                                         // resolve at the end of a long phrase
        luteDeg = Math.max(-2, Math.min(11, luteDeg));
        pluck(toneAt(luteDeg), cfg.vel * (accent ? 1 : .78), accent ? 2.0 : 1.5);
      }
    }
    luteT = setTimeout(luteLoop, cfg.step * 1000 * (.97 + Math.random() * .06));
  }

  /* ---------- scene-bound loops: candle crackle + clock ---------- */
  let crackleT = 0, clockT = 0, clockHi = false;
  function crackle() {
    clearTimeout(crackleT);
    const c = SCENES[scene]; if (!c || !c.crackle) return;
    if (live() && gate('crackle', 60)) {
      noise({ filter: 'highpass', freq: rnd(1800, 3600), dur: rnd(.012, .04), gain: rnd(.03, .09) * c.crackle * 1.4, attack: .001 });
      if (Math.random() < .3) noise({ filter: 'bandpass', freq: rnd(900, 2000), q: 3, dur: .03, gain: .05 * c.crackle, delay: rnd(.02, .08) });
    }
    crackleT = setTimeout(crackle, rnd(120, 800) / Math.max(.4, c.crackle));
  }
  function clockLoop() {
    clearTimeout(clockT);
    if (scene !== 's2') return;
    if (live()) { SFX.tick(clockHi); clockHi = !clockHi; }
    clockT = setTimeout(clockLoop, 1000);
  }

  /* ---------- scene detection (same rule the page uses for the nav) ---------- */
  const secs = $$('section[id],header[id]');
  let released = false, ticking = false;
  function onScroll() {
    ticking = false;
    const vh = innerHeight, y = scrollY;
    let cur = 0;
    secs.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top <= vh * .45 && r.bottom > vh * .45) cur = i; });
    const id = secs[cur] && secs[cur].id;
    if (id && id !== scene) enterScene(id);

    // arrow leaves the bow once the hero scroll passes the release point
    const q = y / (vh * .95);
    if (q > .06 && !released) { released = true; if (live()) { SFX.arrow(); log('arrow'); } }
    else if (q < .02) released = false;

    // coal smoke grows louder as the section scrolls in
    if (ready && scene === 'smoke') {
      const s = parseFloat(secs[cur].style.getPropertyValue('--s')) || 0;
      M.rumble.gain.setTargetAtTime(.25 + s * .9, now(), .3);
    }
  }
  function enterScene(id) {
    const prev = scene; scene = id; log('scene', id);
    if (ready) setScene(id);
    crackle(); luteLoop();
    if (id === 's2') { clockHi = false; clockLoop(); if (live() && prev) setTimeout(() => { if (live() && scene === 's2') SFX.bell(); }, 350); }
    else clearTimeout(clockT);
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } });

  /* ---------- DOM hooks ---------- */
  // quill: one scratch per letter written into .scribe .ink
  const ink = $('#s1 .scribe .ink');
  if (ink) new MutationObserver(() => {
    const t = ink.textContent;
    if (live() && t && t.slice(-1) !== ' ') SFX.quill();
  }).observe(ink, { childList: true, characterData: true, subtree: true });

  // counters: tick while the numbers climb
  $$('[data-count]').forEach(el => new MutationObserver(() => { if (live()) SFX.count(); })
    .observe(el, { childList: true, characterData: true, subtree: true }));

  // Gutenberg workshop: pour → clink → press creak → thud, once per visit
  const press = $('#s3 .press');
  if (press) {
    const timers = [];
    new IntersectionObserver(es => es.forEach(e => {
      timers.splice(0).forEach(clearTimeout);
      if (!e.isIntersecting) return;
      const at = (ms, fn) => timers.push(setTimeout(() => { if (live()) fn(); }, ms));
      at(100, SFX.pour); at(1500, SFX.clink); at(2100, SFX.creak); at(3000, () => SFX.thud(true));
      log('press sequence');
    }), { threshold: .5 }).observe(press);
  }

  // coins fall into view in 3.4
  const coinIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    coinIO.unobserve(e.target);
    setTimeout(() => { if (live()) SFX.coin(); }, rnd(0, 300));
  }), { threshold: .3 });
  $$('#s4 .coin').forEach(c => coinIO.observe(c));

  // the guide knight's footsteps (js/chapter3-guide.js)
  addEventListener('ch3:step', () => { if (live()) SFX.step(); });

  // story text typing itself out (js/chapter3-typing.js)
  addEventListener('ch3:type', () => { if (live()) SFX.key(); });

  // lead type stamped onto paper
  const sortbox = $('.sortbox');
  if (sortbox) sortbox.addEventListener('click', () => { if (live() && sortbox.getAttribute('aria-pressed') === 'true') SFX.thud(false); });

  // museum labels + language toggle (this listener runs after the page's own)
  $$('.obj').forEach(b => b.addEventListener('click', () => { if (live()) SFX.paper(b.getAttribute('aria-expanded') === 'true'); }));
  $$('.plaque .x').forEach(x => x.addEventListener('click', () => { if (live()) SFX.paper(false); }));
  $$('.sl-btn, .gal-dots button').forEach(b => b.addEventListener('click', () => { if (live()) SFX.paper(true); }));
  const langBtn = $('#lang'); if (langBtn) langBtn.addEventListener('click', () => { if (live()) SFX.click(); });

  /* ---------- start / mute ---------- */
  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .01; comp.release.value = .25;
    master = ctx.createGain(); master.gain.value = 0; master.connect(comp); comp.connect(ctx.destination);

    const rev = makeReverb(2.6, 2.4), revG = ctx.createGain(); revG.gain.value = .3; rev.connect(revG); revG.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = MUSIC_VOL; musicBus.connect(master);
    const mrev = ctx.createGain(); mrev.gain.value = .5; musicBus.connect(mrev); mrev.connect(rev);
    sfxBus = ctx.createGain(); sfxBus.gain.value = SFX_VOL; sfxBus.connect(master);
    const srev = ctx.createGain(); srev.gain.value = .35; sfxBus.connect(srev); srev.connect(rev);

    const len = ctx.sampleRate * 2; noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    buildMusic(); ready = true;
    onScroll();
    if (scene) setScene(scene);
    crackle(); luteLoop(); if (scene === 's2') clockLoop();
    log('ready');
  }
  const fade = (to, secs = .8) => master.gain.setTargetAtTime(to, now(), secs / 3);
  let suspendT = 0;
  async function enable() {
    on = true;
    init(); if (!ctx) return;
    clearTimeout(suspendT);
    try { await ctx.resume(); } catch (e) {}
    fade(MASTER, 1.2); crackle(); luteLoop(); if (scene === 's2') clockLoop();
  }
  function disable() {
    on = false;
    if (!ctx) return;
    fade(0, .4);
    clearTimeout(crackleT); clearTimeout(clockT); clearTimeout(luteT);
    suspendT = setTimeout(() => { if (!on) ctx.suspend(); }, 700);
  }

  // The site's mute button in the navbar (js/audio-settings.js); the click is itself the gesture that may start audio.
  if (AS) {
    AS.mountControls();
    AS.onChange(() => (AS.muted ? disable() : enable()));
  }

  // browsers only allow audio after a gesture: the first one starts it (unless the viewer muted earlier)
  const first = e => {
    if (e.target && e.target.closest && e.target.closest('#audio-toggle')) return;
    removeEventListener('pointerdown', first, true); removeEventListener('keydown', first, true);
    if (on) enable();
  };
  addEventListener('pointerdown', first, true);
  addEventListener('keydown', first, true);

  document.addEventListener('visibilitychange', () => {
    if (!ctx || !on) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });

  onScroll();
})();
