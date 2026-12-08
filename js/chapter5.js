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
    const flemingEl = document.getElementById('scene-fleming');
    const flemingTextEl = flemingEl.querySelector('.fleming-text');
    const flemingHotspotEl = document.getElementById('fleming-hotspot');
    const audionCardEl = document.getElementById('fleming-audion-card');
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
    const broadcastEl = document.getElementById('scene-broadcast');
    const townEl = document.getElementById('broadcast-town');
    const wavesEl = document.getElementById('broadcast-waves');
    const broadcastHotspotEl = document.getElementById('broadcast-hotspot');
    const conradWrapEl = document.getElementById('broadcast-conrad-wrap');
    const conradRiseEl = document.getElementById('broadcast-conrad-rise');
    const endingEl = document.getElementById('scene-ending');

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
    // ✏️ 2026-11-28: arriving through the hand-over from Chapter 4, the lamp waits until its cover has gone
    // (js/next-chapter.js); otherwise NextChapter.ready has resolved already.
    const decodes = Array.from(scene1El.querySelectorAll('img'), (img) => img.decode().catch(() => {}));
    NextChapter.ready.then(() => {
        Promise.all(decodes).then(startScene1Arrival);
        setTimeout(startScene1Arrival, ARRIVAL_WAIT_MS);
    });
    [scene3El, flemingEl, scene4El].forEach((el) => el.querySelectorAll('img').forEach((img) => img.decode().catch(() => {})));

    /* ===================== Scene paging ===================== */
    // Scenes are 100vh siblings in one track, so page N rests at translateY(-N * 100vh). Same shape as
    // js/chapter4.js. Page 0 is the Menlo Park room (Scenes 1 and 2), page 1 is Scene 3 (Buffalo), page 2
    // Fleming's valve (story 5.3), page 3 Scene 4 (the tuning).
    const SCENE_COUNT = 6;
    const SCENE_TRANSITION_MS = 700; // keep in sync with .chapter5-track's CSS transition-duration

    let sceneIndex = 0;
    let sceneLeaving = -1;   // the page sliding out, while sceneTransitioning
    let sceneTransitioning = false;

    /* ===================== Recorded sound ===================== */
    // ✏️ 2026-12-02: music and the sounds of the pages that had none, through the shared chapters 4-6 mixer
    // (js/chapter-audio.js). The tuning and the ending keep their own synthesized sound (further down); the
    // music only dips under them. Files, sources and licences: assets/audio/chapter5/README.txt. Music is at
    // -20 LUFS, loops at -23, one-shots at a -2 dB peak.
    ChapterAudio.mount({
        dir: 'assets/audio/chapter5/',
        music: [{ src: 'commons-joplin-solace-1909.mp3', volume: 0.4, pages: [0, 1, 2, 3, 4, 5] }],
        ambience: {
            hum: { src: 'freesound-chungus43a-mains-hum-733736.mp3', volume: 0.12, pages: [0] },
            power: { src: 'freesound-logant547-transformer-buzz-677736.mp3', volume: 0.3, pages: [1] },
            tube: { src: 'freesound-soundsofthemachine-vacuum-tube-hum-832951.mp3', volume: 0.32, pages: [2] },
            night: { src: 'freesound-kyles-quiet-night-street-413949.mp3', volume: 0.28, pages: [4] },
        },
        sfx: {
            arc: { src: 'freesound-follytowers-high-voltage-discharge-415962.mp3', volume: 0.3 },
            filament: { src: 'freesound-fillsoko-light-switch-257958.mp3', volume: 0.5 },
            audion: { src: 'freesound-bassmosphere-relay-click-384701.mp3', volume: 0.35 },
            broadcast: { src: 'freesound-nobodyyouknowof-am-tuning-261873.mp3', volume: 0.35 },
        },
        duck: { 3: 0.35, 5: 0.5 },
    });
    // Buffalo's line is silent until the spark sets off, and Fleming's valve until its filament is lit.
    ChapterAudio.setLevel('power', 0);
    ChapterAudio.setLevel('tube', 0);
    let scene3LastLight = 0;

    function goToScene(newIndex) {
        if (sceneTransitioning || newIndex < 0 || newIndex >= SCENE_COUNT || newIndex === sceneIndex) return;
        setEdisonCard(false);
        setTeslaCard(false);
        setAudion(false);
        setMarconi(false);
        setConrad(false);
        if (newIndex > sceneIndex) setQuote(newIndex, false, true);   // on into a page: its quote comes with a scroll
        sceneTransitioning = true;
        sceneLeaving = sceneIndex;
        sceneIndex = newIndex;
        ChapterAudio.setScene(sceneIndex);
        resetReadGate();
        trackEl.style.transform = `translateY(-${sceneIndex * 100}dvh)`;
        TimelineNav.setActive(sceneIndex);
        syncAudioRunning();   // the radio's sound (tuning page, ending) wakes on the way in and sleeps on the way out
        // Election night's farm family and Conrad's garage, and the ending's intercept sheet, stay hidden until a
        // beat or a hotspot; decode them on the way in, so a large image isn't first decoded in the middle of a
        // beat. The ending's art is decoded a page early too, so its radio isn't decoded while the page slides
        // in. The typed sheet is only a CSS background (the word boxes), so it is decoded through an Image.
        const hiddenArt = { 4: [broadcastEl, endingEl], 5: [endingEl] }[sceneIndex] || [];
        hiddenArt.forEach((el) => el.querySelectorAll('img').forEach((img) => img.decode().catch(() => {})));
        if (hiddenArt.includes(endingEl)) typedSheet.decode().catch(() => {});
        setTimeout(() => { sceneTransitioning = false; sceneLeaving = -1; }, SCENE_TRANSITION_MS);
    }

    // The year ribbon (js/timeline-nav.js): dragging it scrolls the track with it (scrubTrack), and letting
    // go slides from there onto the page it lands on (jumpToScene), which starts from its first state, as if
    // you had just scrolled into it from the page before.
    function scrubTrack(f) {
        trackEl.style.transition = 'none';
        trackEl.style.transform = `translateY(-${f * (SCENE_COUNT - 1) * 100}dvh)`;
    }

    function jumpToScene(newIndex) {
        trackEl.style.transition = '';
        if (newIndex === sceneIndex || !scene1Ready || sceneTransitioning) {
            trackEl.style.transform = `translateY(-${sceneIndex * 100}dvh)`;
            return newIndex === sceneIndex;
        }
        // Left by a jump, the ending goes back to its start: nothing else would stop its typewriter.
        if (sceneIndex === 5) {
            endingBeat = 0;
            applyEndingBeat();
            stopEndingTypewriter();
        }
        goToScene(newIndex);
        setQuote(newIndex, false, true);   // a jump starts the page from its first state, quote down
        if (newIndex === 0) {
            scene2Target = 0;
            scene2Shown = 0;
            scene2Settling = false;
            applyScene2Reveal();
        }
        if (newIndex === 1) {
            scene3Target = 0;
            scene3Shown = 0;
            scene3Settling = false;
            applyScene3Power();
        }
        if (newIndex === 2) {
            flemingBeat = 0;
            applyFlemingBeat();
        }
        if (newIndex === 3) {
            scene4Step = 0;
            scene4Target = 0;
            scene4Shown = 0;
            applyScene4Tuning();
        }
        if (newIndex === 4) {
            broadcastBeat = 0;
            applyBroadcastBeat();
        }
        if (newIndex === 5) {
            endingBeat = 0;
            applyEndingBeat();
            stopEndingTypewriter();
        }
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
        add('.scene-title', [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -2dvh' }], 0, 300);
        add('.layer-room', [{ opacity: ROOM_SCENE1_OPACITY, translate: '0 0' },
            { opacity: ROOM_SCENE2_OPACITY, ...panTo('.layer-room') }], 0, 450);
        add('.scene1-bulb-wrap', [{ translate: '0 0', scale: '1' },
            { ...panTo('.scene1-bulb-wrap'), scale: cssVar('.scene1-bulb-wrap', '--scene2-scale') }], 0, 450);
        ['.scene1-glass-woulfe', '.scene1-glass-round', '.scene1-glass-jar'].forEach((selector) => {
            add(selector, [{ translate: '0 0' }, panTo(selector)], 0, 450);
        });
        // 380-700: the page title (✏️ 2026-11-26), the place and date, then the paragraph.
        add('.scene2-title', [{ opacity: 0, translate: '0 1dvh' }, { opacity: 1, translate: '0 0' }], 380, 530);
        add('.scene2-dateline', [{ opacity: 0, translate: '0 1dvh' }, { opacity: 1, translate: '0 0' }], 400, 550);
        add('.scene2-body', [{ opacity: 0, translate: '0 1.5dvh' }, { opacity: 1, translate: '0 0' }], 480, 700);
        // 720-1000: Edison's photo comes up out of the dark.
        add('.scene2-edison-wrap', [{ opacity: 0, scale: '0.96' }, { opacity: 1, scale: '1' }], 720, 1000);
    }

    // Edison only takes clicks once everything has arrived.
    function applyScene2Reveal() {
        const t = scene2Shown * SCENE2_TIMELINE_MS;
        scene2Anims.forEach((a) => { a.currentTime = t; });
        scene1El.classList.toggle('is-scene2-ready', scene2Shown >= 1);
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
        // The line buzzes as the spark runs, and arcs as Buffalo comes on (on the way there, not back).
        ChapterAudio.setLevel('power', clamp01(t / 0.08));
        if (light > 0 && scene3LastLight === 0 && sceneIndex === 1) ChapterAudio.play('arc');
        scene3LastLight = light;
        const glow = sputter(light);
        buffaloGlowEls.forEach((el) => { el.style.opacity = glow; });

        scene3El.classList.toggle('is-scene3-ready', t >= 1);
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
            shadows.push(`${x.toFixed(2)}vw ${y.toFixed(2)}dvh 0 ${size}px rgba(220, 230, 255, ${alpha.toFixed(2)})`);
        }
        document.getElementById('scene3-stars').style.boxShadow = shadows.join(', ');
    }
    buildScene3Stars();

    layoutScene3Wire();
    let wireLayoutQueued = false;
    window.addEventListener('resize', () => {
        if (wireLayoutQueued) return;
        wireLayoutQueued = true;
        requestAnimationFrame(() => { wireLayoutQueued = false; layoutScene3Wire(); layoutScene4Aerial(); layoutBroadcastWaves(); });
    });

    /* ===================== Fleming - the valve, beat by beat ===================== */
    // Each scroll plays one beat (the user's pick). A scroll here is a *round* of wheel events, as in
    // js/chapter4.js's Scene 2: a pause longer than FLEMING_ROUND_GAP_MS starts a new one, so a mouse notch,
    // a trackpad flick with its momentum tail, or the rest of the flick that slid this page in, each count
    // once. 0 = what looks like a plain lamp, 1 = its plate, 2 = the filament lit and the current crossing to the
    // plate, 3 = the last sentence (the radio waves that ran past the valve were taken out, the user's call).
    // The beats are classes on the scene and every change is a CSS transition (css/chapter5.css), so
    // scrolling back takes them off one at a time. Only a scroll-up at 0 goes back to Buffalo, and only a
    // scroll-down at 3 goes on to the tuning.
    const FLEMING_BEATS = 3;
    const FLEMING_ROUND_GAP_MS = 250;
    let flemingBeat = 0;
    let audionOpen = false;

    function applyFlemingBeat() {
        for (let n = 1; n <= FLEMING_BEATS; n++) flemingEl.classList.toggle(`is-beat-${n}`, flemingBeat >= n);
        flemingEl.classList.toggle('is-fleming-ready', flemingBeat >= FLEMING_BEATS);
        if (flemingBeat < FLEMING_BEATS) setAudion(false);
        ChapterAudio.setLevel('tube', flemingBeat >= 2 ? 1 : 0);   // the valve hums while its filament is lit
    }

    // On the print's canvas (656 x 1464), in % across and down, measured on the print.
    const FILAMENT_LEG = [[44.51, 46.45], [44.21, 42.35], [43.45, 38.25], [42.07, 34.84], [41.31, 31.42]];   // bottom up
    const PLATE_FACE_X = 49.7;              // the plate's left face
    const PLATE_TOP_Y = 31.28;
    const PLATE_BOTTOM_Y = 45.9;

    // The sparks of current, seeded so they are the same every visit: each leaves a point on the filament's
    // left leg and runs right to the plate's face (--run, in % of the canvas = cqw of .fleming-electrons).
    // They start one after another once the filament has come up.
    const ELECTRON_COUNT = 10;

    function buildFlemingElectrons() {
        let seed = 1904;
        const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        const legX = (y) => {
            for (let i = 1; i < FILAMENT_LEG.length; i++) {
                const [x0, y0] = FILAMENT_LEG[i - 1];
                const [x1, y1] = FILAMENT_LEG[i];
                if (y >= y1) return x0 + (x1 - x0) * ((y0 - y) / (y0 - y1));
            }
            return FILAMENT_LEG[FILAMENT_LEG.length - 1][0];
        };
        const host = document.getElementById('fleming-electrons');
        for (let i = 0; i < ELECTRON_COUNT; i++) {
            const y = PLATE_TOP_Y + 1.5 + rnd() * (PLATE_BOTTOM_Y - PLATE_TOP_Y - 3);
            const x = legX(y) + 0.4;
            const dur = 0.8 + rnd() * 0.5;
            const el = document.createElement('span');
            el.className = 'fleming-electron';
            el.style.left = `${x.toFixed(2)}%`;
            el.style.top = `${y.toFixed(2)}%`;
            el.style.setProperty('--run', (PLATE_FACE_X - 0.5 - x).toFixed(2));
            el.style.setProperty('--dur', `${dur.toFixed(2)}s`);
            el.style.setProperty('--delay', `${(0.6 + rnd() * dur).toFixed(2)}s`);
            host.appendChild(el);
        }
    }

    buildFlemingElectrons();

    /* ===================== Election night - the town, beat by beat ===================== */
    // Each scroll plays one beat, counted in wheel rounds exactly as on Fleming's page. 0 = the city at night,
    // only the shack lit; 1 = the broadcast (rings spread once from the aerial, listeners' windows light behind
    // them); 2 = Conrad standing by (his garage lights amber, his name becomes the hotspot); 3 = 1930 (the city
    // dims, the farm family, ten houses with four lit). Classes on the scene; every change is a CSS transition or
    // a one-shot animation (css/chapter5.css), so scrolling back takes them off one at a time. Only a scroll-up
    // at 0 goes back to the tuning.
    const BROADCAST_BEATS = 3;
    const BROADCAST_ROUND_GAP_MS = 250;
    let broadcastBeat = 0;

    function applyBroadcastBeat() {
        for (let n = 1; n <= BROADCAST_BEATS; n++) broadcastEl.classList.toggle(`is-beat-${n}`, broadcastBeat >= n);
        broadcastEl.classList.toggle('is-conrad-ready', broadcastBeat >= 2);
        if (broadcastBeat < 2) setConrad(false);
    }

    // Everything drawn on the photo is in its own frame, the SVG's viewBox (1600 x 900), so it is built once
    // and stays on its buildings at any size: the black silhouettes (the works with the shack and the aerial,
    // left; his house and garage, right) and the windows. The glow round the garage is a div behind the SVG
    // (.broadcast-garage-glow), so it fades on the compositor.
    // The listeners' windows are scattered over the photo's buildings (LISTENER_BUILDINGS, boxes measured on the
    // photo: x0, y0, x1, y1, how many), snapped to a grid so they sit in rows like real windows.
    const WAVE_MS = 2400;          // keep in sync with the broadcast-wave animation (css/chapter5.css)
    const WINDOW_SCATTER_MS = 250; // listeners don't all switch on the instant the ring passes
    const LISTENER_BUILDINGS = [
        [357, 513, 400, 575, 4], [400, 550, 450, 600, 3], [480, 511, 539, 585, 5], [539, 500, 645, 585, 9],
        [645, 490, 700, 585, 4], [747, 553, 827, 655, 7], [1013, 516, 1085, 612, 7], [1095, 468, 1152, 607, 7],
        [1200, 479, 1221, 575, 2], [1227, 569, 1435, 639, 8], [869, 575, 1008, 639, 6], [0, 553, 80, 628, 4],
        [150, 550, 200, 625, 3], [0, 765, 75, 828, 2], [96, 738, 192, 801, 3], [1250, 625, 1500, 700, 6],
    ];
    const WIN_W = 4.5;
    const WIN_H = 5.5;
    const WIN_GRID = [9, 11];
    const AERIAL_TOP = { x: 520, y: 700 };   // the rings start here and every listener's delay is measured from it
    const GARAGE_WIN = { x: 1379, y: 859 };  // the centre of Conrad's garage window
    const SVG_NS5 = 'http://www.w3.org/2000/svg';
    const bgEl = document.getElementById('broadcast-bg');
    const listenerWins = [];                 // { el, x, y, jitter } in viewBox units
    let broadcastGarage = { x: 0, y: 0 };    // the garage window's centre, px in the scene

    function svgEl(tag, attrs, parent) {
        const el = document.createElementNS(SVG_NS5, tag);
        for (const k in attrs) el.setAttribute(k, attrs[k]);
        parent.appendChild(el);
        return el;
    }

    function buildBroadcastTown() {
        let seed = 1920;
        const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

        const defs = svgEl('defs', {}, townEl);
        // The silhouettes catch a little of the photo's fog at the top and go black toward the bottom, so they
        // sit in the picture rather than on it.
        const fog = svgEl('linearGradient', { id: 'broadcast-silhouette-grad', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
        svgEl('stop', { offset: '0%', 'stop-color': '#151a26' }, fog);
        svgEl('stop', { offset: '30%', 'stop-color': '#0a0c13' }, fog);
        svgEl('stop', { offset: '100%', 'stop-color': '#040508' }, fog);

        // The works: a long hall along the river bank with a sawtooth roof over its left end, the shack on its
        // flat roof with the window lit -- on the air -- and the aerial strung from a short mast on the sawtooth
        // to the tall one on the shack.
        const roof = 792;
        let works = `M300 900V${roof}`;
        for (let t = 0; t < 3; t++) works += `L${300 + t * 43} ${roof - 16}L${343 + t * 43} ${roof}`;
        works += 'H478V770L528 765V792H610V900Z';
        svgEl('path', { d: works, class: 'broadcast-silhouette' }, townEl);
        svgEl('rect', { x: 488, y: 775, width: 15, height: 8, class: 'broadcast-shack-win' }, townEl);
        svgEl('path', {
            d: `M${AERIAL_TOP.x} 767V${AERIAL_TOP.y}M${AERIAL_TOP.x - 8} 712H${AERIAL_TOP.x + 8}M${AERIAL_TOP.x - 5} 740H${AERIAL_TOP.x + 5}`
                + `M343 776V728Q432 730 ${AERIAL_TOP.x} 712`,
            class: 'broadcast-mast',
        }, townEl);

        // Conrad's house, his garage built on at the right with its short mast, and the garage window that
        // lights amber on beat 2.
        svgEl('path', { d: 'M1275 900V822L1310 798L1345 822V838H1425V900Z', class: 'broadcast-silhouette' }, townEl);
        svgEl('path', { d: 'M1410 838V790M1403 796H1417', class: 'broadcast-mast' }, townEl);
        svgEl('rect', { x: GARAGE_WIN.x - 13, y: GARAGE_WIN.y - 7, width: 26, height: 14, class: 'broadcast-garage-win' }, townEl);

        LISTENER_BUILDINGS.forEach(([x0, y0, x1, y1, n]) => {
            const taken = new Set();
            const cols = Math.max(1, Math.floor((x1 - x0) / WIN_GRID[0]));
            const rows = Math.max(1, Math.floor((y1 - y0) / WIN_GRID[1]));
            for (let i = 0, tries = 0; i < n && tries < 50; tries++) {
                const c = Math.floor(rnd() * cols);
                const r = Math.floor(rnd() * rows);
                if (taken.has(`${c},${r}`)) continue;
                taken.add(`${c},${r}`);
                const x = x0 + (c + 0.5) * ((x1 - x0) / cols);
                const y = y0 + (r + 0.5) * ((y1 - y0) / rows);
                const el = svgEl('rect', { x: x - WIN_W / 2, y: y - WIN_H / 2, width: WIN_W, height: WIN_H, class: 'broadcast-win' }, townEl);
                listenerWins.push({ el, x, y, jitter: rnd() });
                i++;
            }
        });
    }

    // From the photo's frame to px on screen (the cover box's size depends on the window): where the rings
    // start and how far they must reach (the farthest corner of the scene), when each listener lights, and
    // where the garage window is, for Conrad's label to grow from. Re-run on resize.
    function layoutBroadcastWaves() {
        const scene = broadcastEl.getBoundingClientRect();
        const bg = bgEl.getBoundingClientRect();
        if (!bg.width) return;
        const toPx = (p) => ({
            x: bg.left - scene.left + (p.x / 1600) * bg.width,
            y: bg.top - scene.top + (p.y / 900) * bg.height,
        });
        const origin = toPx(AERIAL_TOP);
        const W = scene.width;
        const H = scene.height;
        const reach = Math.max(Math.hypot(origin.x, origin.y), Math.hypot(W - origin.x, origin.y),
            Math.hypot(origin.x, H - origin.y), Math.hypot(W - origin.x, H - origin.y));
        // The ring eases out (cubic), so invert that to find when it passes each window.
        listenerWins.forEach(({ el, x, y, jitter }) => {
            const p = toPx({ x, y });
            const t = 1 - Math.cbrt(1 - Math.min(1, Math.hypot(p.x - origin.x, p.y - origin.y) / reach));
            el.style.setProperty('--d', `${Math.round(t * WAVE_MS + jitter * WINDOW_SCATTER_MS)}ms`);
        });
        wavesEl.querySelectorAll('circle').forEach((c) => {
            c.setAttribute('cx', origin.x.toFixed(1));
            c.setAttribute('cy', origin.y.toFixed(1));
        });
        wavesEl.style.setProperty('--wave-reach', `${Math.ceil(reach)}px`);
        broadcastGarage = toPx(GARAGE_WIN);
    }

    buildBroadcastTown();
    layoutBroadcastWaves();

    /* ===================== The ending - the tube out, then the intercept sheet ===================== */
    // Each scroll plays one beat, in wheel rounds as on Fleming's page. 0 = the radio on, its dial lit, humming
    // with sound on; 1 = the tube out (in the words only), the dial dead, the hum sagging into silence
    // (updateScene4Sound); 2 = the view turns to the intercept sheet, its lines typing in to a typewriter's keys
    // (playEndingTypewriter). All the pictures are CSS on the classes.
    const ENDING_BEATS = 2;
    const ENDING_ROUND_GAP_MS = 250;
    let endingBeat = 0;

    function applyEndingBeat() {
        for (let n = 1; n <= ENDING_BEATS; n++) endingEl.classList.toggle(`is-beat-${n}`, endingBeat >= n);
    }

    // ✏️ 2026-12-06: scrolling back from beat 1, the dial and its light come back on gently instead of all at once.
    // Beat 1's dial-dies is a CSS animation, and dropping it starts no CSS transition (Chrome), so this fades them from
    // wherever the animation had got to (read before the class comes off) up to their own opacity.
    const endingDialEls = Array.from(endingEl.querySelectorAll('.ending-dial-glow, .ending-lamplight'));
    const ENDING_DIAL_BACK_MS = 900;
    let endingDialAnims = [];

    function readEndingDial() {
        return endingDialEls.map((el) => getComputedStyle(el).opacity);
    }

    function reviveEndingDial(from) {
        endingDialAnims = endingDialEls.map((el, i) =>
            el.animate([{ opacity: from[i] }, { opacity: getComputedStyle(el).opacity }], { duration: ENDING_DIAL_BACK_MS, easing: 'ease-out' }));
    }

    // A scroll down while it is still coming back: beat 1's flicker takes over (a script animation would sit over it).
    function stopReviveEndingDial() {
        endingDialAnims.forEach((a) => a.cancel());
        endingDialAnims = [];
    }

    // The intercept sheet's typed words, row by row, as [left, top, width, height] in % of the sheet's canvas and
    // n, the characters typed. Measured off the photo by parallax_ch5_tools/make_ending_sheet.py, which also
    // paints these bands out of intercept_sheet_1940s_blank.webp; each row's boxes tile its painted band exactly.
    // (n is no longer used: the words used to type in letter by letter.)
    const SHEET_GROUPS = [
        [[15.826, 14.635, 5.602, 1.875, 4], [21.429, 14.635, 8.613, 1.875, 6], [30.042, 14.635, 7.493, 1.875, 5], [37.535, 14.635, 5.742, 1.875, 4]],
        [[15.616, 17.344, 6.303, 1.615, 5]],
        [[15.826, 35.469, 4.692, 1.927, 3], [20.518, 35.469, 10.784, 1.927, 8], [31.303, 35.469, 13.866, 1.927, 11], [45.168, 35.469, 7.493, 1.927, 5], [52.661, 35.469, 16.036, 1.927, 13], [68.697, 35.469, 2.521, 1.927, 1]],
        [[15.686, 38.177, 6.793, 1.719, 5], [22.479, 38.177, 7.633, 1.719, 5], [30.112, 38.177, 7.563, 1.719, 5], [37.675, 38.177, 7.423, 1.719, 5], [45.098, 38.177, 7.563, 1.719, 5], [52.661, 38.177, 7.563, 1.719, 5], [60.224, 38.177, 7.493, 1.719, 5], [67.717, 38.177, 6.793, 1.719, 5]],
        [[15.756, 40.677, 6.863, 1.979, 5], [22.619, 40.677, 7.493, 1.979, 5], [30.112, 40.677, 7.563, 1.979, 5], [37.675, 40.677, 7.493, 1.979, 5], [45.168, 40.677, 7.493, 1.979, 5], [52.661, 40.677, 7.493, 1.979, 5], [60.154, 40.677, 7.283, 1.979, 5], [67.437, 40.677, 7.003, 1.979, 5]],
        [[15.826, 43.333, 6.863, 1.927, 5], [22.689, 43.333, 7.423, 1.927, 5], [30.112, 43.333, 7.493, 1.927, 5], [37.605, 43.333, 7.563, 1.927, 5], [45.168, 43.333, 7.493, 1.927, 5], [52.661, 43.333, 7.423, 1.927, 5], [60.084, 43.333, 7.493, 1.927, 5], [67.577, 43.333, 6.793, 1.927, 5]],
        [[15.826, 45.938, 6.863, 2.031, 5], [22.689, 45.938, 7.423, 2.031, 5], [30.112, 45.938, 7.493, 2.031, 5], [37.605, 45.938, 7.563, 2.031, 5], [45.168, 45.938, 7.423, 2.031, 5], [52.591, 45.938, 7.493, 2.031, 5], [60.084, 45.938, 7.563, 2.031, 5], [67.647, 45.938, 6.793, 2.031, 5]],
        [[15.756, 48.49, 6.863, 2.135, 5], [22.619, 48.49, 7.493, 2.135, 5], [30.112, 48.49, 7.563, 2.135, 5], [37.675, 48.49, 7.423, 2.135, 5], [45.098, 48.49, 7.563, 2.135, 5], [52.661, 48.49, 7.493, 2.135, 5], [60.154, 48.49, 7.493, 2.135, 5], [67.647, 48.49, 6.723, 2.135, 5]],
        [[15.826, 51.198, 6.863, 1.927, 5], [22.689, 51.198, 7.353, 1.927, 5], [30.042, 51.198, 7.563, 1.927, 5], [37.605, 51.198, 7.563, 1.927, 5], [45.168, 51.198, 5.882, 1.927, 4]],
        [[15.826, 54.01, 4.692, 1.875, 3], [20.518, 54.01, 5.322, 1.875, 3], [25.84, 54.01, 6.933, 1.875, 5]],
        [[16.106, 56.458, 5.042, 1.823, 4], [21.148, 56.458, 4.202, 1.823, 3]],
    ];
    // The typing's pace (knobs): a whole word appears at once, one key's knock with it (the user's pick: letter by
    // letter took ~18s and dragged). wordMs between words, returnMs more at each new row. The whole sheet takes
    // about 5s. Only the first `rows` rows of SHEET_GROUPS type in (the header, the call signs and three rows of
    // groups); the rest of the sheet stays blank, as if the message were still coming in. The whole sheet was
    // too much (the user's call); raise `rows` (up to 11) to type more of it.
    const TYPE = { startMs: 1300, wordMs: 60, returnMs: 150, rows: 6 };
    const endingKeys = [];      // every word's time from beat 2, ms: what the typewriter's sound is played from
    const typedSheet = new Image();     // the sheet as typed, behind the word boxes; decoded by goToScene
    typedSheet.src = 'assets/img/chapter5/intercept_sheet_1940s.webp';

    // The two sheets under the top one each slide in at their own speed, new every time (the user's call): a random
    // extra start offset and turn, duration and delay, set before beat 2's class goes on. One is always quick
    // and one slow (which is which is random too), so they never arrive together. The top sheet's own slide is
    // 1400ms (CSS).
    const UNDER_SPEEDS = [[700, 1200], [1800, 2600]];      // ms: the quick one, the slow one
    function randomizeEndingSheets() {
        const between = (lo, hi) => lo + Math.random() * (hi - lo);
        const order = Math.random() < 0.5 ? [0, 1] : [1, 0];
        endingEl.querySelectorAll('.ending-sheet-under').forEach((el, i) => {
            const [lo, hi] = UNDER_SPEEDS[order[i]];
            el.style.setProperty('--in-ms', `${Math.round(between(lo, hi))}ms`);
            el.style.setProperty('--in-delay', `${Math.round(between(0, 350))}ms`);
            el.style.setProperty('--in-x', `${between(8, 30).toFixed(1)}vw`);
            el.style.setProperty('--in-y', `${between(4, 18).toFixed(1)}dvh`);
            el.style.setProperty('--in-rot', `${between(-8, 8).toFixed(1)}deg`);
        });
    }

    // One box per word, its piece of the typed sheet set as a background sized and placed to line up with the
    // blank sheet beneath, and its turn (--t) for the CSS reveal.
    function buildEndingGroups() {
        const el = document.getElementById('ending-sheet-type');
        let t = TYPE.startMs;
        SHEET_GROUPS.slice(0, TYPE.rows).forEach((row, r) => {
            if (r > 0) t += TYPE.returnMs;
            row.forEach(([left, top, w, h], i) => {
                if (i > 0) t += TYPE.wordMs;
                const box = document.createElement('div');
                box.className = 'ending-type-g';
                Object.assign(box.style, {
                    left: `${left}%`, top: `${top}%`, width: `${w}%`, height: `${h}%`,
                    backgroundSize: `${10000 / w}% ${10000 / h}%`,
                    backgroundPosition: `${left / (100 - w) * 100}% ${top / (100 - h) * 100}%`,
                });
                box.style.setProperty('--t', `${t}ms`);
                el.appendChild(box);
                endingKeys.push({ at: t, ret: i === 0 && r > 0 });
            });
        });
    }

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
    }

    // Called every frame: the knob eases round to the tick it was clicked to.
    function stepScene4Tuning() {
        const before = scene4Shown;
        scene4Shown += (scene4Target - scene4Shown) * SCENE4_FOLLOW;
        if (Math.abs(scene4Target - scene4Shown) < 0.001) scene4Shown = scene4Target;
        if (scene4Shown !== before) applyScene4Tuning();
    }

    /* ===================== Scene 4 - the Morse on the air ===================== */
    // One message on a loop: five-letter cipher groups (the same kind of groups the paper in story 5.6 is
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
    // (dot dot dot) on a loop instead. The ending has its own sound, so it doesn't repeat this page (the user's
    // call): the low hum of a valve set, which sags and dies when the tube comes out, then a typewriter's keys
    // as the intercept sheet types in. Silent unless one of those two pages is on screen, and always through the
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
        humLevel: 0.06,        // the ending's radio, on: mains hum through a valve set's small speaker
        humHz: 60,
        humSagHz: 34,          // where its pitch sags to as the tube comes out
        humDieS: 0.5,          // time constant of its dying away (silent in ~2s)
        keyLevel: 0.2,         // the typewriter: one key
        returnLevel: 0.3,      // the heavier knock of the carriage return, before each new row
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
    let humGain = null;
    let humOscs = [];
    let keyBuf = null;
    let keyBus = null;
    let typeStartedAt = -1;     // page time beat 2 began typing; -1 = not typing
    let typeNext = 0;           // the next key in endingKeys to schedule
    const typeQueued = new Set();   // keys scheduled but not yet played, so going back can stop them
    const lastAudio = { staticLevel: -1, toneLevel: -1, hz: -1, sLevel: -1, hum: -1 };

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

        // The ending's hum: the mains note and its octave, dulled, as a small speaker gives it.
        const humDull = audioCtx.createBiquadFilter();
        humDull.type = 'lowpass';
        humDull.frequency.value = 350;
        humGain = audioCtx.createGain();
        humGain.gain.value = 0;
        humDull.connect(humGain).connect(audioCtx.destination);
        humOscs = [['sawtooth', 1, 1], ['sine', 2, 0.6]].map(([type, mult, level]) => {
            const osc = audioCtx.createOscillator();
            osc.type = type;
            osc.frequency.value = SOUND.humHz * mult;
            const g = audioCtx.createGain();
            g.gain.value = level;
            osc.connect(g).connect(humDull);
            osc.start();
            return { osc, mult };
        });

        // The typewriter: one short burst of noise that dies in ~30ms, played once per key through a band-pass,
        // a little higher or lower each time.
        keyBuf = audioCtx.createBuffer(1, Math.round(audioCtx.sampleRate * 0.05), audioCtx.sampleRate);
        const kd = keyBuf.getChannelData(0);
        for (let i = 0; i < kd.length; i++) kd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.006));
        keyBus = audioCtx.createBiquadFilter();
        keyBus.type = 'bandpass';
        keyBus.frequency.value = 2400;
        keyBus.Q.value = 1.1;
        keyBus.connect(audioCtx.destination);
    }

    // The context only runs while it can be heard: on Scene 4 or the ending, unmuted, after a click/tap/key. Anywhere else it
    // is suspended -- a running context costs a little all the time, even silent -- and it is resumed on the
    // way back in. Suspending waits AUDIO_SUSPEND_MS, so the levels have faded out first.
    const AUDIO_SUSPEND_MS = 500;
    let audioUnlocked = false;
    let audioSuspendTimer = 0;

    function audioWanted() {
        const muted = window.AudioSettings ? AudioSettings.muted : false;
        return audioUnlocked && !muted && (sceneIndex === 3 || sceneIndex === 5);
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
        ChapterAudio.unlock();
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
        const audible = !muted && sceneIndex === 3 ? 1 : 0;
        const t = scene4Shown;
        let levels = {
            staticLevel: audible * SOUND.staticLevel * (SOUND.staticFloor + (1 - SOUND.staticFloor) * scene4Noise()),
            toneLevel: audible * SOUND.toneLevel * clamp01(t * 1.4) * (marconiOpen ? 0 : 1),
            hz: SOUND.toneHz + SOUND.toneOffHz * (1 - clamp01(t)),
            sLevel: audible * SOUND.sLevel * (marconiOpen ? 1 : 0),
        };
        // The ending: none of the tuning page's sound, only the hum while the radio is on. When the tube comes
        // out it dies slowly and its pitch sags as it goes, the way a valve set winds down.
        const humOn = !muted && sceneIndex === 5 && endingBeat === 0 ? 1 : 0;
        levels.hum = humOn * SOUND.humLevel;
        if (sceneIndex === 5) Object.assign(levels, { staticLevel: 0, toneLevel: 0, sLevel: 0 });
        if (Math.abs(levels.staticLevel - lastAudio.staticLevel) > 0.0005) staticGain.gain.setTargetAtTime(levels.staticLevel, now, SOUND.fadeS);
        if (Math.abs(levels.toneLevel - lastAudio.toneLevel) > 0.0005) toneGain.gain.setTargetAtTime(levels.toneLevel, now, SOUND.fadeS);
        if (Math.abs(levels.hz - lastAudio.hz) > 0.5) toneOsc.frequency.setTargetAtTime(levels.hz, now, 0.05);
        if (Math.abs(levels.sLevel - lastAudio.sLevel) > 0.0005) sGain.gain.setTargetAtTime(levels.sLevel, now, 0.05);
        if (Math.abs(levels.hum - lastAudio.hum) > 0.0005) {
            const dying = levels.hum < lastAudio.hum && sceneIndex === 5 && endingBeat > 0;
            humGain.gain.setTargetAtTime(levels.hum, now, dying ? SOUND.humDieS : SOUND.fadeS);
            const hz = dying ? SOUND.humSagHz : SOUND.humHz;
            for (const { osc, mult } of humOscs) osc.frequency.setTargetAtTime(hz * mult, now, dying ? 0.6 : 0.05);
        }
        Object.assign(lastAudio, levels);

        scheduleEndingKeys(now, muted);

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

    // The typewriter, on beat 2 of the ending: every key due within the lookahead is put on the audio clock, at
    // the time its word is uncovered (endingKeys, the CSS reveal's own table). Keys whose moment has already
    // passed -- sound switched on, or the page woken, halfway through -- are skipped, not played in a heap.
    function playEndingTypewriter() {
        typeStartedAt = performance.now();
        typeNext = 0;
    }

    function stopEndingTypewriter() {
        typeStartedAt = -1;
        for (const src of typeQueued) {
            try { src.stop(); } catch (err) { /* already stopped */ }
        }
        typeQueued.clear();
    }

    function scheduleEndingKeys(now, muted) {
        if (typeStartedAt < 0 || muted || sceneIndex !== 5) return;
        const sinceStartS = (performance.now() - typeStartedAt) / 1000;
        const until = sinceStartS + SOUND.lookaheadS;
        while (typeNext < endingKeys.length && endingKeys[typeNext].at / 1000 < until) {
            const key = endingKeys[typeNext++];
            const lateS = sinceStartS - key.at / 1000;
            if (lateS > 0.05) continue;
            const src = audioCtx.createBufferSource();
            src.buffer = keyBuf;
            src.playbackRate.value = (key.ret ? 0.55 : 0.85) + Math.random() * 0.3;
            const g = audioCtx.createGain();
            g.gain.value = (key.ret ? SOUND.returnLevel : SOUND.keyLevel) * (0.75 + Math.random() * 0.25);
            src.connect(g).connect(keyBus);
            src.onended = () => typeQueued.delete(src);
            typeQueued.add(src);
            src.start(now + Math.max(0, -lateS));
        }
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
    buildEndingGroups();
    // The resting pose at 0. Not applyScene4Tuning(): that also closes Marconi, whose state is declared
    // further down and doesn't exist yet at this point.
    knobEl.style.rotate = `${DIAL_START}deg`;
    staticCanvasEl.style.opacity = String(STATIC_MAX);

    function renderFrame(now) {
        stepScene2Reveal(now);
        stepScene3Power(now);
        stepScene4Tuning();
        if (sceneIndex === 3 || sceneLeaving === 3) frameScene4(now);
        updateScene4Sound();
        updateReadGate();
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

    /* ===================== Fleming - the Audion, from the hotspot ===================== */
    // Clicking "แผ่นโลหะ" once all three beats have played puts de Forest's grid into the valve (the user's
    // pick): it draws itself between the filament and the plate, and the label comes up under the text
    // (all CSS, keyed on .is-audion-open). Clicking the word again, clicking anywhere
    // else, or scrolling back puts it away.
    const AUDION_GAP_VH = 2.5;

    function placeAudionCard() {
        const scene = flemingEl.getBoundingClientRect();
        const text = flemingTextEl.getBoundingClientRect();
        audionCardEl.style.top = `${Math.round(text.bottom - scene.top + (AUDION_GAP_VH * scene.height) / 100)}px`;
    }

    function setAudion(open) {
        if (open === audionOpen) return;
        audionOpen = open;
        if (open) placeAudionCard();
        if (open) ChapterAudio.play('audion');
        flemingEl.classList.toggle('is-audion-open', open);
    }

    flemingHotspotEl.addEventListener('click', () => {
        if (flemingBeat >= FLEMING_BEATS) setAudion(!audionOpen);
    });

    /* ===================== Election night - Conrad's label, from the hotspot ===================== */
    // Clicking "แฟรงก์ คอนราด" (from beat 2) brings up the photo of his garage station: it grows out of his
    // garage in the town, then tilts aside to show the card behind it (all CSS, keyed on .is-open). Clicking
    // the name again, clicking anywhere else, or scrolling back puts it away.
    let conradOpen = false;

    // The rise grows from the garage window, wherever the town put it at this size. Set while the label is
    // shut (it is invisible then), and flushed so the opening grows from here. The tilt takes the photo down
    // until its top edge (raised a little at one corner by the rotation) is CONRAD_GAP_VH below the card.
    const CONRAD_GAP_VH = 2.5;
    const conradCardEl = document.getElementById('broadcast-conrad-card');

    function aimConrad() {
        const scene = broadcastEl.getBoundingClientRect();
        const wrap = conradWrapEl.getBoundingClientRect();
        const x = scene.left + broadcastGarage.x - wrap.left;
        const y = scene.top + broadcastGarage.y - wrap.top;
        conradRiseEl.style.transformOrigin = `${Math.round(x)}px ${Math.round(y)}px`;
        const rotate = parseFloat(getComputedStyle(conradWrapEl).getPropertyValue('--tilt-rotate')) || 0;
        const lift = (wrap.width / 2) * Math.abs(Math.sin((rotate * Math.PI) / 180));
        const cardBottom = conradCardEl.offsetTop + conradCardEl.offsetHeight;
        const tiltY = cardBottom + lift + (CONRAD_GAP_VH * scene.height) / 100;
        conradWrapEl.style.setProperty('--tilt-y', `${Math.round(tiltY)}px`);
        getComputedStyle(conradRiseEl).transformOrigin;
    }

    function setConrad(open) {
        if (open === conradOpen) return;
        conradOpen = open;
        if (open) aimConrad();
        conradWrapEl.classList.toggle('is-open', open);
    }

    broadcastHotspotEl.addEventListener('click', () => {
        if (broadcastBeat >= 2) setConrad(!conradOpen);
    });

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
        if (audionOpen && !flemingHotspotEl.contains(e.target)) setAudion(false);
        // contains(): the word is split into one span per letter (wrapScene4Glyphs), so the click's target
        // is a letter inside it.
        if (marconiOpen && !hotspotEl.contains(e.target)) setMarconi(false);
        if (conradOpen && !broadcastHotspotEl.contains(e.target)) setConrad(false);
    });

    /* ===================== Holding a page ===================== */
    // A page doesn't hand straight on to the next one, or back to the one before (the user's call): once it's at
    // its last state (all its text up), it takes LEAVE_ROUNDS scroll-downs to go on, and at its first state it
    // takes LEAVE_ROUNDS scroll-ups to go back -- the first does nothing, the second goes. Each has to be its own
    // round of the wheel (a pause, then a scroll), so one long trackpad swipe counts once. Moving off that state,
    // or changing page, starts the count again.
    const LEAVE_ROUNDS = 2;
    const LEAVE_ROUND_GAP_MS = 250;
    let leaveRounds = 0;        // scroll-downs at the last state
    let backRounds = 0;         // scroll-ups at the first state

    function resetReadGate() {
        leaveRounds = 0;
        backRounds = 0;
    }

    // Per page: is it at its last state (the one it goes on from)? Checked every frame.
    function atLastState() {
        switch (sceneIndex) {
            case 0: return scene2Shown >= 1;
            case 1: return scene3Shown >= 1;
            case 2: return flemingBeat === FLEMING_BEATS;
            case 3: return scene4Step === SCENE4_STEPS && scene4Shown >= 1;
            case 4: return broadcastBeat === BROADCAST_BEATS;
            default: return false;
        }
    }

    // ...and at its first state (the one it goes back from)? Scenes 1-2 is the first page: nothing to go back to.
    function atFirstState() {
        switch (sceneIndex) {
            case 1: return scene3Shown <= 0;
            case 2: return flemingBeat === 0;
            case 3: return scene4Step === 0 && scene4Shown <= 0;
            case 4: return broadcastBeat === 0;
            case 5: return endingBeat === 0;
            default: return false;
        }
    }

    function updateReadGate() {
        if (!atLastState()) leaveRounds = 0;
        if (!atFirstState()) backRounds = 0;
    }

    // Called on a scroll that would change page (dir 1 = on, -1 = back): counts it (when it's a new round) and
    // says whether this one goes.
    function readGateOpen(dir = 1) {
        if (wheelGap <= LEAVE_ROUND_GAP_MS) return false;
        if (dir > 0) return ++leaveRounds >= LEAVE_ROUNDS;
        return ++backRounds >= LEAVE_ROUNDS;
    }

    /* ===================== The quotes ===================== */
    // ✏️ 2026-12-06 (the user, after chapter 2's): pages 1-5 each have a real quote in a full-screen window
    // (.scene-quote in chapter5.html, css/chapter5.css "Real quotes"). At a page's last state the first of its two
    // leaving scrolls brings the quote up instead of doing nothing, and the second goes on, so it costs no extra
    // scroll. A scroll-up takes it away first. Going on into a page shows it without one; coming back into a page
    // finds it still up (nothing plays again on the way back). The ending has none: it hands over to Chapter 6.
    const quoteEls = [scene1El, scene3El, flemingEl, scene4El, broadcastEl].map((el) => el.querySelector('.scene-quote'));
    let swallowRound = false;   // the rest of the round that brought a quote up or took it away does nothing else

    function isQuoteOn(i) {
        return !!quoteEls[i] && quoteEls[i].classList.contains('is-q');
    }

    function setQuote(i, on, instant) {
        const el = quoteEls[i];
        if (!el) return;
        const fig = el.querySelector('figure');
        if (instant) {
            el.style.transition = 'none';
            fig.style.transition = 'none';
        }
        el.classList.toggle('is-q', on);
        el.setAttribute('aria-hidden', on ? 'false' : 'true');
        if (instant) {
            void el.offsetWidth;
            el.style.transition = '';
            fig.style.transition = '';
        }
    }

    // Each page's scroll-down at its last state, in place of `if (readGateOpen()) goToScene(next)`.
    function leaveForward(next) {
        if (quoteEls[sceneIndex] && !isQuoteOn(sceneIndex)) {
            if (wheelGap <= LEAVE_ROUND_GAP_MS) return;
            setEdisonCard(false);
            setTeslaCard(false);
            setAudion(false);
            setMarconi(false);
            setConrad(false);
            setQuote(sceneIndex, true);
            leaveRounds = 1;    // it was the first of the two
            swallowRound = true;
            return;
        }
        if (readGateOpen()) goToScene(next);
    }

    /* ===================== Input ===================== */
    const WHEEL_DEADZONE = 10; // px; swallows trackpad micro-deltas before any gesture sees them
    // Time since the wheel event before this one -- every event, during a slide or in the dead zone too, so
    // a burst is still one burst after the page it started on has gone (handleFlemingBeats).
    let lastWheelAt = -Infinity;
    let wheelGap = Infinity;

    function handleWheel(e) {
        e.preventDefault();
        const now = performance.now();
        // A swipe says itself whether it's a new round (e.gap, see the touch handlers); the wheel is timed.
        wheelGap = e.gap !== undefined ? e.gap : now - lastWheelAt;
        lastWheelAt = now;
        if (wheelGap > LEAVE_ROUND_GAP_MS) swallowRound = false;
        if (!scene1Ready || sceneTransitioning) return;
        if (Math.abs(e.deltaY) < WHEEL_DEADZONE) return;
        if (swallowRound) return;
        // A scroll-up with the quote up takes it away, and nothing else (see "The quotes").
        if (e.deltaY < 0 && isQuoteOn(sceneIndex)) {
            if (wheelGap > LEAVE_ROUND_GAP_MS) {
                setQuote(sceneIndex, false);
                leaveRounds = 0;
                swallowRound = true;
            }
            return;
        }
        if (sceneIndex === 0) { handleScene2Reveal(e); return; }
        if (sceneIndex === 1) { handleScene3Power(e); return; }
        if (sceneIndex === 2) { handleFlemingBeats(e); return; }
        if (sceneIndex === 3) { handleScene4Tuning(e); return; }
        if (sceneIndex === 4) { handleBroadcastBeats(e); return; }
        if (sceneIndex === 5) { handleEndingBeats(e); return; }
    }

    // The wheel moves the target; stepScene2Reveal() does the drawing and the play-out. Only a scroll-down
    // with Scene 2 fully shown (on screen, not just asked for) goes on to Scene 3. A scroll-up with Scene 1
    // fully back does nothing.
    function handleScene2Reveal(e) {
        if (scene2Shown >= 1 && scene2Target >= 1 && e.deltaY > 0) {
            leaveForward(1);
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
    // a scroll-down with Buffalo fully lit goes on to Fleming's valve.
    function handleScene3Power(e) {
        if (scene3Shown <= 0 && scene3Target <= 0 && e.deltaY < 0) {
            if (readGateOpen(-1)) goToScene(0);
            return;
        }
        if (scene3Shown >= 1 && scene3Target >= 1 && e.deltaY > 0) {
            leaveForward(2);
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

    // One beat per round of wheel events (the first event after a pause); applyFlemingBeat() puts the
    // classes on. A scroll-up also puts the Audion's label away.
    function handleFlemingBeats(e) {
        if (wheelGap <= FLEMING_ROUND_GAP_MS) return;
        const dir = Math.sign(e.deltaY);
        if (dir < 0) setAudion(false);
        if (dir < 0 && flemingBeat === 0) {
            if (readGateOpen(-1)) goToScene(1);
            return;
        }
        if (dir > 0 && flemingBeat === FLEMING_BEATS) {
            leaveForward(3);
            return;
        }
        flemingBeat += dir;
        applyFlemingBeat();
        if (dir > 0 && flemingBeat === 2) ChapterAudio.play('filament');
    }

    // Scene 4 clicks the knob one tick per scroll (SCENE4_STEP_LOCK_MS apart). Only a scroll-up with the knob
    // fully back at the start (on screen, not just asked for) hands back to Fleming's valve. A scroll-down on
    // the station, fully turned, goes on to election night -- but only as a new round of the wheel, so the
    // rest of the burst that clicked the last tick doesn't carry straight through.
    function handleScene4Tuning(e) {
        if (scene4Step === 0 && scene4Shown <= 0 && e.deltaY < 0) {
            if (readGateOpen(-1)) goToScene(2);
            return;
        }
        if (scene4Step === SCENE4_STEPS && scene4Shown >= 1 && e.deltaY > 0) {
            if (wheelGap > BROADCAST_ROUND_GAP_MS) leaveForward(4);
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

    // One beat per round of wheel events, as on Fleming's page; applyBroadcastBeat() puts the classes on. A
    // scroll-up also puts Conrad's label away. A scroll-down at 3 goes on to the ending.
    function handleBroadcastBeats(e) {
        if (wheelGap <= BROADCAST_ROUND_GAP_MS) return;
        const dir = Math.sign(e.deltaY);
        if (dir < 0) setConrad(false);
        if (dir < 0 && broadcastBeat === 0) {
            if (readGateOpen(-1)) goToScene(3);
            return;
        }
        if (dir > 0 && broadcastBeat === BROADCAST_BEATS) {
            leaveForward(5);
            return;
        }
        broadcastBeat += dir;
        applyBroadcastBeat();
        if (dir > 0 && broadcastBeat === 1) ChapterAudio.play('broadcast');   // the rings leave the aerial
    }

    // The same for the ending. A scroll-up at 0 goes back to election night; a scroll-down at 2 does nothing here:
    // the chapter ends on the intercept sheet (the user's pick), and js/next-chapter.js counts those scrolls for the
    // hand-over to Chapter 6. Beat 2 starts the typewriter; leaving it stops it.
    function handleEndingBeats(e) {
        if (wheelGap <= ENDING_ROUND_GAP_MS) return;
        const dir = Math.sign(e.deltaY);
        if (dir < 0 && endingBeat === 0) {
            if (readGateOpen(-1)) goToScene(4);
            return;
        }
        if (dir > 0 && endingBeat === ENDING_BEATS) return;
        const dialFrom = dir < 0 && endingBeat === 1 ? readEndingDial() : null;
        if (dir > 0) stopReviveEndingDial();
        endingBeat += dir;
        if (endingBeat === 2) randomizeEndingSheets();
        applyEndingBeat();
        if (dialFrom) reviveEndingDial(dialFrom);
        if (endingBeat === 2) playEndingTypewriter();
        else stopEndingTypewriter();
    }

    window.addEventListener('wheel', handleWheel, { passive: false });

    // Touch devices never fire 'wheel' events, and overflow: hidden disables native
    // touch-scroll too, so swipe has to be routed through the same logic, in TOUCH_THRESHOLD chunks.
    // One swipe is one round of the wheel: its first chunk comes as a new round (gap: Infinity), the rest
    // as the same round (gap: 0), so the holds and beats count swipes, not how fast the finger moved. A
    // swipe that changes the page stops there, and a second finger (a pinch) is not a swipe.
    // ✏️ 2026-12-06: the rest of a page-changing swipe is still held from the browser (touchSpent). Let go, the
    // browser took it over as a scroll of its own, and then ate the next tap as "stop scrolling" -- the first
    // tap after swiping to a page did nothing on a phone (same fix as js/chapter6.js).
    const TOUCH_THRESHOLD = 40;
    const TOUCH_BLOCK_PX = 10;  // past this it's a swipe, not a tap: keep the browser's own gestures out
    let touchStartY = null;
    let touchFresh = false;
    let touchScene = 0;
    let touchSpent = false;
    let touchSwipe = false;   // this touch has moved past TOUCH_BLOCK_PX

    function handleTouchStart(e) {
        touchSpent = false;
        touchSwipe = false;
        if (e.touches.length > 1) { touchStartY = null; return; }
        touchStartY = e.touches[0].clientY;
        touchFresh = true;
        touchScene = sceneIndex;
    }

    function handleTouchMove(e) {
        if (touchSpent && e.touches.length === 1) { if (e.cancelable) e.preventDefault(); return; }
        if (touchStartY === null) return;
        if (e.touches.length > 1) { touchStartY = null; return; }
        if (sceneIndex !== touchScene) { touchStartY = null; touchSpent = true; if (e.cancelable) e.preventDefault(); return; }
        const diffY = touchStartY - e.touches[0].clientY;
        // ✏️ 2026-12-07: past TOUCH_BLOCK_PX the whole touch is a swipe and is held from the browser to its end. Each
        // chunk below starts diffY again from 0, and a small move let through after one handed the rest of the touch
        // to the browser (and the next tap with it) on a swipe that changed a beat, not the page.
        if (Math.abs(diffY) > TOUCH_BLOCK_PX) touchSwipe = true;
        if (touchSwipe && e.cancelable) e.preventDefault();
        if (Math.abs(diffY) > TOUCH_THRESHOLD) {
            touchStartY = e.touches[0].clientY;
            handleWheel({ deltaY: diffY, gap: touchFresh ? Infinity : 0, preventDefault() {} });
            touchFresh = false;
        }
    }

    function handleTouchEnd() {
        touchStartY = null;
    }

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    /* ===================== Torch ===================== */
    // ✏️ 2026-11-26: a faint warm light follows the pointer over every page (.c5-torch in css/chapter5.css reads
    // --torch-x / --torch-y). Copied from initChapter2Torch in js/chapter2.js: on a touch screen there is no
    // pointer to follow between touches, so it sweeps slowly by itself when nobody has touched for a while
    // (not with reduced motion).
    function initChapter5Torch() {
        const rootStyle = document.documentElement.style;
        const SWEEP_AFTER_MS = 2500;
        const coarse = window.matchMedia('(pointer: coarse)').matches;
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let x = window.innerWidth * 0.5;
        let y = window.innerHeight * 0.45;
        let lastTouch = 0;
        let rafId = null;

        function put(tx, ty) {
            rootStyle.setProperty('--torch-x', `${tx.toFixed(1)}px`);
            rootStyle.setProperty('--torch-y', `${ty.toFixed(1)}px`);
        }

        function frame(now) {
            rafId = null;
            if (coarse && !still && now - lastTouch > SWEEP_AFTER_MS) {
                const t = now / 1000;
                put(window.innerWidth * (0.5 + 0.32 * Math.sin(t * 0.45)), window.innerHeight * (0.45 + 0.2 * Math.sin(t * 0.7 + 1)));
                if (!document.hidden) rafId = requestAnimationFrame(frame);
                return;
            }
            put(x, y);
            if (coarse && !still) rafId = requestAnimationFrame(frame); // keep watching for the idle sweep
        }

        function kick() {
            if (rafId === null) rafId = requestAnimationFrame(frame);
        }

        window.addEventListener('pointermove', (e) => {
            x = e.clientX;
            y = e.clientY;
            if (e.pointerType !== 'mouse') lastTouch = performance.now();
            kick();
        }, { passive: true });
        window.addEventListener('touchstart', (e) => {
            x = e.touches[0].clientX;
            y = e.touches[0].clientY;
            lastTouch = performance.now();
            kick();
        }, { passive: true });
        document.addEventListener('visibilitychange', kick);
        kick();
    }
    initChapter5Torch();

    // The ending carries the year of election night before it.
    TimelineNav.mount({
        years: ['1879', '1896', '1904', '1914', '1920', '1920'],
        canJump: () => scene1Ready && !sceneTransitioning,
        scrub: scrubTrack,
        jump: jumpToScene,
    });

    // ✏️ 2026-11-28: the hand-over to Chapter 6 (js/next-chapter.js): its sign comes up once the ending's sheet has
    // typed in and rested.
    NextChapter.mount({ from: 5, atEnd: () => sceneIndex === 5 && endingBeat === ENDING_BEATS && !sceneTransitioning });
});
