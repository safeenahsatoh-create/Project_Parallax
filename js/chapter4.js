document.addEventListener('DOMContentLoaded', () => {

    // ✏️ 2026-11-29 round-6 redesign (the user's pick from output/ch4-redesign/r6/): every page but Scene 2 is
    // a short run of scroll *beats* -- a real object coming in, a card laid down, a full-screen quote -- and the
    // page changes once its beats are used up. Scene 2 keeps its cloud parting. See SCENE_BEATS below.
    const trackEl = document.querySelector('.chapter4-track');
    const sceneEls = [1, 2, 3, 4, 5, 6, 7].map((n) => trackEl.querySelector(`:scope > .scene-${n}`));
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

    // Removing and re-adding a class in the same frame doesn't restart a CSS animation; reading
    // offsetWidth in between forces the style change through so it does.
    function restartClass(el, cls) {
        el.classList.remove(cls);
        void el.offsetWidth;
        el.classList.add(cls);
    }

    /* ===================== Scene paging ===================== */
    // Scenes are 100vh siblings in one track, so scene N rests at translateY(-N * 100vh).
    // goToScene() is the only place sceneIndex changes, and it doubles as the enter-hook
    // dispatcher -- same shape as js/chapter2.js.
    const SCENE_COUNT = 7;
    const SCENE_TRANSITION_MS = 700; // keep in sync with .chapter4-track's CSS transition-duration

    let sceneIndex = 0;
    let sceneTransitioning = false;

    /* ===================== Sound ===================== */
    // ✏️ 2026-12-02: recorded music and page sounds through the shared chapters 4-6 mixer (js/chapter-audio.js).
    // Files, their sources and licences: assets/audio/chapter4/README.txt. Music is normalised to -20 LUFS,
    // the loops to -23 and the one-shots to a -2 dB peak, so these volumes compare like for like.
    ChapterAudio.mount({
        dir: 'assets/audio/chapter4/',
        music: [{ src: 'commons-chopin-nocturne-op27-no1-luke-faulkner.mp3', volume: 0.42, pages: [0, 1, 2, 3, 4, 5, 6] }],
        ambience: {
            manchester: { src: 'freesound-sleepcircle-wind-22331-jwaudio-factory-798045.mp3', volume: 0.38, pages: [1] },
            crowd: { src: 'freesound-trezz77-crowd-murmur-546676.mp3', volume: 0.16, pages: [2] },
            loom: { src: 'freesound-naima-loom-shuttle-510266.mp3', volume: 0.45, pages: [3] },
            engine: { src: 'freesound-3bagbrew-steam-engine-museum-73416.mp3', volume: 0.3, pages: [4] },
            train: { src: 'freesound-keithpeter-steam-train-125211.mp3', volume: 0.26, pages: [5] },
        },
        sfx: {
            whoosh: { src: 'freesound-florianreichelt-quick-woosh-683101.mp3', volume: 0.3 },
            card: { src: 'freesound-mmarin2358-card-slap-774754.mp3', volume: 0.4, poly: 2 },
            key: { src: 'freesound-yottasounds-typewriter-key-380137.mp3', volume: 0.16, poly: 4 },
            coin: { src: 'freesound-ericssoundschmiede-coin-flip-709261.mp3', volume: 0.55 },
            label: { src: 'freesound-breviceps-unfold-map-447931.mp3', volume: 0.3 },
            whistle: { src: 'freesound-bidone-steam-whistle-71778.mp3', volume: 0.3 },
            watch: { src: 'freesound-robo9418-pocket-watch-874974.mp3', volume: 0.55 },
            lamp: { src: 'freesound-fillsoko-switch-257958-hipoidogs-edison-bulb-866662.mp3', volume: 0.5 },
        },
        duck: { 3: 0.8, 4: 0.8, 5: 0.75 },
    });
    // The mute button joins the navbar; an unmute click is itself the gesture that lets sound start.
    AudioSettings.mountControls(() => ChapterAudio.unlock());

    // A beat's piece that lands with a sound: Scene 3's cards, on the frame they hit the table (scene3-lay
    // reaches its 70% keyframe at 665ms; card 1 waits 650ms for the slide, card 4 200ms -- css/chapter4.css).
    function beatSound(n) {
        if (!n.classList.contains('scene3-card')) return;
        const wait = n.classList.contains('scene3-card-1') ? 650 : n.classList.contains('scene3-card-4') ? 200 : 0;
        ChapterAudio.play('card', { delay: wait + 665 });
    }

    function goToScene(newIndex) {
        if (sceneTransitioning || newIndex < 0 || newIndex >= SCENE_COUNT || newIndex === sceneIndex) return;
        trackEl.style.transition = ''; // restore the CSS-driven snap; the ribbon drag disabled it
        ChapterAudio.setScene(newIndex);   // before the enter hooks: their delayed sounds belong to the new page
        if (newIndex === 1 && sceneIndex === 0) enterScene2Forward();
        if (newIndex === 2 && sceneIndex === 1) enterScene3Forward();
        if (newIndex === 3 && sceneIndex === 2) enterScene4Forward();
        if (newIndex === 4 && sceneIndex === 3) enterScene5Forward();
        if (newIndex === 5 && sceneIndex === 4) enterScene6Forward();
        if (newIndex === 6 && sceneIndex === 5) enterScene7Forward();
        if (newIndex === 1 && sceneIndex === 2) enterScene2Backward();
        if (newIndex === 0 && sceneIndex === 1) enterScene1Backward();
        const forward = newIndex > sceneIndex;
        if (sceneIndex === 1) setScene2Quote(false);
        sceneTransitioning = true;
        sceneIndex = newIndex;
        enterBeats(forward);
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
        if (newIndex === sceneIndex || sceneTransitioning) {
            trackEl.style.transform = `translateY(-${sceneIndex * 100}dvh)`;
            return newIndex === sceneIndex;
        }
        goToScene(newIndex);
        enterBeats(true);
        if (newIndex === 1) enterScene2Forward();
        if (newIndex === 3) enterScene4Forward();
        if (newIndex === 4) enterScene5Forward();
        if (newIndex === 5) enterScene6Forward();
        if (newIndex === 6) enterScene7Forward();
    }

    /* ===================== Beats ===================== */
    // How many scroll beats each scene has before the next scroll changes the page (Scene 2's are its clouds,
    // handled on their own). A piece a beat brings in carries data-beat="N" (0 = it comes with the page):
    // .is-on is its resting pose, .is-play runs its entrance. Only the beat just reached plays -- coming back
    // into a scene from the one after shows everything at rest, so nothing replays.
    // ✏️ 2026-12-06 (the user: going back must never replay an entrance): `back` is a scroll up inside the scene.
    // It plays no entrance and no coin flip -- a piece it lands on just stays at rest -- and the pieces it takes
    // away fade out (fadeOutFrom). Scrolling down again plays them as usual.
    const SCENE_BEATS = [0, 0, 3, 2, 2, 1, 0];
    const QUOTE_BEAT = { 2: 3, 3: 2, 4: 2, 5: 1 };   // the beat that brings up that scene's .scene-quote
    let beat = 0;

    // A piece a scroll up takes away fades out from where it is -- mid-entrance too, so a card still in the air or
    // the cloth half unrolled doesn't first jump to its resting pose. Its look is read before its classes come off;
    // the returned function starts the fade after. (A CSS transition can't do it: none starts when the entrance
    // animation is dropped in the same change.) A piece brought back meanwhile drops its fade (stopFadeOut).
    const BACK_FADE_MS = 350;
    const backFades = new Map();

    function fadeOutFrom(n) {
        const cs = getComputedStyle(n);
        const from = { opacity: cs.opacity, transform: cs.transform, clipPath: cs.clipPath };
        return () => backFades.set(n, n.animate([from, { ...from, opacity: 0 }], { duration: BACK_FADE_MS, easing: 'ease' }));
    }

    function stopFadeOut(n) {
        const a = backFades.get(n);
        if (a) { a.cancel(); backFades.delete(n); }
    }

    function setBeat(b, instant, back) {
        beat = b;
        const scene = sceneEls[sceneIndex];
        scene.querySelectorAll('[data-beat]').forEach((n) => {
            const nb = Number(n.dataset.beat);
            const on = nb <= b;
            const fade = back && !on && n.classList.contains('is-on') ? fadeOutFrom(n) : null;
            if (on) stopFadeOut(n);
            n.classList.toggle('is-on', on);
            if (!on || instant) n.classList.remove('is-play');
            else if (nb === b && !back && !n.classList.contains('is-play')) {
                restartClass(n, 'is-play');
                beatSound(n);
            }
            if (fade) fade();
        });
        const qb = QUOTE_BEAT[sceneIndex];
        if (qb !== undefined) showQuote(scene, b >= qb);
        if (sceneIndex === 4 && b === 1 && !instant && !back) flipCoin();
    }

    // Forward into a scene starts it at beat 0 with its entrances; back into one shows it at its last beat.
    function enterBeats(forward) {
        if (forward) sceneEls[sceneIndex].querySelectorAll('.is-play').forEach((n) => n.classList.remove('is-play'));
        setBeat(forward ? 0 : SCENE_BEATS[sceneIndex], !forward);
    }

    // One scroll beat: the next (or previous) beat, or past the last one the next (or previous) scene.
    function stepBeat(dir) {
        if (dir > 0) {
            if (beat < SCENE_BEATS[sceneIndex]) setBeat(beat + 1, false);
            else if (sceneIndex === 0) { leaveCover(); goToScene(1); }
            else if (sceneIndex < SCENE_COUNT - 1) goToScene(sceneIndex + 1);
        } else if (beat > 0) {
            setBeat(beat - 1, false, true);
        } else if (sceneIndex > 0) {
            goToScene(sceneIndex - 1);
        }
    }

    /* ===================== The quotes ===================== */
    // A full-screen beat each (Scene 2's rides the clouds' edge hold). The Thai is in the page; the button swaps
    // in the English original from data-en.
    const quoteThai = new Map();
    document.querySelectorAll('.scene-quote').forEach((box) => {
        const text = box.querySelector('.scene-quote-text');
        const btn = box.querySelector('.scene-quote-lang');
        quoteThai.set(box, text.textContent);
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const en = box.classList.toggle('is-en');
            text.textContent = en ? text.dataset.en : quoteThai.get(box);
            btn.textContent = en ? 'คำแปลไทย' : 'ต้นฉบับภาษาอังกฤษ';
        });
    });

    function showQuote(scene, on) {
        const box = scene.querySelector('.scene-quote');
        if (!box || box.classList.contains('is-q') === on) return;
        box.classList.toggle('is-q', on);
        box.setAttribute('aria-hidden', String(!on));
        scene.classList.toggle('is-quoting', on);
        if (!on && box.classList.contains('is-en')) box.querySelector('.scene-quote-lang').click();
    }

    function setScene2Quote(on) { showQuote(sceneEls[1], on); }

    /* ===================== Scene 1 -> 2 - the Manchester tile zooms out ===================== */
    // Scrolling on from the cover, the mosaic's Manchester tile grows to fill the screen while the track slides,
    // then fades -- leaving the same painting full-bleed under Scene 2's closed clouds.
    const manchesterTileEl = sceneEls[0].querySelector('.scene1-tile-manchester');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function leaveCover() {
        ChapterAudio.play('whoosh');
        const r = manchesterTileEl.getBoundingClientRect();
        const zoom = document.createElement('img');
        zoom.className = 'scene1-zoom';
        zoom.alt = '';
        zoom.src = 'assets/img/chapter4/wyld_manchester_1857.webp';
        const from = { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` };
        Object.assign(zoom.style, from);
        document.body.appendChild(zoom);
        const grow = zoom.animate([
            { ...from, filter: 'brightness(0.75)' },
            { left: '0px', top: '0px', width: `${window.innerWidth}px`, height: `${window.innerHeight}px`, filter: 'brightness(0.62)' },
        ], { duration: reduceMotion ? 1 : 820, easing: 'cubic-bezier(0.6, 0, 0.2, 1)', fill: 'forwards' });
        grow.onfinish = () => {
            const fade = zoom.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduceMotion ? 1 : 900, delay: 120, easing: 'ease-out', fill: 'forwards' });
            fade.onfinish = () => zoom.remove();
        };
    }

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
    // ✏️ round 6: the round held at the open edge brings up Tocqueville's quote.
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
    // ✏️ 2026-11-29: the left back bank travels 45, not 40: the text column now sits at the left (6vw), and at 40 the
    // bank's edge (x ~0.60 of cloud_2.webp) still reached ~7.7vw on a 16:9 window, over the year. At 45 it stops at
    // ~2.7vw -- a sliver of smog at the edge, clear of the text.
    const CLOUD_REST = [
        { el: cloudBgLeftEl, x: -63.3, y: -58.1, s: 1.0, dir: -1, partPct: 45, zoomGain: 0.1, isFg: false },
        { el: cloudBgRightEl, x: -25.8, y: -57.5, s: 1.0, dir: 1, partPct: 40, zoomGain: 0.1, isFg: false },
        { el: cloudFgLeftEl, x: -70, y: -50, s: 1.25, dir: -1, partPct: 150, zoomGain: 1.5, isFg: true },
        { el: cloudFgRightEl, x: -10, y: -50, s: 1.25, dir: 1, partPct: 150, zoomGain: 1.5, isFg: true }
    ];

    let currentScene2CloudProgress = 0;

    function renderScene2Clouds() {
        // The clouds only show on Scenes 1-3; past those, don't rewrite their transforms every frame (phones).
        if (sceneIndex > 2) { requestAnimationFrame(renderScene2Clouds); return; }
        currentScene2CloudProgress += (scene2CloudProgress - currentScene2CloudProgress) * 0.08;
        const t = Math.min(1, currentScene2CloudProgress / SCENE2_CLOUD_THRESHOLD);

        // Smooth mouse follow (easing)
        currentMouseX += (mouseX - currentMouseX) * 0.05;
        currentMouseY += (mouseY - currentMouseY) * 0.05;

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

    /* ===================== Scene 4 - Spinning Jenny typewriter ===================== */
    // Storyboard hotspot: the lower paragraph is hidden until the jenny is clicked, then types
    // out one character at a time. Click while typing = finish now; click when done = fade out
    // and reset, so it can be replayed.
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
        return text.match(/.[ัิ-ฺ็-๎̀-ͯ]*/gsu) || [];
    }

    // Thai has no spaces between words, so word boundaries come from Intl.Segmenter (fallback: whitespace).
    function splitWords(text) {
        return (window.Intl && Intl.Segmenter)
            ? Array.from(new Intl.Segmenter('th', { granularity: 'word' }).segment(text), (s) => s.segment)
            : text.split(/(\s+)/);
    }

    const scene4Graphemes = splitGraphemes(scene4TextEl.dataset.typewriter.trim());
    // typed | caret | ghost. The untyped rest stays in the layout, hidden, so the lines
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
        // A key for every other letter: at 35ms a letter, one each would be a buzz, not typing.
        if (scene4Index % 2 === 0 && scene4Graphemes[scene4Index - 1].trim()) ChapterAudio.play('key');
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

    /* ===================== Scene 5 - the museum label, Boulton's penny ===================== */
    // Clicking the apparatus in Lauder's painting brings up the museum label; clicking again lets it go. All the
    // motion is CSS -- this only flips a class. The penny flips in on the first beat, and again on a tap.
    const engineHitboxEl = document.getElementById('scene5-engine-hitbox');
    const scene5PopupEl = document.getElementById('scene5-popup-text');
    const coinEl = document.getElementById('scene5-coin');
    let scene5PopupShown = false;

    function resetScene5Popup() {
        scene5PopupShown = false;
        scene5PopupEl.classList.remove('is-shown');
    }

    engineHitboxEl.addEventListener('click', () => {
        scene5PopupShown = !scene5PopupShown;
        scene5PopupEl.classList.toggle('is-shown', scene5PopupShown);
        if (scene5PopupShown) ChapterAudio.play('label');
    });

    function flipCoin() {
        restartClass(coinEl, 'is-flip');
        ChapterAudio.play('coin');
    }
    coinEl.addEventListener('click', (e) => { e.stopPropagation(); flipCoin(); });
    coinEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipCoin(); }
    });

    /* ===================== Scene 6 - train of lines ===================== */
    // Storyboard hotspot: the lower paragraph is hidden until the locomotive is clicked. Then the engine
    // lurches forward and the paragraph's lines run in from the right one after another like carriages, with
    // the pocket watch swinging in beside them; the next click sends them out to the left. All the motion is
    // CSS -- this builds the lines and flips classes. The arrival, chuff and plate float need nothing here.
    const scene6El = document.getElementById('scene-6');
    const locoRigEl = document.getElementById('scene6-loco-rig');
    const locoHitboxEl = document.getElementById('scene6-loco-hitbox');
    const scene6TextEl = document.getElementById('scene6-hotspot-text');
    const watchEl = document.getElementById('scene6-watch');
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
        const spans = splitWords(scene6TextEl.dataset.th.trim()).map((w) => {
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
        watchEl.classList.remove('is-in');
    }

    locoHitboxEl.addEventListener('click', () => {
        if (scene6State === 'leaving') return;
        restartClass(locoRigEl, 'is-charging');
        if (scene6State === 'hidden') {
            scene6State = 'shown';
            splitScene6Lines();
            scene6TextEl.classList.add('is-shown');
            watchEl.classList.add('is-in');
            ChapterAudio.play('watch', { delay: 250 });
        } else {
            scene6State = 'leaving';
            scene6TextEl.classList.replace('is-shown', 'is-leaving');
            watchEl.classList.remove('is-in');
            const lineCount = scene6TextEl.children.length;
            scene6Timer = setTimeout(resetScene6Hotspot, (lineCount - 1) * SCENE6_LINE_OUT_STAGGER_MS + SCENE6_LINE_OUT_MS + 50);
        }
    });

    /* ===================== Scene 7 - word by word, Edison's lamp ===================== */
    // The closing lines come in one word at a time in the dark, and the lamp lights after the last word. Each
    // word is wrapped here with its place in the line (--i); the timing is CSS, from the --scene7-* values set
    // below. Both copies of the text (wide and upright) get the same treatment.
    const scene7El = document.getElementById('scene-7');
    const SCENE7_WORD_MS = 150;   // between words
    const SCENE7_START_MS = 900;  // the first word, after the slide in
    let scene7Words = 0;
    scene7El.querySelectorAll('.scene7-text').forEach((p) => {
        let i = 0;
        const wrap = (node) => {
            [...node.childNodes].forEach((c) => {
                if (c.nodeType === Node.TEXT_NODE) {
                    const frag = document.createDocumentFragment();
                    splitWords(c.textContent).forEach((w) => {
                        if (!w) return;
                        const span = document.createElement('span');
                        span.className = 'scene7-word';
                        span.style.setProperty('--i', i++);
                        span.textContent = w;
                        frag.appendChild(span);
                    });
                    c.replaceWith(frag);
                } else if (c.nodeType === Node.ELEMENT_NODE) {
                    wrap(c);
                }
            });
        };
        p.querySelectorAll('.scene7-ink').forEach(wrap);
        scene7Words = Math.max(scene7Words, i);
    });
    scene7El.style.setProperty('--scene7-word-ms', `${SCENE7_WORD_MS}ms`);
    scene7El.style.setProperty('--scene7-word-start', `${SCENE7_START_MS}ms`);
    scene7El.style.setProperty('--scene7-lit', `${SCENE7_START_MS + scene7Words * SCENE7_WORD_MS + 250}ms`);

    /* ===================== Scene enter hooks ===================== */
    function resetScene2Edge() {
        scene2EdgeDir = 0;
        scene2EdgeRounds = 0;
    }

    function enterScene2Forward() {
        scene2CloudProgress = 0;
        resetScene2Edge();
        setScene2Quote(false);
    }

    function enterScene3Forward() {
        // The cards are beats (enterBeats); nothing else to reset.
    }

    function enterScene4Forward() {
        resetScene4Typewriter();
    }

    function enterScene5Forward() {
        resetScene5Popup();
    }

    function enterScene6Forward() {
        // Replays the arrival every time (the engine runs in, the plates drop) with the hotspot text hidden.
        resetScene6Hotspot();
        restartClass(scene6El, 'is-arriving');
        ChapterAudio.play('whistle', { delay: 500 });
    }

    function enterScene7Forward() {
        // Replays the words every time. Scene 7 is the last scene, so there is no backward entry.
        restartClass(scene7El, 'is-arriving');
        // The lamp sound is a switch click, then the bulb's flicker 0.5s in: start it so the flicker meets
        // --scene7-lit, the moment the lamp lights.
        ChapterAudio.play('lamp', { delay: SCENE7_START_MS + scene7Words * SCENE7_WORD_MS + 250 - 500 });
    }

    function enterScene2Backward() {
        // Clouds open, and scrolling up starts closing them at once -- the reading pause is only
        // on the way *out* of each edge, not on arrival.
        scene2CloudProgress = SCENE2_CLOUD_THRESHOLD;
        resetScene2Edge();
    }

    function enterScene1Backward() {
        scene2CloudProgress = 0;
        resetScene2Edge();
    }

    /* ===================== Input ===================== */
    const WHEEL_DEADZONE = 10; // px; swallows trackpad micro-deltas before any gesture sees them
    // One mouse notch, one trackpad flick and one swipe each deliver a *burst* of wheel events. A burst is a
    // "round" (a pause longer than ROUND_GAP_MS starts a new one; a swipe says itself, with e.gap), and a round
    // is one beat: its first event acts, the rest -- the momentum tail, including whatever arrives while the
    // page is sliding -- are swallowed. So a single flick can never run past a beat or change two pages.
    const ROUND_GAP_MS = 250;
    let lastWheelAt = 0;
    let roundSpent = false;

    function handleWheel(e) {
        e.preventDefault();
        if (Math.abs(e.deltaY) < WHEEL_DEADZONE) return;
        const now = performance.now();
        const fresh = e.gap !== undefined ? e.gap > ROUND_GAP_MS : now - lastWheelAt > ROUND_GAP_MS;
        lastWheelAt = now;
        if (fresh) roundSpent = false;
        if (sceneTransitioning) { roundSpent = true; return; }

        if (sceneIndex === 1) { handleScene2Boundary(e); return; }
        if (roundSpent) return;
        roundSpent = true;
        stepBeat(Math.sign(e.deltaY));
    }

    // Both handoffs wait out a reading pause at the edge: the round that opened (or closed) the
    // clouds doesn't count, however far it spins on; the next round is absorbed (at the open edge it
    // brings up the quote); the round after that commits -- Scene 3 at the open edge, Scene 1 at the
    // closed one. Scrolling back the other way un-holds and resets the count.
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
            if (dir > 0) setScene2Quote(scene2EdgeRounds >= 1);
            if (scene2EdgeRounds >= 2) goToScene(dir > 0 ? 2 : 0);
            return;
        }

        resetScene2Edge();
        setScene2Quote(false);
        scene2CloudProgress = Math.max(0, Math.min(SCENE2_CLOUD_THRESHOLD, scene2CloudProgress + e.deltaY));
    }

    window.addEventListener('wheel', handleWheel, { passive: false });

    // Touch devices never fire 'wheel' events, and overflow: hidden disables native
    // touch-scroll too, so swipe has to be routed through the same logic, in TOUCH_THRESHOLD chunks.
    // - One swipe is one round of the wheel: its first chunk comes as a new round (gap: Infinity), the
    //   rest as the same round (gap: 0), so the beats and holds count swipes, not how fast the finger moved.
    // - TOUCH_GAIN: the clouds want ~1200px of travel; a finger gives a third of it.
    // - A swipe that changes the page stops there, and a second finger (a pinch) is not a swipe.
    // ✏️ 2026-12-06: the rest of a page-changing swipe is still held from the browser (touchSpent). Let go, the
    // browser took it over as a scroll of its own, and then ate the next tap as "stop scrolling" -- the first
    // tap after swiping to a page did nothing on a phone (same fix as js/chapter6.js).
    const TOUCH_THRESHOLD = 40;
    const TOUCH_BLOCK_PX = 10;  // past this it's a swipe, not a tap: keep the browser's own gestures out
    const TOUCH_GAIN = 3;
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

    // Start the cover's own beat (its tiles come in).
    setBeat(0, false);

    // Scenes 1 and 7 (the title and the ending) carry the years of the scenes beside them.
    TimelineNav.mount({
        years: ['1835', '1835', '1851', '1764', '1785', '1830', '1830'],
        canJump: () => !sceneTransitioning,
        scrub: scrubTrack,
        jump: jumpToScene,
    });

    // ✏️ 2026-11-28: the hand-over to Chapter 5 (js/next-chapter.js): its sign comes up once Scene 7 has rested.
    NextChapter.mount({ from: 4, atEnd: () => sceneIndex === SCENE_COUNT - 1 && !sceneTransitioning });

    // Decode every image up front, so no picture decodes in the frames of a slide.
    document.querySelectorAll('.chapter4-track img').forEach((img) => img.decode().catch(() => {}));

    /* ===================== The torch ===================== */
    // Chapter 5's warm light following the pointer (initChapter5Torch in js/chapter5.js). On a touch screen
    // there is no pointer between touches: a touch moves it there, and after a while with no touch it sweeps
    // slowly by itself (not with reduced motion).
    (function initChapter4Torch() {
        const rootStyle = document.documentElement.style;
        const SWEEP_AFTER_MS = 2500;
        const coarse = window.matchMedia('(pointer: coarse)').matches;
        let x = window.innerWidth * 0.5;
        let y = window.innerHeight * 0.45;
        let lastTouch = 0;
        let rafId = null;
        const put = (tx, ty) => {
            rootStyle.setProperty('--torch-x', `${tx.toFixed(1)}px`);
            rootStyle.setProperty('--torch-y', `${ty.toFixed(1)}px`);
        };
        function frame(now) {
            rafId = null;
            if (coarse && !reduceMotion && now - lastTouch > SWEEP_AFTER_MS) {
                const t = now / 1000;
                put(window.innerWidth * (0.5 + 0.32 * Math.sin(t * 0.45)), window.innerHeight * (0.45 + 0.2 * Math.sin(t * 0.7 + 1)));
                if (!document.hidden) rafId = requestAnimationFrame(frame);
                return;
            }
            put(x, y);
            if (coarse && !reduceMotion) rafId = requestAnimationFrame(frame); // keep watching for the idle sweep
        }
        const kick = () => { if (rafId === null) rafId = requestAnimationFrame(frame); };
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
    })();
});
