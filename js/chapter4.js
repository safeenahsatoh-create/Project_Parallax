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

    // A real mouse only: on a phone a tap fires a compat mousemove that would tip the scene toward the finger.
    document.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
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
    const SCENE_COUNT = 7;
    const SCENE_TRANSITION_MS = 700; // keep in sync with .chapter4-track's CSS transition-duration

    let sceneIndex = 0;
    let sceneTransitioning = false;

    function goToScene(newIndex) {
        if (sceneTransitioning || newIndex < 0 || newIndex >= SCENE_COUNT || newIndex === sceneIndex) return;
        trackEl.style.transition = ''; // restore the CSS-driven snap; the exit drag disabled it
        if (newIndex === 1 && sceneIndex === 0) enterScene2Forward();
        if (newIndex === 2 && sceneIndex === 1) enterScene3Forward();
        if (newIndex === 3 && sceneIndex === 2) enterScene4Forward();
        if (newIndex === 4 && sceneIndex === 3) enterScene5Forward();
        if (newIndex === 5 && sceneIndex === 4) enterScene6Forward();
        if (newIndex === 6 && sceneIndex === 5) enterScene7Forward();
        if (newIndex === 4 && sceneIndex === 5) enterScene5Backward();
        if (newIndex === 2 && sceneIndex === 3) enterScene3Backward();
        if (newIndex === 1 && sceneIndex === 2) enterScene2Backward();
        if (newIndex === 0 && sceneIndex === 1) enterScene1Backward();
        sceneTransitioning = true;
        sceneIndex = newIndex;
        // Scene 1 is a light wall, Scene 2 a dark sky -- the fixed navbar has to invert with it.
        // Scenes 4 to 7 are light walls again. Scene 3 keeps the dark-scene navbar it already had.
        document.body.classList.toggle('ch4-dark-scene', sceneIndex === 1 || sceneIndex === 2);
        trackEl.style.transform = `translateY(-${sceneIndex * 100}dvh)`;
        TimelineNav.setActive(sceneIndex);
        setTimeout(() => { sceneTransitioning = false; }, SCENE_TRANSITION_MS);
    }

    // The year ribbon (js/timeline-nav.js): dragging it scrolls the track with it (scrubTrack), and letting
    // go slides from there onto the scene it lands on (jumpToScene), which starts from its beginning, as if
    // you had just scrolled into it from the scene before.
    function scrubTrack(f) {
        trackEl.style.transition = 'none';
        trackEl.style.transform = `translateY(-${f * (SCENE_COUNT - 1) * 100}dvh)`;
    }

    function jumpToScene(newIndex) {
        trackEl.style.transition = '';
        if (newIndex === sceneIndex || sceneTransitioning || scene1TrainAnimating) {
            trackEl.style.transform = `translateY(-${sceneIndex * 100}dvh)`;
            return newIndex === sceneIndex;
        }
        goToScene(newIndex);
        if (newIndex === 0) {
            // The train back in Scene 1, full size -- also when it was still flying out.
            trainEl.classList.remove('train-exiting');
            scene1El.appendChild(trainEl);
            trainEl.style.opacity = '';
            scene1TrainShrunk = false;
            trainEl.style.transition = 'none';
            applyScene1Train();
            void trainEl.offsetWidth;
            trainEl.style.transition = '';
        }
        if (newIndex === 1) enterScene2Forward();
        if (newIndex === 2) enterScene3Forward();
        if (newIndex === 3) enterScene4Forward();
        if (newIndex === 4) enterScene5Forward();
        if (newIndex === 5) enterScene6Forward();
        if (newIndex === 6) enterScene7Forward();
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
        // The clouds only show on Scenes 1-3; past those, don't rewrite their transforms every frame (phones).
        if (sceneIndex > 2) { requestAnimationFrame(renderScene2Clouds); return; }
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

    /* ===================== Scene 4 - Spinning Jenny typewriter ===================== */
    // Storyboard hotspot: the lower paragraph is hidden until the jenny is clicked, then types
    // out one character at a time. Click while typing = finish now; click when done = fade out
    // and reset, so it can be replayed. The cogs' spin is pure CSS and needs nothing here.
    const jennyHitboxEl = document.getElementById('scene4-jenny-hitbox');
    const scene4TextEl = document.getElementById('scene4-hotspot-text');
    const SCENE4_TYPE_MS = 35;         // per character
    const SCENE4_SPACE_PAUSE_MS = 90;  // extra after a space
    const SCENE4_ELLIPSIS_PAUSE_MS = 450; // extra after "..."
    const SCENE4_FADE_MS = 400;        // keep in sync with .scene4-hotspot-text's opacity transition

    // Thai vowels and tone marks are separate code points that must stay on their consonant, so
    // split by grapheme cluster, not by character. Fallback: glue combining marks back on.
    function splitGraphemes(text) {
        if (window.Intl && Intl.Segmenter) {
            return Array.from(new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(text), (g) => g.segment);
        }
        return text.match(/.[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E\u0300-\u036F]*/gsu) || [];
    }

    const scene4Graphemes = splitGraphemes(scene4TextEl.dataset.typewriter.trim());
    // typed | caret | ghost. The untyped rest stays in the layout, hidden, so the centred lines
    // never reflow as the text grows.
    const scene4TypedEl = document.createElement('span');
    const scene4CaretEl = document.createElement('span');
    const scene4GhostEl = document.createElement('span');
    scene4TypedEl.className = 'scene4-typed';
    scene4CaretEl.className = 'scene4-caret';
    scene4GhostEl.className = 'scene4-ghost';

    let scene4State = 'idle'; // idle | typing | done | fading
    let scene4Index = 0;
    let scene4Timer = null;

    function renderScene4Typewriter() {
        scene4TypedEl.textContent = scene4Graphemes.slice(0, scene4Index).join('');
        scene4GhostEl.textContent = scene4Graphemes.slice(scene4Index).join('');
    }

    function typeScene4Next() {
        scene4Index++;
        renderScene4Typewriter();
        if (scene4Index >= scene4Graphemes.length) {
            scene4State = 'done';
            scene4Timer = null;
            return;
        }
        const typed = scene4Graphemes.slice(0, scene4Index).join('');
        let delay = SCENE4_TYPE_MS;
        if (typed.endsWith('...')) delay += SCENE4_ELLIPSIS_PAUSE_MS;
        else if (typed.endsWith(' ')) delay += SCENE4_SPACE_PAUSE_MS;
        scene4Timer = setTimeout(typeScene4Next, delay);
    }

    function resetScene4Typewriter() {
        clearTimeout(scene4Timer);
        scene4Timer = null;
        scene4State = 'idle';
        scene4Index = 0;
        scene4TextEl.classList.remove('is-fading');
        scene4TextEl.replaceChildren();
    }

    jennyHitboxEl.addEventListener('click', () => {
        if (scene4State === 'idle') {
            scene4State = 'typing';
            scene4TextEl.replaceChildren(scene4TypedEl, scene4CaretEl, scene4GhostEl);
            renderScene4Typewriter();
            scene4Timer = setTimeout(typeScene4Next, SCENE4_TYPE_MS);
        } else if (scene4State === 'typing') {
            clearTimeout(scene4Timer);
            scene4Index = scene4Graphemes.length - 1;
            typeScene4Next();
        } else if (scene4State === 'done') {
            scene4State = 'fading';
            scene4TextEl.classList.add('is-fading');
            scene4Timer = setTimeout(resetScene4Typewriter, SCENE4_FADE_MS);
        }
    });

    /* ===================== Scene 5 - steam pop-up ===================== */
    // Storyboard pop-up: clicking the engine vents a burst of steam toward the right and the paragraph
    // condenses out of it; clicking again lets it dissolve. All the motion is CSS -- this only flips
    // classes. Idle breathing, the ember pile and the arrival drop need nothing here either.
    const scene5El = document.getElementById('scene-5');
    const engineWrapEl = document.getElementById('scene5-engine-wrap');
    const engineHitboxEl = document.getElementById('scene5-engine-hitbox');
    const scene5PopupEl = document.getElementById('scene5-popup-text');
    const SCENE5_VENT_MS = 1900; // last burst's 260ms delay + its 1600ms flight, rounded up

    let scene5PopupShown = false;
    let scene5VentTimer = null;

    // Removing and re-adding a class in the same frame doesn't restart a CSS animation; reading
    // offsetWidth in between forces the style change through so it does.
    function restartClass(el, cls) {
        el.classList.remove(cls);
        void el.offsetWidth;
        el.classList.add(cls);
    }

    function resetScene5Popup() {
        clearTimeout(scene5VentTimer);
        scene5VentTimer = null;
        scene5PopupShown = false;
        engineWrapEl.classList.remove('is-venting');
        scene5PopupEl.classList.remove('is-shown');
    }

    engineHitboxEl.addEventListener('click', () => {
        scene5PopupShown = !scene5PopupShown;
        if (scene5PopupShown) {
            restartClass(engineWrapEl, 'is-venting');
            clearTimeout(scene5VentTimer);
            scene5VentTimer = setTimeout(() => engineWrapEl.classList.remove('is-venting'), SCENE5_VENT_MS);
        }
        scene5PopupEl.classList.toggle('is-shown', scene5PopupShown);
    });

    /* ===================== Scene 5 - track extension ===================== */
    // Scrolling down lays the railway to the left along the bottom edge: sleepers drop in one by one at
    // the front, and the two rails grow along one sleeper behind them. Scrolling up takes it back up
    // (rails first, then sleepers). It follows the wheel and stops where the wheel stops -- no play-out.
    // All numbers are in railway_track_icon.webp's 1920x1080 canvas, so the extension sits inside the
    // track wrapper and follows its placement.
    const trackWrapEl = document.getElementById('scene5-track-wrap');
    const trackRailEls = trackWrapEl.querySelectorAll('.scene5-rail');
    const TRACK_SLEEPERS = 18;         // reaches canvas x ~ -1439, past the left edge on any window shape
    const TRACK_SPACING = 110;         // canvas px between sleepers (the icon's own gaps are 100-131)
    const TRACK_FIRST_SLEEPER = 541;   // left edge of the icon's first sleeper
    const TRACK_RAIL_END = 489;        // left end of the icon's rails
    const TRACK_RAIL_OVERLAP = 6;      // new rails run this far into the old ones so there is no seam
    const SCENE5_TRACK_DISTANCE = 1200; // px of wheel for the whole length (~12 notches)
    const SCENE5_TRACK_FOLLOW = 0.08;  // per-frame ease toward the wheel's target, same as the clouds
    // At full length the rails end one gap past the last sleeper -- the same overhang the icon has.
    const TRACK_RAIL_MIN = TRACK_RAIL_END - TRACK_SLEEPERS * TRACK_SPACING;
    const TRACK_RAIL_SPAN = TRACK_RAIL_END + TRACK_RAIL_OVERLAP - TRACK_RAIL_MIN;
    const toCanvasPct = (px) => `${(px / 1920) * 100}%`;

    const trackSleeperEls = [];
    let scene5TrackTarget = 0;  // where the wheel has asked to be, 0..1
    let scene5TrackShown = 0;   // what is on screen

    function buildScene5Track() {
        trackRailEls.forEach((rail) => {
            rail.style.left = toCanvasPct(TRACK_RAIL_MIN);
            rail.style.width = toCanvasPct(TRACK_RAIL_SPAN);
        });
        for (let k = 1; k <= TRACK_SLEEPERS; k++) {
            const sleeper = document.createElement('div');
            sleeper.className = 'scene5-sleeper';
            sleeper.style.left = toCanvasPct(TRACK_FIRST_SLEEPER - k * TRACK_SPACING);
            const img = document.createElement('img');
            img.src = 'assets/img/chapter4/railway_sleeper_wood.webp';
            img.alt = '';
            sleeper.appendChild(img);
            trackWrapEl.appendChild(sleeper);
            trackSleeperEls.push(sleeper);
        }
    }

    // u runs 0..N+1 in sleeper units: sleeper k is down once u reaches k, and the rails' left end sits
    // one gap behind that front, so they cover sleeper k-1 as sleeper k lands.
    function applyScene5Track() {
        const u = scene5TrackShown * (TRACK_SLEEPERS + 1);
        trackSleeperEls.forEach((el, i) => el.classList.toggle('is-laid', u >= i + 1));
        const railLeft = TRACK_RAIL_END - Math.max(0, Math.min(TRACK_SLEEPERS, u - 1)) * TRACK_SPACING;
        const scale = (TRACK_RAIL_END + TRACK_RAIL_OVERLAP - railLeft) / TRACK_RAIL_SPAN;
        trackRailEls.forEach((rail) => { rail.style.transform = `scaleX(${scale})`; });
        updateScrollDebug('scene5-track', scene5TrackShown, 1);
    }

    // Called every frame from renderScene3Floating().
    function stepScene5Track() {
        if (scene5TrackShown === scene5TrackTarget) return;
        scene5TrackShown += (scene5TrackTarget - scene5TrackShown) * SCENE5_TRACK_FOLLOW;
        if (Math.abs(scene5TrackTarget - scene5TrackShown) < 0.0005) scene5TrackShown = scene5TrackTarget;
        applyScene5Track();
    }

    /* ===================== Scene 6 - train of lines ===================== */
    // Storyboard hotspot: the lower paragraph is hidden until the locomotive is clicked. Then the engine
    // lurches forward with a burst of smoke and the paragraph's lines run in from the right one after
    // another like carriages; the next click sends them out to the left. All the motion is CSS -- this
    // builds the lines and flips classes. The arrival, chuff and photo float need nothing here.
    const scene6El = document.getElementById('scene-6');
    const locoRigEl = document.getElementById('scene6-loco-rig');
    const locoHitboxEl = document.getElementById('scene6-loco-hitbox');
    const scene6TextEl = document.getElementById('scene6-hotspot-text');
    // Keep in sync with .scene6-hotspot-text.is-leaving .scene6-line: 90ms stagger per line + 650ms run.
    const SCENE6_LINE_OUT_STAGGER_MS = 90;
    const SCENE6_LINE_OUT_MS = 650;

    let scene6State = 'hidden'; // hidden | shown | leaving
    let scene6Timer = null;

    // Thai has no spaces between words, so where a line breaks is the browser's call. Put every word in
    // its own inline span (which doesn't change the breaks), read which line each landed on, then rebuild
    // the paragraph as one block per line so each can run on its own. Redone on every show: by then the
    // fonts are in, and the paragraph keeps its layout while it is invisible.
    function splitScene6Lines() {
        const text = scene6TextEl.dataset.th.trim();
        const words = (window.Intl && Intl.Segmenter)
            ? Array.from(new Intl.Segmenter('th', { granularity: 'word' }).segment(text), (s) => s.segment)
            : text.split(/(\s+)/);
        const spans = words.map((w) => {
            const span = document.createElement('span');
            span.textContent = w;
            return span;
        });
        scene6TextEl.replaceChildren(...spans);

        const lines = [];
        let lastTop = null;
        spans.forEach((span) => {
            if (span.offsetTop !== lastTop) {
                lines.push('');
                lastTop = span.offsetTop;
            }
            lines[lines.length - 1] += span.textContent;
        });

        scene6TextEl.replaceChildren(...lines.map((line, i) => {
            const el = document.createElement('span');
            el.className = 'scene6-line';
            el.style.setProperty('--i', i);
            el.textContent = line.trim();
            return el;
        }));
    }

    function resetScene6Hotspot() {
        clearTimeout(scene6Timer);
        scene6Timer = null;
        scene6State = 'hidden';
        scene6TextEl.classList.remove('is-shown', 'is-leaving');
        scene6TextEl.textContent = scene6TextEl.dataset.th;
    }

    locoHitboxEl.addEventListener('click', () => {
        if (scene6State === 'leaving') return;
        restartClass(locoRigEl, 'is-charging');
        if (scene6State === 'hidden') {
            scene6State = 'shown';
            splitScene6Lines();
            scene6TextEl.classList.add('is-shown');
        } else {
            scene6State = 'leaving';
            scene6TextEl.classList.replace('is-shown', 'is-leaving');
            const lineCount = scene6TextEl.children.length;
            scene6Timer = setTimeout(resetScene6Hotspot, (lineCount - 1) * SCENE6_LINE_OUT_STAGGER_MS + SCENE6_LINE_OUT_MS + 50);
        }
    });

    /* ===================== Scene 7 - current along the lines ===================== */
    // Storyboard: the closing two lines on the bare wall. On arrival a spark runs along each line like current
    // along a wire and the words show up behind it, then "เริ่มเรืองแสง" flickers on like a bulb and
    // cools back to black. All the motion is CSS -- enterScene7Forward() only restarts it.
    const scene7El = document.getElementById('scene-7');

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

    function enterScene3Backward() {
        // Back from Scene 4: Set 2 is where you left it, and scrolling up starts unwinding it.
        scene3Target = 1;
        scene3Shown = 1;
        scene3Settling = false;
        applyScene3Swap();
    }

    function enterScene4Forward() {
        resetScene4Typewriter();
    }

    function enterScene5Forward() {
        // Replays the arrival every time (the lumps drop into their heap) and starts the track short.
        resetScene5Popup();
        restartClass(scene5El, 'is-arriving');
        scene5TrackTarget = 0;
        scene5TrackShown = 0;
        applyScene5Track();
    }

    function enterScene5Backward() {
        // Back from Scene 6: the heap stays at rest (no replayed drop) and the track is still laid in full,
        // so scrolling up starts taking it back.
        scene5TrackTarget = 1;
        scene5TrackShown = 1;
        applyScene5Track();
    }

    function enterScene6Forward() {
        // Replays the arrival every time (the engine runs in, the photos drop) with the hotspot text hidden.
        resetScene6Hotspot();
        restartClass(scene6El, 'is-arriving');
    }

    function enterScene7Forward() {
        // Replays the current every time. Scene 7 is the last scene, so there is no backward entry.
        restartClass(scene7El, 'is-arriving');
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
        if (sceneIndex === 3) { handleScene4Boundary(e); return; }
        if (sceneIndex === 4) { handleScene5Boundary(e); return; }
        if (sceneIndex === 5) { handleScene6Boundary(e); return; }
        if (sceneIndex === 6) { handleScene7Boundary(e); return; }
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
            // of the flick that parked the train would trigger both at once. On touch the exit also
            // wants a new swipe (e.gap === 0 is the rest of the swipe that parked it).
            if (scene1TrainAnimating || e.gap === 0) return;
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
        // A swipe says itself whether it's a new round (e.gap); the wheel is timed.
        const newRound = e.gap !== undefined ? e.gap > SCENE2_ROUND_GAP_MS : now - scene2LastWheelAt > SCENE2_ROUND_GAP_MS;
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
    // scroll-up with Set 1 fully home hands back to Scene 2, and only a scroll-down with Set 2
    // fully home goes on to Scene 4.
    function handleScene3Boundary(e) {
        if (scene3Shown <= 0 && scene3Target <= 0 && e.deltaY < 0) {
            goToScene(1);
            return;
        }
        if (scene3Shown >= 1 && scene3Target >= 1 && e.deltaY > 0) {
            goToScene(3);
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

    function handleScene4Boundary(e) {
        goToScene(e.deltaY < 0 ? 2 : 4);
    }

    // The wheel moves the track's target; stepScene5Track() does the drawing. Only a scroll-up with the
    // track fully back to the original piece hands back to Scene 4, and only a scroll-down with the track
    // fully laid (on screen, not just asked for) goes on to Scene 6.
    function handleScene5Boundary(e) {
        if (scene5TrackShown <= 0 && scene5TrackTarget <= 0 && e.deltaY < 0) {
            goToScene(3);
            return;
        }
        if (scene5TrackShown >= 1 && scene5TrackTarget >= 1 && e.deltaY > 0) {
            goToScene(5);
            return;
        }
        scene5TrackTarget = Math.max(0, Math.min(1, scene5TrackTarget + e.deltaY / SCENE5_TRACK_DISTANCE));
    }

    // No in-scene gesture: scrolling up goes back to Scene 5, down on to Scene 7.
    function handleScene6Boundary(e) {
        goToScene(e.deltaY < 0 ? 4 : 6);
    }

    // The chapter's last scene: scrolling up goes back to Scene 6, scrolling down does nothing.
    function handleScene7Boundary(e) {
        if (e.deltaY < 0) goToScene(5);
    }

    window.addEventListener('wheel', handleWheel, { passive: false });

    // Touch devices never fire 'wheel' events, and overflow: hidden disables native
    // touch-scroll too, so swipe has to be routed through the same logic, in TOUCH_THRESHOLD chunks.
    // - One swipe is one round of the wheel: its first chunk comes as a new round (gap: Infinity), the
    //   rest as the same round (gap: 0), so the holds count swipes, not how fast the finger moved.
    // - TOUCH_GAIN: the clouds and the track want ~1200px of travel each; a finger gives a third of it.
    // - A swipe that changes the page stops there, and a second finger (a pinch) is not a swipe.
    const TOUCH_THRESHOLD = 40;
    const TOUCH_BLOCK_PX = 10;  // past this it's a swipe, not a tap: keep the browser's own gestures out
    const TOUCH_GAIN = 3;
    let touchStartY = null;
    let touchFresh = false;
    let touchScene = 0;

    function handleTouchStart(e) {
        if (e.touches.length > 1) { touchStartY = null; return; }
        touchStartY = e.touches[0].clientY;
        touchFresh = true;
        touchScene = sceneIndex;
    }

    function handleTouchMove(e) {
        if (touchStartY === null) return;
        if (e.touches.length > 1 || sceneIndex !== touchScene) { touchStartY = null; return; }
        const diffY = touchStartY - e.touches[0].clientY;
        if (Math.abs(diffY) > TOUCH_BLOCK_PX && e.cancelable) e.preventDefault();
        if (Math.abs(diffY) > TOUCH_THRESHOLD) {
            touchStartY = e.touches[0].clientY;
            handleWheel({ deltaY: diffY * TOUCH_GAIN, gap: touchFresh ? Infinity : 0, preventDefault() {} });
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

    // Pin the rest states so the transforms agree with the progress vars from the first frame.
    // Scene 1's goes last on purpose: the overlay shows whichever label was written most recently,
    // and on load the live gesture is the train, not the clouds.
    applyScene2Clouds();
    applyScene1Train();

    // Scenes 1 and 7 (the title and the ending) carry the years of the scenes beside them.
    TimelineNav.mount({
        years: ['1835', '1835', '1851', '1764', '1785', '1830', '1830'],
        canJump: () => !sceneTransitioning && !scene1TrainAnimating,
        scrub: scrubTrack,
        jump: jumpToScene,
    });

    // Decode every image up front. Otherwise Scene 2's art (the skyline alone is a 3.6MB PNG)
    // decodes on first sight -- i.e. in the exact frames the train crosses into Scene 2.
    // Runs while the train is still inside the track, so it is covered too.
    document.querySelectorAll('.chapter4-track img').forEach((img) => img.decode().catch(() => {}));

    /* ===================== Scene 3 - Smooth JS Parallax & Float ===================== */
    const floatImgs = document.querySelectorAll('.js-float-img');

    function renderScene3Floating(now) {
        stepScene3Swap(now);
        stepScene5Track();

        // The floating photos are Scene 3's (and seen from the scenes either side mid-slide); past those,
        // skip the per-frame transforms.
        if (sceneIndex < 1 || sceneIndex > 3) { requestAnimationFrame(renderScene3Floating); return; }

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

    // Start loop. The track starts short with no apply on load -- the overlay keeps Scene 1's label.
    buildScene3Timeline();
    buildScene5Track();
    requestAnimationFrame(renderScene3Floating);
});








