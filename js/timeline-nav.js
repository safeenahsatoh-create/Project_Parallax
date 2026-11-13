// The year ribbon on the right edge of a chapter page. It shows the current scene's year; a short bar beside
// it and the ribbon ride the full height of the screen in opposite directions (bar at the top on the first
// scene, the bottom on the last; the ribbon mirrors it). Dragging either one scrolls the page with it, so
// every scene on the way goes past; letting go settles on the nearest scene, and both stay where that scene
// puts them. ArrowUp/Down while the ribbon has focus goes one scene at a time. The ribbon is old paper that
// is yellower the older the year (css/timeline-nav.css).
//
// A year before the common era is a string with a minus sign ('-2650'); the ribbon then reads "ก่อน ค.ศ." and
// the paper stays at its oldest colour.
//
// Usage, from a chapter script:
//   TimelineNav.mount({ years: ['1835', ...], canJump: () => bool,
//                       scrub: (f) => {...},   -- put the page at f (0 = first scene, 1 = last), no transition
//                       jump: (i) => {...},    -- settle on scene i from wherever scrub left it (i may be the
//                                                 current scene); return false if it can't
//                       prepare: (i) => {...} })   -- optional, as the drag reaches scene i
//   TimelineNav.setActive(i)       -- from the chapter's goToScene, so the ribbon follows the wheel too
//   TimelineNav.setYear(i, year)   -- when a scene's year changes on the page
//   TimelineNav.setHidden(bool)    -- hide / show the whole ribbon
// mount() also takes `labels: ['era|text', ...]` (a null entry = just the year) for scenes with no calendar year.
window.TimelineNav = (function () {
    let years = [];
    let labels = [];   // optional 'era|text' per scene, for a scene whose date isn't a calendar year
    let canJump = () => true;
    let scrub = () => {};
    let jump = () => {};
    let prepare = () => {};
    let current = 0;
    let dragging = false;
    let dragSign = 1;      // +1 holding the bar (follows the pointer), -1 holding the ribbon (mirrored)
    let dragNearest = 0;
    let rail, bar, handle, yearEl, eraEl;

    function mount(opts) {
        years = opts.years.slice();
        labels = (opts.labels || []).slice();
        if (opts.canJump) canJump = opts.canJump;
        if (opts.prepare) prepare = opts.prepare;
        scrub = opts.scrub;
        jump = opts.jump;

        rail = document.createElement('div');
        rail.className = 'year-rail';
        rail.innerHTML = `
            <div class="year-rail-bar"></div>
            <div class="year-rail-handle" role="slider" tabindex="0" aria-label="เลื่อนไปฉากอื่น"
                aria-valuemin="0" aria-valuemax="${years.length - 1}">
                <div class="year-rail-paper">
                    <span class="year-rail-era">ค.ศ.</span><span class="year-rail-year"></span>
                </div>
            </div>`;
        document.body.appendChild(rail);
        bar = rail.querySelector('.year-rail-bar');
        handle = rail.querySelector('.year-rail-handle');
        yearEl = rail.querySelector('.year-rail-year');
        eraEl = rail.querySelector('.year-rail-era');

        // Whatever you hold follows the pointer; the other one goes the other way.
        const dragFraction = (e) => {
            const f = pointerFraction(e.clientY);
            return dragSign > 0 ? f : 1 - f;
        };
        [[bar, 1], [handle, -1]].forEach(([el, sign]) => {
            el.addEventListener('pointerdown', (e) => {
                if (!canJump()) return;
                e.preventDefault();
                dragging = true;
                dragSign = sign;
                dragNearest = current;
                el.setPointerCapture(e.pointerId);
                rail.classList.add('is-dragging');
            });
            el.addEventListener('pointermove', (e) => {
                if (!dragging) return;
                const f = dragFraction(e);
                setPositions(f);
                setPaper(f * (years.length - 1));
                scrub(f);
                const i = nearest(f);
                if (i !== dragNearest) {
                    dragNearest = i;
                    prepare(i);
                }
                showYear(i);
            });
            const endDrag = (e) => {
                if (!dragging) return;
                dragging = false;
                rail.classList.remove('is-dragging');
                go(nearest(dragFraction(e)));
            };
            el.addEventListener('pointerup', endDrag);
            el.addEventListener('pointercancel', endDrag);
        });
        handle.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown' && current < years.length - 1) { e.preventDefault(); go(current + 1); }
            if (e.key === 'ArrowUp' && current > 0) { e.preventDefault(); go(current - 1); }
        });
        // The chapters turn swipes anywhere on the page into scene changes; a drag on the ribbon isn't one.
        ['touchstart', 'touchmove'].forEach((type) => rail.addEventListener(type, (e) => e.stopPropagation()));

        place(current);
    }

    function fraction(i) {
        return years.length > 1 ? i / (years.length - 1) : 0;
    }

    function nearest(f) {
        return Math.round(f * (years.length - 1));
    }

    function pointerFraction(clientY) {
        const r = rail.getBoundingClientRect();
        return Math.max(0, Math.min(1, (clientY - r.top) / r.height));
    }

    // The year rolls in whenever it changes.
    // A year before the common era is written with a minus sign ('-2650'): the ribbon then reads "ก่อน ค.ศ. 2650".
    // A scene with a label ('เมื่อ|2 ล้านปีก่อน') shows that instead: the part before the bar is the small era
    // word, the rest the big text (and the paper widens for it); its year is then only the colour of the paper.
    function showYear(i) {
        const label = labels[i];
        const year = String(years[i]);
        const bce = !label && year.charAt(0) === '-';
        let era;
        let text;
        if (label) {
            [era, text] = label.split('|');
        } else {
            era = bce ? 'ก่อน ค.ศ.' : 'ค.ศ.';
            text = bce ? year.slice(1) : year;
        }
        eraEl.textContent = era;
        rail.classList.toggle('is-bce', bce);
        rail.classList.toggle('is-label', !!label);
        if (yearEl.textContent === text) return;
        yearEl.textContent = text;
        yearEl.classList.remove('is-rolling');
        void yearEl.offsetWidth;
        yearEl.classList.add('is-rolling');
    }

    // f = 0 is the first scene: bar at the top, ribbon at the bottom.
    function setPositions(f) {
        bar.style.top = `${f * 100}%`;
        handle.style.top = `${(1 - f) * 100}%`;
    }

    // The paper's colour is its age: OLD_PAPER at OLDEST_YEAR to NEW_PAPER at NEWEST_YEAR. pos is in scenes and
    // a fraction while dragging, so the colour slides between two scenes' years as the page does.
    const OLDEST_YEAR = 1760;
    const NEWEST_YEAR = 1970;
    const OLD_PAPER = [0xb0, 0x7a, 0x3c];
    const NEW_PAPER = [0xef, 0xe6, 0xd0];

    function setPaper(pos) {
        const i = Math.floor(pos);
        const j = Math.min(years.length - 1, i + 1);
        const year = +years[i] + (+years[j] - +years[i]) * (pos - i);
        const t = Math.max(0, Math.min(1, (year - OLDEST_YEAR) / (NEWEST_YEAR - OLDEST_YEAR)));
        const rgb = OLD_PAPER.map((v, k) => Math.round(v + (NEW_PAPER[k] - v) * t));
        rail.style.setProperty('--paper', `rgb(${rgb.join(', ')})`);
    }

    function place(i) {
        setPositions(fraction(i));
        setPaper(i);
        showYear(i);
        handle.setAttribute('aria-valuenow', i);
        handle.setAttribute('aria-valuetext', labels[i] ? labels[i].replace('|', ' ') : String(years[i]).charAt(0) === '-' ? `ก่อน ค.ศ. ${String(years[i]).slice(1)}` : `ค.ศ. ${years[i]}`);
    }

    function go(i) {
        place(i);
        // The page can still turn it down (a wheel turn may have started a scene change meanwhile).
        if (jump(i) === false) place(current);
    }

    function setActive(i) {
        current = i;
        if (rail && !dragging) place(i);
    }

    function setYear(i, year) {
        years[i] = year;
        if (rail && i === current && !dragging) place(i);
    }

    // A chapter can keep the ribbon away while something else owns the screen (chapter 1's prologue).
    function setHidden(hidden) {
        if (rail) rail.style.display = hidden ? 'none' : '';
    }

    return { mount, setActive, setYear, setHidden };
})();
