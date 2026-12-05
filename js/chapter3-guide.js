/* Chapter 3 — a drawn guide character (a crusader knight, original SVG artwork).
   From scene 3.1 to the last page he walks along the bottom of the screen, stands beside the
   description that is on screen and points his sword at it. No images: the character is inline SVG
   animated from JS. Fires 'ch3:step' on each footstep so the audio module can play a soft clink. */
(() => {
  'use strict';
  const start = document.getElementById('s1');   // he appears when scene 3.1 comes into view
  if (!start) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width:700px)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- the character ---------- */
  const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 200" overflow="visible" stroke-linejoin="round" stroke-linecap="round">
  <ellipse cx="70" cy="194" rx="36" ry="5" fill="rgba(0,0,0,.35)"/>
  <g stroke="#2a2018" stroke-width="2.6">
    <path d="M46 70 L34 152 Q68 166 100 152 L94 70 Z" fill="#b3261e"/>
    <g class="legB" transform="translate(58 122) rotate(-14)">
      <rect x="-7" y="0" width="14" height="40" rx="3" fill="#4a4a52"/>
      <path d="M-8 38 h15 v8 q12 0 15 9 v5 h-30 z" fill="#5c3a1e"/>
    </g>
    <g class="body">
      <g transform="translate(-10 0)"><path d="M28 80 h28 v34 q0 15 -14 22 q-14 -7 -14 -22 z" fill="#8f949c"/>
      <path d="M42 86 v36 M32 98 h20" stroke="#b3261e" stroke-width="7" fill="none"/></g>
      <path d="M46 66 Q70 59 94 66 L99 136 Q70 146 41 136 Z" fill="#f6f2e8"/>
      <rect x="66" y="75" width="9" height="47" fill="#c62828" stroke-width="1.6"/>
      <rect x="54" y="88" width="33" height="9" fill="#c62828" stroke-width="1.6"/>
      <rect x="42" y="120" width="58" height="8" rx="2" fill="#6b4426"/>
      <rect x="66" y="119" width="9" height="10" rx="1.5" fill="#d9a93f" stroke-width="1.8"/>
    </g>
    <g class="legF" transform="translate(80 122) rotate(14)">
      <rect x="-7" y="0" width="14" height="40" rx="3" fill="#5d5d66"/>
      <path d="M-8 38 h15 v8 q12 0 15 9 v5 h-30 z" fill="#704826"/>
    </g>
    <g class="head">
      <rect x="55" y="54" width="32" height="11" rx="3" fill="#c62828"/>
      <path d="M52 56 V22 Q52 14 70 14 Q88 14 88 22 V56 Z" fill="#b9bdc6"/>
      <path d="M52 24 H88" fill="none" stroke-width="2"/>
      <path d="M58 20 Q60 17 66 17" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>
      <rect x="62" y="34" width="24" height="6" rx="1.5" fill="#1a1410" stroke="none"/>
      <rect x="72" y="34" width="5" height="19" rx="1.5" fill="#1a1410" stroke="none"/>
    </g>
    <g class="arm" transform="translate(86 76) rotate(-40)">
      <rect x="-4" y="-7" width="26" height="14" rx="6" fill="#9aa0a8"/>
      <rect x="31" y="-12" width="6" height="24" rx="2" fill="#4a3320"/>
      <rect x="22" y="-3.5" width="10" height="7" rx="2" fill="#5c3a1e"/>
      <path d="M37 -5 L112 -2.5 L120 0 L112 2.5 L37 5 Z" fill="#eef1f4"/>
      <path d="M40 0 H112" stroke="#aeb4bc" stroke-width="1.4" fill="none"/>
      <circle cx="24" cy="0" r="9" fill="#6b4426"/>
    </g>
  </g>
</svg>`;
  const st = document.createElement('style');
  st.textContent =
    '.guide{position:fixed;left:0;bottom:0;width:clamp(96px,8.5vw,132px);z-index:45;pointer-events:none;opacity:0;translate:0 36px;transition:opacity .5s,translate .5s;will-change:transform}' +
    '.guide.on{opacity:1;translate:0 0}' +
    '.guide .flip{width:100%;transform-origin:50% 100%}' +
    '.guide svg{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 6px 10px rgba(0,0,0,.45))}' +
    '.kn-point{color:#fff!important;text-shadow:0 0 16px rgba(217,169,63,.6)}' +
    '@media(max-width:700px){.guide{display:none}}';
  document.head.appendChild(st);

  const guide = document.createElement('div');
  guide.className = 'guide'; guide.setAttribute('aria-hidden', 'true');
  guide.innerHTML = '<div class="flip">' + SVG + '</div>';
  document.body.appendChild(guide);
  const flipEl = guide.querySelector('.flip');
  const legB = guide.querySelector('.legB'), legF = guide.querySelector('.legF');
  const body = guide.querySelector('.body'), head = guide.querySelector('.head'), arm = guide.querySelector('.arm');

  /* ---------- what he can point at: the descriptions from 3.1 to the last page ---------- */
  const SEL = '#s1 .story p[data-lang], #s2 .story p[data-lang], #s3 .story p[data-lang], #s4 .story p[data-lang], #smoke .wrap p[data-lang], footer .sm, footer .big';
  const all = [...document.querySelectorAll(SEL)];
  const shown = el => el.getClientRects().length > 0 && (!el.classList.contains('rv') || el.classList.contains('in'));
  const sides = new Map();                       // element -> which side he stands on (stays put once chosen)
  addEventListener('resize', () => sides.clear());
  const langBtn = document.getElementById('lang');
  if (langBtn) langBtn.addEventListener('click', () => sides.clear());

  function pick(vh) {
    let best = null, bd = 1e9;
    for (const el of all) {
      if (!shown(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.bottom < vh * .2 || r.top > vh * .8 || r.height < 6) continue;
      const d = Math.abs((r.top + r.bottom) / 2 - vh * .5);
      if (d < bd) { bd = d; best = el; }
    }
    return best;
  }

  /* ---------- animation state ---------- */
  let x = null, vx = 0, phase = 0, leg = 0, facing = 1, pointW = 0, lastSin = 0, pointed = null, shoulderAim = -30;
  const setPointed = el => {
    if (el === pointed) return;
    if (pointed) pointed.classList.remove('kn-point');
    pointed = el; if (el) el.classList.add('kn-point');
  };

  function frame() {
    requestAnimationFrame(frame);
    if (small.matches) return;
    const vh = innerHeight, vw = innerWidth;
    const active = start.getBoundingClientRect().top < vh * .7;
    guide.classList.toggle('on', active);
    if (!active) { x = null; setPointed(null); return; }

    const KW = guide.offsetWidth, k = KW / 140, KH = 200 * k;
    const el = pick(vh) || pointed;
    let tx = x === null ? vw * .5 : x, toward = facing;
    if (el) {
      const r = el.getBoundingClientRect();
      if (!sides.has(el)) {
        const roomR = vw - r.right - KW - 14, roomL = r.left - KW - 14;
        sides.set(el, roomR >= 0 && roomL >= 0 ? (all.filter(e => e.getClientRects().length).indexOf(el) % 2 ? 1 : -1) : (roomR >= roomL ? 1 : -1));   // both sides free: alternate, so he paces left and right
      }
      const sd = sides.get(el);
      tx = clamp(sd > 0 ? r.right + 14 : r.left - KW - 14, 6, vw - KW - 6);
      toward = (r.left + r.width / 2) > (tx + KW / 2) ? 1 : -1;
    }
    if (x === null) { x = tx < vw / 2 ? -KW - 24 : vw + 24; vx = 0; }

    const dx = tx - x;
    if (reduce) { x = tx; vx = 0; }
    else { vx += (clamp(dx * .07, -10, 10) - vx) * .25; x += vx; }
    const walking = !reduce && Math.abs(vx) > .8 && Math.abs(dx) > 3;
    facing = walking ? (vx > 0 ? 1 : -1) : toward;

    // legs + bob
    if (walking) phase += Math.abs(vx) * .085;
    const sin = Math.sin(phase);
    leg += ((walking ? sin * 27 : 0) - leg) * .35;
    if (walking && Math.sign(sin) !== lastSin && Math.abs(sin) > .05) { lastSin = Math.sign(sin); dispatchEvent(new Event('ch3:step')); }
    const bob = walking ? -Math.abs(sin) * 3 : Math.sin(performance.now() / 700) * .8;
    legB.setAttribute('transform', `translate(58 122) rotate(${(-leg).toFixed(1)})`);
    legF.setAttribute('transform', `translate(80 122) rotate(${leg.toFixed(1)})`);
    body.setAttribute('transform', `translate(0 ${bob.toFixed(1)})`);
    head.setAttribute('transform', `translate(0 ${(bob * 1.2).toFixed(1)})`);

    // sword arm: swings while walking, aims at the paragraph when he stops
    pointW += ((walking ? 0 : 1) - pointW) * .12;
    if (el && pointW > .02) {
      const r = el.getBoundingClientRect();
      const sx = facing > 0 ? x + 86 * k : x + KW - 86 * k, sy = vh - KH + 76 * k;
      const px = clamp(sx, r.left + 18, r.right - 18), py = clamp(sy, r.top + 10, r.bottom - 10);
      shoulderAim = clamp(Math.atan2(py - sy, (px - sx) * facing) * 180 / Math.PI, -88, 38);
    }
    const walkArm = 28 + Math.sin(phase + Math.PI) * 20;
    const sway = (!reduce && !walking) ? Math.sin(performance.now() / 600) * 2.2 : 0;
    const a = walkArm + (shoulderAim + sway - walkArm) * pointW;
    arm.setAttribute('transform', `translate(86 76) rotate(${a.toFixed(1)})`);

    guide.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    flipEl.style.transform = `scaleX(${facing})`;
    setPointed(!walking && pointW > .6 && el ? el : null);
  }
  requestAnimationFrame(frame);
})();
