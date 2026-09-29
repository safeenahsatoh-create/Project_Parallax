document.addEventListener('DOMContentLoaded', () => {

    const trackEl = document.querySelector('.chapter4-track');
    const scene1El = document.querySelector('.scene-1');
    const trainEl = document.getElementById('layer-train');
    const cloudBgLeftEl = document.getElementById('cloud-bg-left');
    const cloudBgRightEl = document.getElementById('cloud-bg-right');
    const cloudFgLeftEl = document.getElementById('cloud-fg-left');
    const cloudFgRightEl = document.getElementById('cloud-fg-right');

    /* ===================== Mouse Tracking ===================== */
    let mouseX = 0, mouseY = 0;
    let currentMouseX = 0, currentMouseY = 0;

    document.addEventListener('mousemove', (e) => {
        // Normalize mouse to -1 to 1 range
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    /* ===================== Language ===================== */
    // Site is Thai-only. Render data-th content once on load.
    document.querySelectorAll('[data-th]').forEach((el) => {
        el.textContent = el.dataset.th;
    });

    /* ===================== Scene paging ===================== */
    // Scenes are 100vh siblings in one track, so scene N rests at translateY(-N * 100vh).
    // goToScene() is the only place sceneIndex changes, and it doubles as the enter-hook
    // dispatcher -- same shape as js/chapter2.js.
    const SCENE_COUNT = 3;
    const SCENE_TRANSITION_MS = 700; // keep in sync with .chapter4-track's CSS transition-duration

    let sceneIndex = 0;
    let sceneTransitioning = false;

    function goToScene(newIndex) {
        if (sceneTransitioning || newIndex < 0 || newIndex >= SCENE_COUNT || newIndex === sceneIndex) return;
        trackEl.style.transition = ''; // restore the CSS-driven snap; the exit drag disabled it
        if (newIndex === 1 && sceneIndex === 0) enterScene2Forward();
        if (newIndex === 2 && sceneIndex === 1) enterScene3Forward();
        if (newIndex === 1 && sceneIndex === 2) enterScene2Backward();
        if (newIndex === 0 && sceneIndex === 1) enterScene1Backward();
        sceneTransitioning = true;
        sceneIndex = newIndex;
        // Scene 1 is a light wall, Scene 2 a dark sky -- the fixed navbar has to invert with it.
        document.body.classList.toggle('ch4-dark-scene', sceneIndex >= 1);
        trackEl.style.transform = `translateY(-${sceneIndex * 100}vh)`;
        setTimeout(() => { sceneTransitioning = false; }, SCENE_TRANSITION_MS);
    }

    /* ===================== Scene 1 - train shrink ===================== */
    // Storyboard board 1 -> board 2: the train's visible bounds go from
    // (240,85)-(1590,1080) to roughly (90,430)-(950,1010) on the 1920x1080 reference,
    // i.e. the shrunken centre sits (-413px, +155px) off the full-size one. Those two px
    // offsets are the percentages below (of the train box's own size).
    // The train has two poses and no in-between: one scroll commits it from one to the
    // other and CSS animates the transform. It is deliberately NOT wheel-linked.
    let scene1TrainShrunk = false;
    let scene1TrainAnimating = false;
    const SCENE1_TRAIN_MS = 900;      // keep in sync with the transition on .layer-train
    // The resting pose deviates from board 1's full-bleed train on purpose -- it read as too
    // dominant, so it sits 10% down. Safe to shrink about the centre because the asset's bottom
    // is a soft fade (alpha tapers from row ~1020 and is gone by ~1071), not a hard crop, so
    // lifting it off the frame edge exposes no cut line. Keep in sync with .layer-train's
    // resting scale in css/chapter4.css, which is what shows for the first frame.
    const TRAIN_START_SCALE = 0.90;
    // Board 2's parked pose is untouched by the above: percentage translates resolve against the
    // *unscaled* box and scale() sits last in the transform list, so these three still land the
    // shrunken train exactly where the storyboard put it.
    const TRAIN_END_SCALE = 0.60;
    const TRAIN_END_X = -21.5;        // % of the train box's own width
    const TRAIN_END_Y = 14.3;         // % of its own height

    function applyScene1Train() {
        const t = scene1TrainShrunk ? 1 : 0;
        updateScrollDebug('scene1-train', t, 1);
        // An inline transform replaces the CSS resting one outright, so the -50%/-50%
        // centring has to be reproduced here.
        const x = -50 + TRAIN_END_X * t;
        const y = -50 + TRAIN_END_Y * t;
        const s = TRAIN_START_SCALE + (TRAIN_END_SCALE - TRAIN_START_SCALE) * t;
        trainEl.style.transform = `translate(${x}%, ${y}%) scale(${s})`;
    }

    // One mouse notch, one trackpad flick and one swipe each deliver a *burst* of wheel
    // events, so the lock is what makes a burst commit exactly once and swallows the
    // momentum tail -- same pairing goToScene() uses in js/chapter2.js.
    function commitScene1Train(shrunk) {
        if (scene1TrainAnimating || shrunk === scene1TrainShrunk) return;
        scene1TrainShrunk = shrunk;
        scene1TrainAnimating = true;
        applyScene1Train();
        setTimeout(() => { scene1TrainAnimating = false; }, SCENE1_TRAIN_MS);
    }

    /* ===================== Scene 1 -> 2 - train exit fly ===================== */
    // After the train has parked (shrunk), the next scroll-down fires the diagonal exit
    // animation and commits Scene 2 in the same gesture. No drag -- one flick, one commit.
    const TRAIN_EXIT_MS = 2500; // keep in sync with the animation duration in css/chapter4.css

    /* ===================== Scene 2 - clouds parting ===================== */
    // Storyboard board 2: the two cloud banks slide outward off the sides, uncovering the
    // heading and body text that sit behind them at a lower z-index. Enough travel to clear the
    // text, not enough to leave the frame -- the leftover haze at each edge keeps the smog.
    let scene2CloudProgress = 0;
    const SCENE2_CLOUD_THRESHOLD = 1200; // px of wheel delta for the full part
    // Reading pause at both ends of the part (user's rule): once the clouds are fully open, one
    // wheel round does nothing and the next one goes on to Scene 3; once fully closed, the same
    // on the way back to Scene 1. A "round" is a burst of wheel events -- a pause longer than
    // SCENE2_ROUND_GAP_MS starts a new one -- so a fast multi-notch spin still counts as one.
    const SCENE2_ROUND_GAP_MS = 250;
    let scene2LastWheelAt = 0;
    let scene2EdgeDir = 0;    // +1 = held at the open edge, -1 = at the closed edge, 0 = not held
    let scene2EdgeRounds = 0; // new rounds pushed against that edge so far
    // Travel is a % of the cloud's own cover box, not vw. On a window taller than 16:9 that box is
    // 177.78vh wide -- far wider than the viewport -- so a vw-based travel would move the bank only
    // a small fraction of its own width and leave the title still hazed. A % keeps the parting
    // looking identical in proportion to the art at any window shape, and on a 16:9 window the two
    // units are the same thing anyway.
    // Travel is measured from the resting pose, so this and CLOUD_REST's x move together: pushing
    // the banks further apart at rest without dropping this by the same amount would carry them
    // that much further out at full part too, and the left bank's edge haze is only ~40px wide to
    // begin with. Rest x -5 paired with travel -5 leaves the parted end state bit-identical.
    const CLOUD_REST = [
        { el: cloudBgLeftEl, x: -63.3, y: -58.1, s: 1.0, dir: -1, partPct: 40, zoomGain: 0.1, isFg: false },
        { el: cloudBgRightEl, x: -25.8, y: -57.5, s: 1.0, dir: 1, partPct: 40, zoomGain: 0.1, isFg: false },
        { el: cloudFgLeftEl, x: -70, y: -50, s: 1.25, dir: -1, partPct: 150, zoomGain: 1.5, isFg: true },
        { el: cloudFgRightEl, x: -10, y: -50, s: 1.25, dir: 1, partPct: 150, zoomGain: 1.5, isFg: true }
    ];

    let currentScene2CloudProgress = 0;

    function applyScene2Clouds() {
        updateScrollDebug('scene2-cloud', scene2CloudProgress, SCENE2_CLOUD_THRESHOLD);
    }

    function renderScene2Clouds() {
        currentScene2CloudProgress += (scene2CloudProgress - currentScene2CloudProgress) * 0.08;
        const t = Math.min(1, currentScene2CloudProgress / SCENE2_CLOUD_THRESHOLD);

        CLOUD_REST.forEach((c) => {
            if (!c.el) return;
            const x = c.x + c.dir * t * c.partPct;
            const s = c.s + c.zoomGain * t;
            if (c.isFg) {
                const op = Math.max(0, 1 - (t * 1.5));
                c.el.style.opacity = op;
            }
            
            // Mouse Parallax (Foreground moves more than background)
            const pxOffset = currentMouseX * (c.isFg ? -40 : -15);
            const pyOffset = currentMouseY * (c.isFg ? -15 : -5);
            
            c.el.style.transform = `translate(calc(${x}% + ${pxOffset}px), calc(${c.y}% + ${pyOffset}px)) scale(${s})`;
        });
        requestAnimationFrame(renderScene2Clouds);
    }
    requestAnimationFrame(renderScene2Clouds);

    /* ===================== Scene 3 - Set 1 <-> Set 2 swap ===================== */
    // Hybrid, per the user: the photos follow the wheel while it turns, and once it stops they
    // play on by themselves to whichever end the last scroll was heading for -- never left
    // hanging mid-air. One timeline covers the whole swap: 0 = Set 1 home, 1 = Set 2 home.
    // It is a set of *paused* Web Animations whose currentTime JS sets every frame, so the same
    // curves can be scrubbed by the wheel and played out on their own. Poses live in the CSS
    // (--scene3-off per photo); the flight timings live here.
    const SCENE3_DURATION_MS = 700;                    // each photo's flight
    const SCENE3_OUT_DELAYS = [0, 60, 120];            // Set 1 leaves, staggered
    const SCENE3_IN_DELAYS = [330, 390, 450];          // Set 2 starts while Set 1 is ~47% gone
    const SCENE3_TIMELINE_MS = 450 + SCENE3_DURATION_MS;
    const SCENE3_EASE = 'cubic-bezier(0.5, 0, 0.2, 1)';
    const SCENE3_SWAP_DISTANCE = 1200; // px of wheel for the whole swap (~12 notches)
    const SCENE3_SETTLE_MS = 150;      // no wheel for this long = "stopped", so play it out
    // The user asked for it slower, so the play-out runs the 1150ms timeline over 1800ms instead
    // of at 1x, and the wheel-follow eases in more gently (same 0.08 the cloud parting uses).
    const SCENE3_PLAYOUT_MS = 1800;    // time for a play-out across the whole swap
    const SCENE3_FOLLOW = 0.08;        // per-frame ease toward the wheel's target

    let scene3Target = 0;    // where the wheel has asked to be
    let scene3Shown = 0;     // what is on screen
    let scene3Dir = 1;       // sign of the last scroll -- decides which end a settle plays to
    let scene3LastWheelAt = 0;
    let scene3Settling = false;
    let scene3LastFrame = 0;

    // Opacity is linear with each photo's own flight in both sets, so a photo fades as it moves
    // away from home and fills in as it returns -- which keeps it continuous when the wheel
    // reverses halfway. Forward that reads as Set 1 fading out and Set 2 fading in.
    const scene3Anims = [];
    function buildScene3Timeline() {
        const addFlight = (el, delay, leaving) => {
            const off = getComputedStyle(el).getPropertyValue('--scene3-off').trim() || 'none';
            const timing = { duration: SCENE3_DURATION_MS, delay, fill: 'both' };
            const move = [{ transform: 'none' }, { transform: off }];
            const fade = [{ opacity: 1 }, { opacity: 0 }];
            scene3Anims.push(
                el.animate(leaving ? move : move.reverse(), { ...timing, easing: SCENE3_EASE }),
                el.animate(leaving ? fade : fade.reverse(), { ...timing, easing: 'linear' })
            );
        };
        document.querySelectorAll('.scene3-photo-set1').forEach((el, i) => addFlight(el, SCENE3_OUT_DELAYS[i], true));
        document.querySelectorAll('.scene3-photo-set2').forEach((el, i) => addFlight(el, SCENE3_IN_DELAYS[i], false));
        // Paused at 0 without touching the debug overlay -- on load the live label is Scene 1's.
        scene3Anims.forEach((a) => { a.pause(); a.currentTime = 0; });
    }

    function applyScene3Swap() {
        const t = scene3Shown * SCENE3_TIMELINE_MS;
        scene3Anims.forEach((a) => { a.currentTime = t; });
        updateScrollDebug('scene3-swap', scene3Shown, 1);
    }

    // Called every frame from renderScene3Floating(). While the wheel is turning, scene3Shown eases
    // toward the target so the jumps between mouse notches don't read as steps. Once it stops, the
    // target snaps to the end in the last scroll's direction and the timeline plays there at the
    // SCENE3_PLAYOUT_MS pace -- the "play the animation to the end" half.
    function stepScene3Swap(now) {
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
        if (scene3Shown !== before) applyScene3Swap();
    }

    /* ===================== Scene enter hooks ===================== */
    function resetScene2Edge() {
        scene2EdgeDir = 0;
        scene2EdgeRounds = 0;
    }

    function enterScene2Forward() {
        scene2CloudProgress = 0;
        resetScene2Edge();
        applyScene2Clouds();
    }

    function enterScene3Forward() {
        scene3Target = 0;
        scene3Shown = 0;
        scene3Settling = false;
        applyScene3Swap();
    }

    function enterScene2Backward() {
        // Clouds open, and scrolling up starts closing them at once -- the reading pause is only
        // on the way *out* of each edge, not on arrival.
        scene2CloudProgress = SCENE2_CLOUD_THRESHOLD;
        resetScene2Edge();
        applyScene2Clouds();
    }

    function enterScene1Backward() {
        // Move the train back into scene-1 and strip the exit animation.
        // scene1TrainShrunk deliberately stays true -- you come back to the train where
        // you left it, no reverse fly-in.
        trainEl.classList.remove('train-exiting');
        scene1El.appendChild(trainEl);
        trainEl.style.opacity = '';
        applyScene1Train(); // re-pins the shrunk inline transform
        scene2CloudProgress = 0;
        resetScene2Edge();
        applyScene2Clouds();
    }

    /* ===================== Input ===================== */
    const WHEEL_DEADZONE = 10; // px; swallows trackpad micro-deltas before any gesture sees them

    function handleWheel(e) {
        e.preventDefault();
        if (sceneTransitioning) return;
        if (Math.abs(e.deltaY) < WHEEL_DEADZONE) return;

        if (sceneIndex === 0) { handleScene1Boundary(e); return; }
        if (sceneIndex === 1) { handleScene2Boundary(e); return; }
        if (sceneIndex === 2) { handleScene3Boundary(e); return; }
    }

    // Both handlers follow chapter 2's recipe: whichever stage already has live progress wins,
    // checked in reverse-completion order, each clamped to [0, THRESHOLD] so scrolling up unwinds
    // the same gesture instead of jumping, and each returning early.
    function handleScene1Boundary(e) {
        if (!scene1TrainShrunk) {                           // stage 1: park the train first
            commitScene1Train(e.deltaY > 0);
            return;
        }

        if (e.deltaY > 0) {
            // The 900ms shrink has to land before the exit fires, or the momentum tail
            // of the flick that parked the train would trigger both at once.
            if (scene1TrainAnimating) return;
            // Move the train to <body> so it escapes scene-1's overflow:hidden,
            // then fire the diagonal fly-out and commit Scene 2.
            document.body.appendChild(trainEl);
            trainEl.classList.add('train-exiting');
            goToScene(1);
        } else {
            commitScene1Train(false);                       // scrolling up un-parks the train
        }
    }

    // Both handoffs wait out a reading pause at the edge: the round that opened (or closed) the
    // clouds doesn't count, however far it spins on; the next round is absorbed; the round after
    // that commits -- Scene 3 at the open edge, Scene 1 at the closed one. Scrolling back the
    // other way un-holds and resets the count.
    function handleScene2Boundary(e) {
        const now = performance.now();
        const newRound = now - scene2LastWheelAt > SCENE2_ROUND_GAP_MS;
        scene2LastWheelAt = now;
        const dir = Math.sign(e.deltaY);
        const atEdge = (dir > 0 && scene2CloudProgress >= SCENE2_CLOUD_THRESHOLD)
            || (dir < 0 && scene2CloudProgress <= 0);

        if (atEdge) {
            if (dir !== scene2EdgeDir) { scene2EdgeDir = dir; scene2EdgeRounds = 0; }
            if (newRound) scene2EdgeRounds++;
            updateScrollDebug('scene2-hold', scene2EdgeRounds, 2);
            if (scene2EdgeRounds >= 2) goToScene(dir > 0 ? 2 : 0);
            return;
        }

        resetScene2Edge();
        scene2CloudProgress = Math.max(0, Math.min(SCENE2_CLOUD_THRESHOLD, scene2CloudProgress + e.deltaY));
        applyScene2Clouds();
    }

    // The wheel moves the target; stepScene3Swap() does the drawing and the play-out. Only a
    // scroll-up with Set 1 fully home hands back to Scene 2.
    function handleScene3Boundary(e) {
        if (scene3Shown <= 0 && scene3Target <= 0 && e.deltaY < 0) {
            goToScene(1);
            return;
        }

        // Grabbing it mid play-out: resume from what is on screen, so a scroll against the
        // play-out's direction turns it around right there instead of first running the wrong way.
        if (scene3Settling) {
            scene3Target = scene3Shown;
            scene3Settling = false;
        }
        scene3Target = Math.max(0, Math.min(1, scene3Target + e.deltaY / SCENE3_SWAP_DISTANCE));
        scene3Dir = Math.sign(e.deltaY);
        scene3LastWheelAt = performance.now();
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

    // Pin the rest states so the transforms agree with the progress vars from the first frame.
    // Scene 1's goes last on purpose: the overlay shows whichever label was written most recently,
    // and on load the live gesture is the train, not the clouds.
    applyScene2Clouds();
    applyScene1Train();

    // Decode every image up front. Otherwise Scene 2's art (the skyline alone is a 3.6MB PNG)
    // decodes on first sight -- i.e. in the exact frames the train crosses into Scene 2.
    // Runs while the train is still inside the track, so it is covered too.
    document.querySelectorAll('.chapter4-track img').forEach((img) => img.decode().catch(() => {}));

    /* ===================== Scene 3 - Smooth JS Parallax & Float ===================== */
    const floatImgs = document.querySelectorAll('.js-float-img');

    function renderScene3Floating(now) {
        stepScene3Swap(now);

        // Smooth mouse follow (easing)
        currentMouseX += (mouseX - currentMouseX) * 0.05;
        currentMouseY += (mouseY - currentMouseY) * 0.05;

        // Use Date.now() for continuous time independent of framerate
        const time = Date.now() * 0.0015; // ความเร็วของคลื่นน้ำ

        floatImgs.forEach((img) => {
            const phase = parseInt(img.dataset.phase || 0);

            // สูตร Math.sin สร้างคลื่นที่ละมุนและเป็นธรรมชาติมากที่สุด
            // สลับ phase ให้แต่ละรูปไม่ได้ลอยพร้อมกัน
            const floatY = Math.sin(time + phase * 1.2) * 25; // แอมพลิจูด 25px

            // ขยับตามเมาส์ (Parallax) แบบมีความลึกต่างกัน
            const parallaxStrength = 15 + (phase % 3) * 10;
            const parallaxX = currentMouseX * -parallaxStrength;
            const parallaxY = currentMouseY * -parallaxStrength;

            // ให้รูปเอียงตามการหันเมาส์เล็กน้อย
            const rot = currentMouseX * (phase % 2 === 0 ? 3 : -3);

            img.style.transform = `translate(${parallaxX}px, ${floatY + parallaxY}px) rotate(${rot}deg)`;
        });

        requestAnimationFrame(renderScene3Floating);
    }

    // Start loop
    buildScene3Timeline();
    requestAnimationFrame(renderScene3Floating);
});








