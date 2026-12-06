/* Chapter 3 - the Middle Ages. A teammate's chapter (the user's friend): this is the script that was inline in their
   standalone page, brought in 2026-12-05 as they wrote it, minus the parts the site does itself (their TH/EN toggle,
   gold progress bar, nav theme and dots). Added for the site: the year ribbon (js/timeline-nav.js) and the hand-over
   to chapter 4 (js/next-chapter.js), both following the free scroll of this one long page.
   Their add-ons load after this: js/chapter3-gallery.js, -guide.js, -typing.js, -audio.js. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----- reveal (fade + slide + blur + zoom) ----- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .18, rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => io.observe(el));

  /* ----- stat counters ----- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = end + suf; return; }
    const t0 = performance.now(), dur = 1600;
    (function tick(now) {
      const p = clamp((now - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = v + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ----- 3.1 scribe: Latin written letter by letter ----- */
  const scribe = $('#s1 .scribe');
  const sio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    sio.unobserve(e.target);
    const txt = scribe.dataset.text, ink = scribe.querySelector('.ink');
    if (reduce) { ink.textContent = txt; scribe.classList.add('done'); return; }
    let i = 0;
    const step = () => {
      ink.textContent = txt.slice(0, ++i);
      if (i < txt.length) setTimeout(step, txt[i - 1] === ' ' ? 260 : 90 + Math.random() * 90);
      else setTimeout(() => scribe.classList.add('done'), 1200);
    };
    setTimeout(step, 700);
  }), { threshold: .6 });
  sio.observe(scribe);

  /* ----- 3.2 star field ----- */
  const stars = $('#stars'), frag = document.createDocumentFragment();
  for (let i = 0; i < 140; i++) {
    const s = document.createElement('i');
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;--s:${(Math.random() * 2 + 1).toFixed(1)}px;--d:${(Math.random() * 4 + 2).toFixed(1)}s;--dl:${(-Math.random() * 6).toFixed(1)}s`;
    frag.appendChild(s);
  }
  stars.appendChild(frag);

  /* ----- museum labels: one open at a time ----- */
  let openBtn = null;
  const closeLabel = (focusBack) => {
    if (!openBtn) return;
    $('#' + openBtn.getAttribute('aria-controls')).classList.remove('open');
    openBtn.setAttribute('aria-expanded', 'false');
    if (focusBack) openBtn.focus();
    openBtn = null;
  };
  $$('.obj').forEach(btn => btn.addEventListener('click', () => {
    const wasOpen = openBtn === btn;
    closeLabel(false);
    if (wasOpen) return;
    const lb = $('#' + btn.getAttribute('aria-controls'));
    lb.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    openBtn = btn;
  }));
  $$('.plaque .x').forEach(x => x.addEventListener('click', () => closeLabel(true)));
  addEventListener('keydown', e => { if (e.key === 'Escape') closeLabel(true); });
  document.addEventListener('click', e => {
    if (openBtn && !e.target.closest('.plaque') && !e.target.closest('.obj')) closeLabel(false);
  });

  /* ----- 3.4 lead type: press onto paper ----- */
  const sortbox = $('.sortbox');
  sortbox.addEventListener('click', () => sortbox.setAttribute('aria-pressed', sortbox.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'));

  /* ----- scroll: parallax + smoke + the scene under the middle (for the year ribbon) ----- */
  const ZMAP = { '.bignum': -320, '.coin': 90, '.rome': -140, '.cloud': -240, '#smoke .window': -160, '#smoke .puff': -60 };
  Object.entries(ZMAP).forEach(([sel, z]) => $$(sel).forEach(e => { e.dataset.z = z; }));
  /* ----- dissolve: noise-threshold mask, 0 = intact … 1 = gone ----- */
  const SVGNS = 'http://www.w3.org/2000/svg', dsvg = document.createElementNS(SVGNS, 'svg');
  dsvg.setAttribute('width', '0'); dsvg.setAttribute('height', '0'); dsvg.style.cssText = 'position:absolute;pointer-events:none';
  document.body.appendChild(dsvg);
  let dsn = 0;
  const makeDissolve = el => {
    const id = 'ds' + (++dsn), baseF = getComputedStyle(el).filter, base = baseF === 'none' ? '' : baseF;
    const f = document.createElementNS(SVGNS, 'filter');
    f.setAttribute('id', id); f.setAttribute('x', '-8%'); f.setAttribute('y', '-8%'); f.setAttribute('width', '116%'); f.setAttribute('height', '116%');
    f.setAttribute('color-interpolation-filters', 'sRGB');
    f.innerHTML = '<feGaussianBlur in="SourceGraphic" stdDeviation="0" result="b"/>' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.014 0.02" numOctaves="3" seed="' + (dsn * 7) + '" result="n"/>' +
      '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 22 0 0 0 0" result="m"/>' +
      '<feComposite in="b" in2="m" operator="in"/>';
    dsvg.appendChild(f);
    const blur = f.children[0], cm = f.children[2];
    let last = -1;
    return d => {
      d = clamp(d);
      if (Math.abs(d - last) < .004) return;
      last = d;
      if (d <= .005) { el.style.filter = base || 'none'; el.style.opacity = ''; return; }
      blur.setAttribute('stdDeviation', (d * 2.5).toFixed(2));
      cm.setAttribute('values', '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 22 0 0 0 ' + (-22 * (.27 + d * .52)).toFixed(2));
      el.style.filter = 'url(#' + id + ') ' + base;
      el.style.opacity = d > .88 ? (1 - (d - .88) / .12).toFixed(3) : '';
    };
  };
  const heroNotes = $$('#top .note').map(makeDissolve);
  const heroKnight = $('#top .knight'), heroBow = $('#top .bow'), heroArrow = $('#top .bow .arrow');
  const layers = $$('.pl[data-speed]'), heroTitle = $('#heroTitle'), smoke = $('#smoke');
  const secs = $$('.ch3 section[id], .ch3 header[id]');
  let ticking = false, curScene = -1;
  function frame() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    if (!reduce) {
      layers.forEach(el => {
        const host = el.parentElement, r = host.getBoundingClientRect();
        if (r.bottom < -vh * .5 || r.top > vh * 1.5) return;
        const off = (r.top + r.height / 2) - vh / 2;
        const z = parseFloat(el.dataset.z || 0);
        el.style.translate = `calc(var(--mxp,0) * ${(-z * .14).toFixed(1)}px) ${(-off * parseFloat(el.dataset.speed)).toFixed(1)}px ${z}px`;
      });
      const p = clamp(y / (vh * .8));
      heroTitle.style.transform = `translate3d(0,${-p * vh * .35}px,0) scale(${1 - p * .12})`;
      heroTitle.style.opacity = 1 - p;
      // horse grows as you scroll; arrow leaves the bow for the bottom-left corner
      const q = clamp(y / (vh * .95)), ease = 1 - Math.pow(1 - q, 2.2);
      heroKnight.style.scale = (1 + ease * .75).toFixed(3);
      // the bow stays put; the arrow is released and flies to the bottom-left corner
      const th = 14 * Math.PI / 180, bowR = heroBow.getBoundingClientRect();
      const sx = bowR.left + bowR.width * .5, sy = bowR.top + bowR.height * .49;
      const arrowLen = heroArrow.offsetWidth || 250;
      const tx = innerWidth * .04 + arrowLen / 2, ty = vh * .9;
      const f = clamp((q - .06) / .78), e2 = 1 - Math.pow(1 - f, 2.4);
      const ddx = (tx - sx) * e2, ddy = (ty - sy) * e2 - Math.sin(Math.PI * e2) * vh * .1;
      const world = 37.9 + (Math.atan2(-(ty - sy), -(tx - sx)) * 180 / Math.PI - 37.9) * Math.min(1, e2 * 1.6);
      heroArrow.style.setProperty('--ax', (ddx * Math.cos(th) + ddy * Math.sin(th)).toFixed(1) + 'px');
      heroArrow.style.setProperty('--ay', (-ddx * Math.sin(th) + ddy * Math.cos(th)).toFixed(1) + 'px');
      heroArrow.style.setProperty('--ar', (world - 14).toFixed(2) + 'deg');
      heroArrow.style.setProperty('--as', (1 - e2 * .1).toFixed(3));
      heroNotes.forEach(fn => fn((q - .12) / .6));
    }
    // smoke thickens as the section scrolls through
    const sr = smoke.getBoundingClientRect();
    smoke.style.setProperty('--s', clamp((vh - sr.top) / (sr.height + vh * .2)).toFixed(3));
    // the scene under the middle of the screen (their nav-theme/dots rule) moves the year ribbon
    let cur = 0;
    secs.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top <= vh * .45 && r.bottom > vh * .45) cur = i; });
    if (atBottom()) cur = secs.length - 1;
    if (cur !== curScene) { curScene = cur; if (window.TimelineNav) TimelineNav.setActive(cur); }
    // close an open label once its object's scene has left the screen
    if (openBtn) { const r = openBtn.closest('section').getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) closeLabel(false); }
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);

  /* ----- hero: candle light follows the cursor ----- */
  (() => {
    const hero = $('#top'); if (!hero) return;
    const em = $('#embers');
    for (let i = 0; i < 22; i++) {
      const e = document.createElement('i');
      e.style.cssText = `left:${(Math.random()*100).toFixed(1)}%;--s:${(2+Math.random()*3).toFixed(1)}px;--d:${(7+Math.random()*8).toFixed(1)}s;--w:-${(Math.random()*12).toFixed(1)}s;--dx:${(Math.random()*160-80).toFixed(0)}px`;
      em.appendChild(e);
    }
    if (reduce) return;
    // ---------- distinct 3-layer artwork for every scene (far / mid / near) ----------
    const rects = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
    const lancet = (x, w, h, base) => `M${x} ${base}V${base - h + w}Q${x} ${base - h} ${x + w / 2} ${base - h - w * .6}Q${x + w} ${base - h} ${x + w} ${base - h + w}V${base}z`;
    const svg = (inner) => `<svg class="bgl" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`;
    // ---------- layered scenery: 6-8 stacked layers per scene, far -> near, with haze between them ----------
    const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
    let gid = 0;
    // rolling hills (smooth) or jagged peaks, filled to the bottom
    const ridge = (seed, y, amp, fill, kind = 'hill', op = 1) => {
      const r = seeded(seed * 977 + 13); let d = 'M-50 900V' + y.toFixed(0);
      if (kind === 'peak') { for (let x = -50, up = 0; x <= 1650; x += 70 + r() * 70, up ^= 1) d += `L${x.toFixed(0)} ${(y - (up ? amp * (.4 + r() * .6) : r() * amp * .3)).toFixed(0)}`; }
      else { const f1 = 120 + r() * 160, f2 = 55 + r() * 60, ph = r() * 6; for (let x = -50; x <= 1650; x += 25) d += `L${x} ${(y - amp * (.5 + .32 * Math.sin(x / f1 + ph) + .18 * Math.sin(x / f2 + ph * 2))).toFixed(0)}`; }
      return svg(`<path d="${d}V900z" fill="${fill}" opacity="${op}"/>`);
    };
    // horizontal band of haze that fades in and out
    const fog = (y, h, col, op) => { const id = 'fg' + (++gid); return svg(`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset=".5" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><rect x="-100" y="${y}" width="1800" height="${h}" fill="url(#${id})"/>`); };
    // specks floating closest to the viewer (dust, sparks, ash)
    const motes = (seed, n, col, big = 4) => { const r = seeded(seed * 311 + 7); return svg(`<g fill="${col}">${rects(n, () => `<circle cx="${(r() * 1600).toFixed(0)}" cy="${(r() * 900).toFixed(0)}" r="${(1.2 + r() * big).toFixed(1)}" opacity="${(.25 + r() * .5).toFixed(2)}"/>`)}</g>`); };
    // bare tree silhouettes framing the sides
    const branch = (x, y, len, ang, w, d, out, r) => {
      if (d === 0 || len < 8) return;
      const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      out.push(`<path d="M${x.toFixed(0)} ${y.toFixed(0)}L${x2.toFixed(0)} ${y2.toFixed(0)}" stroke-width="${w.toFixed(1)}"/>`);
      for (let i = 0; i < 2; i++) branch(x2, y2, len * (.68 + r() * .12), ang + (i ? 1 : -1) * (.3 + r() * .4), w * .7, d - 1, out, r);
    };
    const trees = (seed, col, ...xs) => { const r = seeded(seed * 53 + 5), out = []; xs.forEach(([x, len]) => branch(x, 920, len, -Math.PI / 2 + (r() - .5) * .25, 30, 6, out, r)); return svg(`<g stroke="${col}" fill="none" stroke-linecap="round">${out.join('')}</g>`); };
    const ART = {
      // 3.1 monastery · c. 700 — real photo far back, mist, bare trees, grass, drifting dust
      s1: [
        '<img class="bgl bgl-photo" src="assets/img/chapter3/monkwearmouth.webp" alt="" loading="lazy" decoding="async">',
        fog(470, 420, '#e0b070', .16),
        ridge(1, 800, 50, '#1a110a', 'hill', .6),
        trees(1, '#0b0806', [70, 210], [1530, 190]),
        fog(690, 220, '#c89a5a', .14),
        ridge(2, 860, 36, '#0a0705'),
        motes(1, 46, '#ffd9a0', 3.5)
      ],
      // 3.2 night · 1386 — distant peaks, spires, cathedral, haze, arches, drifting specks
      s2: [
        ridge(3, 640, 170, '#3a3350', 'peak'),
        svg(`<g fill="#2a2536"><path d="M180 760V460l40-120 40 120v300zM1300 760V500l36-110 36 110v260z"/><path d="M0 760h1600v140H0z"/></g>`),
        fog(540, 320, '#6a5c88', .24),
        svg(`<g fill="#1f1b28"><rect x="260" y="360" width="1080" height="540"/><path d="M260 360l130-170 130 170zM1080 360l130-170 130 170z"/></g><g fill="#f0b24a" opacity=".55">${rects(7, i => `<path d="${lancet(330 + i * 140, 52, 190, 640)}"/>`)}</g><circle cx="800" cy="440" r="70" fill="none" stroke="#6a5c78" stroke-width="10"/>`),
        ridge(4, 810, 40, '#17131f'),
        fog(690, 220, '#40365a', .22),
        svg(`<g fill="#0c0a10"><path d="M0 900V420l60-120 60 120v480zM1480 900V420l60-120 60 120v480z"/><path d="M120 560Q260 470 330 600v300H120zM1480 560Q1340 470 1270 600v300h210z"/></g>`),
        motes(2, 36, '#cfd6ff', 3)
      ],
      // 3.3 Mainz · the engraved view of the city, kept clear, with a few drifting sparks in front
      s3: [
        '<img class="bgl bgl-strip" src="assets/img/chapter3/mainz-1633.webp" alt="" loading="lazy" decoding="async">',
        motes(3, 18, '#ffb85a', 3)
      ],
      // 3.4 Europe · 1500 — real woodcut far back, steeples, haze, stacked books, gold dust
      s4: [
        '<img class="bgl bgl-photo" src="assets/img/chapter3/nuremberg-1493.webp" alt="" loading="lazy" decoding="async">',
        fog(500, 400, '#d9a93f', .12),
        svg(`<g fill="#241810"><path d="M0 900V680h120V560l40-90 40 90v120h140V620h120V900z"/><path d="M520 900V640h100V520l38-100 38 100v120h120V560h120V900z"/><path d="M1060 900V620h120V500l40-96 40 96v120h140V660h200V900z"/></g>`),
        fog(640, 260, '#b07a3a', .16),
        svg(`<g fill="#0e0a07"><path d="M0 900V760l320-34 40 174z"/><path d="M1600 900V740l-340-30-34 190z"/></g><g fill="#3a281a">${rects(6, i => `<rect x="${60 + i * 40}" y="${780 - i * 4}" width="34" height="${110 + i * 4}" rx="3"/>`)}</g>`),
        motes(4, 44, '#ffd36a', 3.5)
      ],
      // smoke · toward the industrial age — far hills, factories, thickening haze, ash
      smoke: [
        ridge(6, 690, 70, '#3d3126'),
        svg(`<path fill="#33291f" d="M0 720C260 650 520 700 800 660S1300 640 1600 700V900H0z"/>`),
        fog(380, 520, '#7a6a58', .3),
        svg(`<g fill="#241b14">${rects(6, i => `<rect x="${140 + i * 260}" y="${360 + (i % 3) * 70}" width="${52 + (i % 2) * 18}" height="600"/><rect x="${128 + i * 260}" y="${350 + (i % 3) * 70}" width="${76 + (i % 2) * 18}" height="22"/>`)}</g>`),
        fog(600, 300, '#5a4c3e', .32),
        svg(`<g fill="#0b0806"><rect x="0" y="780" width="1600" height="120"/>${rects(10, i => `<rect x="${i * 170}" y="${740 + (i % 3) * 14}" width="130" height="80"/>`)}</g>`),
        motes(5, 52, '#d8cbb8', 3)
      ]
    };
    const scenes = $$('.scene, #smoke'), depths = $$('.depth'), frames = $$('.pframe');
    const depthOf = (i, n) => .06 + (n > 1 ? i / (n - 1) : 0) * .9;   // far .06 ... nearest .96
    scenes.forEach(sc => {
      const art = ART[sc.id]; if (!art) return;
      const st = document.createElement('div');
      st.className = 'bgstack'; st.setAttribute('aria-hidden', 'true');
      st.innerHTML = art.join('');
      const ls = st.querySelectorAll('.bgl');
      ls.forEach((l, i) => { l.dataset.d = depthOf(i, ls.length).toFixed(3); });
      sc.insertBefore(st, sc.firstChild);
    });
    const disF = frames.map(makeDissolve);
    const small = matchMedia('(max-width:700px)');
    const p0 = r => (r.top + r.height / 2 - innerHeight / 2) / (innerHeight / 2 + r.height / 2);
    const prog = r => clamp((r.top + r.height / 2 - innerHeight / 2) / (innerHeight / 2 + r.height / 2), -1, 1);
    const sceneFx = (mx, my) => {
      const vw = innerWidth, vh = innerHeight, k = small.matches ? .5 : 1;
      scenes.forEach(sc => {
        const r = sc.getBoundingClientRect();
        if (r.bottom < -vh * .3 || r.top > vh * 1.3) return;
        sc.style.setProperty('--lx', (mx * vw - r.left).toFixed(0) + 'px');
        sc.style.setProperty('--ly', (my * vh - r.top).toFixed(0) + 'px');
        const stars = sc.querySelector('.stars');
        if (stars) stars.style.translate = `${(-(mx - .5) * 40).toFixed(1)}px ${(-p0(r) * vh * .08).toFixed(1)}px -420px`;
        // parallax 3D: layers drift at different rates, fan apart in depth when the scene changes
        const p = prog(r);
        sc.querySelectorAll('.bgl').forEach(l => {
          const d = parseFloat(l.dataset.d);
          const y = -p * vh * (.08 + d * .5) * k - p * Math.abs(p) * vh * d * .3 * k;
          const x = -(mx - .5) * d * 120 * (small.matches ? 0 : 1);
          const z = -(1 - d) * 440 * k - p * (d * 360) * k - Math.abs(p) * (1 - d) * 120 * k;
          l.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px ${z.toFixed(1)}px`;
        });
      });
      depths.forEach(d => {
        const r = d.closest('section').getBoundingClientRect();
        if (r.bottom < -vh * .3 || r.top > vh * 1.3) return;
        const p = prog(r);
        d.style.scale = (p > 0 ? 1 - .1 * k * p : 1 + .12 * k * -p).toFixed(4);
        d.style.opacity = (1 - clamp((Math.abs(p) - .55) / .45) * .9).toFixed(3);
      });
      frames.forEach((f, i) => {
        const r = f.getBoundingClientRect();
        if (r.bottom < -vh * .3 || r.top > vh * 1.3) return;
        const p = prog(r), base = parseFloat(f.dataset.r || 0);
        f.style.rotate = (base + p * 4).toFixed(2) + 'deg';
        f.style.scale = (1 - Math.abs(p) * .06).toFixed(4);
        // Phones stack a collage's pieces one under another, so each piece timed on its own never let them all be
        // whole at once: there the pieces dissolve and come together as one, timed on the whole collage.
        const set = small.matches && f.closest('.collage');
        disF[i]((Math.abs(set ? prog(set.getBoundingClientRect()) : p) - .35) / .55);
        const own = !f.parentElement.classList.contains('pl');
        f.style.translate = `${own ? ((mx - .5) * (small.matches ? 0 : 14)).toFixed(1) : 0}px ${own ? (p * 16 + (my - .5) * 8).toFixed(1) : 0}px ${(110 * k).toFixed(0)}px`;
      });
    };

    // ---------- light exists only while the mouse is moving it (no idle / centre glow) ----------
    const root = document.documentElement;
    let tx = .5, ty = .55, cx = tx, cy = ty, act = 0, actT = 0, vig = 0;
    const move = e => {
      tx = clamp(e.clientX / innerWidth); ty = clamp(e.clientY / innerHeight);
      if (act < .02) { cx = tx; cy = ty; }
      actT = 1;
    };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', move, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { actT = 0; });
    const tick = () => {
      requestAnimationFrame(tick);
      cx += (tx - cx) * .12; cy += (ty - cy) * .12;
      act += (actT - act) * .06;
      const pos = [(cx * 100).toFixed(2) + '%', (cy * 100).toFixed(2) + '%'];
      root.style.setProperty('--gx', pos[0]); root.style.setProperty('--gy', pos[1]);
      root.style.setProperty('--act', act.toFixed(3));
      root.style.setProperty('--mxp', ((cx - .5) * 2 * act).toFixed(3));
      hero.style.setProperty('--mx', pos[0]); hero.style.setProperty('--my', pos[1]);
      hero.style.setProperty('--px', ((cx - .5) * 2 * act).toFixed(3));
      hero.style.setProperty('--py', ((cy - .5) * 2 * act).toFixed(3));
      const inHero = hero.getBoundingClientRect().bottom > innerHeight * .5;
      const target = inHero ? 0 : .6;   // every scene is dark (their light-nav case never comes up)
      vig += (target - vig) * .08;
      root.style.setProperty('--vig', vig.toFixed(3));
      sceneFx(cx, cy);
    };
    requestAnimationFrame(tick);
  })();

  /* ----- the site's year ribbon (js/timeline-nav.js), on a page that scrolls freely ----- */
  // One stop per scene, as their dots had: the hero, 3.1-3.4, the smoke. The last stop is the very bottom of the page,
  // where the next-chapter sign comes up. Dragging the ribbon scrolls the page through the stops; letting go glides to
  // the nearest one.
  function atBottom() {
    return innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  }
  const stopTop = (i) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (i <= 0) return 0;
    if (i >= secs.length - 1) return max;
    return Math.min(max, secs[i].getBoundingClientRect().top + scrollY);
  };
  if (window.TimelineNav) {
    TimelineNav.mount({
      years: ['700', '700', '1386', '1450', '1500', '1500'],
      scrub: (f) => {
        const pos = f * (secs.length - 1), i = Math.min(secs.length - 2, Math.floor(pos));
        const y = stopTop(i) + (stopTop(i + 1) - stopTop(i)) * (pos - i);
        window.scrollTo({ top: y, behavior: 'instant' });
      },
      jump: (i) => { window.scrollTo({ top: stopTop(i), behavior: 'smooth' }); },
    });
  }

  /* ----- the hand-over to chapter 4 (js/next-chapter.js): the sign comes up at the bottom of the page ----- */
  if (window.NextChapter) NextChapter.mount({ from: 3, atEnd: atBottom });

  frame();
})();
