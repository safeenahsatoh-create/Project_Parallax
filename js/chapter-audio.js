/* =========================================================================
   CHAPTER AUDIO (chapters 4-6)
   =========================================================================
   Chapters 4, 5 and 6 all page the same way -- one sceneIndex, changed only in
   goToScene() -- so they share this small mixer instead of each growing its own
   (chapters 1 and 2 keep theirs: a scroll position and a scene position plus
   motion energy are different drivers). It plays real recorded files through
   <audio> elements; the synthesized sounds chapters 5 and 6 already make with
   WebAudio are untouched and run beside it.

   What a page gives mount():
     dir       folder the file names below are in
     music     [{ src, volume, pages: [..] }]   a looping bed per run of pages
     ambience  { key: { src, volume, pages } }  a looping layer per page
     sfx       { key: { src, volume, poly } }   one-shots, played with play(key)
     duck      { page: factor }                 music level on pages that carry
                                                their own sound (a radio, a TV)

   Then the page calls:
     setScene(i)          from goToScene -- every level eases to its new target
                          over FADE_MS, the same 700ms as the track's slide
     setLevel(key, f)     a 0..1 multiplier on one ambience layer, for sounds that
                          follow a scroll or a beat on their page
     play(key, opts)      a one-shot; opts.delay (ms) waits first, and skips the
                          sound if the page has changed meanwhile; opts.volume
                          scales it
     unlock()             the page's mute-button hook calls it: an unmute click is
                          itself the gesture browsers want before sound can start

   Levels all go through AudioSettings.gain(), so the shared mute button silences
   this too. Files and their sources are listed in assets/audio/chapterN/README.txt.
   ========================================================================= */
(function () {
    'use strict';

    const FADE_MS = 700;   // keep equal to the chapters' SCENE_TRANSITION_MS
    const MIN_RATE = 0.05; // a quiet layer still fades in FADE_MS, not instantly

    let beds = [];         // music and ambience: { key, el, cfg, level, music }
    let sfx = {};
    let duck = {};
    let factors = {};
    let scene = 0;
    let unlocked = false;
    let raf = 0;
    let lastFrame = 0;
    let dir = '';

    const muted = () => (window.AudioSettings ? AudioSettings.muted : false);
    const gain = (v) => (window.AudioSettings ? AudioSettings.gain(v) : v);
    const near = (pages) => pages.some((p) => Math.abs(p - scene) <= 1);

    // Each bed's element is made once its pages come within one page, so a visitor
    // reading the first page doesn't download the whole chapter's sound.
    function ensureEl(bed) {
        if (bed.el || !near(bed.cfg.pages)) return;
        bed.el = new Audio(dir + bed.cfg.src);
        bed.el.loop = true;
        bed.el.preload = 'auto';
        bed.el.volume = 0;
    }

    function target(bed) {
        if (muted() || document.hidden || !bed.cfg.pages.includes(scene)) return 0;
        let v = bed.cfg.volume * (factors[bed.key] ?? 1);
        if (bed.music) v *= duck[scene] ?? 1;
        return v;
    }

    function tryPlay(el) {
        const p = el.play();
        if (p && p.then) p.then(() => { unlocked = true; }).catch(() => { /* retried on the next gesture */ });
    }

    // One frame of the fade: every bed's level moves toward its target at no more than
    // its full volume per FADE_MS. A bed that reaches silence is paused (not rewound),
    // so coming back carries on from where it was.
    function frame(now) {
        const dt = lastFrame ? Math.min(now - lastFrame, 100) : 16;
        lastFrame = now;
        let moving = false;
        beds.forEach((bed) => {
            ensureEl(bed);
            if (!bed.el) return;
            const t = target(bed);
            if (bed.level !== t) {
                const step = Math.max(bed.cfg.volume, MIN_RATE) * (dt / FADE_MS);
                bed.level = t > bed.level ? Math.min(t, bed.level + step) : Math.max(t, bed.level - step);
                if (bed.level !== t) moving = true;
            }
            bed.el.volume = gain(bed.level);
            if (bed.level > 0 && bed.el.paused) tryPlay(bed.el);
            if (bed.level === 0 && t === 0 && !bed.el.paused) bed.el.pause();
        });
        raf = moving ? requestAnimationFrame(frame) : 0;
        if (!raf) lastFrame = 0;
    }

    function kick() {
        if (!raf) raf = requestAnimationFrame(frame);
    }

    // Mute is instant, not a fade: the button should silence on the click.
    function onSettingsChange() {
        if (muted()) {
            beds.forEach((bed) => {
                bed.level = 0;
                if (bed.el) { bed.el.volume = 0; bed.el.pause(); }
            });
            Object.values(sfx).forEach((s) => s.els.forEach((el) => el.pause()));
            return;
        }
        kick();
    }

    // Every gesture tries again until one play() has gone through.
    function onGesture() {
        if (unlocked || muted()) return;
        beds.forEach((bed) => {
            ensureEl(bed);
            if (bed.el && target(bed) > 0) tryPlay(bed.el);
        });
        kick();
    }

    function playNow(key, s, volume) {
        const el = s.els[s.next];
        s.next = (s.next + 1) % s.els.length;
        try { el.currentTime = 0; } catch (err) { /* not loaded yet */ }
        el.volume = gain(s.cfg.volume * volume);
        tryPlay(el);
    }

    const ChapterAudio = {
        mount(config) {
            dir = config.dir || '';
            duck = config.duck || {};
            scene = config.scene || 0;
            beds = [];
            (config.music || []).forEach((cfg, i) => beds.push({ key: `music${i}`, cfg, el: null, level: 0, music: true }));
            Object.entries(config.ambience || {}).forEach(([key, cfg]) => beds.push({ key, cfg, el: null, level: 0, music: false }));
            sfx = {};
            Object.entries(config.sfx || {}).forEach(([key, cfg]) => {
                const els = Array.from({ length: cfg.poly || 1 }, () => {
                    const el = new Audio(dir + cfg.src);
                    el.preload = 'auto';
                    return el;
                });
                sfx[key] = { cfg, els, next: 0 };
            });

            ['wheel', 'touchstart', 'touchend', 'click', 'keydown'].forEach((type) =>
                window.addEventListener(type, onGesture, { passive: true, capture: true }));
            document.addEventListener('visibilitychange', kick);
            if (window.AudioSettings) AudioSettings.onChange(onSettingsChange);
            // A visitor who has used the site before may be allowed sound straight away.
            onGesture();
        },

        setScene(i) {
            scene = i;
            kick();
        },

        setLevel(key, f) {
            const v = Math.max(0, Math.min(1, f));
            if (factors[key] === v) return;
            factors[key] = v;
            kick();
        },

        play(key, opts = {}) {
            const s = sfx[key];
            if (!s || muted()) return;
            const volume = opts.volume ?? 1;
            if (!opts.delay) { playNow(key, s, volume); return; }
            const at = scene;
            setTimeout(() => { if (scene === at && !muted()) playNow(key, s, volume); }, opts.delay);
        },

        unlock() {
            unlocked = false;
            onGesture();
        }
    };

    window.ChapterAudio = ChapterAudio;
})();
