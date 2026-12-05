// Hand-over to the next chapter (css/next-chapter.css has what it looks like).
// ✏️ 2026-11-28, the user's pick from output/next-chapter/: version B "ปีหมุน", at half speed, the same on every chapter.
// Loaded at the top of <body>, before the chapter's own script, on every chapter page:
// - Arriving through a hand-over (html[data-nx], set by the inline script in the head), it puts the cover up at once
//   and takes it off to the left. NextChapter.ready resolves when the cover has gone; it resolves at once otherwise.
//   The chapters hold their opening on it.
// - Chapters 1-5 call NextChapter.mount({ from, atEnd }) from their own script. atEnd() says whether the reader is on
//   the last page at its last state. A chapter does nothing on a scroll-down there, so the rounds the sign counts are
//   free; this listens to the wheel and swipes itself.
// - ✏️ 2026-11-30: Chapter 6, the last, calls NextChapter.mount({ from: 6, atEnd, label, onPlay }): the same sign, with
//   label for its name, opens the site's last screen instead of a next chapter. onPlay() puts that screen up and
//   returns a promise that resolves when it has gone again, so the sign can come back. NextChapter.counter and
//   NextChapter.K (the time stretch) are shared with it.
(function () {
    const STORE = 'chronos-handover';   // sessionStorage: what the next page's cover shows
    const SPEED = 0.5;                  // ✏️ the user's pick in the mock: half speed (every time below is doubled)
    const K = 1 / SPEED;
    // ✏️ how long the last page rests before the sign comes up. 0 since 2026-12-02 (the user: on Chapter 2 the scrolls
    // made during the old 3 s rest did nothing, so it took too many to see the sign): it comes up as soon as atEnd().
    const SIGN_DELAY_MS = 0;
    const ROUNDS = 2;                   // rounds of the wheel to go on: the chapters' own two-scroll hold
    const ROUND_GAP_MS = 250;           // a pause this long makes the next scroll a new round (as in the chapters)
    // ✏️ The years each hand-over rolls between: the last page's ribbon year, then the next chapter's first (each
    // chapter's TimelineNav years; keep them in step). Minus = before the common era. Chapter 1's last stop is
    // "1 ล้านปีก่อน"; Chapter 2 -> 3 rolls down to 0, turns to ค.ศ. and up to 700 (the user's picks).
    // ✏️ 2026-12-05: Chapter 3 is now the friend's page, whose last year is 1500.
    const YEARS = { 1: [-1000000, -2650], 2: [-2560, 700], 3: [1500, 1835], 4: [1830, 1879], 5: [1920, 1940] };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;

    const el = (tag, cls, text) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
    };
    const anim = (node, frames, dur, delay = 0, easing = 'ease') =>
        node.animate(frames, { duration: dur * K, delay: delay * K, easing, fill: 'both' });

    // The year counter. set(v) rolls it to the signed year v: a fraction turns the ones column part way, and a higher
    // column turns only while the one below goes from 9 to 0, as on an odometer. settle() folds the leading zeros away;
    // after fold(true) set() folds them as it goes (Chapter 6's last screen steps the year forward from 2,000,000).
    function counter(from, to) {
        const digits = String(Math.max(Math.abs(from), Math.abs(to))).length;
        const year = el('div', 'nx-year');
        const era = el('div', 'nx-era');
        const odo = el('div', 'nx-odo');
        const cols = [];
        const commas = [];
        for (let p = digits - 1; p >= 0; p--) {
            // The column is a still window one digit high; the strip of digits inside it rolls.
            const col = el('div', 'nx-odo-col');
            const strip = el('div', 'nx-odo-strip');
            for (let d = 0; d <= 10; d++) strip.append(el('span', '', String(d % 10)));
            col.append(strip);
            odo.append(col);
            cols.push({ p, col, strip });
            // A comma between the thousands and the hundreds, and the millions and the hundred-thousands, only on
            // a counter longer than a year's 4 digits.
            if (digits > 4 && p > 0 && p % 3 === 0) {
                const c = el('span', 'nx-odo-comma', ',');
                odo.append(c);
                commas.push({ p, c });
            }
        }
        odo.style.setProperty('--nx-chars', String(digits + commas.length * 0.4));
        year.append(era, odo);
        let eraText = '';
        let folding = false;
        function set(v) {
            const a = Math.abs(v);
            const e = v < 0 ? 'ก่อน ค.ศ.' : 'ค.ศ.';
            if (e !== eraText) {
                if (eraText) {
                    era.classList.add('is-swapping');
                    setTimeout(() => { era.textContent = e; era.classList.remove('is-swapping'); }, 200);
                } else era.textContent = e;
                eraText = e;
            }
            cols.forEach(({ p, col, strip }) => {
                const unit = Math.pow(10, p);
                const pos = p === 0 ? a % 10 : Math.floor(a / unit) % 10 + Math.max(0, (a % unit) - (unit - 1));
                strip.style.transform = `translateY(${-pos}em)`;
                const lead = p > 0 && a < unit;
                col.classList.toggle('is-lead', lead);
                if (folding) col.classList.toggle('is-gone', lead);
            });
            commas.forEach(({ p, c }) => {
                const lead = a < Math.pow(10, p) || (p === 3 && a < 10000);
                c.classList.toggle('is-lead', lead);
                if (folding) c.classList.toggle('is-gone', lead);
            });
        }
        function settle() {
            odo.querySelectorAll('.is-lead').forEach((n) => n.classList.add('is-gone'));
        }
        return { node: year, set, settle, fold: (on) => { folding = on; } };
    }

    // The next chapter's card. The bar is the loading line.
    function card(info, to) {
        const c = el('div', 'nx-card');
        const bar = el('div', 'nx-bar');
        bar.append(el('i'));
        c.append(el('p', 'nx-kicker', `บทต่อไป · บทที่ ${to}`), el('h2', 'nx-title', info.title || `บทที่ ${to}`));
        if (info.bridge) c.append(el('p', 'nx-bridge', info.bridge));
        c.append(bar);
        return c;
    }

    // Nothing reaches the chapter while a cover is up (capture on window runs before every other listener).
    const swallow = (e) => { e.stopPropagation(); if (e.cancelable && e.type === 'wheel') e.preventDefault(); };
    const INPUTS = ['wheel', 'touchstart', 'touchmove', 'click', 'keydown'];
    const block = (on) => INPUTS.forEach((t) => window[on ? 'addEventListener' : 'removeEventListener'](t, swallow, { capture: true, passive: false }));

    /* ===================== Arriving ===================== */
    let resolveReady;
    const ready = new Promise((r) => { resolveReady = r; });

    (function arrive() {
        if (!root.hasAttribute('data-nx')) { resolveReady(); return; }
        let h = null;
        try {
            h = JSON.parse(sessionStorage.getItem(STORE));
            sessionStorage.removeItem(STORE);   // a reload is a plain visit
        } catch (e) {}
        if (!h) { root.removeAttribute('data-nx'); resolveReady(); return; }

        root.classList.add('nx-holding');
        const cover = el('div', 'nx-cover');
        cover.setAttribute('aria-hidden', 'true');
        const year = counter(h.from, h.to);
        year.set(h.to);
        year.settle();
        const c = card(h, h.page);
        c.querySelector('.nx-bar i').style.scale = '1 1';
        cover.append(year.node, c);
        document.body.prepend(cover);
        block(true);

        function done() {
            cover.remove();
            block(false);
            root.removeAttribute('data-nx');
            root.classList.remove('nx-holding');
            resolveReady();
        }
        function uncover() {
            if (reduced) {
                cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'both' }).finished.then(done);
                return;
            }
            anim(c, [{ opacity: 1, translate: '-50% -50%' }, { opacity: 0, translate: '-50% calc(-50% - 2dvh)' }], 450);
            anim(year.node, [{ opacity: 1 }, { opacity: 0 }], 450);
            // Off to the left: it came in from the right on the page before.
            anim(cover, [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 100% 0 0)' }], 850, 250, 'cubic-bezier(0.7, 0, 0.2, 1)')
                .finished.then(done);
        }
        // The card and the year show once their fonts are in, so they never come up in a stand-in font and change
        // face (cached from the page before, that is a frame or two); then a short hold, and the cover goes.
        c.style.opacity = '0';
        year.node.style.opacity = '0';
        const t0 = performance.now();
        const fonts = document.fonts ? Promise.all([
            document.fonts.load('700 40px "Samphan Condensed"', 'ยุค'),
            document.fonts.load('40px Andreas', '1940'),
            document.fonts.load('400 16px FkLindo', 'ก'),
        ]).catch(() => {}) : Promise.resolve();
        Promise.race([fonts, new Promise((r) => setTimeout(r, 1200))]).then(() => {
            c.style.opacity = '';
            year.node.style.opacity = '';
            setTimeout(uncover, Math.max(0, 350 * K - (performance.now() - t0)));
        });
    })();

    /* ===================== Leaving ===================== */
    function mount({ from, atEnd, label, onPlay }) {
        const finale = typeof onPlay === 'function';    // Chapter 6: the sign opens the site's last screen
        const to = from + 1;
        const [yearFrom, yearTo] = YEARS[from] || [0, 0];
        let info = { title: '', bridge: '', link: `chapter${to}.html` };

        const sign = el('button', 'nx-sign');
        sign.type = 'button';
        sign.innerHTML = '<span class="nx-ring"><svg viewBox="0 0 44 44" aria-hidden="true">'
            + '<circle class="nx-ring-track" cx="22" cy="22" r="20" pathLength="100"></circle>'
            + '<circle class="nx-ring-fill" cx="22" cy="22" r="20" pathLength="100"></circle></svg><i></i></span>'
            + '<span class="nx-sign-text"><small></small><b></b></span>';
        const signSmall = sign.querySelector('small');
        const signName = sign.querySelector('b');
        signName.textContent = finale ? label : `บทที่ ${to}`;
        document.body.append(sign);

        // The next chapter's name and line, from the era picker's own text (the user's pick).
        if (!finale) fetch('assets/data/content.json').then((r) => r.json()).then((d) => {
            const c = (d.chapters || []).find((x) => x.id === to);
            if (!c) return;
            info = { title: c.th.title, bridge: c.th.description, link: c.link || info.link };
            signName.textContent = `บทที่ ${to} · ${info.title}`;
        }).catch(() => {});

        let shown = false;
        let count = 0;
        let playing = false;
        let restingSince = 0;

        function setCount(n) {
            count = n;
            sign.style.setProperty('--nx-fill', String(Math.min(1, count / ROUNDS)));
            signSmall.textContent = count === 0 ? `เลื่อนลงอีก ${ROUNDS} ครั้ง หรือคลิก เพื่อไปต่อ` : 'เลื่อนอีกครั้งเดียว';
        }
        function show(on) {
            if (on === shown) return;
            shown = on;
            setCount(0);
            sign.classList.toggle('is-shown', on);
            if (on && !finale && !document.querySelector('link[data-nx-prefetch]')) {
                const l = el('link');
                l.rel = 'prefetch';
                l.href = info.link;
                l.dataset.nxPrefetch = '';
                document.head.append(l);
            }
        }
        // The last page has to be at its last state (for SIGN_DELAY_MS, if set); leaving it puts the sign away.
        setInterval(() => {
            if (playing) return;
            if (!atEnd()) { restingSince = 0; show(false); return; }
            if (!restingSince) restingSince = performance.now();
            if (performance.now() - restingSince >= SIGN_DELAY_MS) show(true);
        }, 200);

        function round(dir) {
            if (!shown || playing) return;
            if (dir < 0) { setCount(0); return; }
            setCount(count + 1);
            if (count >= ROUNDS) play();
        }
        let lastWheelAt = -Infinity;
        window.addEventListener('wheel', (e) => {
            const now = performance.now();
            const gap = now - lastWheelAt;
            lastWheelAt = now;
            if (Math.abs(e.deltaY) < 10 || gap <= ROUND_GAP_MS) return;
            round(Math.sign(e.deltaY));
        }, { capture: true, passive: true });
        // A swipe is one round, as in the chapters.
        let touchY = null;
        let fresh = false;
        window.addEventListener('touchstart', (e) => {
            touchY = e.touches.length === 1 ? e.touches[0].clientY : null;
            fresh = true;
        }, { capture: true, passive: true });
        window.addEventListener('touchmove', (e) => {
            if (touchY === null || !fresh) return;
            const dy = touchY - e.touches[0].clientY;
            if (Math.abs(dy) > 40) { fresh = false; round(Math.sign(dy)); }
        }, { capture: true, passive: true });
        sign.addEventListener('click', (e) => { e.stopPropagation(); if (shown) play(); });

        function play() {
            if (playing) return;
            playing = true;
            show(false);
            if (finale) {
                // The chapter's own screen takes the input while it is up; once it has gone, the sign may come again.
                Promise.resolve(onPlay()).then(() => { playing = false; restingSince = 0; });
                return;
            }
            block(true);
            const cover = el('div', 'nx-cover');
            cover.setAttribute('aria-hidden', 'true');
            const year = counter(yearFrom, yearTo);
            year.set(yearFrom);
            const c = card(info, to);
            cover.append(year.node, c);
            document.body.append(cover);
            let ms;
            if (reduced) {
                year.set(yearTo);
                year.settle();
                c.querySelector('.nx-bar i').style.scale = '1 1';
                cover.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'both' });
                ms = 1400;
            } else {
                // In from the right edge, where the year ribbon is; the year comes up, rolls, then the card.
                anim(cover, [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], 700, 0, 'cubic-bezier(0.7, 0, 0.2, 1)');
                anim(year.node, [{ opacity: 0 }, { opacity: 1 }], 500, 350);
                const t0 = performance.now() + 600 * K;
                const dur = 1700 * K;
                const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
                (function roll(now) {
                    const p = Math.max(0, Math.min(1, (now - t0) / dur));
                    year.set(yearFrom + (yearTo - yearFrom) * ease(p));
                    if (p < 1) requestAnimationFrame(roll);
                    else year.settle();
                })(performance.now());
                c.style.opacity = '0';
                anim(c, [{ opacity: 0, translate: '-50% calc(-50% + 2dvh)' }, { opacity: 1, translate: '-50% -50%' }], 700, 2200, 'cubic-bezier(0.2, 0.8, 0.3, 1)');
                anim(c.querySelector('.nx-bar i'), [{ scale: '0 1' }, { scale: '1 1' }], 1000, 2450, 'cubic-bezier(0.4, 0, 0.2, 1)');
                ms = 3500 * K;
            }
            setTimeout(() => {
                try {
                    sessionStorage.setItem(STORE, JSON.stringify({ page: to, from: yearFrom, to: yearTo, title: info.title, bridge: info.bridge, t: Date.now() }));
                } catch (e) {}
                window.location.href = info.link;
            }, ms);
        }

        // Coming back with the browser's Back button can show this page from the cache, cover and all: start clean.
        window.addEventListener('pageshow', (e) => {
            if (!e.persisted) return;
            document.querySelectorAll('.nx-cover').forEach((n) => n.remove());
            block(false);
            playing = false;
            restingSince = 0;
            show(false);
        });
    }

    window.NextChapter = { mount, ready, counter, K };
})();
