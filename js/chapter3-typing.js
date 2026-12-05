/* Chapter 3 — story text types itself out as the viewer scrolls DOWN.
   Typing is driven by scroll position, not by time: scroll down and the letters keep appearing,
   stop scrolling and they stop. Progress never retracts when scrolling back up.
   Layout never jumps (the untyped remainder stays in the flow as invisible text).
   Fires 'ch3:type' per batch of letters so the audio module can play key ticks. */
(() => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* ===== tweak by feel ===== */
  const START = 0.88;        // typing starts when the text's top passes this fraction of the viewport height (0 = top, 1 = bottom)
  const BODY_SPAN = 0.30;    // scroll distance (in viewport heights) over which a paragraph finishes
  const HEAD_SPAN = 0.16;    // same, for headings (shorter, so they type fast)

  const $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  const graphemes = str => {
    if (seg) return [...seg.segment(str)].map(x => x.segment);
    const out = [];                                           // fallback: glue combining marks to their base
    for (const ch of str) { if (out.length && /\p{M}/u.test(ch)) out[out.length - 1] += ch; else out.push(ch); }
    return out;
  };

  /* ---------- style ---------- */
  const st = document.createElement('style');
  st.textContent = '.tw-rest{visibility:hidden}' +
    '.tw-caret{position:relative;display:inline;width:0}' +
    '.tw-caret::after{content:"";position:absolute;left:1px;top:.18em;bottom:-.12em;width:2px;background:currentColor;opacity:.85;animation:twb .9s steps(1) infinite}' +
    '@keyframes twb{50%{opacity:0}}';
  document.head.appendChild(st);

  /* ---------- prepare targets (visible language only; the hero teaser stays as-is, it fades out on scroll) ---------- */
  const targets = $$('p[data-lang], h2 > span[data-lang]').filter(el =>
    !el.closest('.plaque, .scribe, #top') && el.getClientRects().length > 0);

  const prep = el => {
    const nodes = [];
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const tns = []; while (w.nextNode()) tns.push(w.currentNode);
    tns.forEach(tn => {
      const full = tn.data;
      if (!full.trim()) return;
      const units = graphemes(full), offs = [0];
      units.forEach(u => offs.push(offs[offs.length - 1] + u.length));
      const rest = document.createElement('span'); rest.className = 'tw-rest'; rest.textContent = full;
      tn.data = ''; tn.after(rest);
      nodes.push({ tn, rest, full, offs, n: units.length, shown: 0 });
    });
    return { el, nodes, total: nodes.reduce((a, n) => a + n.n, 0), shown: 0, done: false, span: el.closest('h2') ? HEAD_SPAN : BODY_SPAN };
  };
  const items = targets.map(prep).filter(t => t.total > 0);
  const caret = document.createElement('span'); caret.className = 'tw-caret'; caret.setAttribute('aria-hidden', 'true');

  const finish = t => {
    if (t.done) return; t.done = true;
    t.nodes.forEach(n => { n.tn.data = n.full; n.rest.remove(); });
    if (caret.parentNode && t.el.contains(caret)) caret.remove();
  };

  // show the first g letters of item t (never fewer than already shown)
  function show(t, g) {
    g = Math.min(t.total, Math.max(g, t.shown));
    if (g === t.shown) return false;
    t.shown = g;
    let left = g, cur = null;
    for (const n of t.nodes) {
      const k = Math.min(n.n, left); left -= k;
      if (k !== n.shown) {
        n.shown = k;
        n.tn.data = n.full.slice(0, n.offs[k]);
        n.rest.textContent = n.full.slice(n.offs[k]);
      }
      if (k > 0 && k < n.n) cur = n;
      else if (k === n.n && !cur && left === 0 && g < t.total) cur = n;
    }
    if (g >= t.total) finish(t);
    else if (cur) cur.tn.after(caret);
    return true;
  }

  /* ---------- scroll-driven progress ---------- */
  let ticking = false, lastY = scrollY, prevCount = 0;
  function update() {
    ticking = false;
    const vh = innerHeight, y = scrollY;
    const down = y >= lastY; lastY = y;
    let typed = 0;
    for (const t of items) {
      if (t.done) continue;
      const r = t.el.getBoundingClientRect();
      if (r.top > vh) continue;                                       // not reached yet
      // 0 when the text's top is at START, 1 once it has travelled `span` viewport heights up
      const f = r.bottom < 0 ? 1 : clamp((vh * START - r.top) / (vh * t.span));
      const before = t.shown;
      // only advance while scrolling down; scrolling up never un-types or re-types
      if (down || f >= 1) show(t, Math.round(f * t.total));
      typed += t.shown - before;
    }
    if (typed > 0) {
      prevCount += typed;
      if (prevCount >= 2) { prevCount = 0; dispatchEvent(new Event('ch3:type')); }
    }
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  update();

  // switching language: the new language is shown in full, and nothing half-typed is left behind
  const lang = document.getElementById('lang');
  if (lang) lang.addEventListener('click', () => items.forEach(finish));
})();
