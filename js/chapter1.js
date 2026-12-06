// Chapter 1 (2026-12-05 redesign, built as output/ch1-redesign2; see css/chapter1.css for the page list). One wheel round, one swipe or one
// arrow key = one beat, the way chapter 4 pages. Each page fades in on the same stage, whose sky colour is the
// hour of the day. Text comes from assets/data/chapter1.json unchanged (1.4 is split by its lines over two
// pages; a tag's lines are name / year / facts). Shared pieces used as they are: js/timeline-nav.js (the year
// ribbon), js/next-chapter.js (the hand-over to chapter 2), js/chapter-audio.js + js/audio-settings.js.
(() => {
    'use strict';

    const root = document.getElementById('c1n');
    const body = document.body;
    const $ = (s, el = document) => el.querySelector(s);
    const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

    // the last beat of each page (pages 0-6)
    const BEATS = [0, 3, 2, 2, 1, 1, 3];
    const LIGHT_PAGES = [2, 3];
    const TAG_AT = { 3: { 1: 'habilis', 2: 'erectus' }, 4: { 1: 'stone' }, 5: { 1: 'fire' } };
    const ROUND_GAP_MS = 250;      // a pause this long starts a new wheel round (as in js/chapter4.js)
    const BEAT_HOLD_MS = 650;      // rounds that start sooner than this after a beat are swallowed
    const PAGE_HOLD_MS = 950;      // ... and after a page change
    // one ribbon stop per page that shows it (2-5), so its bar steps down a third of the screen at a time
    const RIBBON = [{ page: 2, beat: 1 }, { page: 3, beat: 0 }, { page: 4, beat: 0 }, { page: 5, beat: 0 }];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const state = { page: 0, beat: 0, lockUntil: 0 };
    const pages = $$('.c1n-p');
    const tags = {
        habilis: { el: $('#c1n-tag-habilis'), page: 3 },
        erectus: { el: $('#c1n-tag-erectus'), page: 3 },
        stone: { el: $('#c1n-tag-stone'), page: 4 },
        fire: { el: $('#c1n-tag-fire'), page: 5 },
    };
    let shownTag = null;

    // ------------------------------------------------------------------ text
    function splitWords(el, text) {
        el.textContent = '';
        const seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter('th', { granularity: 'word' }) : null;
        const parts = seg ? Array.from(seg.segment(text), (s) => s.segment) : text.split(/(\s+)/);
        let i = 0;
        parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { el.appendChild(document.createTextNode(p)); return; }
            const w = document.createElement('span');
            w.className = 'c1n-word';
            w.style.setProperty('--i', i++);
            w.textContent = p;
            el.appendChild(w);
        });
    }

    function fillTag(el, text) {
        const lines = String(text || '').split('\n');
        el.innerHTML = '<b class="c1n-tag-name"></b>'
            + '<span class="c1n-tag-year"></span><p class="c1n-tag-body"></p>';
        $('.c1n-tag-name', el).textContent = lines[0] || '';
        $('.c1n-tag-year', el).textContent = lines[1] || '';
        $('.c1n-tag-body', el).textContent = lines.slice(2).join('\n');
    }

    function applyText(data) {
        const sc = (id) => data.scenes.find((s) => s.scene_id === id) || { main_text: { th: '' }, additional_info: [] };
        const asText = (v) => (Array.isArray(v) ? v.join('\n') : String(v || ''));
        const s1 = sc('1.1').main_text.th;
        const l1 = Array.isArray(s1) ? s1 : String(s1).split('\n');
        $$('.c1n-open-lines .c1n-line').forEach((p, i) => splitWords(p, l1[i] || ''));
        $('#c1n-text-2').textContent = asText(sc('1.2').main_text.th);
        const s3 = sc('1.3');
        $('#c1n-text-3').textContent = asText(s3.main_text.th);
        fillTag(tags.habilis.el, s3.additional_info[0] && s3.additional_info[0].text.th);
        fillTag(tags.erectus.el, s3.additional_info[1] && s3.additional_info[1].text.th);
        const s4 = sc('1.4');
        const l4 = asText(s4.main_text.th).split('\n');
        $('#c1n-text-4').textContent = l4.slice(0, 2).join('\n');
        $('#c1n-text-5').textContent = l4.slice(2).join('\n');
        fillTag(tags.stone.el, s4.additional_info[0] && s4.additional_info[0].text.th);
        fillTag(tags.fire.el, s4.additional_info[1] && s4.additional_info[1].text.th);
        const l5 = asText(sc('1.5').main_text.th).split('\n');
        $$('.c1n-end-lines .c1n-line').forEach((p, i) => splitWords(p, l5[i] || ''));
    }

    // ------------------------------------------------------------------ tags (one at a time): a label that pops up
    // just above the thing it names, with a small pointer down to it (a click on a figure opens that figure's label
    // over its own head). If there is no room above, it goes to the nearest clear spot, without the pointer.
    const rel = (el, x0, y0, x1, y1) => {
        const r = el.getBoundingClientRect();
        return { left: r.left + r.width * x0, top: r.top + r.height * y0, right: r.left + r.width * x1, bottom: r.top + r.height * y1 };
    };
    // where each label points (the top of its subject), and the box of the subject itself
    const ANCHORS = {
        habilis: () => ({ at: rel($('#c1n-figs'), 0.27, 0.05, 0.27, 0.05), own: rel($('#c1n-figs'), 0.02, 0.03, 0.53, 0.97) }),
        erectus: () => ({ at: rel($('#c1n-figs'), 0.78, 0.06, 0.78, 0.06), own: rel($('#c1n-figs'), 0.536, 0.05, 0.98, 0.96) }),
        // above the whole knapping group (the hammer is over the core), pointing down at the core
        stone: () => ({ at: rel($('#c1n-knap'), 0.44, 0.02, 0.44, 0.02), own: rel($('#c1n-knap'), 0.0, 0.0, 1.0, 1.0) }),
        fire: () => ({ at: rel($('#c1n-fire'), 0.5, 0, 0.5, 0), own: rel($('#c1n-fire'), 0, 0, 1, 1) }),
    };

    function overlap(a, b) {
        const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        return w > 0 && h > 0 ? w * h : 0;
    }

    function navH() {
        const n = $('.navbar');
        return n ? n.getBoundingClientRect().bottom : 60;
    }

    // the year ribbon's pieces on screen (its paper and its bar), so a label keeps clear of them
    function railRects() {
        const rail = $('.year-rail');
        if (!rail || getComputedStyle(rail).display === 'none') return [];
        return Array.from(rail.querySelectorAll('*'))
            .map((e) => e.getBoundingClientRect())
            .filter((r) => r.width > 0 && r.height > 0 && r.left < innerWidth);
    }

    function placeTag(name) {
        const t = tags[name];
        const el = t.el;
        const { at, own } = ANCHORS[name]();
        const ax = at.left, ay = at.top;
        const W = innerWidth, H = innerHeight;
        // never over the page's words, the moon or the ribbon
        const avoid = $$('.c1n-block', pages[t.page]).map((b) => b.getBoundingClientRect());
        if (t.page === 4 || t.page === 5) avoid.push($('.c1n-moon').getBoundingClientRect());
        const pad = 10;
        const grow = (r) => ({ left: r.left - pad, top: r.top - pad, right: r.right + pad, bottom: r.bottom + pad });
        const hard = avoid.map(grow).concat(railRects().map(grow));
        const xMin = 16;
        const yMin = navH() + 12;
        const hits = (r, extra) => hard.reduce((sum, q) => sum + overlap(r, q), 0) + (extra ? overlap(r, extra) : 0);
        const GAP = 16;                                        // the pointer's room between label and subject
        let best = null;
        // 1 · right above the subject, centred on it; slid sideways a little at a time until clear. A label too
        //     tall for the room over its subject (a short window) is tried wider, so shorter, before giving up.
        el.style.width = '';
        const baseW = el.offsetWidth;
        //     On a phone (a full-width label) it is also tried narrower, to clear the ribbon's paper at the side.
        for (const k of [1, 1.3, 1.6, 2, 0.8, 0.7]) {
            const w = Math.min(Math.round(baseW * k), W - 32, 640);
            if (k > 1 && w <= baseW) continue;
            el.style.width = k === 1 ? '' : w + 'px';
            const tw = el.offsetWidth, th = el.offsetHeight;
            const xMax = Math.max(xMin, W - 16 - tw);
            const yAbove = Math.round(ay - GAP - th);
            if (yAbove < yMin) continue;
            for (const dx of [0, -0.1, 0.1, -0.2, 0.2, -0.3, 0.3, -0.4, 0.4]) {
                const x = Math.max(xMin, Math.min(xMax, ax - tw / 2 + dx * tw));
                if (ax < x + 18 || ax > x + tw - 18) continue;  // the pointer must still sit on the label
                const r = { left: x, top: yAbove, right: x + tw, bottom: yAbove + th };
                if (!hits(r)) { best = { x, y: yAbove, above: true }; break; }
            }
            if (best) break;
        }
        // 2 · otherwise the nearest spot clear of everything, the subject included (no pointer)
        if (!best) {
            el.style.width = '';
            const tw = el.offsetWidth, th = el.offsetHeight;
            const xMax = Math.max(xMin, W - 16 - tw), yMax = Math.max(yMin, H - 12 - th);
            const box = (x, y) => ({ left: x, top: y, right: x + tw, bottom: y + th });
            const ownG = grow(own);
            const nx = 28, ny = 24;
            for (let i = 0; i <= nx; i++) {
                for (let j = 0; j <= ny; j++) {
                    const x = xMin + (xMax - xMin) * (i / nx);
                    const y = yMin + (yMax - yMin) * (j / ny);
                    const r = box(x, y);
                    const hit = hits(r, ownG);
                    const d = Math.hypot(Math.max(r.left - ax, 0, ax - r.right), Math.max(r.top - ay, 0, ay - r.bottom));
                    const score = (hit > 0 ? 1e7 + hit : 0) + d;
                    if (!best || score < best.score) best = { x, y, score, above: false };
                }
            }
        }
        el.style.left = Math.round(best.x) + 'px';
        el.style.top = Math.round(best.y) + 'px';
        el.classList.toggle('is-above', best.above);
        const tw = el.offsetWidth;
        el.style.setProperty('--tip', Math.round(Math.max(18, Math.min(tw - 18, ax - best.x))) + 'px');
        // the open label then follows its subject (the camera still moving, the pointer's parallax)
        t.anchor0 = { x: ax, y: ay };
        el.style.translate = '';
        if (!followRaf) followRaf = requestAnimationFrame(followTag);
    }

    let followRaf = 0;
    function followTag() {
        followRaf = 0;
        if (!shownTag) return;
        const t = tags[shownTag];
        if (!t.anchor0) return;
        const { at } = ANCHORS[shownTag]();
        const dx = at.left - t.anchor0.x, dy = at.top - t.anchor0.y;
        if (Math.abs(dx) > 40 || Math.abs(dy) > 40) { placeTag(shownTag); return; }   // moved a lot: place it again
        t.el.style.translate = Math.round(dx) + 'px ' + Math.round(dy) + 'px';
        followRaf = requestAnimationFrame(followTag);
    }

    function showTag(name) {
        if (shownTag === name) { if (name) placeTag(name); return; }
        if (shownTag) tags[shownTag].el.classList.remove('is-shown');
        shownTag = name;
        if (!name) return;
        placeTag(name);
        tags[name].el.classList.add('is-shown');
        play('tag', { delay: 180 });
    }

    // ------------------------------------------------------------------ the knapping (page 4)
    const knap = $('#c1n-knap');
    const hammer = $('.c1n-knap-hammer', knap);
    const core = $('#c1n-knap-core');
    const flakes = $$('.c1n-knap-flake', knap);
    const chips = $('.c1n-chips', knap);
    let knapTimer = 0;
    let struck = 0;

    function landFlakes(n) {
        flakes.forEach((f, i) => f.classList.toggle('is-landed', i < n));
        struck = n;
    }

    function chipBurst() {
        for (let i = 0; i < 9; i++) {
            const c = document.createElement('i');
            c.className = 'c1n-chip';
            const s = 2 + Math.random() * 5;
            c.style.setProperty('--cs', s.toFixed(1) + 'px');
            chips.appendChild(c);
            const a = -Math.PI * (0.15 + Math.random() * 0.75);
            const r = 20 + Math.random() * 60;
            const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
            c.animate([
                { opacity: 1, transform: 'translate(0,0) rotate(0deg)' },
                { opacity: 1, transform: `translate(${dx}px, ${dy}px) rotate(${Math.random() * 360}deg)`, offset: 0.45 },
                { opacity: 0, transform: `translate(${dx * 1.4}px, ${dy + 70}px) rotate(${Math.random() * 720}deg)` },
            ], { duration: 650 + Math.random() * 300, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => c.remove();
        }
    }

    // a flake leaves the core's edge, arcs up and lands where its .is-landed rule puts it
    function flyFlake(i) {
        const f = flakes[i];
        f.classList.add('is-landed');
        const cs = getComputedStyle(f);
        f.animate([
            { left: '44%', top: '46%', opacity: 0, transform: 'rotate(0deg)' },
            { opacity: 1, offset: 0.15 },
            { left: i ? '70%' : '18%', top: '18%', offset: 0.45 },
            { left: cs.left, top: cs.top, transform: cs.transform, opacity: 1 },
        ], { duration: 720, easing: 'cubic-bezier(.25,.6,.35,1)' });
    }

    function strike() {
        if (state.page !== 4) return;
        const dur = 1150;
        hammer.animate([
            { transform: 'rotate(-12deg)' },
            { transform: 'translate(6%, -18%) rotate(-30deg)', offset: 0.55, easing: 'cubic-bezier(.7,0,1,.6)' },
            { transform: 'translate(-20%, 80%) rotate(-3deg)', offset: 0.76 },
            { transform: 'translate(-15%, 66%) rotate(-7deg)', offset: 0.84 },
            { transform: 'rotate(-12deg)' },
        ], { duration: dur, easing: 'ease-in-out' });
        setTimeout(() => {
            if (state.page !== 4) return;
            core.animate([{ transform: 'none' }, { transform: 'translate(-1%, 1.2%)' }, { transform: 'none' }], { duration: 160 });
            chipBurst();
            if (struck < flakes.length) { flyFlake(struck); struck++; }
            play('knap', { volume: 0.8 + Math.random() * 0.2 });
        }, dur * 0.76);
        knapTimer = setTimeout(strike, 2300);
    }

    function knapStart(fromBehind) {
        if (knapTimer) return;
        landFlakes(fromBehind ? flakes.length : 0);
        if (reduced) { landFlakes(flakes.length); return; }
        knapTimer = setTimeout(strike, 1100);
    }

    function knapStop() {
        clearTimeout(knapTimer);
        knapTimer = 0;
    }

    // ------------------------------------------------------------------ the figures: hover and click by their pixels
    const figs = $('#c1n-figs');
    const figImgs = { habilis: $('#c1n-fig-habilis'), erectus: $('#c1n-fig-erectus') };
    const alpha = {};
    Object.entries(figImgs).forEach(([k, img]) => {
        const read = () => {
            try {
                const c = document.createElement('canvas');
                c.width = 235; c.height = 149;            // a quarter of 940 x 594 is plenty to pick by
                const g = c.getContext('2d', { willReadFrequently: true });
                g.drawImage(img, 0, 0, c.width, c.height);
                alpha[k] = { g, w: c.width, h: c.height };
            } catch (err) { alpha[k] = null; }
        };
        if (img.complete && img.naturalWidth) read(); else img.addEventListener('load', read, { once: true });
    });

    function figureAt(x, y) {
        const r = figs.getBoundingClientRect();
        const u = (x - r.left) / r.width, v = (y - r.top) / r.height;
        if (u < 0 || u > 1 || v < 0 || v > 1) return null;
        for (const k of ['erectus', 'habilis']) {
            const a = alpha[k];
            if (!a) { if (k === 'habilis') return u < 0.53 ? 'habilis' : 'erectus'; continue; }
            const px = a.g.getImageData(Math.min(a.w - 1, Math.floor(u * a.w)), Math.min(a.h - 1, Math.floor(v * a.h)), 1, 1).data;
            if (px[3] > 40) return k;
        }
        return null;
    }

    figs.addEventListener('pointermove', (e) => {
        const k = figureAt(e.clientX, e.clientY);
        figs.classList.toggle('is-hover-habilis', k === 'habilis');
        figs.classList.toggle('is-hover-erectus', k === 'erectus');
    });
    figs.addEventListener('pointerleave', () => figs.classList.remove('is-hover-habilis', 'is-hover-erectus'));
    figs.addEventListener('click', (e) => {
        if (state.page !== 3) return;
        const k = figureAt(e.clientX, e.clientY);
        if (!k) return;
        const b = k === 'habilis' ? 1 : 2;
        goTo(3, state.beat === b ? 0 : b);
    });
    core.addEventListener('click', () => { if (state.page === 4) goTo(4, state.beat === 1 ? 0 : 1); });
    $('#c1n-fire').addEventListener('click', () => { if (state.page === 5) goTo(5, state.beat === 1 ? 0 : 1); });

    // ------------------------------------------------------------------ audio (chapter 1's own files)
    const hasAudio = !!window.ChapterAudio;
    function play(key, opts) { if (hasAudio) ChapterAudio.play(key, opts); }
    if (hasAudio) {
        ChapterAudio.mount({
            dir: 'assets/audio/chapter1/',
            music: [
                { src: 'zec53-thoughtful-mysterious-ambient-piano-loop-1-30-sec-476746.mp3', volume: 0.36, pages: [0, 1, 4, 5] },
                { src: 'grumpynora-savanna-39-sec-edit-579889.mp3', volume: 0.32, pages: [2] },
                { src: 'freesound_community-sci-fi-survival-dreamscape-6319.mp3', volume: 0.32, pages: [3] },
                { src: 'fronbondi_skegs-amb-triumphant-march-cinematic-ambient-background-track-462368.mp3', volume: 0.36, pages: [6] },
            ],
            ambience: {
                dark: { src: 'freesound_community-cave-background-sound-49440.mp3', volume: 0.22, pages: [1] },
                savanna: { src: 'freesound_community-african-savanna-2-23769.mp3', volume: 0.22, pages: [2, 3] },
                night: { src: 'capaholiczsfx-cave-with-water-dripping-402696.mp3', volume: 0.22, pages: [4] },
                fire: { src: 'freesound_community-fire-6699.mp3', volume: 0.32, pages: [5, 6] },
            },
            sfx: {
                roar: { src: 'engyclick-lion-roaring-sound-effect-440951.mp3', volume: 0.42 },
                knap: { src: 'freesound_community-cave-taps-89098.mp3', volume: 0.5, poly: 3 },
                tag: { src: 'studiokolomna-fast-whoosh-118248.mp3', volume: 0.3, poly: 2 },
                rise: { src: 'universfield-mystic-reveal-567294.mp3', volume: 0.3 },
            },
        });
        if (window.AudioSettings) AudioSettings.mountControls(() => ChapterAudio.unlock());
    }

    // ------------------------------------------------------------------ the year ribbon
    const RIBBON_PAGES = [2, 3, 4, 5];
    const hasRibbon = !!window.TimelineNav;
    function syncRibbon() {
        if (!hasRibbon) return;
        const on = RIBBON_PAGES.includes(state.page);
        TimelineNav.setHidden(!on);
        if (on) TimelineNav.setActive(state.page - 2);
    }
    if (hasRibbon) {
        TimelineNav.mount({
            years: ['-2000000', '-2000000', '-2000000', '-1000000'],   // the night at the cave is still 2 Ma; the fire 1 Ma
            labels: ['ล้านปีก่อน|2', 'ล้านปีก่อน|2', 'ล้านปีก่อน|2', 'ล้านปีก่อน|1'],
            canJump: () => RIBBON_PAGES.includes(state.page),
            scrub: (f) => {
                const s = RIBBON[Math.round(f * (RIBBON.length - 1))];
                if (s.page !== state.page) goTo(s.page, s.beat, { instant: true });
            },
            jump: (i) => { const s = RIBBON[i]; if (s.page !== state.page) goTo(s.page, s.beat, { instant: true }); return true; },
        });
        TimelineNav.setHidden(true);
    }

    // ------------------------------------------------------------------ state
    function render(prev, play_) {
        const { page, beat } = state;
        root.dataset.page = page;
        root.dataset.beat = beat;
        // ✏️ 2026-12-06: how this state was reached, for CSS that plays only on the way in (the opening's room light
        // going out): "back" for a scroll up, a ribbon jump and the first render; "on" for a scroll down.
        root.dataset.dir = play_ ? 'on' : 'back';
        body.classList.toggle('c1n-light', LIGHT_PAGES.includes(page));

        // the opening's and the ending's lines
        [[1, '.c1n-open-lines'], [6, '.c1n-end-lines']].forEach(([p, sel]) => {
            if (page !== p) return;
            $$(sel + ' .c1n-line').forEach((l, i) => {
                l.classList.toggle('is-on', i <= beat);
                l.classList.toggle('is-past', i < beat);
                l.classList.remove('is-play');
                if (play_ && i === beat) { void l.offsetWidth; l.classList.add('is-play'); }
            });
        });

        showTag((TAG_AT[page] || {})[beat] || null);
        // the camera moves on a page change (css --c1n-cam-ms 2000ms): put an open tag back on its subject after
        if (shownTag && prev.page !== page) {
            const name = shownTag;
            setTimeout(() => { if (shownTag === name) placeTag(name); }, 2100);
        }

        if (page === 4) knapStart(prev.page > 4); else knapStop();

        if (hasAudio) {
            ChapterAudio.setScene(page);
            ChapterAudio.setLevel('fire', page === 6 ? [1, 0.8, 0.35, 0.12][beat] : 1);
        }
        if (play_ && page === 2 && beat === 1) play('roar', { delay: 700 });
        if (play_ && page === 2 && beat === 0) play('rise', { delay: 200 });
        syncRibbon();
    }

    function goTo(p, b, opts = {}) {
        const prev = { page: state.page, beat: state.beat };
        if (p === prev.page && b === prev.beat) return;
        state.page = p;
        state.beat = b;
        state.lockUntil = performance.now() + (p !== prev.page ? PAGE_HOLD_MS : BEAT_HOLD_MS);
        const forward = p > prev.page || (p === prev.page && b > prev.beat);
        render(prev, forward && !opts.instant);
    }

    function step(dir) {
        const { page, beat } = state;
        if (dir > 0) {
            if (beat < BEATS[page]) goTo(page, beat + 1);
            else if (page < BEATS.length - 1) goTo(page + 1, 0);
            // the last beat: js/next-chapter.js counts these rounds itself
        } else if (beat > 0) goTo(page, beat - 1);
        else if (page > 0) goTo(page - 1, BEATS[page - 1]);
    }

    // ------------------------------------------------------------------ input: one round = one beat
    let lastWheelAt = 0;
    let roundSpent = false;
    function handleWheel(e) {
        if (e.ctrlKey) return;
        e.preventDefault();
        if (Math.abs(e.deltaY) < 10) return;
        const now = performance.now();
        const gap = e.gap !== undefined ? e.gap : now - lastWheelAt;
        lastWheelAt = now;
        if (gap > ROUND_GAP_MS) roundSpent = false;
        if (roundSpent) return;
        roundSpent = true;
        if (now < state.lockUntil) return;
        step(Math.sign(e.deltaY));
    }
    window.addEventListener('wheel', handleWheel, { passive: false });

    const TOUCH_THRESHOLD = 40;
    let touchY = null;
    let touchFresh = false;
    let touchSwipe = false;   // this touch has moved past 10px
    window.addEventListener('touchstart', (e) => {
        touchSwipe = false;
        if (e.touches.length > 1) { touchY = null; return; }
        touchY = e.touches[0].clientY;
        touchFresh = true;
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
        if (touchY === null || e.touches.length > 1) { touchY = null; return; }
        const diff = touchY - e.touches[0].clientY;
        // ✏️ 2026-12-07: past 10px the whole touch is a swipe and is held from the browser to its end. Each chunk below
        // starts diff again from 0, and a small move let through after one handed the rest of the touch to the browser
        // (and the next tap with it): on a phone most swipes lost the tap that followed.
        if (Math.abs(diff) > 10) touchSwipe = true;
        if (touchSwipe && e.cancelable) e.preventDefault();
        if (Math.abs(diff) < TOUCH_THRESHOLD) return;
        handleWheel({ deltaY: diff * 3, gap: touchFresh ? Infinity : 0, preventDefault() {} });
        touchFresh = false;
        touchY = e.touches[0].clientY;
    }, { passive: false });
    window.addEventListener('touchend', () => { touchY = null; }, { passive: true });

    window.addEventListener('keydown', (e) => {
        if (e.target.closest && e.target.closest('.year-rail, button, a, input')) return;
        const k = e.key;
        let dir = 0;
        if (k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'Spacebar') dir = 1;
        else if (k === 'ArrowUp' || k === 'PageUp') dir = -1;
        if (!dir) return;
        e.preventDefault();
        if (e.repeat || performance.now() < state.lockUntil) return;
        step(dir);
    });

    window.addEventListener('resize', () => { if (shownTag) placeTag(shownTag); });

    // ------------------------------------------------------------------ depth: the layers follow the pointer a little
    // (near layers more than far ones: each .c1n-par reads --px / --py times its layer's --d). Mouse only; off
    // with reduced motion. A tag that is open is re-placed once the scene settles, since its subject moved.
    if (!reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
        let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, settle = 0;
        const tick = () => {
            cx += (tx - cx) * 0.06;
            cy += (ty - cy) * 0.06;
            root.style.setProperty('--px', cx.toFixed(4));
            root.style.setProperty('--py', cy.toFixed(4));
            if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(tick);
            else {
                raf = 0;
                clearTimeout(settle);
                settle = setTimeout(() => { if (shownTag) placeTag(shownTag); }, 60);
            }
        };
        window.addEventListener('pointermove', (e) => {
            tx = (e.clientX / innerWidth - 0.5) * -2;
            ty = (e.clientY / innerHeight - 0.5) * -2;
            if (!raf) raf = requestAnimationFrame(tick);
        }, { passive: true });
    }

    if (window.NextChapter) {
        NextChapter.mount({ from: 1, atEnd: () => state.page === BEATS.length - 1 && state.beat === BEATS[BEATS.length - 1] && performance.now() >= state.lockUntil });
    }

    // ------------------------------------------------------------------ start
    fetch('assets/data/chapter1.json')
        .then((r) => r.json())
        .then((data) => {
            applyText(data);
            render({ page: 0, beat: 0 }, false);
            requestAnimationFrame(() => pages[0].classList.add('is-play'));
        })
        .catch((err) => console.error('chapter1.json', err));

    $$('.c1n img').forEach((img) => img.decode && img.decode().catch(() => {}));

})();
