document.addEventListener('DOMContentLoaded', () => {

    const trackEl = document.querySelector('.chapter5-track');
    const scene1El = document.getElementById('scene-1');
    const edisonImgEl = document.getElementById('scene2-edison-img');
    const edisonWrapEl = document.getElementById('scene2-edison-wrap');
    const scene3El = document.getElementById('scene-3');
    const generatorEl = document.getElementById('scene3-generator');
    const buffaloWrapEl = document.getElementById('scene3-buffalo-wrap');
    const buffaloNightEl = document.getElementById('scene3-buffalo-night');
    const buffaloGlowEls = [document.getElementById('scene3-buffalo-glow-left'), document.getElementById('scene3-buffalo-glow-right')];
    const polesEl = document.getElementById('scene3-poles');
    const wireBaseEl = document.getElementById('scene3-wire-base');
    const wireGlowEl = document.getElementById('scene3-wire-glow');
    const wireLitEl = document.getElementById('scene3-wire-lit');
    const sparkWrapEl = document.getElementById('scene3-spark-wrap');
    const kmEl = document.getElementById('scene3-km');
    const teslaImgEl = document.getElementById('scene3-tesla-img');
    const teslaWrapEl = document.getElementById('scene3-tesla-wrap');
    const scene4El = document.getElementById('scene-4');
    const knobEl = document.getElementById('scene4-knob');
    const needleEl = document.getElementById('scene4-meter-needle');
    const staticCanvasEl = document.getElementById('scene4-static');
    const hotspotEl = document.getElementById('scene4-hotspot');
    const marconiWrapEl = document.getElementById('scene4-marconi-wrap');
    const marconiCardEl = marconiWrapEl.querySelector('.scene4-marconi-card');
    const marconiStaticEl = document.getElementById('scene4-marconi-static');
    const marconiPhotoEl = document.getElementById('scene4-marconi-photo');
    const marconiDotEls = Array.from(marconiWrapEl.querySelectorAll('.scene4-marconi-dot'));
    const aerialWireEl = document.getElementById('scene4-aerial-wire');
    const aerialShadowEl = document.getElementById('scene4-aerial-shadow');
    const aerialPostEl = document.getElementById('scene4-aerial-post');
    const insulatorEls = [document.getElementById('scene4-insulator-1'), document.getElementById('scene4-insulator-2')];

    /* ===================== Language ===================== */
    // Site is Thai-only. Render data-th content once on load.
    document.querySelectorAll('[data-th]').forEach((el) => {
        el.textContent = el.dataset.th;
    });

    /* ===================== Scene 1 - the lamp comes on ===================== */
    // The light-up itself is CSS, keyed on .is-arriving (css/chapter5.css). It waits for the art to
    // decode, so the filament never flickers on over a half-loaded lamp or room. If decoding stalls,
    // it starts anyway after ARRIVAL_WAIT_MS.
    const ARRIVAL_WAIT_MS = 1500;
    // The arrival ends with the title: its 2.3s delay + 0.9s run in css/chapter5.css. The wheel is ignored
    // until then, so a scroll can't cut the light-up short (the user's call), and the Scene 2 timeline is only
    // built then -- it holds its first frame from the moment it exists, which would cut across the arrival.
    const ARRIVAL_DONE_MS = 3200;
    let scene1Arrived = false;
    let scene1Ready = false;

    function startScene1Arrival() {
        if (scene1Arrived) return;
        scene1Arrived = true;
        scene1El.classList.add('is-arriving');
        setTimeout(() => {
            buildScene2Timeline();
            scene1Ready = true;
        }, ARRIVAL_DONE_MS);
    }

    // Only Scene 1's own art holds the light-up. The later scenes decode right after, in the background,
    // so their art isn't decoded in the very frames the track slides them in.
    const decodes = Array.from(scene1El.querySelectorAll('img'), (img) => img.decode().catch(() => {}));
    Promise.all(decodes).then(startScene1Arrival);
    setTimeout(startScene1Arrival, ARRIVAL_WAIT_MS);
    [scene3El, scene4El].forEach((el) => el.querySelectorAll('img').forEach((img) => img.decode().catch(() => {})));

    /* ===================== Scene paging ===================== */
    // Scenes are 100vh siblings in one track, so page N rests at translateY(-N * 100vh). Same shape as
    // js/chapter4.js. Page 0 is the Menlo Park room (Scenes 1 and 2), page 1 is Scene 3, page 2 Scene 4.
    const SCENE_COUNT = 3;
    const SCENE_TRANSITION_MS = 700; // keep in sync with .chapter5-track's CSS transition-duration

    let sceneIndex = 0;
    let sceneLeaving = -1;   // the page sliding out, while sceneTransitioning
    let sceneTransitioning = false;

    function goToScene(newIndex) {
        if (sceneTransitioning || newIndex < 0 || newIndex >= SCENE_COUNT || newIndex === sceneIndex) return;
        setEdisonCard(false);
        setTeslaCard(false);
        setMarconi(false);
        sceneTransitioning = true;
        sceneLeaving = sceneIndex;
        sceneIndex = newIndex;
        trackEl.style.transform = `translateY(-${sceneIndex * 100}vh)`;
        const gesture = [['scene2-reveal', scene2Shown], ['scene3-power', scene3Shown], ['scene4-tuning', scene4Shown]][sceneIndex];
        updateScrollDebug(gesture[0], gesture[1], 1);
        syncAudioRunning();   // Scene 4's sound wakes on the way in and sleeps on the way out
        setTimeout(() => { sceneTransitioning = false; sceneLeaving = -1; }, SCENE_TRANSITION_MS);
    }

    /* ===================== Scene 1 <-> 2 - the camera pans ===================== */
    // Scene 2 is the same room. Hybrid, per the user (the same recipe as Scene 3 in js/chapter4.js): it
    // follows the wheel while the wheel turns, and once the wheel stops it plays on by itself to whichever
    // end the last scroll was heading for -- never left hanging halfway. One timeline: 0 = Scene 1 (title
    // up, lamp in the middle), 1 = Scene 2 (text and Edison up, lamp to the right).
    // It is a set of paused Web Animations whose currentTime is set every frame. The timings live here;
    // the distances live in the CSS (--scene2-pan, --scene2-scale).
    const SCENE2_TIMELINE_MS = 1000;   // the start/end times below are thousandths of the whole
    const SCENE2_EASE = 'cubic-bezier(0.5, 0, 0.2, 1)';
    const SCENE2_DISTANCE = 1200;      // px of wheel for the whole timeline (~12 notches)
    const SCENE2_SETTLE_MS = 150;      // no wheel for this long = "stopped", so play it out
    const SCENE2_PLAYOUT_MS = 2200;    // time for a play-out across the whole timeline
    const SCENE2_FOLLOW = 0.08;        // per-frame ease toward the wheel's target
    const ROOM_SCENE1_OPACITY = 0.85;  // where scene1-room-up leaves the room (css/chapter5.css)
    const ROOM_SCENE2_OPACITY = 0.7;   // a little darker, so the text on the left reads

    let scene2Target = 0;    // where the wheel has asked to be
    let scene2Shown = 0;     // what is on screen
    let scene2Dir = 1;       // sign of the last scroll -- decides which end a settle plays to
    let scene2LastWheelAt = 0;
    let scene2Settling = false;
    let scene2LastFrame = 0;

    // Opacity and the separate translate / scale properties only, so nothing here fights a transform in
    // the CSS (the lamp's centring, the halo's spread, the title's arrival).
    const scene2Anims = [];
    function buildScene2Timeline() {
        const add = (selector, keyframes, start, end) => {
            const el = scene1El.querySelector(selector);
            const anim = el.animate(keyframes, { duration: end - start, delay: start, fill: 'both', easing: SCENE2_EASE });
            anim.pause();
            anim.currentTime = 0;
            scene2Anims.push(anim);
        };
        const cssVar = (selector, name) => getComputedStyle(scene1El.querySelector(selector)).getPropertyValue(name).trim();
        const panTo = (selector) => ({ translate: `${cssVar(selector, '--scene2-pan')} 0` });

        // 0-450: the title fades and the camera pans.
        add('.scene-title', [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -2vh' }], 0, 300);
        add('.layer-room', [{ opacity: ROOM_SCENE1_OPACITY, translate: '0 0' },
            { opacity: ROOM_SCENE2_OPACITY, ...panTo('.layer-room') }], 0, 450);
        add('.scene1-bulb-wrap', [{ translate: '0 0', scale: '1' },
            { ...panTo('.scene1-bulb-wrap'), scale: cssVar('.scene1-bulb-wrap', '--scene2-scale') }], 0, 450);
        ['.scene1-glass-woulfe', '.scene1-glass-round', '.scene1-glass-jar'].forEach((selector) => {
            add(selector, [{ translate: '0 0' }, panTo(selector)], 0, 450);
        });
        // 400-700: the place and date, then the paragraph.
        add('.scene2-dateline', [{ opacity: 0, translate: '0 1vh' }, { opacity: 1, translate: '0 0' }], 400, 550);
        add('.scene2-body', [{ opacity: 0, translate: '0 1.5vh' }, { opacity: 1, translate: '0 0' }], 480, 700);
        // 720-1000: Edison's photo comes up out of the dark.
        add('.scene2-edison-wrap', [{ opacity: 0, scale: '0.96' }, { opacity: 1, scale: '1' }], 720, 1000);
    }

    // Edison only takes clicks once everything has arrived.
    function applyScene2Reveal() {
        const t = scene2Shown * SCENE2_TIMELINE_MS;
        scene2Anims.forEach((a) => { a.currentTime = t; });
        scene1El.classList.toggle('is-scene2-ready', scene2Shown >= 1);
        updateScrollDebug('scene2-reveal', scene2Shown, 1);
    }

    // Called every frame. While the wheel is turning, scene2Shown eases toward the target so the jumps
    // between mouse notches don't read as steps. Once it stops, the target snaps to the end in the last
    // scroll's direction and the timeline plays there at the SCENE2_PLAYOUT_MS pace.
    function stepScene2Reveal(now) {
        const dt = scene2LastFrame ? Math.min(now - scene2LastFrame, 50) : 16;
        scene2LastFrame = now;
        if (!scene2Settling && scene2Shown > 0 && scene2Shown < 1 && now - scene2LastWheelAt >= SCENE2_SETTLE_MS) {
            scene2Settling = true;
            scene2Target = scene2Dir > 0 ? 1 : 0;
        }
        const before = scene2Shown;
        if (scene2Settling) {
            const stepSize = dt / SCENE2_PLAYOUT_MS;
            scene2Shown = scene2Target > scene2Shown
                ? Math.min(scene2Target, scene2Shown + stepSize)
                : Math.max(scene2Target, scene2Shown - stepSize);
        } else {
            scene2Shown += (scene2Target - scene2Shown) * SCENE2_FOLLOW;
        }
        if (Math.abs(scene2Target - scene2Shown) < 0.001) scene2Shown = scene2Target;
        if (scene2Shown === scene2Target && (scene2Target === 0 || scene2Target === 1)) scene2Settling = false;
        if (scene2Shown !== before) applyScene2Reveal();
    }

    /* ===================== Scene 3 - the power runs to Buffalo ===================== */
    // Same hybrid as Scene 2 (the user's pick): the wheel scrubs, and once it stops the rest plays out
    // toward the last scroll direction. 0 = the line dark, Buffalo at night; 1 = the line lit, the street lit.
    // The spark covers the wire over the first SCENE3_SPARK_END of the timeline, then Buffalo lights up.
    const SCENE3_DISTANCE = 1200;      // px of wheel for the whole timeline
    const SCENE3_SETTLE_MS = 150;
    const SCENE3_PLAYOUT_MS = 2600;    // a little slower than Scene 2's: the spark has 42 km to cover
    const SCENE3_FOLLOW = 0.08;
    const SCENE3_SPARK_END = 0.8;      // the spark reaches Buffalo here
    const SCENE3_KM = 42;
    // The arc lamp sputters before it holds: [time 0-1 within the light-up, opacity] pairs.
    const ARC_SPUTTER = [[0, 0], [0.12, 0.7], [0.2, 0.1], [0.32, 0.9], [0.4, 0.25], [0.55, 1], [1, 1]];

    let scene3Target = 0;
    let scene3Shown = 0;
    let scene3Dir = 1;
    let scene3LastWheelAt = 0;
    let scene3Settling = false;
    let scene3LastFrame = 0;
    let wireLength = 0;

    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    function sputter(t) {
        for (let i = 1; i < ARC_SPUTTER.length; i++) {
            const [t1, v1] = ARC_SPUTTER[i];
            const [t0, v0] = ARC_SPUTTER[i - 1];
            if (t <= t1) return v0 + (v1 - v0) * ((t - t0) / (t1 - t0));
        }
        return 1;
    }

    // Pole and wire geometry, in px of the scene, from where the generator and Buffalo actually sit (so the
    // CSS placement knobs on those two move the line with them). The wire leaves the generator's right edge,
    // hangs from POLE_COUNT poles, and enters Buffalo's left edge, sagging between each pair of supports.
    const POLE_COUNT = 4;
    const SVG_NS = 'http://www.w3.org/2000/svg';

    function layoutScene3Wire() {
        const scene = scene3El.getBoundingClientRect();
        const gen = generatorEl.getBoundingClientRect();
        const buf = buffaloWrapEl.getBoundingClientRect();
        const vh = scene.height / 100;
        const start = { x: gen.right - scene.left, y: gen.top - scene.top + gen.height * 0.3 };
        const end = { x: buf.left - scene.left, y: buf.top - scene.top + buf.height * 0.36 };
        const poleTopY = Math.min(start.y, end.y) - 6 * vh;
        const supports = [start];
        for (let i = 1; i <= POLE_COUNT; i++) {
            const f = i / (POLE_COUNT + 1);
            supports.push({ x: start.x + (end.x - start.x) * f, y: poleTopY + 1.2 * vh * Math.sin(i * 1.7) });
        }
        supports.push(end);

        let d = `M ${start.x} ${start.y}`;
        for (let i = 1; i < supports.length; i++) {
            const a = supports[i - 1];
            const b = supports[i];
            const sag = 3.2 * vh;
            d += ` Q ${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + 2 * sag} ${b.x} ${b.y}`;
        }
        [wireBaseEl, wireGlowEl, wireLitEl].forEach((el) => el.setAttribute('d', d));

        // Poles: from just above the wire to the bottom of the scene, thinning a little toward Buffalo.
        polesEl.replaceChildren();
        supports.slice(1, -1).forEach((p, i) => {
            const w = Math.max(2, (0.42 - 0.04 * i) * vh);
            const pole = document.createElementNS(SVG_NS, 'line');
            pole.setAttribute('class', 'scene3-pole');
            pole.setAttribute('x1', p.x); pole.setAttribute('y1', p.y - 1.4 * vh);
            pole.setAttribute('x2', p.x); pole.setAttribute('y2', scene.height);
            pole.setAttribute('stroke-width', w);
            const arm = document.createElementNS(SVG_NS, 'line');
            arm.setAttribute('class', 'scene3-crossarm');
            arm.setAttribute('x1', p.x - 2.6 * vh); arm.setAttribute('y1', p.y + 0.5 * vh);
            arm.setAttribute('x2', p.x + 2.6 * vh); arm.setAttribute('y2', p.y + 0.5 * vh);
            polesEl.append(pole, arm);
        });

        wireLength = wireLitEl.getTotalLength();
        [wireGlowEl, wireLitEl].forEach((el) => { el.style.strokeDasharray = `${wireLength} ${wireLength}`; });
        applyScene3Power();
    }

    function applyScene3Power() {
        const t = scene3Shown;
        const run = easeInOut(clamp01(t / SCENE3_SPARK_END));
        const offset = wireLength * (1 - run);
        wireGlowEl.style.strokeDashoffset = offset;
        wireLitEl.style.strokeDashoffset = offset;

        if (wireLength) {
            const p = wireLitEl.getPointAtLength(wireLength * run);
            sparkWrapEl.style.translate = `${p.x}px ${p.y}px`;
        }
        // In over the first moment of the run, out as it reaches Buffalo.
        const sparkIn = clamp01(t / 0.03);
        const sparkOut = 1 - clamp01((t - SCENE3_SPARK_END + 0.02) / 0.05);
        sparkWrapEl.style.opacity = Math.min(sparkIn, sparkOut);
        kmEl.textContent = `${Math.round(SCENE3_KM * run)} กม.`;

        const light = clamp01((t - SCENE3_SPARK_END) / (1 - SCENE3_SPARK_END));
        buffaloNightEl.style.opacity = 1 - easeInOut(light);
        const glow = sputter(light);
        buffaloGlowEls.forEach((el) => { el.style.opacity = glow; });

        scene3El.classList.toggle('is-scene3-ready', t >= 1);
        if (sceneIndex === 1) updateScrollDebug('scene3-power', t, 1);
    }

    // Scene 2's stepper, for Scene 3's numbers.
    function stepScene3Power(now) {
        const dt = scene3LastFrame ? Math.min(now - scene3LastFrame, 50) : 16;
        scene3LastFrame = now;
        if (!scene3Settling && scene3Shown > 0 && scene3Shown < 1 && now - scene3LastWheelAt >= SCENE3_SETTLE_MS) {
            scene3Settling = true;
            scene3Target = scene3Dir > 0 ? 1 : 0;
        }
        const before = scene3Shown;
        if (scene3Settling) {
            const stepSize = dt / SCENE3_PLAYOUT_MS;
            scene3Shown = scene3Target > scene3Shown
                ? Math.min(scene3Target, scene3Shown + stepSize)
                : Math.max(scene3Target, scene3Shown - stepSize);
        } else {
            scene3Shown += (scene3Target - scene3Shown) * SCENE3_FOLLOW;
        }
        if (Math.abs(scene3Target - scene3Shown) < 0.001) scene3Shown = scene3Target;
        if (scene3Shown === scene3Target && (scene3Target === 0 || scene3Target === 1)) scene3Settling = false;
        if (scene3Shown !== before) applyScene3Power();
    }

    // The night sky's stars, as box-shadows on the 1px .scene3-stars point. A fixed seed, so the sky is the
    // same every visit. Denser and brighter toward the top; none below STARS_LOWEST (vh), above the poles.
    const STAR_COUNT = 170;
    const STARS_LOWEST = 60;

    function buildScene3Stars() {
        let seed = 7;
        const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        const shadows = [];
        for (let i = 0; i < STAR_COUNT; i++) {
            const x = rnd() * 100;
            const y = Math.pow(rnd(), 1.6) * STARS_LOWEST;
            const alpha = (0.15 + rnd() * 0.55) * (1 - y / (STARS_LOWEST + 10));
            const size = rnd() < 0.12 ? 1.5 : 0.6;
            shadows.push(`${x.toFixed(2)}vw ${y.toFixed(2)}vh 0 ${size}px rgba(220, 230, 255, ${alpha.toFixed(2)})`);
        }
        document.getElementById('scene3-stars').style.boxShadow = shadows.join(', ');
    }
    buildScene3Stars();

    layoutScene3Wire();
    let wireLayoutQueued = false;
    window.addEventListener('resize', () => {
        if (wireLayoutQueued) return;
        wireLayoutQueued = true;
        requestAnimationFrame(() => { wireLayoutQueued = false; layoutScene3Wire(); layoutScene4Aerial(); });
    });

    /* ===================== Scene 4 - tuning in ===================== */
    // You are at the receiver. The knob clicks round one numbered tick of the scale per scroll (the user's
    // call: it rests at 0, then stops at 30, 60, 90, 120 and the station at 150; no play-out). 0 = off-station (static on the text, the
    // message all noise); 1 = on the station the operator pencilled in (static gone, the message decoded,
    // "คลื่นวิทยุ" clickable). scene4Target jumps a step at a time; scene4Shown eases after it, so each click
    // is a short turn of the knob, and everything else follows scene4Shown.
    const SCENE4_STEPS = 5;         // stops from the start to the station (the user's pick)
    // One tick per scroll, then this long before the next one counts. Counting scrolls rather than wheel
    // distance keeps it one notch = one tick whatever the device reports per notch (100px, or 80/125 on a
    // scaled display), and the lock is what turns a trackpad flick's burst into a single click -- the same
    // pairing the train uses in js/chapter4.js. About as long as the knob takes to ease onto the tick.
    const SCENE4_STEP_LOCK_MS = 220;
    const SCENE4_FOLLOW = 0.2;      // per-frame ease of the knob toward the tick it was clicked to
    const DIAL_START = 0;           // the scale reading at 0
    const DIAL_STATION = 150;       // the pencilled station, reached at 1: 5 stops of 30 on from DIAL_START
    const DECODE_JITTER = 0.18;     // how unevenly letters decode around their left-to-right turn
    const NOISE_GLYPHS = [...'กขฃคฆงจฉชซฌญฎฐฑฒณดตถทธนบปผฝพฟภมยรลวศษสหฬอฮ#%&?/*+=·–'];
    const NOISE_SWAP_MS = 70;       // how often the undecoded letters flicker to new noise
    const STATIC_MAX = 0.6;         // the static canvas's opacity fully off-station
    const STATIC_FRAME_MS = 45;     // the static redraws at ~22 fps: fast enough to seethe, cheap

    let scene4Step = 0;       // ticks clicked so far, 0..SCENE4_STEPS
    let scene4LastStepAt = -Infinity;
    let scene4Target = 0;
    let scene4Shown = 0;

    // How much static is left: all of it off-station, an even share less per tick, none on the station.
    const scene4Noise = () => 1 - clamp01(scene4Shown);

    // The 0-180 scale over the top of the knob, in the SVG's -100..100 box (centre 0,0). A reading v points
    // the same way as the knob's pointer at rotate(v deg): left at 0, up at 90, right at 180.
    const SVG_NS4 = 'http://www.w3.org/2000/svg';

    function dialPoint(v, r) {
        const a = (v * Math.PI) / 180;
        return [-Math.cos(a) * r, -Math.sin(a) * r];
    }

    function buildScene4Scale() {
        const svg = document.getElementById('scene4-scale');
        const add = (tag, attrs, cls) => {
            const el = document.createElementNS(SVG_NS4, tag);
            Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
            if (cls) el.setAttribute('class', cls);
            svg.appendChild(el);
            return el;
        };
        for (let v = 0; v <= 180; v += 5) {
            const major = v % 30 === 0;
            const mid = v % 10 === 0;
            const [x1, y1] = dialPoint(v, 48);
            const [x2, y2] = dialPoint(v, major ? 62 : mid ? 58 : 55);
            add('line', { x1, y1, x2, y2, 'stroke-width': major ? 1.6 : 0.9 }, 'scene4-scale-tick');
            if (major) {
                const [tx, ty] = dialPoint(v, 71);
                add('text', { x: tx, y: ty }, 'scene4-scale-num').textContent = String(v);
            }
        }
        // The operator's grease-pencil mark, a little rough, at the station.
        const [m1x, m1y] = dialPoint(DIAL_STATION + 0.6, 45);
        const [m2x, m2y] = dialPoint(DIAL_STATION - 0.4, 63);   // stops short of the number at r 71
        add('line', { x1: m1x, y1: m1y, x2: m2x, y2: m2y }, 'scene4-scale-mark');
    }

    // The aerial wire, in px of the scene, through where the post and the insulators actually sit (so moving any
    // of them in the CSS moves the wire with it): up from the post to the first insulator, along the wall to the
    // second, sagging a little between them, and out past the left edge.
    function layoutScene4Aerial() {
        const scene = scene4El.getBoundingClientRect();
        const vh = scene.height / 100;
        const centre = (el) => {
            const r = el.getBoundingClientRect();
            return [r.left + r.width / 2 - scene.left, r.top + r.height / 2 - scene.top];
        };
        const post = aerialPostEl.getBoundingClientRect();
        const [x0, y0] = [post.left + post.width / 2 - scene.left, post.top - scene.top];
        const [x1, y1] = centre(insulatorEls[0]);
        const [x2, y2] = centre(insulatorEls[1]);
        const x3 = -4 * vh;
        const sag = 1.2 * vh;
        const d = `M ${x0} ${y0} L ${x1} ${y1}`
            + ` Q ${(x1 + x2) / 2} ${(y1 + y2) / 2 + 2 * sag} ${x2} ${y2}`
            + ` Q ${(x2 + x3) / 2} ${y2 + sag} ${x3} ${y2 + sag * 0.5}`;
        aerialWireEl.setAttribute('d', d);
        aerialShadowEl.setAttribute('d', d);
    }

    // Wraps each letter (grapheme cluster) of a text in a span so it can show noise until it is decoded, and
    // returns them. Each gets a decode point: its place in the text, left to right, give or take a little, so
    // the text comes clear from the start onward but not in a ruler-straight line. Used for the message on
    // the form and for the facts on Marconi's card.
    function wrapScene4Glyphs(rootEl, seed) {
        const segmenter = new Intl.Segmenter('th', { granularity: 'grapheme' });
        const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
        const textNodes = [];
        for (let n = walker.nextNode(); n; n = walker.nextNode()) textNodes.push(n);
        const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        const pending = [];
        textNodes.forEach((node) => {
            const frag = document.createDocumentFragment();
            for (const { segment } of segmenter.segment(node.data)) {
                // Spaces and the invisible word joiners stay plain text, so line breaking is untouched.
                if (/^[\s\u2060]+$/.test(segment)) {
                    frag.appendChild(document.createTextNode(segment));
                    continue;
                }
                const span = document.createElement('span');
                span.className = 'scene4-g';
                span.textContent = segment;
                frag.appendChild(span);
                pending.push(span);
            }
            node.parentNode.replaceChild(frag, node);
        });
        return pending.map((el, i) => {
            el.classList.add('is-noise');
            el.dataset.n = NOISE_GLYPHS[Math.floor(rnd() * NOISE_GLYPHS.length)];
            return { el, at: (i / pending.length) * (1 - DECODE_JITTER) + rnd() * DECODE_JITTER, noisy: true };
        });
    }

    let decodeGlyphs = [];     // the message on the form: { el, at, noisy }
    let marconiGlyphs = [];    // the facts on Marconi's card

    // Shows every glyph whose decode point is within `decoded` (0-1) as itself, the rest as noise.
    function decodeScene4Glyphs(glyphs, decoded) {
        glyphs.forEach((g) => {
            const noisy = !(g.at <= decoded && decoded > 0);
            if (noisy !== g.noisy) {
                g.noisy = noisy;
                g.el.classList.toggle('is-noise', noisy);
            }
        });
    }

    function applyScene4Tuning() {
        const t = scene4Shown;
        knobEl.style.rotate = `${DIAL_START + (DIAL_STATION - DIAL_START) * t}deg`;
        staticCanvasEl.style.opacity = (STATIC_MAX * scene4Noise()).toFixed(3);

        decodeScene4Glyphs(decodeGlyphs, clamp01(t));

        scene4El.classList.toggle('is-scene4-ready', t >= 1);
        if (t < 1) setMarconi(false);
        if (sceneIndex === 2) updateScrollDebug('scene4-tuning', t, 1);
    }

    // Called every frame: the knob eases round to the tick it was clicked to.
    function stepScene4Tuning() {
        const before = scene4Shown;
        scene4Shown += (scene4Target - scene4Shown) * SCENE4_FOLLOW;
        if (Math.abs(scene4Target - scene4Shown) < 0.001) scene4Shown = scene4Target;
        if (scene4Shown !== before) applyScene4Tuning();
    }

    /* ===================== Scene 4 - the Morse on the air ===================== */
    // One message on a loop: five-letter cipher groups (the same kind of groups the paper in story 5.4 is
    // covered with). Laid out in Morse units -- dot 1, dash 3, 1 between marks, 3 between letters, 7 between
    // groups -- with a pause before it repeats. A pure function of the clock, so the beep (audio clock) and
    // the meter needle (the same clock when sound is running) key together.
    const MORSE_GROUPS = ['XKQRB', 'TNWAE', 'LGZUD', 'MOCHF', 'PIVSJ', 'YRKEN'];
    const MORSE = {
        A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---',
        K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-',
        U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
    };
    const MORSE_UNIT_S = 0.075;
    const MORSE_PAUSE_UNITS = 14;

    const morseMarks = [];   // [start, length] in units
    let morseLength = 0;
    MORSE_GROUPS.forEach((group) => {
        [...group].forEach((letter) => {
            [...MORSE[letter]].forEach((mark) => {
                const len = mark === '.' ? 1 : 3;
                morseMarks.push([morseLength, len]);
                morseLength += len + 1;
            });
            morseLength += 2;
        });
        morseLength += 4;
    });
    const morsePeriodS = (morseLength + MORSE_PAUSE_UNITS) * MORSE_UNIT_S;

    function morseKeyedAt(timeS) {
        const u = (((timeS % morsePeriodS) + morsePeriodS) % morsePeriodS) / MORSE_UNIT_S;
        for (const [start, len] of morseMarks) {
            if (u < start) return false;
            if (u < start + len) return true;
        }
        return false;
    }

    /* ===================== Scene 4 - sound ===================== */
    // Synthesised live, no files. Band-passed white noise for the static, and a sine tone keyed by the Morse
    // schedule (taken out once, then put back -- the user missed it). Off-station the tone is faint and
    // whistles high; each click of the knob brings it up and down in pitch until it sits steady on the
    // station. While Marconi's popup is open the station tone ducks out and a softer, older note plays his S
    // (dot dot dot) on a loop instead. Silent unless Scene 4 is the page on screen, and always through the
    // site's shared mute (js/audio-settings.js). Browsers only let sound start after a click, tap or key
    // press, so the context is made on the first of those anywhere in the chapter.
    const SOUND = {
        staticLevel: 0.08,     // the hiss fully off-station
        staticFloor: 0.12,     // share of the hiss left on the station
        toneLevel: 0.1,        // the station's Morse note, fully tuned
        toneHz: 700,           // the note on the station
        toneOffHz: 1500,       // how much higher it whistles fully off-station
        sLevel: 0.09,          // Marconi's S
        sHz: 520,              // lower and duller than the station, through a low-pass: an older receiver
        fadeS: 0.12,           // how quickly levels follow
        lookaheadS: 0.3,       // how far ahead Morse keying is scheduled
    };
    // Marconi's S: three dots, MARCONI_S_UNIT_MS each with a unit between, first heard MARCONI_S_FIRST_MS after
    // the popup opens, repeating every MARCONI_S_PERIOD_MS. The dots on the popup light to the same clock.
    const MARCONI_S_UNIT_MS = 90;
    const MARCONI_S_MARKS = [0, 2, 4];          // dot starts, in units
    const MARCONI_S_FIRST_MS = 700;             // once the opening wave (1000ms) is mostly open
    const MARCONI_S_PERIOD_MS = 2200;
    let audioCtx = null;
    let staticGain = null;
    let toneOsc = null;
    let keyGain = null;
    let toneGain = null;
    let sKeyGain = null;
    let sGain = null;
    let morseScheduledTo = 0;
    let sStartAt = -1;          // audio time of the S loop's first dot; -1 = not started for this opening
    let sScheduledTo = 0;
    const lastAudio = { staticLevel: -1, toneLevel: -1, hz: -1, sLevel: -1 };

    function buildScene4Audio() {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
        const noiseBuf = audioCtx.createBuffer(1, audioCtx.sampleRate * 2, audioCtx.sampleRate);
        const data = noiseBuf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const noise = audioCtx.createBufferSource();
        noise.buffer = noiseBuf;
        noise.loop = true;
        const band = audioCtx.createBiquadFilter();
        band.type = 'bandpass';
        band.frequency.value = 1800;
        band.Q.value = 0.6;
        staticGain = audioCtx.createGain();
        staticGain.gain.value = 0;
        noise.connect(band).connect(staticGain).connect(audioCtx.destination);
        noise.start();

        toneOsc = audioCtx.createOscillator();
        toneOsc.type = 'sine';
        toneOsc.frequency.value = SOUND.toneHz + SOUND.toneOffHz;
        keyGain = audioCtx.createGain();
        keyGain.gain.value = 0;
        toneGain = audioCtx.createGain();
        toneGain.gain.value = 0;
        toneOsc.connect(keyGain).connect(toneGain).connect(audioCtx.destination);
        toneOsc.start();

        const sOsc = audioCtx.createOscillator();
        sOsc.type = 'triangle';
        sOsc.frequency.value = SOUND.sHz;
        const sDull = audioCtx.createBiquadFilter();
        sDull.type = 'lowpass';
        sDull.frequency.value = 900;
        sKeyGain = audioCtx.createGain();
        sKeyGain.gain.value = 0;
        sGain = audioCtx.createGain();
        sGain.gain.value = 0;
        sOsc.connect(sDull).connect(sKeyGain).connect(sGain).connect(audioCtx.destination);
        sOsc.start();
    }

    // The context only runs while it can be heard: on Scene 4, unmuted, after a click/tap/key. Anywhere else it
    // is suspended -- a running context costs a little all the time, even silent -- and it is resumed on the
    // way back in. Suspending waits AUDIO_SUSPEND_MS, so the levels have faded out first.
    const AUDIO_SUSPEND_MS = 500;
    let audioUnlocked = false;
    let audioSuspendTimer = 0;

    function audioWanted() {
        const muted = window.AudioSettings ? AudioSettings.muted : false;
        return audioUnlocked && !muted && sceneIndex === 2;
    }

    function syncAudioRunning() {
        if (!audioCtx) return;
        if (audioWanted()) {
            clearTimeout(audioSuspendTimer);
            audioSuspendTimer = 0;
            if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        } else if (audioCtx.state === 'running' && !audioSuspendTimer) {
            audioSuspendTimer = setTimeout(() => {
                audioSuspendTimer = 0;
                if (!audioWanted() && audioCtx.state === 'running') audioCtx.suspend().catch(() => {});
            }, AUDIO_SUSPEND_MS);
        }
    }

    // On a gesture: resume inside it (some browsers only allow the first resume there), then let
    // syncAudioRunning() put it back to sleep if Scene 4 isn't on screen.
    function unlockAudio() {
        audioUnlocked = true;
        if (!audioCtx) buildScene4Audio();
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        syncAudioRunning();
    }

    // Build the sound ahead, while the page is idle after Scene 1's light-up, and leave it suspended. Making
    // the AudioContext blocks the main thread for a moment (~100ms in testing); made inside the first click,
    // it stalled whatever that click opened (Marconi's popup dropped 5 frames).
    setTimeout(() => {
        const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 0));
        idle(() => {
            if (audioCtx) return;
            buildScene4Audio();
            if (audioCtx && !audioWanted()) audioCtx.suspend().catch(() => {});
        }, { timeout: 2000 });
    }, ARRIVAL_DONE_MS + 800);

    ['click', 'touchend', 'keydown'].forEach((type) => window.addEventListener(type, unlockAudio, { passive: true }));
    if (window.AudioSettings) {
        // The mute button joins the navbar; an unmute click is itself an unlocking gesture.
        AudioSettings.mountControls(unlockAudio);
        AudioSettings.onChange(() => { syncAudioRunning(); updateScene4Sound(); });
    }

    // Called every frame. Levels follow the tuning (and Marconi's popup); the keying of both Morse notes is
    // scheduled a little ahead on the audio clock, so it stays crisp whatever the frame rate.
    function updateScene4Sound() {
        if (!audioCtx || audioCtx.state !== 'running') return;
        const now = audioCtx.currentTime;
        const muted = window.AudioSettings ? AudioSettings.muted : false;
        const audible = !muted && sceneIndex === 2 ? 1 : 0;
        const t = scene4Shown;
        const levels = {
            staticLevel: audible * SOUND.staticLevel * (SOUND.staticFloor + (1 - SOUND.staticFloor) * scene4Noise()),
            toneLevel: audible * SOUND.toneLevel * clamp01(t * 1.4) * (marconiOpen ? 0 : 1),
            hz: SOUND.toneHz + SOUND.toneOffHz * (1 - clamp01(t)),
            sLevel: audible * SOUND.sLevel * (marconiOpen ? 1 : 0),
        };
        if (Math.abs(levels.staticLevel - lastAudio.staticLevel) > 0.0005) staticGain.gain.setTargetAtTime(levels.staticLevel, now, SOUND.fadeS);
        if (Math.abs(levels.toneLevel - lastAudio.toneLevel) > 0.0005) toneGain.gain.setTargetAtTime(levels.toneLevel, now, SOUND.fadeS);
        if (Math.abs(levels.hz - lastAudio.hz) > 0.5) toneOsc.frequency.setTargetAtTime(levels.hz, now, 0.05);
        if (Math.abs(levels.sLevel - lastAudio.sLevel) > 0.0005) sGain.gain.setTargetAtTime(levels.sLevel, now, 0.05);
        Object.assign(lastAudio, levels);

        // The station's keying: every mark starting between what's already scheduled and the lookahead.
        if (morseScheduledTo < now) morseScheduledTo = now;
        const until = now + SOUND.lookaheadS;
        for (let k = Math.floor(morseScheduledTo / morsePeriodS); k * morsePeriodS < until; k++) {
            for (const [start, len] of morseMarks) {
                const on = k * morsePeriodS + start * MORSE_UNIT_S;
                if (on < morseScheduledTo || on >= until) continue;
                keyGain.gain.setTargetAtTime(1, on, 0.004);
                keyGain.gain.setTargetAtTime(0, on + len * MORSE_UNIT_S, 0.004);
            }
        }
        morseScheduledTo = until;

        if (!marconiOpen) return;
        // Marconi's S. Its loop is lined up with the popup's lit dots, which run on the page clock from the
        // moment it opened -- also when the click that opened it was the one that made this context.
        const periodS = MARCONI_S_PERIOD_MS / 1000;
        const unitS = MARCONI_S_UNIT_MS / 1000;
        if (sStartAt < 0) {
            sStartAt = now + (marconiOpenedAt + MARCONI_S_FIRST_MS - performance.now()) / 1000;
            while (sStartAt < now) sStartAt += periodS;
            sScheduledTo = now;
        }
        for (let k = Math.max(0, Math.floor((sScheduledTo - sStartAt) / periodS)); sStartAt + k * periodS < until; k++) {
            for (const start of MARCONI_S_MARKS) {
                const on = sStartAt + k * periodS + start * unitS;
                if (on < sScheduledTo || on >= until) continue;
                sKeyGain.gain.setTargetAtTime(1, on, 0.004);
                sKeyGain.gain.setTargetAtTime(0, on + unitS, 0.004);
            }
        }
        sScheduledTo = until;
    }

    function stopMarconiS() {
        sStartAt = -1;
        if (!audioCtx || !sKeyGain) return;
        const now = audioCtx.currentTime;
        sKeyGain.gain.cancelScheduledValues(now);
        sKeyGain.gain.setValueAtTime(0, now);
    }

    /* ===================== Scene 4 - static, noise letters, the meter ===================== */
    // Drawn only while Scene 4 is on screen or sliding. The static is over the text only (the user's call),
    // which is straight on the dark wall, so it is pale specks.
    const staticCtx = staticCanvasEl.getContext('2d');
    const staticImage = staticCtx.createImageData(staticCanvasEl.width, staticCanvasEl.height);
    let staticLastDraw = 0;
    let noiseLastSwap = 0;
    let needleAngle = -55;

    function frameScene4(now) {
        const noise = scene4Noise();
        if (noise > 0.002 && now - staticLastDraw >= STATIC_FRAME_MS) {
            staticLastDraw = now;
            // Cream specks on transparency, mostly faint, a few bright: a seething haze over the writing.
            const px = staticImage.data;
            for (let i = 0; i < px.length; i += 4) {
                const r = Math.random();
                px[i] = 236; px[i + 1] = 224; px[i + 2] = 198;
                px[i + 3] = r * r * r * 200;
            }
            staticCtx.putImageData(staticImage, 0, 0);
        }

        if (now - noiseLastSwap >= NOISE_SWAP_MS) {
            noiseLastSwap = now;
            for (const g of decodeGlyphs) {
                if (g.noisy) g.el.dataset.n = NOISE_GLYPHS[Math.floor(Math.random() * NOISE_GLYPHS.length)];
            }
            if (marconiOpen) {
                for (const g of marconiGlyphs) {
                    if (g.noisy) g.el.dataset.n = NOISE_GLYPHS[Math.floor(Math.random() * NOISE_GLYPHS.length)];
                }
            }
        }
        if (marconiOpen) frameMarconi(now);

        // The needle rises with the signal, kicks on each Morse mark, and jitters with the static.
        const clockS = audioCtx && audioCtx.state === 'running' ? audioCtx.currentTime : now / 1000;
        const signal = Math.pow(clamp01(scene4Shown), 1.5);
        const keyed = morseKeyedAt(clockS) ? 1 : 0;
        const target = -55 + signal * (55 + 30 * keyed) + noise * (Math.random() - 0.5) * 18;
        needleAngle += (target - needleAngle) * 0.35;
        needleEl.style.rotate = `${needleAngle.toFixed(2)}deg`;
    }

    // Marconi's popup, while open (ms from opening): the wave reveals it over 0-1000 (CSS); the S dots light to
    // the S loop's clock; the static over the photo clears from MARCONI_CLEAR_FROM over MARCONI_CLEAR_MS (the
    // CSS unblurs it alongside); the card slides out at 1100 (CSS) and its facts decode from
    // MARCONI_DECODE_FROM over MARCONI_DECODE_MS.
    const MARCONI_CLEAR_FROM = 750;
    const MARCONI_CLEAR_MS = 1200;
    const MARCONI_DECODE_FROM = 1300;
    const MARCONI_DECODE_MS = 1200;
    const MARCONI_DOTS_HOLD_MS = 1400;          // how long the dots stay lit in each loop
    const marconiStaticCtx = marconiStaticEl.getContext('2d');
    const marconiStaticImage = marconiStaticCtx.createImageData(marconiStaticEl.width, marconiStaticEl.height);
    let marconiOpenedAt = 0;
    let marconiStaticLastDraw = 0;

    function frameMarconi(now) {
        const e = now - marconiOpenedAt;

        const clear = clamp01((e - MARCONI_CLEAR_FROM) / MARCONI_CLEAR_MS);
        marconiStaticEl.style.opacity = (1 - clear).toFixed(3);
        if (clear < 1 && now - marconiStaticLastDraw >= STATIC_FRAME_MS) {
            marconiStaticLastDraw = now;
            // Light and dark specks over the grey photo, like a bad picture coming in.
            const px = marconiStaticImage.data;
            for (let i = 0; i < px.length; i += 4) {
                const r = Math.random();
                const v = Math.random() < 0.5 ? 20 : 235;
                px[i] = v; px[i + 1] = v; px[i + 2] = v;
                px[i + 3] = r * r * 230;
            }
            marconiStaticCtx.putImageData(marconiStaticImage, 0, 0);
        }

        decodeScene4Glyphs(marconiGlyphs, clamp01((e - MARCONI_DECODE_FROM) / MARCONI_DECODE_MS));

        const s = e - MARCONI_S_FIRST_MS;
        const inLoop = s >= 0 ? s % MARCONI_S_PERIOD_MS : -1;
        marconiDotEls.forEach((dot, i) => {
            const on = MARCONI_S_MARKS[i] * MARCONI_S_UNIT_MS;
            dot.classList.toggle('is-lit', inLoop >= on && inLoop < MARCONI_DOTS_HOLD_MS);
            dot.classList.toggle('is-keyed', inLoop >= on && inLoop < on + MARCONI_S_UNIT_MS);
        });
    }

    buildScene4Scale();
    layoutScene4Aerial();
    decodeGlyphs =wrapScene4Glyphs(document.getElementById('scene4-body'), 1914);
    marconiGlyphs = wrapScene4Glyphs(marconiWrapEl.querySelector('.scene4-marconi-card-facts'), 1901);
    // The resting pose at 0. Not applyScene4Tuning(): that also closes Marconi, whose state is declared
    // further down and doesn't exist yet at this point.
    knobEl.style.rotate = `${DIAL_START}deg`;
    staticCanvasEl.style.opacity = String(STATIC_MAX);

    function renderFrame(now) {
        stepScene2Reveal(now);
        stepScene3Power(now);
        stepScene4Tuning();
        if (sceneIndex === 2 || sceneLeaving === 2) frameScene4(now);
        updateScene4Sound();
        requestAnimationFrame(renderFrame);
    }
    requestAnimationFrame(renderFrame);

    /* ===================== Scene 2 - Edison's label ===================== */
    // The label card lies hidden behind the photo. Clicking the photo tilts it aside to show the card (the
    // user's pick); clicking the photo again, clicking anywhere else, or scrolling back toward Scene 1 puts it
    // back over the card. The tilt is a CSS transition keyed on .is-open on the wrapper.
    let edisonCardOpen = false;

    function setEdisonCard(open) {
        edisonCardOpen = open;
        edisonWrapEl.classList.toggle('is-open', open);
    }

    edisonImgEl.addEventListener('click', () => setEdisonCard(!edisonCardOpen));

    /* ===================== Scene 3 - Tesla's label ===================== */
    // Same as Edison's. It closes the same ways, and also when the power is scrolled back off.
    let teslaCardOpen = false;

    function setTeslaCard(open) {
        teslaCardOpen = open;
        teslaWrapEl.classList.toggle('is-open', open);
    }

    teslaImgEl.addEventListener('click', () => setTeslaCard(!teslaCardOpen));

    /* ===================== Scene 4 - Marconi, from the hotspot ===================== */
    // Clicking "คลื่นวิทยุ" picks up Marconi's 1901 signal (the user's pick, "รับสัญญาณ S"): the popup opens as a
    // radio wave from under the word (the user's pick, "คลื่นแผ่เปิดรูป") with the kite photo under static,
    // his S (dot dot dot) lights and sounds, the photo clears, then it tilts aside by itself to show the card
    // hidden behind it, whose facts decode (frameMarconi; the tilt is CSS). Clicking the word again, clicking
    // anywhere else, or scrolling the text back puts it away -- the photo comes back over the card and the
    // circle shrinks back into the point it came from.
    let marconiOpen = false;

    // On the wall beside the operator photo, above the text (its left/right/top are CSS). On opening it is
    // lifted from its CSS top only if the photo, or the card behind it where that is taller, would come down
    // onto the text (the date line included), and never up under the navbar.
    const MARCONI_GAP_VH = 2;
    const MARCONI_TOP_MIN_VH = 9;
    const scene4TextEl = scene4El.querySelector('.scene4-text');

    function placeMarconi() {
        marconiWrapEl.style.top = '';   // back to the CSS top
        const scene = scene4El.getBoundingClientRect();
        const wrap = marconiWrapEl.getBoundingClientRect();
        const text = scene4TextEl.getBoundingClientRect();
        const vh = scene.height / 100;
        const height = Math.max(marconiWrapEl.offsetHeight, marconiCardEl.offsetTop + marconiCardEl.offsetHeight);
        const lowest = text.top - scene.top - MARCONI_GAP_VH * vh - height;
        const top = Math.max(MARCONI_TOP_MIN_VH * vh, Math.min(wrap.top - scene.top, lowest));
        marconiWrapEl.style.top = `${Math.round(top)}px`;
    }

    // Opening starts it fresh every time: the photo back under static, the facts back to noise, the S loop
    // from its first dot. Closing stops the S (the station's beep comes back up by itself).
    // The clicked word is below the popup, so the opening wave starts on the photo's bottom edge right above
    // the word (kept 10-90% across) and has to reach the photo's farthest top corner (the card behind it is
    // shown by the tilt, not the wave). Styles are flushed before .is-open goes on, so the circle grows from
    // this point rather than sliding over from wherever the last one was.
    function aimMarconiWave() {
        const wrap = marconiWrapEl.getBoundingClientRect();
        const word = hotspotEl.getBoundingClientRect();
        const x = Math.max(wrap.width * 0.1, Math.min(wrap.width * 0.9, word.left + word.width / 2 - wrap.left));
        const y = wrap.height;
        const reach = Math.hypot(Math.max(x, wrap.width - x), y);
        marconiWrapEl.style.setProperty('--wave-x', `${Math.round(x)}px`);
        marconiWrapEl.style.setProperty('--wave-y', `${Math.round(y)}px`);
        marconiWrapEl.style.setProperty('--wave-r', `${Math.ceil(reach)}px`);
        getComputedStyle(marconiPhotoEl).clipPath;
    }

    function setMarconi(open) {
        if (open === marconiOpen) return;
        marconiOpen = open;
        if (open) {
            placeMarconi();
            aimMarconiWave();
            marconiOpenedAt = performance.now();
            decodeScene4Glyphs(marconiGlyphs, 0);
            marconiStaticEl.style.opacity = '1';
            sStartAt = -1;
        } else {
            stopMarconiS();
            marconiDotEls.forEach((dot) => dot.classList.remove('is-lit', 'is-keyed'));
        }
        marconiWrapEl.classList.toggle('is-open', open);
    }

    hotspotEl.addEventListener('click', () => {
        if (scene4Shown >= 1) setMarconi(!marconiOpen);
    });

    document.addEventListener('click', (e) => {
        if (edisonCardOpen && e.target !== edisonImgEl) setEdisonCard(false);
        if (teslaCardOpen && e.target !== teslaImgEl) setTeslaCard(false);
        // contains(): the word is split into one span per letter (wrapScene4Glyphs), so the click's target
        // is a letter inside it.
        if (marconiOpen && !hotspotEl.contains(e.target)) setMarconi(false);
    });

    /* ===================== Input ===================== */
    const WHEEL_DEADZONE = 10; // px; swallows trackpad micro-deltas before any gesture sees them

    function handleWheel(e) {
        e.preventDefault();
        if (!scene1Ready || sceneTransitioning) return;
        if (Math.abs(e.deltaY) < WHEEL_DEADZONE) return;
        if (sceneIndex === 0) { handleScene2Reveal(e); return; }
        if (sceneIndex === 1) { handleScene3Power(e); return; }
        if (sceneIndex === 2) { handleScene4Tuning(e); return; }
    }

    // The wheel moves the target; stepScene2Reveal() does the drawing and the play-out. Only a scroll-down
    // with Scene 2 fully shown (on screen, not just asked for) goes on to Scene 3. A scroll-up with Scene 1
    // fully back does nothing.
    function handleScene2Reveal(e) {
        if (scene2Shown >= 1 && scene2Target >= 1 && e.deltaY > 0) {
            goToScene(1);
            return;
        }
        if (e.deltaY < 0 && edisonCardOpen) setEdisonCard(false);
        // Grabbing it mid play-out: resume from what is on screen, so a scroll against the play-out's
        // direction turns it around right there instead of first running the wrong way.
        if (scene2Settling) {
            scene2Target = scene2Shown;
            scene2Settling = false;
        }
        scene2Target = Math.max(0, Math.min(1, scene2Target + e.deltaY / SCENE2_DISTANCE));
        scene2Dir = Math.sign(e.deltaY);
        scene2LastWheelAt = performance.now();
    }

    // Same shape for Scene 3. Only a scroll-up with the line fully dark again hands back to Scene 2, and only
    // a scroll-down with Buffalo fully lit goes on to Scene 4.
    function handleScene3Power(e) {
        if (scene3Shown <= 0 && scene3Target <= 0 && e.deltaY < 0) {
            goToScene(0);
            return;
        }
        if (scene3Shown >= 1 && scene3Target >= 1 && e.deltaY > 0) {
            goToScene(2);
            return;
        }
        if (e.deltaY < 0 && teslaCardOpen) setTeslaCard(false);
        if (scene3Settling) {
            scene3Target = scene3Shown;
            scene3Settling = false;
        }
        scene3Target = Math.max(0, Math.min(1, scene3Target + e.deltaY / SCENE3_DISTANCE));
        scene3Dir = Math.sign(e.deltaY);
        scene3LastWheelAt = performance.now();
    }

    // Scene 4 clicks the knob one tick per scroll (SCENE4_STEP_LOCK_MS apart). Only a scroll-up with the knob
    // fully back at the start (on screen, not just asked for) hands back to Scene 3. A scroll-down on the
    // station does nothing yet -- Scene 5 seam: that is where goToScene(3) will go.
    function handleScene4Tuning(e) {
        if (scene4Step === 0 && scene4Shown <= 0 && e.deltaY < 0) {
            goToScene(1);
            return;
        }
        if (e.deltaY < 0) setMarconi(false);
        const now = performance.now();
        if (now - scene4LastStepAt < SCENE4_STEP_LOCK_MS) return;
        const next = Math.max(0, Math.min(SCENE4_STEPS, scene4Step + Math.sign(e.deltaY)));
        if (next === scene4Step) return;
        scene4LastStepAt = now;
        scene4Step = next;
        scene4Target = scene4Step / SCENE4_STEPS;
    }

    window.addEventListener('wheel', handleWheel, { passive: false });

    // Touch devices never fire 'wheel' events, and overflow: hidden disables native
    // touch-scroll too, so swipe has to be routed through the same logic.
    const TOUCH_THRESHOLD = 40;
    let touchStartY = null;

    function handleTouchStart(e) {
        touchStartY = e.touches[0].clientY;
    }

    function handleTouchMove(e) {
        if (touchStartY === null) return;
        const diffY = touchStartY - e.touches[0].clientY;
        if (Math.abs(diffY) > TOUCH_THRESHOLD) {
            touchStartY = e.touches[0].clientY;
            handleWheel({ deltaY: diffY, preventDefault: () => e.preventDefault() });
        }
    }

    function handleTouchEnd() {
        touchStartY = null;
    }

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    // So the overlay names the live gesture from the first frame.
    updateScrollDebug('scene2-reveal', 0, 1);
});
