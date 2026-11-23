document.addEventListener('DOMContentLoaded', () => {

    const trackEl = document.querySelector('.chapter3-track');
    const collageEl = document.getElementById('scene-collage');
    const stageEl = document.getElementById('collage-stage');

    /* ===================== Language ===================== */
    // Site is Thai-only. Render data-th content once on load.
    document.querySelectorAll('[data-th]').forEach((el) => {
        el.textContent = el.dataset.th;
    });

    /* ===================== The title - the collage, under siege ===================== */
    // Things, machines and places of the Middle Ages, cut off their ground (chapter3.html, css/chapter3.css).
    // The arrival (the user's pick, mock D): the buildings and siege engines (data-arrival="rise") spring up
    // from below, then each object (data-arrival="fling") is flung in from off-screen, from the left and right in
    // turn, on a high arc, spinning, and lands in its place with a thud: it squashes, dust puffs where it lands,
    // the collage shakes. The title is flung last and lands hardest. Hover lifts a piece (CSS); click flings it in
    // again. About 4 s in all (the user's call). No sound.
    const COLLAGE_RISE_FIRST_MS = 100;       // the first building starts rising
    const COLLAGE_RISE_STAGGER_MS = 100;     // between one building and the next
    const COLLAGE_RISE_MS = 800;
    const COLLAGE_FLING_STAGGER_MS = 130;    // between one object's launch and the next
    const COLLAGE_FLING_MS = 850;            // an object's flight
    const COLLAGE_TITLE_GAP_MS = 250;        // after the last object's launch, the title's
    const COLLAGE_TITLE_FLING_MS = 950;
    const COLLAGE_SHAKE = 0.4;               // how far the collage jolts at a landing, in % of its width
    const COLLAGE_TITLE_SHAKE = 1.2;         // at the title's
    const COLLAGE_WAIT_MS = 2000;            // start anyway if the art hasn't decoded by then

    const pieces = [...stageEl.querySelectorAll('.collage-piece')];
    const risers = pieces.filter((el) => el.dataset.arrival === 'rise');
    const flyers = pieces.filter((el) => el.dataset.arrival === 'fling');
    const titleEl = document.getElementById('collage-title');

    // The collage shakes at a landing: a few jolts, dying away.
    function shake(amount) {
        const px = amount * stageEl.clientWidth / 100;
        const k = [];
        for (let i = 0; i < 7; i++) {
            const f = 1 - i / 7;
            const jx = (Math.random() - 0.5) * px * f;
            const jy = (Math.random() - 0.5) * px * f;
            k.push({ transform: `translate(${jx.toFixed(1)}px, ${jy.toFixed(1)}px)` });
        }
        k.push({ transform: 'none' });
        stageEl.animate(k, { duration: 260, easing: 'linear' });
    }

    // A puff of dust at the bottom of what landed.
    function dust(el, big) {
        const r = el.getBoundingClientRect();
        const s = stageEl.getBoundingClientRect();
        const d = document.createElement('div');
        d.className = 'collage-dust';
        d.style.left = `${r.left + r.width / 2 - s.left}px`;
        d.style.top = `${r.bottom - s.top - r.height * 0.06}px`;
        stageEl.appendChild(d);
        d.animate([
            { transform: 'scale(0.3)', opacity: 0.9 },
            { transform: big ? 'scale(2.4, 1.6)' : 'scale(1.5, 1.1)', opacity: 0 },
        ], { duration: 700, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.then(() => d.remove());
    }

    function thud(el, big) {
        el.querySelector('.collage-img, .collage-strip').animate([
            { transform: 'scale(1.12, 0.84)' }, { transform: 'scale(0.96, 1.05)' }, { transform: 'none' },
        ], { duration: 300, easing: 'ease-out' });
        dust(el, big);
        shake(big ? COLLAGE_TITLE_SHAKE : COLLAGE_SHAKE);
    }

    // The flight: a quadratic arc from a launch point below one side of the screen, peaking above it, spinning
    // and swelling toward the eye at the top. Built as keyframes of the piece's offset from its place.
    function fling(el, delay, fromLeft, big) {
        const land = el.querySelector('.collage-land');
        if (land.arrival) land.arrival.cancel();
        const s = stageEl.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2 - s.left;
        const cy = r.top + r.height / 2 - s.top;
        const x0 = (fromLeft ? -0.25 : 1.25) * s.width - cx;
        const y0 = 1.05 * s.height - cy;
        const yc = (-0.55 + Math.random() * 0.2) * s.height - cy;
        const spin = (fromLeft ? 1 : -1) * (360 + Math.random() * 360);
        const N = 18;
        const k = [];
        for (let i = 0; i <= N; i++) {
            const t = i / N;
            const u = 1 - t;
            const x = x0 * u;
            const y = u * u * y0 + 2 * t * u * yc;
            const scale = 0.45 + 0.55 * t + 0.35 * Math.sin(Math.PI * t);
            k.push({
                transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(spin * u).toFixed(1)}deg) scale(${scale.toFixed(3)})`,
                opacity: t < 0.05 ? 0 : 1,
            });
        }
        land.arrival = land.animate(k, {
            duration: big ? COLLAGE_TITLE_FLING_MS : COLLAGE_FLING_MS,
            delay,
            easing: 'cubic-bezier(.35,.15,.55,1)',
            fill: 'both',
        });
        land.arrival.finished.then(() => thud(el, big)).catch(() => {});
    }

    // A building springs up from below the page, a little past its place, and settles.
    function rise(el, delay) {
        const land = el.querySelector('.collage-land');
        if (land.arrival) land.arrival.cancel();
        land.arrival = land.animate([
            { transform: 'translateY(60dvh) scaleY(0.7)', opacity: 0 },
            { offset: 0.2, opacity: 1 },
            { offset: 0.75, transform: 'translateY(-2dvh) scaleY(1.04)' },
            { transform: 'none', opacity: 1 },
        ], { duration: COLLAGE_RISE_MS, delay, easing: 'cubic-bezier(.25,.8,.35,1)', fill: 'both' });
    }

    let collageStarted = false;
    let collageReady = false;

    function startCollage() {
        if (collageStarted) return;
        collageStarted = true;
        requestAnimationFrame(() => {
            collageEl.classList.add('is-playing');
            risers.forEach((el, i) => rise(el, COLLAGE_RISE_FIRST_MS + i * COLLAGE_RISE_STAGGER_MS));
            const t0 = COLLAGE_RISE_FIRST_MS + risers.length * COLLAGE_RISE_STAGGER_MS + 200;
            flyers.forEach((el, i) => fling(el, t0 + i * COLLAGE_FLING_STAGGER_MS, i % 2 === 0, false));
            const tTitle = t0 + flyers.length * COLLAGE_FLING_STAGGER_MS + COLLAGE_TITLE_GAP_MS;
            fling(titleEl, tTitle, true, true);
            setTimeout(() => {
                collageReady = true;
                updateScrollDebug('collage', 1, 1);
            }, tTitle + COLLAGE_TITLE_FLING_MS + 300);
        });
    }

    // Click a piece: it goes back and comes again the way it came first.
    pieces.forEach((el) => el.addEventListener('click', () => {
        if (!collageStarted) return;
        if (el.dataset.arrival === 'rise') rise(el, 0);
        else fling(el, 0, Math.random() < 0.5, false);
    }));

    Promise.all(pieces.map((el) => el.querySelector('img').decode().catch(() => {}))).then(startCollage);
    setTimeout(startCollage, COLLAGE_WAIT_MS);

    /* ===================== Story 3.1 - The scriptorium ===================== */
    const scriptoriumEl = document.getElementById('scene-scriptorium');
    const leafEl = document.getElementById('scriptorium-leaf');
    const quillEl = document.getElementById('scriptorium-quill');
    const inkCircle = document.getElementById('scriptorium-ink-circle');
    const paintCircle = document.getElementById('scriptorium-paint-circle');
    const hotspot = document.getElementById('scriptorium-hotspot');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const LEAF_WIDTH = 1475, LEAF_HEIGHT = 2052; // the SVG's viewBox
    const HAND_X = 0.40, HAND_Y = 0.575;
    const NIB_Y = 0.325; // keep aligned with the quill's CSS top
    let inkFrame = 0;
    let quillArrival;
    let inkAudio, inkSample, inkSource;

    function unlockInkAudio() {
        if (AudioSettings.muted) return;
        if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        inkAudio ||= new Audio();
        if (inkAudio.state !== 'running') inkAudio.resume().catch(() => {});
    }

    function stopInkSound() {
        if (inkSource) inkSource.stop();
        inkSource = null;
    }

    function playInkSound(seep) {
        if (inkAudio?.state !== 'running' || AudioSettings.muted) return;
        if (!inkSample) {
            const rate = inkAudio.sampleRate;
            inkSample = inkAudio.createBuffer(1, Math.ceil(rate * 0.8), rate);
            const samples = inkSample.getChannelData(0);
            let noise = 0;
            for (let i = 0; i < samples.length; i++) {
                const t = i / rate;
                noise = 0.82 * noise + 0.18 * (2 * Math.random() - 1);
                const tap = 0.55 * Math.sin(2 * Math.PI * (250 - 100 * t) * t) * Math.exp(-52 * t);
                const spread = 0.25 * noise * Math.min(1, t * 20) * Math.exp(-5 * t);
                samples[i] = tap + spread;
            }
        }
        stopInkSound();
        const source = inkAudio.createBufferSource();
        const volume = inkAudio.createGain();
        volume.gain.value = AudioSettings.gain(0.25);
        source.buffer = inkSample;
        source.connect(volume).connect(inkAudio.destination);
        source.onended = () => {
            source.disconnect();
            volume.disconnect();
            if (inkSource === source) inkSource = null;
        };
        source.start(0, 0, seep ? inkSample.duration : 0.12);
        inkSource = source;
    }

    AudioSettings.mountControls(unlockInkAudio);
    AudioSettings.onChange(() => {
        if (AudioSettings.muted) stopInkSound();
    });
    window.addEventListener('pointerup', unlockInkAudio);

    function setCodexOpen(open) {
        scriptoriumEl.classList.toggle('is-card-open', open);
        hotspot.setAttribute('aria-expanded', String(open));
    }

    function showScriptoriumCopy() {
        scriptoriumEl.classList.add('is-ready');
        scriptoriumEl.inert = false;
    }

    // The ink mask leads and the painted mask follows. Both end past the farthest corner.
    function spreadInk(x, y, duration, onFinish) {
        cancelAnimationFrame(inkFrame);
        const cx = x * LEAF_WIDTH;
        const cy = y * LEAF_HEIGHT;
        const end = Math.hypot(Math.max(cx, LEAF_WIDTH - cx), Math.max(cy, LEAF_HEIGHT - cy)) + 100;
        for (const circle of [inkCircle, paintCircle]) {
            circle.setAttribute('cx', cx);
            circle.setAttribute('cy', cy);
        }
        const start = performance.now();
        function frame(now) {
            const progress = duration ? Math.max(0, Math.min(1, (now - start) / duration)) : 1;
            const radius = end * (1 - (1 - progress) ** 2);
            inkCircle.setAttribute('r', radius);
            paintCircle.setAttribute('r', Math.max(0, radius - 330 * (1 - progress)));
            if (progress < 1) inkFrame = requestAnimationFrame(frame);
            else onFinish?.();
        }
        frame(start);
    }

    function inkEffect(parent, kind, x, y) {
        const el = document.createElement('span');
        el.className = `scriptorium-effect scriptorium-${kind}`;
        el.style.left = `${x * 100}%`;
        el.style.top = `${y * 100}%`;
        parent.appendChild(el);
        return el;
    }

    function splashInk(parent, x, y) {
        for (let i = 0; i < 9; i++) {
            const fleck = inkEffect(parent, 'fleck', x, y);
            const angle = (i + Math.random()) * Math.PI * 2 / 9;
            const distance = 1.5 + Math.random() * 4;
            const size = 2 + Math.random() * 4;
            fleck.style.width = fleck.style.height = `${size}px`;
            const offset = `translate(${Math.cos(angle) * distance}vmin, ${Math.sin(angle) * distance * 0.65}vmin)`;
            fleck.animate([
                { transform: 'scale(0.3)', opacity: 1 },
                { offset: 0.32, transform: offset, opacity: 1, easing: 'ease-out' },
                { transform: offset, opacity: 0 },
            ], { duration: 1500, fill: 'both' }).finished.then(() => fleck.remove(), () => {});
        }
    }

    function dropInk(parent, x, fromY, toY, delay, onLand) {
        const drop = inkEffect(parent, 'drop', x, fromY);
        drop.animate([
            { top: `${fromY * 100}%`, transform: 'scale(0)' },
            { offset: 0.52, top: `${fromY * 100}%`, transform: 'scale(1)', easing: 'ease-in' },
            { top: `${toY * 100}%`, transform: 'scale(0.8, 1.5)' },
        ], { duration: 1250, delay, fill: 'both' }).finished.then(() => {
            drop.remove();
            onLand();
        }, () => {});
    }

    function startScriptorium() {
        if (reducedMotion.matches) {
            spreadInk(HAND_X, HAND_Y, 0, showScriptoriumCopy);
            return;
        }
        quillArrival = quillEl.animate([
            { translate: '0 -2rem', rotate: '-4deg', opacity: 0 },
            { offset: 0.2, translate: '0 0', rotate: '0deg', opacity: 1 },
            { offset: 0.7, translate: '0 0', rotate: '0deg', opacity: 1 },
            { translate: '3rem -5rem', rotate: '8deg', opacity: 0 },
        ], { duration: 2550, easing: 'ease-in-out' });
        dropInk(leafEl, HAND_X, NIB_Y, HAND_Y, 480, () => {
            playInkSound(true);
            splashInk(leafEl, HAND_X, HAND_Y);
            spreadInk(HAND_X, HAND_Y, 2100, showScriptoriumCopy);
        });
    }

    function stopScriptorium() {
        scriptoriumEl.inert = true;
        cancelAnimationFrame(inkFrame);
        quillArrival?.cancel();
        stopInkSound();
        scriptoriumEl.querySelectorAll('.scriptorium-effect').forEach((el) => {
            el.getAnimations().forEach((animation) => animation.cancel());
            el.remove();
        });
        setCodexOpen(false);
    }

    function resetScriptorium() {
        scriptoriumEl.classList.remove('is-ready');
        inkCircle.setAttribute('r', 0);
        paintCircle.setAttribute('r', 0);
    }

    scriptoriumEl.addEventListener('click', (e) => {
        if (e.target.closest('#scriptorium-hotspot')) {
            setCodexOpen(!scriptoriumEl.classList.contains('is-card-open'));
        } else if (!e.target.closest('.scriptorium-card')) {
            if (scriptoriumEl.classList.contains('is-card-open')) {
                setCodexOpen(false);
                return;
            }
            if (reducedMotion.matches || e.target.closest('.scriptorium-text, .scriptorium-hint')) return;
            const onLeaf = leafEl.contains(e.target);
            const rect = (onLeaf ? leafEl : scriptoriumEl).getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;
            if (onLeaf) {
                playInkSound(true);
                splashInk(leafEl, x, y);
                spreadInk(x, y, 1500);
            } else if (!scriptoriumEl.querySelector('.scriptorium-drop')) {
                dropInk(scriptoriumEl, x, y - 0.25, y, 0, () => {
                    playInkSound(false);
                    splashInk(scriptoriumEl, x, y);
                    const blot = inkEffect(scriptoriumEl, 'blot', x, y);
                    blot.animate([
                        { transform: 'scale(0.2)', opacity: 1 },
                        { offset: 0.3, transform: 'scale(1)', opacity: 1 },
                        { transform: 'scale(1)', opacity: 0 },
                    ], { duration: 3000, fill: 'both' }).finished.then(() => blot.remove(), () => {});
                });
            }
        }
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && scriptoriumEl.classList.contains('is-card-open')) {
            setCodexOpen(false);
            hotspot.focus({ preventScroll: true });
        }
    });

    /* ===================== Scene paging ===================== */
    // Pages are 100vh siblings in one track, so page N rests at translateY(-N * 100vh). Page 0 is the title
    // (the collage). The story pages come next, one per round.
    const SCENE_NAMES = ['collage', 'scriptorium'];
    const SCENE_COUNT = SCENE_NAMES.length;
    const SCENE_TRANSITION_MS = 700; // keep in sync with .chapter3-track's CSS transition-duration

    let sceneIndex = 0;
    let sceneTransitioning = false;

    function goToScene(newIndex) {
        if (sceneTransitioning || newIndex < 0 || newIndex >= SCENE_COUNT || newIndex === sceneIndex) return;
        sceneTransitioning = true;
        const leavingScriptorium = sceneIndex === 1;
        if (leavingScriptorium) stopScriptorium();
        if (newIndex === 1) unlockInkAudio();
        sceneIndex = newIndex;
        resetHold();
        trackEl.style.transform = `translateY(-${sceneIndex * 100}dvh)`;
        updateScrollDebug(SCENE_NAMES[sceneIndex], 1, 1);
        document.getElementById('scroll-debug-overlay').hidden = sceneIndex === 1;
        TimelineNav.setActive(sceneIndex);
        setTimeout(() => {
            sceneTransitioning = false;
            if (sceneIndex === 1) startScriptorium();
            if (leavingScriptorium) resetScriptorium();
        }, SCENE_TRANSITION_MS);
    }

    // The year ribbon (js/timeline-nav.js): dragging it scrolls the track with it (scrubTrack), and letting
    // go slides from there onto the page it lands on (jumpToScene).
    function scrubTrack(f) {
        trackEl.style.transition = 'none';
        trackEl.style.transform = `translateY(-${f * (SCENE_COUNT - 1) * 100}dvh)`;
    }

    function jumpToScene(newIndex) {
        trackEl.style.transition = '';
        if (newIndex === sceneIndex || sceneTransitioning || !collageReady) {
            trackEl.style.transform = `translateY(-${sceneIndex * 100}dvh)`;
            return newIndex === sceneIndex;
        }
        goToScene(newIndex);
    }

    // Each arrival decodes only the page after it, so the drag decodes each page it passes.
    function decodePage(i) {
        document.getElementById(`scene-${SCENE_NAMES[i]}`).querySelectorAll('img')
            .forEach((img) => img.decode().catch(() => {}));
    }

    /* ===================== Holding a page ===================== */
    // As in chapters 5-6 (the user's call): it takes LEAVE_ROUNDS scroll-downs to go on from a page, and
    // LEAVE_ROUNDS scroll-ups to go back -- the first does nothing, the second goes. Each has to be its own
    // round of the wheel, so one long trackpad swipe counts once. Changing page starts the count again.
    const LEAVE_ROUNDS = 2;
    const LEAVE_ROUND_GAP_MS = 250;
    let leaveRounds = 0;
    let backRounds = 0;

    function resetHold() {
        leaveRounds = 0;
        backRounds = 0;
    }

    // Called on a scroll that would change page (dir 1 = on, -1 = back): counts it (when it's a new round) and
    // says whether this one goes.
    function holdOpen(dir, newRound) {
        if (!newRound) return false;
        if (dir > 0) return ++leaveRounds >= LEAVE_ROUNDS;
        return ++backRounds >= LEAVE_ROUNDS;
    }

    /* ===================== Input ===================== */
    const WHEEL_DEADZONE = 10; // px; swallows trackpad micro-deltas
    let lastWheelAt = -Infinity;

    function handleWheel(e) {
        e.preventDefault();
        const now = performance.now();
        const newRound = now - lastWheelAt > LEAVE_ROUND_GAP_MS;
        lastWheelAt = now;
        if (Math.abs(e.deltaY) >= WHEEL_DEADZONE) scrollScene(Math.sign(e.deltaY), newRound);
    }

    function scrollScene(dir, newRound) {
        if (sceneTransitioning) return;
        if (sceneIndex === 0) {
            // The title: on to the first story once the collage is in. Nothing before it to go back to.
            if (dir > 0 && collageReady && holdOpen(1, newRound)) goToScene(1);
        } else if (dir < 0 && newRound) {
            if (scriptoriumEl.classList.contains('is-card-open')) setCodexOpen(false);
            else if (holdOpen(-1, newRound)) goToScene(0);
        }
    }

    window.addEventListener('wheel', handleWheel, { passive: false });

    // The pages move by transform; the document itself never scrolls. If something scrolls it by script, put
    // it straight back.
    window.addEventListener('scroll', () => {
        if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
    }, { passive: true });

    // Touch devices never fire 'wheel' events, so a swipe is routed through the same logic.
    const TOUCH_THRESHOLD = 40;
    const TOUCH_BLOCK_PX = 10;  // past this it's a swipe, not a tap: keep the browser's own gestures out
    let touchStartY = null;
    let touchHandled = false;

    window.addEventListener('touchstart', (e) => {
        touchStartY = e.touches.length === 1 ? e.touches[0].clientY : null;
        touchHandled = false;
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
        if (touchStartY === null) return;
        const diffY = touchStartY - e.touches[0].clientY;
        if ((touchHandled || Math.abs(diffY) > TOUCH_BLOCK_PX) && e.cancelable) e.preventDefault();
        if (!touchHandled && Math.abs(diffY) <= TOUCH_THRESHOLD) return;
        if (touchHandled) return;
        touchHandled = true;
        scrollScene(Math.sign(diffY), true);
    }, { passive: false });
    window.addEventListener('touchend', () => {
        touchStartY = null;
        if (sceneIndex === 1) unlockInkAudio();
    }, { passive: true });
    window.addEventListener('touchcancel', () => { touchStartY = null; }, { passive: true });

    // So the overlay names the live page from the first frame.
    updateScrollDebug('collage', 0, 1);

    // The title carries the first story's year.
    TimelineNav.mount({
        years: ['700', '700'],
        canJump: () => !sceneTransitioning && collageReady,
        prepare: decodePage,
        scrub: scrubTrack,
        jump: jumpToScene,
    });
});
