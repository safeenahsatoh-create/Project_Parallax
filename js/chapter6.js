document.addEventListener('DOMContentLoaded', () => {

    /* ===================== Recorded sound ===================== */
    // ✏️ 2026-12-02: music and the sounds of the two pages that had none, through the shared chapters 4-6 mixer
    // (js/chapter-audio.js). The Bombe, ENIAC, the radio and the Moon keep their own synthesized sound (further
    // down); the music dips under them. Files, sources and licences: assets/audio/chapter6/README.txt. Music is
    // at -20 LUFS, loops at -23, one-shots at a -2 dB peak.
    ChapterAudio.mount({
        dir: 'assets/audio/chapter6/',
        music: [{ src: 'commons-bach-goldberg-aria-musopen.mp3', volume: 0.4, pages: [0, 1, 2, 3, 4, 5] }],
        ambience: {
            teletype: { src: 'freesound-craigsmith-teletype-483336.mp3', volume: 0.16, pages: [1] },
        },
        sfx: {
            pencil: { src: 'freesound-sirrealist2-pencil-strokes-278159.mp3', volume: 0.4 },
            sheets: { src: 'freesound-mafon2-paper-rustle-360646.mp3', volume: 0.35 },
        },
        duck: { 2: 0.7, 3: 0.7, 4: 0.3, 5: 0.5 },
    });

    const trackEl = document.querySelector('.chapter6-track');
    const blueprintEl = document.getElementById('scene-blueprint');
    const blueprintItemsEl = document.getElementById('blueprint-items');
    const blueprintGridEl = document.getElementById('blueprint-grid');
    const blueprintTitleEl = document.getElementById('blueprint-title');
    const bletchleyEl = document.getElementById('scene-bletchley');
    const sheetWrapEl = document.getElementById('bletchley-sheet-wrap');
    const lensEl = document.getElementById('bletchley-lens');
    const lensDecryptEl = document.getElementById('bletchley-lens-decrypt');
    const hotspotEl = document.getElementById('bletchley-hotspot');
    const enigmaCardEl = bletchleyEl.querySelector('.bletchley-enigma-card');
    const bombeEl = document.getElementById('scene-bombe');
    const bombePrintEl = document.getElementById('bombe-print-wrap');
    const slipLettersEl = document.getElementById('bombe-slip-letters');
    const bombeHotspotEl = document.getElementById('bombe-hotspot');
    const turingCardEl = bombeEl.querySelector('.bombe-turing-card');
    const turingImgEl = bombeEl.querySelector('.bombe-turing-img');
    const tapeEl = document.getElementById('bombe-tape');
    const tapeCellsEl = document.getElementById('bombe-tape-cells');
    const tapeHeadEl = document.getElementById('bombe-tape-head');
    const eniacEl = document.getElementById('scene-eniac');
    const eniacPrintEl = document.getElementById('eniac-print-wrap');
    const eniacGlowEl = document.getElementById('eniac-glow');
    const eniacHotspotEl = document.getElementById('eniac-hotspot');
    const colossusCardEl = eniacEl.querySelector('.eniac-colossus-card');
    const radioEl = document.getElementById('scene-radio');
    const radioHotspotEl = document.getElementById('radio-hotspot');
    const radioIcEl = document.getElementById('radio-ic');
    const moonEl = document.getElementById('scene-moon');
    const moonGlassEl = document.getElementById('moon-glass');
    const moonPictureEl = document.getElementById('moon-picture');
    const moonDotEl = document.getElementById('moon-dot');
    const moonSnowEl = document.getElementById('moon-snow');
    const moonPhoneEl = document.getElementById('moon-phone');
    const moonDatelineEl = document.getElementById('moon-dateline');
    const moonSkyEl = document.getElementById('moon-sky');
    const moonSendEl = document.getElementById('moon-send');
    const moonTimerEl = document.getElementById('moon-timer');
    const moonPulseEl = document.getElementById('moon-pulse');
    const moonTrailEl = document.getElementById('moon-trail');
    const moonLineEls = [...moonEl.querySelectorAll('.moon-line')];

    /* ===================== Language ===================== */
    // Site is Thai-only. Render data-th content once on load.
    document.querySelectorAll('[data-th]').forEach((el) => {
        el.textContent = el.dataset.th;
    });

    /* ===================== The title - the blueprint ===================== */
    // The era's machines on an engineer's blueprint (css/chapter6.css), pictures only -- no names or years (the
    // user's call). Each: its file (obj_<name>.webp and _lines.webp in assets/img/chapter6), alt text, where it
    // sits and how big (left and top in vw/vh, the width in vw so the objects keep their sizes to each other on
    // any screen shape; the height comes from the picture's own shape), its turn, and its depth (0 far .. 1 near: how far the pointer shifts it). The order is the order
    // they are drawn. They overlap a little on purpose, nearer over farther.
    const BLUEPRINT = [
        ['enigma', 'Enigma', { left: '4vw', top: '27dvh', width: '18vw' }, -2, 0.9],
        ['punchcard', 'IBM punched card', { left: '30vw', top: '7dvh', width: '24vw' }, -6, 0.35],
        ['curta', 'Curta calculator', { left: '23vw', top: '64dvh', width: '16vw' }, 4, 1.0],
        ['radio', 'Transistor radio', { left: '41vw', top: '63dvh', width: '19vw' }, 2, 0.7],
        ['core', 'Core memory', { left: '28vw', top: '32dvh', width: '17vw' }, -5, 0.5],
        ['sputnik', 'Sputnik 1', { left: '60vw', top: '3dvh', width: '25vw' }, -4, 0.3],
        ['hp9100', 'HP 9100A', { left: '50vw', top: '33dvh', width: '23vw' }, 3, 0.6],
        ['dsky', 'Apollo Guidance Computer', { left: '70vw', top: '61dvh', width: '27vw' }, -3, 0.85],
    ];
    const BLUEPRINT_DONE_MS = 3900;      // the last object has filled in (css/chapter6.css, the drawing's timings)
    const BLUEPRINT_WAIT_MS = 2000;      // start anyway if the art hasn't decoded by then
    const bpItems = [];

    function buildBlueprint() {
        BLUEPRINT.forEach(([name, alt, place, turn, depth], i) => {
            const item = document.createElement('div');
            item.className = `bp-item bp-${name}`;
            // The place goes in as custom properties that .bp-item reads (css/chapter6.css), so a media query can
            // re-place each object (.bp-<name>) on a phone; the values here are the desktop's.
            Object.entries(place).forEach(([k, v]) => item.style.setProperty(`--bp-${k}`, v));
            item.style.setProperty('--i', i);
            item.style.zIndex = Math.round(depth * 10);
            item.innerHTML = `<div class="bp-art" style="--turn: ${turn}deg">`
                + `<img src="assets/img/chapter6/obj_${name}.webp" class="bp-real" alt="${alt}">`
                + `<img src="assets/img/chapter6/obj_${name}_lines.webp" class="bp-lines" alt="">`
                + '</div>';
            blueprintItemsEl.appendChild(item);
            bpItems.push({ el: item, depth });
        });
    }

    // Each object's box takes its missing side from the picture's own shape. Again on resize.
    function layoutBlueprint() {
        BLUEPRINT.forEach(([, , place], i) => {
            const item = bpItems[i].el;
            const img = item.querySelector('.bp-real');
            const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
            if (place.height) item.style.width = `${item.offsetHeight * ratio}px`;
            else item.style.height = `${item.offsetWidth / ratio}px`;
        });
    }

    buildBlueprint();

    let blueprintDrawn = false;
    let blueprintReady = false;

    function startBlueprint() {
        if (blueprintDrawn) return;
        blueprintDrawn = true;
        layoutBlueprint();
        // A frame later, so the boxes have their sizes before the drawing starts.
        requestAnimationFrame(() => requestAnimationFrame(() => {
            blueprintEl.classList.add('is-drawing');
            ChapterAudio.play('pencil');   // heard only if this visitor's browser already allows sound
            setTimeout(() => {
                blueprintReady = true;
            }, BLUEPRINT_DONE_MS);
        }));
    }

    // ✏️ 2026-11-28: arriving through the hand-over from Chapter 5, the drawing waits until its cover has gone
    // (js/next-chapter.js); otherwise NextChapter.ready has resolved already.
    NextChapter.ready.then(() => {
        Promise.all(Array.from(blueprintEl.querySelectorAll('img'), (img) => img.decode().catch(() => {}))).then(startBlueprint);
        setTimeout(startBlueprint, BLUEPRINT_WAIT_MS);
    });
    window.addEventListener('resize', () => { if (blueprintDrawn) layoutBlueprint(); });
    // The next page's art decodes in the background, so it isn't decoded while the track slides it in.
    bletchleyEl.querySelectorAll('img').forEach((img) => img.decode().catch(() => {}));

    // Depth: the pointer's offset from the centre (-1..1 each way) shifts every layer against it, by its depth
    // times DEPTH_SHIFT_VW (less vertically), easing there at DEPTH_FOLLOW a frame. The grid is the farthest.
    // Only for a mouse (a touch screen keeps it still), and only while the title page is on screen.
    const DEPTH_SHIFT_VW = 2.4;
    const DEPTH_FOLLOW = 0.08;
    const GRID_DEPTH = 0.12;
    const TITLE_DEPTH = 0.2;
    let depthTargetX = 0;
    let depthTargetY = 0;
    let depthX = 0;
    let depthY = 0;

    window.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        depthTargetX = (e.clientX / window.innerWidth) * 2 - 1;
        depthTargetY = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });

    function stepDepth() {
        if (sceneIndex !== 0) return;
        const dx = depthTargetX - depthX;
        const dy = depthTargetY - depthY;
        if (Math.abs(dx) < 0.0005 && Math.abs(dy) < 0.0005) return;
        depthX += dx * DEPTH_FOLLOW;
        depthY += dy * DEPTH_FOLLOW;
        const unit = window.innerWidth * DEPTH_SHIFT_VW / 100;
        const shift = (d) => `${(-depthX * d * unit).toFixed(1)}px ${(-depthY * d * unit * 0.6).toFixed(1)}px`;
        blueprintGridEl.style.translate = shift(GRID_DEPTH);
        blueprintTitleEl.style.translate = shift(TITLE_DEPTH);
        for (const { el, depth } of bpItems) el.style.translate = shift(depth);
    }

    /* ===================== Scene paging ===================== */
    // Pages are 100vh siblings in one track, so page N rests at translateY(-N * 100vh). Page 0 is the title
    // (the blueprint), page 1 Bletchley Park (story 6.1), page 2 the Bombe (story 6.2), page 3 ENIAC (story 6.3),
    // page 4 the transistor radio (story 6.4).
    const SCENE_COUNT = 6;
    const SCENE_NAMES = ['blueprint', 'bletchley', 'bombe', 'eniac', 'radio', 'moon'];
    const SCENE_TRANSITION_MS = 700; // keep in sync with .chapter6-track's CSS transition-duration

    let sceneIndex = 0;
    let sceneTransitioning = false;

    function goToScene(newIndex) {
        if (sceneTransitioning || newIndex < 0 || newIndex >= SCENE_COUNT || newIndex === sceneIndex) return;
        setEnigma(false);
        setTuring(false);
        setColossus(false);
        setIc(false);
        // ENIAC's glow keeps drawing while its page slides away.
        if (sceneIndex === 3) eniacDrawUntil = performance.now() + SCENE_TRANSITION_MS;
        sceneTransitioning = true;
        sceneIndex = newIndex;
        ChapterAudio.setScene(sceneIndex);
        resetHold();
        trackEl.style.transform = `translateY(-${sceneIndex * 100}dvh)`;
        TimelineNav.setActive(sceneIndex);
        if (sceneIndex === 1) setTimeout(startBletchleyArrival, BLETCHLEY_ARRIVE_AFTER_MS);
        if (sceneIndex === 2) setTimeout(startBombeArrival, BOMBE_ARRIVE_AFTER_MS);
        if (sceneIndex === 3) setTimeout(startEniacArrival, ENIAC_ARRIVE_AFTER_MS);
        if (sceneIndex === 4) setTimeout(startRadioArrival, RADIO_ARRIVE_AFTER_MS);
        if (sceneIndex === 5) setTimeout(startMoonArrival, MOON_ARRIVE_AFTER_MS);
        scheduleBlow();
        syncAudioRunning();
        setTimeout(() => { sceneTransitioning = false; }, SCENE_TRANSITION_MS);
    }

    // The year ribbon (js/timeline-nav.js): dragging it scrolls the track with it (scrubTrack), and letting
    // go slides from there onto the page it lands on (jumpToScene). Every page has one state, so goToScene
    // does the rest.
    function scrubTrack(f) {
        trackEl.style.transition = 'none';
        trackEl.style.transform = `translateY(-${f * (SCENE_COUNT - 1) * 100}dvh)`;
    }

    function jumpToScene(newIndex) {
        trackEl.style.transition = '';
        if (newIndex === sceneIndex || sceneTransitioning || !blueprintReady) {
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
    // As in chapter 5 (the user's call): at a page's last state it takes LEAVE_ROUNDS scroll-downs to go on, and
    // at its first state LEAVE_ROUNDS scroll-ups to go back -- the first does nothing, the second goes. Each has
    // to be its own round of the wheel, so one long trackpad swipe counts once. Changing page starts the count
    // again. Every page here has a single state, so it's whole pages that are held.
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
    function holdOpen(dir) {
        if (wheelGap <= LEAVE_ROUND_GAP_MS) return false;
        if (dir > 0) return ++leaveRounds >= LEAVE_ROUNDS;
        return ++backRounds >= LEAVE_ROUNDS;
    }

    /* ===================== ✏️ Arrival effects (2026-11-28) ===================== */
    // Every story page has a .c6fx box of small real objects (chapter6.html; css/chapter6.css "Arrival effects")
    // that plays by itself FX_AFTER_MS after the page's arrival starts: .is-play starts its CSS keyframes. Pages
    // 3-6 also run their own part of the scene by themselves on the same clock (the old click effects are gone,
    // the user's pick): fxLater(fn, ms) is ms after .is-play, the same zero as the CSS times.
    const FX_AFTER_MS = 1600;
    const fxLater = (fn, ms) => setTimeout(fn, FX_AFTER_MS + ms);

    function playFx(sceneEl) {
        const box = sceneEl.querySelector('.c6fx');
        if (box) setTimeout(() => box.classList.add('is-play'), FX_AFTER_MS);
    }

    /* ===================== Bletchley - arrival ===================== */
    // Plays once, the first time the page is reached (CSS on .is-arriving): the sheets slide in a moment after
    // the page has started to come up, then the text, the photo and the lens. The Enigma's word is live from
    // .is-ready.
    const BLETCHLEY_ARRIVE_AFTER_MS = 350;
    const BLETCHLEY_DONE_MS = 2600;
    let bletchleyArrived = false;
    let bletchleyReady = false;

    function startBletchleyArrival() {
        if (bletchleyArrived) return;
        bletchleyArrived = true;
        bletchleyEl.classList.add('is-arriving');
        ChapterAudio.play('sheets');   // the two intercept sheets slide in
        playFx(bletchleyEl);
        // The Bombe's art decodes in the background now, so it isn't decoded while the track slides it in.
        bombeEl.querySelectorAll('img').forEach((img) => img.decode().catch(() => {}));
        setTimeout(() => {
            bletchleyEl.classList.add('is-ready');
            bletchleyReady = true;
        }, BLETCHLEY_DONE_MS);
    }

    /* ===================== Bletchley - the lens ===================== */
    // The lens lives inside the sheet's box, so it shares the sheet's turn. The pointer is mapped into that
    // box (undoing the turn about its centre), and the lens follows it there with a little lag. Inside the
    // lens is the decrypt on the same canvas as the sheet, LENS_ZOOM times larger and moved the other way, so
    // the glass shows the decrypt at the very spot it covers. A mouse moves it by hovering over the sheet; a
    // finger by tapping a spot on the sheet (✏️ 2026-12-06, the user's pick: dragging on the sheet used to move it,
    // so a swipe that started there couldn't turn the page). It rests at LENS_REST until moved.
    const LENS_ZOOM = 1.4;
    const LENS_FOLLOW = 0.22;                       // share of the way to the pointer per frame
    const LENS_REST = { x: 0.46, y: 0.42 };         // of the sheet box: over the rows of cipher groups
    const PAPER = { x0: 60 / 1428, y0: 60 / 1920, x1: 1 - 60 / 1428, y1: 1 - 60 / 1920 };   // the paper inside the canvas
    let boxW = 0;
    let boxH = 0;
    let lensD = 0;
    let lensX = 0;
    let lensY = 0;
    let lensTargetX = 0;
    let lensTargetY = 0;
    let lensTap = null;   // where a finger went down on the sheet

    function layoutLens() {
        const keepX = boxW ? lensTargetX / boxW : LENS_REST.x;
        const keepY = boxH ? lensTargetY / boxH : LENS_REST.y;
        boxW = sheetWrapEl.offsetWidth;
        boxH = sheetWrapEl.offsetHeight;
        lensD = lensEl.offsetWidth;
        lensDecryptEl.style.width = `${boxW * LENS_ZOOM}px`;
        lensDecryptEl.style.height = `${boxH * LENS_ZOOM}px`;
        lensTargetX = lensX = keepX * boxW;
        lensTargetY = lensY = keepY * boxH;
        placeLens();
    }

    function placeLens() {
        const r = lensD / 2;
        lensEl.style.transform = `translate(${(lensX - r).toFixed(1)}px, ${(lensY - r).toFixed(1)}px)`;
        lensDecryptEl.style.transform = `translate(${(r - lensX * LENS_ZOOM).toFixed(1)}px, ${(r - lensY * LENS_ZOOM).toFixed(1)}px)`;
    }

    // A point on the screen, in the sheet box's own (unturned) px, held to the paper: a pointer just off the
    // paper (within the lens's radius) still leads the lens to the edge, so it doesn't stop short and wait
    // there. Further out it is null and the lens stays where it is.
    function toSheet(clientX, clientY) {
        const rect = sheetWrapEl.getBoundingClientRect();
        const turn = (parseFloat(getComputedStyle(sheetWrapEl).rotate) || 0) * Math.PI / 180;
        const dx = clientX - (rect.left + rect.width / 2);
        const dy = clientY - (rect.top + rect.height / 2);
        const x = dx * Math.cos(-turn) - dy * Math.sin(-turn) + boxW / 2;
        const y = dx * Math.sin(-turn) + dy * Math.cos(-turn) + boxH / 2;
        const reach = lensD / 2;
        const x0 = PAPER.x0 * boxW, x1 = PAPER.x1 * boxW, y0 = PAPER.y0 * boxH, y1 = PAPER.y1 * boxH;
        if (x < x0 - reach || x > x1 + reach || y < y0 - reach || y > y1 + reach) return null;
        return { x: Math.max(x0, Math.min(x1, x)), y: Math.max(y0, Math.min(y1, y)) };
    }

    function aimLens(clientX, clientY) {
        if (sceneIndex !== 1 || sceneTransitioning || !bletchleyArrived) return;
        const p = toSheet(clientX, clientY);
        if (!p) return;
        lensTargetX = p.x;
        lensTargetY = p.y;
    }

    window.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'mouse') aimLens(e.clientX, e.clientY);
    }, { passive: true });
    // A tap (the finger lifts about where it went down) sends the lens there; a swipe is left to turn the page.
    // Heard on the whole page, not just the sheet: on a phone the team photo lies over a corner of it, and a tap
    // there still reaches the paper (toSheet leaves the lens where it is for a tap far from the paper).
    bletchleyEl.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse') lensTap = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('pointerup', (e) => {
        if (lensTap && Math.hypot(e.clientX - lensTap.x, e.clientY - lensTap.y) < 12) aimLens(e.clientX, e.clientY);
        lensTap = null;
    });
    window.addEventListener('pointercancel', () => { lensTap = null; });

    function stepLens() {
        const dx = lensTargetX - lensX;
        const dy = lensTargetY - lensY;
        if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) return;
        lensX += dx * LENS_FOLLOW;
        lensY += dy * LENS_FOLLOW;
        placeLens();
    }

    layoutLens();
    window.addEventListener('resize', layoutLens);

    function renderFrame(t) {
        stepLens();
        stepDepth();
        stepBombe(t);
        stepEniac(t);
        stepMoon(t);
        requestAnimationFrame(renderFrame);
    }
    requestAnimationFrame(renderFrame);

    /* ===================== Bletchley - the Enigma's label ===================== */
    // The word "เครื่องเอนิกมา" opens it once the page has arrived: the machine rises from below, its card takes
    // the print's place. Clicking the word again, anywhere but the card, scrolling, or leaving closes it.
    let enigmaOpen = false;

    function setEnigma(open) {
        if (open === enigmaOpen) return;
        enigmaOpen = open;
        bletchleyEl.classList.toggle('is-enigma-open', open);
    }

    hotspotEl.addEventListener('click', (e) => {
        if (!bletchleyReady) return;
        e.stopPropagation();
        setEnigma(!enigmaOpen);
    });
    document.addEventListener('click', (e) => {
        if (enigmaOpen && !enigmaCardEl.contains(e.target)) setEnigma(false);
    });

    /* ===================== The Bombe - arrival ===================== */
    // Plays once, the first time the page is reached (CSS on .is-arriving): the print slides in, then the text.
    // From .is-ready Turing's name opens his label. ✏️ 2026-11-28: then the machine runs by itself (the crib you
    // dragged is gone): its drums turn while the three real ones spin (css "Page 3"), and all stop together.
    const FX_BOMBE_RUN_MS = 1900;       // from .is-play: the real drums start to turn
    const FX_BOMBE_STOP_MS = 4200;      // ... and stop (their 2.4 s spin)
    const BOMBE_ARRIVE_AFTER_MS = 350;
    const BOMBE_DONE_MS = 2400;
    let bombeArrived = false;
    let bombeReady = false;

    function startBombeArrival() {
        if (bombeArrived) return;
        bombeArrived = true;
        bombeEl.classList.add('is-arriving');
        playFx(bombeEl);
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            fxLater(onBombeStopped, 0);
            endRotorsAndCrib();
        } else {
            fxLater(runBombe, FX_BOMBE_RUN_MS);
            fxLater(stopBombe, FX_BOMBE_STOP_MS);
            playRotorsAndCrib();
        }
        // ENIAC's art decodes in the background now, so it isn't decoded while the track slides it in.
        eniacEl.querySelectorAll('img').forEach((img) => img.decode().catch(() => {}));
        setTimeout(() => {
            bombeEl.classList.add('is-ready');
            bombeReady = true;
        }, BOMBE_DONE_MS);
    }

    /* ===================== The Bombe - the drums ===================== */
    // Every drum on the print, in the print's px (canvas 1430 x 1282; found by find_drums.py in the chapter 6
    // tools, written by make_s62.py): its row in its bank (0 top .. 2 bottom), its column of three (0..35 --
    // one column is one Enigma's three rotors), its centre x and y, and its radius.
    const BOMBE_PRINT_W = 1430;
    const BOMBE_PRINT_H = 1282;
    const BOMBE_DRUMS = [
        [0, 0, 184.6, 295.2, 25.9], [0, 1, 236.4, 291.7, 26.3], [0, 2, 291.0, 283.8, 27.3], [0, 3, 344.2, 279.9, 28.0], [0, 4, 401.6, 274.5, 28.7], [0, 5, 461.8, 267.5, 29.4],
        [0, 6, 522.0, 261.9, 30.1], [0, 7, 582.2, 260.3, 31.8], [0, 8, 648.0, 251.2, 32.9], [0, 9, 715.2, 242.1, 34.0], [0, 10, 786.6, 236.9, 37.1], [0, 11, 856.6, 232.2, 39.2],
        [1, 0, 193.0, 363.8, 25.8], [1, 1, 241.7, 356.7, 26.0], [1, 2, 297.3, 352.3, 27.2], [1, 3, 351.6, 351.9, 27.9], [1, 4, 408.7, 345.8, 28.6], [1, 5, 468.5, 335.4, 29.3],
        [1, 6, 529.7, 331.9, 30.0], [1, 7, 592.3, 333.8, 31.6], [1, 8, 656.3, 326.9, 32.8], [1, 9, 721.7, 314.5, 33.7], [1, 10, 795.5, 310.1, 36.8], [1, 11, 863.6, 313.4, 38.9],
        [2, 0, 190.2, 432.4, 25.8], [2, 1, 243.1, 426.6, 26.0], [2, 2, 294.5, 422.1, 27.2], [2, 3, 351.6, 417.5, 27.9], [2, 4, 405.9, 421.2, 28.6], [2, 5, 468.5, 409.4, 29.3],
        [2, 6, 529.7, 406.0, 30.0], [2, 7, 592.3, 401.0, 31.6], [2, 8, 654.9, 393.0, 32.8], [2, 9, 723.1, 392.0, 33.7], [2, 10, 792.7, 389.3, 36.8], [2, 11, 867.8, 384.8, 38.9],
        [0, 12, 183.2, 540.2, 25.9], [0, 13, 236.4, 538.3, 26.3], [0, 14, 289.6, 539.1, 27.3], [0, 15, 347.0, 534.2, 28.0], [0, 16, 403.0, 532.1, 28.7], [0, 17, 461.8, 531.3, 29.4],
        [0, 18, 524.8, 529.1, 30.1], [0, 19, 586.4, 528.2, 31.8], [0, 20, 649.4, 524.4, 32.9], [0, 21, 719.4, 523.3, 34.0], [0, 22, 790.8, 520.7, 37.1], [0, 23, 860.8, 517.8, 39.2],
        [1, 12, 190.2, 608.8, 25.8], [1, 13, 241.7, 608.0, 26.0], [1, 14, 294.5, 607.3, 27.2], [1, 15, 350.2, 607.9, 27.9], [1, 16, 408.7, 604.3, 28.6], [1, 17, 467.1, 604.8, 29.3],
        [1, 18, 528.3, 604.0, 30.0], [1, 19, 592.3, 601.7, 31.6], [1, 20, 657.7, 602.1, 32.8], [1, 21, 723.1, 599.8, 33.7], [1, 22, 792.7, 597.3, 36.8], [1, 23, 866.4, 600.4, 38.9],
        [2, 12, 190.2, 671.8, 25.8], [2, 13, 241.7, 674.9, 26.0], [2, 14, 294.5, 676.7, 27.2], [2, 15, 348.8, 674.2, 27.9], [2, 16, 408.7, 675.9, 28.6], [2, 17, 467.1, 676.3, 29.3],
        [2, 18, 528.3, 676.7, 30.0], [2, 19, 592.3, 674.3, 31.6], [2, 20, 657.7, 677.5, 32.8], [2, 21, 723.1, 680.7, 33.7], [2, 22, 792.7, 674.1, 36.8], [2, 23, 865.0, 677.4, 38.9],
        [0, 24, 184.6, 786.6, 26.0], [0, 25, 235.3, 788.4, 26.5], [0, 26, 287.5, 788.9, 27.4], [0, 27, 345.2, 792.3, 28.1], [0, 28, 401.5, 795.6, 28.8], [0, 29, 462.1, 793.5, 29.5],
        [0, 30, 522.7, 798.4, 30.2], [0, 31, 584.7, 797.7, 32.1], [0, 32, 649.5, 802.9, 33.0], [0, 33, 718.5, 806.6, 34.2], [0, 34, 787.5, 804.8, 37.4], [0, 35, 862.2, 809.0, 39.5],
        [1, 24, 188.8, 852.4, 25.8], [1, 25, 240.4, 855.0, 26.2], [1, 26, 294.8, 856.2, 27.2], [1, 27, 349.1, 860.4, 27.9], [1, 28, 406.3, 864.6, 28.6], [1, 29, 466.3, 866.1, 29.3],
        [1, 30, 526.2, 867.6, 30.0], [1, 31, 589.0, 873.5, 31.8], [1, 32, 653.1, 875.4, 32.8], [1, 33, 721.4, 875.8, 33.7], [1, 34, 789.7, 882.1, 37.0], [1, 35, 862.2, 890.2, 39.1],
        [2, 24, 188.8, 916.8, 25.8], [2, 25, 241.7, 924.4, 26.0], [2, 26, 294.5, 928.0, 27.2], [2, 27, 350.2, 931.7, 27.9], [2, 28, 407.3, 936.8, 28.6], [2, 29, 467.1, 939.3, 29.3],
        [2, 30, 526.9, 943.2, 30.0], [2, 31, 589.5, 947.2, 31.6], [2, 32, 654.9, 953.0, 32.8], [2, 33, 721.7, 956.0, 33.7], [2, 34, 792.7, 962.0, 36.8], [2, 35, 866.4, 968.6, 38.9],
    ];
    // The indicator drums to the right of the bank (x, y): the lower three show the stop's letters.
    const BOMBE_INDICATORS = [[928.0, 379.2], [939.2, 517.8], [943.4, 599.0], [939.2, 669.0]];
    const STOP_LETTERS = 'GKX';
    const DRUM_FACE = 0.8;              // share of a drum's radius that turns: the face, not the lit rim
    const BOMBE_RUN_STEPS = 46;         // rotor steps a second at full speed: the top drums ~1.8 turns a second
    const BOMBE_SPIN_UP_S = 0.6;        // time constant of the motor coming up to speed
    const BOMBE_HALT_S = 0.06;          // ... and of the drums halting on the stop's step
    const bombeDrums = [];

    // Each drum's face is a disc of the print itself, placed over its drum and shown at the same spot, so at
    // rest it can't be told from the photo. Each column starts from its own position, as the menu set them.
    function buildBombe() {
        const pct = (v, of) => `${(v / of * 100).toFixed(3)}%`;
        BOMBE_DRUMS.forEach(([row, column, x, y, radius]) => {
            const r = radius * DRUM_FACE;
            const el = document.createElement('div');
            el.className = 'bombe-drum';
            Object.assign(el.style, {
                left: pct(x - r, BOMBE_PRINT_W),
                top: pct(y - r, BOMBE_PRINT_H),
                width: pct(2 * r, BOMBE_PRINT_W),
                height: pct(2 * r, BOMBE_PRINT_H),
                backgroundSize: `${(BOMBE_PRINT_W / (2 * r) * 100).toFixed(2)}% ${(BOMBE_PRINT_H / (2 * r) * 100).toFixed(2)}%`,
                backgroundPosition: `${pct(x - r, BOMBE_PRINT_W - 2 * r)} ${pct(y - r, BOMBE_PRINT_H - 2 * r)}`,
            });
            bombePrintEl.appendChild(el);
            bombeDrums.push({ el, row, start: (column * 7919 + 1301) % 17576 });
        });
        BOMBE_INDICATORS.slice(1).forEach(([x, y], i) => {
            const letter = document.createElement('span');
            letter.className = 'bombe-ind-letter';
            letter.textContent = STOP_LETTERS[i];
            letter.style.left = pct(x, BOMBE_PRINT_W);
            letter.style.top = pct(y, BOMBE_PRINT_H);
            bombePrintEl.appendChild(letter);
        });
        slipLettersEl.textContent = STOP_LETTERS.split('').join(' · ');
    }

    buildBombe();

    /* ===================== The Bombe - the rotors and the crib ===================== */
    // ✏️ 2026-12-03, the user's picks from output/ch6-bombe/bombe-mock.html (css "Page 3"), on the effects' clock:
    // - under each real drum the Enigma rotor it stands in for (CSS turns it with its drum), with a window whose
    //   letter ticks while the drums turn and stops on STOP_LETTERS, as the print's slip does;
    // - under the print the guessed word, stepped along a row of cipher text one place every CRIB_STEP_MS; each clash
    //   (a letter on the same letter, which Enigma can't do) is ringed, until it sits where nothing clashes.
    const ROTOR_SPIN_MS = 2400;     // the drums' turn (css fx-spin-down / fx-step4 / fx-step1), from FX_BOMBE_RUN_MS
    const ROTOR_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const rotorTagEls = Array.from(bombeEl.querySelectorAll('.c6-rotor-tag'));
    // The cipher row is made so the guessed word clashes at every place before CRIB_FIT and nowhere at it (seed 2970
    // in the mock's scratchpad): places 0-7 clash once or twice each. The letters are made up; the caption says so.
    const CRIB_CIPHER = 'ZVTUXMEYMVGOREDHNKBNGKBQYE';
    const CRIB_WORD = 'WETTERVORHERSAGE';
    const CRIB_FIT = 8;
    const CRIB_START_MS = 800;      // from .is-play
    const CRIB_STEP_MS = 530;       // ✏️ the user's pick (at 420 it would reach the fit as the machine stops)
    const cribRowEl = bombeEl.querySelector('.c6-crib-row');
    const cribSlipEl = bombeEl.querySelector('.c6-crib-slip');
    cribRowEl.innerHTML = CRIB_CIPHER.split('').map((c) => `<span>${c}</span>`).join('');
    cribSlipEl.innerHTML = CRIB_WORD.split('').map((c) => `<span>${c}</span>`).join('');
    const cribCipherEls = Array.from(cribRowEl.children);
    const cribWordEls = Array.from(cribSlipEl.children);

    // A CSS cubic-bezier as a function of time (by bisection), for the first drum's spin-down.
    function cubicBezier(x1, y1, x2, y2) {
        const bx = (s) => 3 * x1 * s * (1 - s) ** 2 + 3 * x2 * s * s * (1 - s) + s ** 3;
        const by = (s) => 3 * y1 * s * (1 - s) ** 2 + 3 * y2 * s * s * (1 - s) + s ** 3;
        return (t) => {
            let lo = 0;
            let hi = 1;
            for (let k = 0; k < 30; k++) {
                const mid = (lo + hi) / 2;
                if (bx(mid) < t) lo = mid; else hi = mid;
            }
            return by((lo + hi) / 2);
        };
    }
    const rotorSpinDown = cubicBezier(0.3, 0.6, 0.3, 1); // fx-spin-down's easing
    const letterAfter = (c, n) => ROTOR_LETTERS[((ROTOR_LETTERS.indexOf(c) + n) % 26 + 26) % 26];

    // p: 0..1 through the drums' turn. The first turns three whole turns (78 letters) back round to its letter, the
    // second steps four letters (at the middle of fx-step4's snaps), the third one (fx-step1's).
    function showRotorTags(p) {
        const q = Math.max(0, Math.min(1, p));
        const steps = [
            Math.floor(rotorSpinDown(q) * 78 + 1e-6) - 78,
            [0.21, 0.46, 0.71, 0.965].filter((x) => q >= x).length - 4,
            (q >= 0.75 ? 1 : 0) - 1,
        ];
        rotorTagEls.forEach((tag, i) => {
            const c = letterAfter(STOP_LETTERS[i], steps[i]);
            if (tag.textContent !== c) tag.textContent = c;
            tag.classList.toggle('is-stop', p >= 1);
        });
    }

    function runRotorTags() {
        const t0 = performance.now();
        const tick = (now) => {
            const p = (now - t0) / ROTOR_SPIN_MS;
            showRotorTags(p);
            if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }

    // The guessed word at place `off`; with `mark`, its clashes ringed, or, where there are none, the gold fit.
    function setCrib(off, mark) {
        cribSlipEl.style.setProperty('--off', off);
        cribCipherEls.forEach((el) => el.classList.remove('is-clash', 'is-fit'));
        cribWordEls.forEach((el) => el.classList.remove('is-clash'));
        cribSlipEl.classList.remove('is-fit');
        if (!mark) return;
        let clash = false;
        cribWordEls.forEach((el, i) => {
            if (CRIB_WORD[i] !== CRIB_CIPHER[off + i]) return;
            clash = true;
            el.classList.add('is-clash');
            cribCipherEls[off + i].classList.add('is-clash');
        });
        if (clash) return;
        cribSlipEl.classList.add('is-fit');
        for (let i = 0; i < CRIB_WORD.length; i++) cribCipherEls[off + i].classList.add('is-fit');
    }

    function playRotorsAndCrib() {
        fxLater(runRotorTags, FX_BOMBE_RUN_MS);
        fxLater(() => cribSlipEl.classList.add('is-in'), CRIB_START_MS);
        for (let k = 0; k <= CRIB_FIT; k++) {
            const t = CRIB_START_MS + k * CRIB_STEP_MS;
            fxLater(() => setCrib(k, false), t);
            fxLater(() => setCrib(k, true), t + Math.min(200, CRIB_STEP_MS * 0.48));
        }
    }

    function endRotorsAndCrib() {
        showRotorTags(1);
        cribSlipEl.classList.add('is-in');
        setCrib(CRIB_FIT, true);
    }

    showRotorTags(0);

    // The machine: one count of rotor steps (bombePos), run up to speed and halted on a whole step. Each
    // column reads it from its own start: the top drum turns with every step, the middle one steps a 26th
    // when the top one comes round, the bottom one when the middle one does (each step a quick ease).
    let bombePos = 0;
    let bombeSpeed = 0;
    let bombeTarget = 0;
    let bombeStopTo = null;
    let bombeLastT = null;
    let bombeDrawnPos = -1;

    const easeStep = (f) => (f <= 0 ? 0 : f >= 1 ? 1 : f * f * (3 - 2 * f));

    function drawDrums() {
        if (Math.abs(bombePos - bombeDrawnPos) < 0.001) return;
        bombeDrawnPos = bombePos;
        for (const drum of bombeDrums) {
            const v = bombePos + drum.start;
            let turn;
            if (drum.row === 0) turn = v / 26;
            else if (drum.row === 1) turn = (Math.floor(v / 26) + easeStep(v % 26 - 25)) / 26;
            else turn = (Math.floor(v / 676) + easeStep(v % 676 - 675)) / 26;
            drum.el.style.transform = `rotate(${(turn * 360 % 360).toFixed(2)}deg)`;
        }
    }

    function runBombe() {
        bombeEl.classList.add('is-running');
        bombeStopTo = null;
        bombeTarget = BOMBE_RUN_STEPS;
    }

    function stopBombe() {
        bombeTarget = 0;
        bombeStopTo = Math.ceil(bombePos + bombeSpeed * 0.12);
    }

    function onBombeStopped() {
        bombeEl.classList.remove('is-running');
        bombeEl.classList.add('is-stopped');
        playThunk();
    }

    function stepBombe(t) {
        const dt = bombeLastT === null ? 0 : Math.min(0.05, (t - bombeLastT) / 1000);
        bombeLastT = t;
        if (bombeTarget === 0 && bombeStopTo === null) return;
        const before = bombePos;
        if (bombeStopTo === null) {
            bombeSpeed += (bombeTarget - bombeSpeed) * (1 - Math.exp(-dt / BOMBE_SPIN_UP_S));
            bombePos += bombeSpeed * dt;
        } else {
            bombePos += (bombeStopTo - bombePos) * (1 - Math.exp(-dt / BOMBE_HALT_S));
            bombeSpeed *= Math.exp(-dt / BOMBE_HALT_S);
            if (bombeStopTo - bombePos < 0.01) {
                bombePos = bombeStopTo;
                bombeSpeed = 0;
                bombeStopTo = null;
                onBombeStopped();
            }
        }
        clatter(before, bombePos, dt);
        drawDrums();
    }

    /* ===================== The Bombe - Turing's label ===================== */
    // His name opens it once the page has arrived: his print rises from below, the card comes up over the
    // left of the Bombe, and along the card's top a machine's tape runs -- the head writes a symbol into the
    // cell under it, the tape moves on a cell, and again, as in his 1936 paper. Clicking the name again,
    // anywhere but the card, scrolling, or leaving closes it.
    const TAPE_CELLS = 16;
    const TAPE_SYMBOLS = '0110100110010110';    // the Thue-Morse sequence: a pattern a machine could write
    const TAPE_WRITE_MS = 260;                  // the symbol shows this long before the tape moves
    const TAPE_MOVE_MS = 220;
    const TAPE_PAUSE_MS = 120;
    const TAPE_FIRST_MS = 1300;                 // once the print has sprung up off the card
    // The opening (the user's call): his print pops up in front, over the card and big enough to hide it, holds
    // a moment, then springs up to its place above, showing the card that was under it.
    const TURING_POP_MS = 300;
    const TURING_HOLD_MS = 350;
    const TURING_SPRING_MS = 650;
    const TURING_COVER = 1.03;                  // how much bigger than just covering the card it starts (more and it
                                                // reaches over the text on the right)
    let turingAnim = null;
    let turingOpen = false;
    let tapeTimers = [];
    let tapeSymbol = 0;

    for (let i = 0; i < TAPE_CELLS; i++) {
        const cell = document.createElement('div');
        cell.className = 'bombe-tape-cell';
        tapeCellsEl.appendChild(cell);
    }

    const tapeLater = (fn, ms) => tapeTimers.push(setTimeout(fn, ms));
    const tapeCellW = () => tapeCellsEl.firstChild.getBoundingClientRect().width - 1;   // cells overlap 1px
    const tapeHeadAt = () => Math.floor(tapeEl.clientWidth / 2 / tapeCellW());

    function stepTape() {
        const cell = tapeCellsEl.children[tapeHeadAt()];
        cell.textContent = TAPE_SYMBOLS[tapeSymbol++ % TAPE_SYMBOLS.length];
        cell.classList.add('is-written');
        tapeLater(() => {
            cell.classList.remove('is-written');
            tapeCellsEl.style.transition = `transform ${TAPE_MOVE_MS}ms ease-in-out`;
            tapeCellsEl.style.transform = `translateX(${-tapeCellW()}px)`;
        }, TAPE_WRITE_MS);
        tapeLater(() => {
            // Back to rest without a transition, the first cell (now off the left edge) blanked onto the end.
            tapeTimers = [];
            tapeCellsEl.style.transition = 'none';
            tapeCellsEl.style.transform = 'none';
            const first = tapeCellsEl.firstChild;
            first.textContent = '';
            tapeCellsEl.appendChild(first);
            tapeLater(stepTape, TAPE_PAUSE_MS);
        }, TAPE_WRITE_MS + TAPE_MOVE_MS + 20);
    }

    function setTuring(open) {
        if (open === turingOpen) return;
        turingOpen = open;
        bombeEl.classList.toggle('is-turing-open', open);
        tapeTimers.forEach(clearTimeout);
        tapeTimers = [];
        if (turingAnim) { turingAnim.cancel(); turingAnim = null; }
        if (!open) return;
        tapeHeadEl.style.left = `${tapeHeadAt() * tapeCellW()}px`;
        playTuringReveal();
        tapeLater(stepTape, TAPE_FIRST_MS);
    }

    // From the card's middle, scaled to cover it, to the print's own place (its CSS when open).
    function playTuringReveal() {
        if (!turingImgEl.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const card = turingCardEl.getBoundingClientRect();
        const w = turingImgEl.offsetWidth;
        const h = turingImgEl.offsetHeight;
        const top = turingImgEl.offsetTop;
        const dy = (card.top + card.height / 2) - (top + h / 2);
        const s = Math.max(card.width / w, card.height / h) * TURING_COVER;
        const over = `translateY(${dy.toFixed(1)}px) scale(${s.toFixed(3)})`;
        const total = TURING_POP_MS + TURING_HOLD_MS + TURING_SPRING_MS;
        turingAnim = turingImgEl.animate([
            { transform: `translateY(${dy.toFixed(1)}px) scale(${(s * 0.8).toFixed(3)})`, opacity: 0, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
            { transform: over, opacity: 1, offset: TURING_POP_MS / total },
            { transform: over, opacity: 1, offset: (TURING_POP_MS + TURING_HOLD_MS) / total, easing: 'cubic-bezier(0.34, 1.4, 0.64, 1)' },
            { transform: 'none', opacity: 1 },
        ], { duration: total });
        turingAnim.onfinish = () => { turingAnim = null; };
    }

    bombeHotspotEl.addEventListener('click', (e) => {
        if (!bombeReady) return;
        e.stopPropagation();
        setTuring(!turingOpen);
    });
    document.addEventListener('click', (e) => {
        if (turingOpen && !turingCardEl.contains(e.target)) setTuring(false);
    });

    /* ===================== ENIAC - arrival ===================== */
    // Plays once, the first time the page is reached (CSS on .is-arriving): the print slides in, dark, then the
    // text. From .is-ready "โคลอสซัส" opens its label. ✏️ 2026-11-28: then the machine comes on by itself (the tube
    // in your hand is gone), once the three real tubes have warmed up (css "Page 4").
    const FX_ENIAC_ON_MS = 3800;        // from .is-play
    const ENIAC_ARRIVE_AFTER_MS = 350;
    const ENIAC_DONE_MS = 2400;
    let eniacArrived = false;
    let eniacReady = false;

    function startEniacArrival() {
        if (eniacArrived) return;
        eniacArrived = true;
        layoutEniacGlow();
        eniacEl.classList.add('is-arriving');
        playFx(eniacEl);
        fxLater(turnEniacOn, FX_ENIAC_ON_MS);
        // The radio's art decodes in the background now, so it isn't decoded while the track slides it in.
        radioEl.querySelectorAll('img').forEach((img) => img.decode().catch(() => {}));
        setTimeout(() => {
            eniacEl.classList.add('is-ready');
            eniacReady = true;
        }, ENIAC_DONE_MS);
    }

    /* ===================== ENIAC - the tubes ===================== */
    // Every tube top on the print, in the print's px (canvas 1723 x 1350; local brightness peaks in the panels,
    // found by make_s63.py in the chapter 6 tools): x, y, and how much brighter it is than round it (a brighter
    // one glows brighter). Each glows on the canvas over the print, flickering a little; a blown one flashes,
    // goes dark and smokes.
    const ENIAC_PRINT_W = 1723;
    const ENIAC_PRINT_H = 1350;
    const ENIAC_TUBES = [
        [1083.0, 362.8, 149.0], [1083.0, 319.9, 148.0], [1031.0, 776.2, 145.0], [1083.0, 342.0, 144.0], [1393.7, 808.7, 141.0], [1406.7, 309.5, 140.0], [1080.4, 492.8, 140.0], [1122.0, 360.2, 139.0],
        [1034.9, 342.0, 138.0], [1405.4, 209.4, 138.0], [1042.7, 235.4, 137.0], [1352.1, 522.7, 136.0], [1036.2, 299.1, 136.0], [1033.6, 557.8, 135.0], [1340.4, 618.9, 135.0], [1428.8, 270.5, 134.0],
        [1245.5, 223.7, 134.0], [1081.7, 384.9, 134.0], [1083.0, 232.8, 134.0], [1083.0, 405.7, 133.0], [1034.9, 427.8, 133.0], [1380.7, 524.0, 132.0], [1034.9, 449.9, 132.0], [1122.0, 317.3, 131.0],
        [1144.1, 361.5, 131.0], [1144.1, 339.4, 131.0], [1034.9, 386.2, 131.0], [781.4, 345.9, 130.0], [838.6, 629.3, 129.0], [1083.0, 297.8, 128.0], [1348.2, 472.0, 128.0], [1419.7, 600.7, 128.0],
        [1246.8, 495.4, 128.0], [1058.3, 579.9, 127.0], [1185.7, 583.8, 127.0], [1207.8, 585.1, 127.0], [1033.6, 321.2, 127.0], [875.0, 591.6, 127.0], [1102.5, 361.5, 127.0], [1063.5, 234.1, 127.0],
        [1244.2, 360.2, 127.0], [1079.1, 772.3, 126.0], [1362.5, 780.1, 126.0], [1034.9, 577.3, 125.0], [1142.8, 426.5, 125.0], [1142.8, 318.6, 125.0], [1057.0, 318.6, 125.0], [1033.6, 620.2, 125.0],
        [808.7, 750.2, 125.0], [1245.5, 316.0, 124.0], [1042.7, 214.6, 124.0], [820.4, 648.8, 124.0], [1033.6, 470.7, 124.0], [1058.3, 383.6, 124.0], [1244.2, 427.8, 124.0], [1245.5, 405.7, 124.0],
        [1187.0, 228.9, 124.0], [1249.4, 243.2, 123.0], [856.8, 651.4, 123.0], [780.1, 384.9, 123.0], [1185.7, 670.9, 123.0], [1185.7, 560.4, 123.0], [780.1, 446.0, 122.0], [780.1, 405.7, 122.0],
        [1101.2, 383.6, 122.0], [1101.2, 491.5, 122.0], [1224.7, 494.1, 122.0], [1103.8, 188.6, 122.0], [1245.5, 338.1, 122.0], [1122.0, 340.7, 122.0], [1145.4, 230.2, 121.0], [876.3, 631.9, 121.0],
        [1245.5, 179.5, 121.0], [1034.9, 404.4, 121.0], [594.2, 729.4, 121.0], [1103.8, 232.8, 121.0], [1353.4, 271.8, 121.0], [1427.5, 453.8, 120.0], [1050.5, 833.4, 120.0], [1101.2, 340.7, 120.0],
        [1245.5, 451.2, 120.0], [1103.8, 210.7, 120.0], [1123.3, 188.6, 120.0], [1124.6, 231.5, 120.0], [1187.0, 696.9, 120.0], [1423.6, 499.3, 120.0], [1245.5, 156.1, 119.0], [1245.5, 587.7, 119.0],
        [699.5, 563.0, 119.0], [1244.2, 293.9, 119.0], [1099.9, 426.5, 119.0], [912.7, 612.4, 119.0], [1509.4, 204.2, 119.0], [1431.4, 206.8, 119.0], [780.1, 487.6, 119.0], [1376.8, 189.9, 119.0],
        [1102.5, 318.6, 119.0], [1057.0, 299.1, 119.0], [781.4, 326.4, 119.0], [1402.8, 270.5, 119.0], [876.3, 325.1, 118.0], [781.4, 365.4, 118.0], [1101.2, 405.7, 118.0], [1034.9, 685.2, 118.0],
        [784.0, 225.0, 118.0], [1428.8, 228.9, 118.0], [1402.8, 290.0, 118.0], [912.7, 322.5, 118.0], [1244.2, 474.6, 118.0], [1144.1, 296.5, 117.0], [602.0, 579.9, 117.0], [1036.2, 663.1, 117.0],
        [924.4, 576.0, 116.0], [756.7, 520.1, 116.0], [875.0, 221.1, 116.0], [781.4, 426.5, 116.0], [1034.9, 642.3, 116.0], [1042.7, 193.8, 116.0], [945.2, 576.0, 116.0], [1244.2, 655.3, 116.0],
        [1359.9, 678.7, 116.0], [1058.3, 361.5, 116.0], [1054.4, 557.8, 115.0], [1037.5, 364.1, 115.0], [1348.2, 500.6, 115.0], [1244.2, 678.7, 115.0], [1083.0, 191.2, 115.0], [1383.3, 308.2, 115.0],
        [1123.3, 296.5, 115.0], [1123.3, 404.4, 115.0], [1185.7, 605.9, 114.0], [1184.4, 626.7, 114.0], [950.4, 175.6, 114.0], [1398.9, 472.0, 114.0], [838.6, 648.8, 114.0], [1158.4, 790.5, 114.0],
        [1206.5, 607.2, 114.0], [1055.7, 340.7, 114.0], [1211.7, 825.6, 114.0], [1058.3, 665.7, 114.0], [1055.7, 535.7, 113.0], [820.4, 446.0, 113.0], [778.8, 465.5, 113.0], [893.2, 592.9, 113.0],
        [953.0, 800.9, 113.0], [946.5, 821.7, 113.0], [868.5, 572.1, 113.0], [1054.4, 774.9, 112.0], [1144.1, 404.4, 112.0], [1137.6, 669.6, 112.0], [893.2, 384.9, 112.0], [1033.6, 534.4, 112.0],
        [1163.6, 426.5, 112.0], [1059.6, 426.5, 112.0], [1101.2, 469.4, 112.0], [930.9, 197.7, 112.0], [912.7, 594.2, 112.0], [1063.5, 212.0, 112.0], [1164.9, 230.2, 112.0], [1033.6, 598.1, 112.0],
        [1430.1, 288.7, 111.0], [950.4, 635.8, 111.0], [1063.5, 192.5, 111.0], [1245.5, 386.2, 111.0], [1174.0, 318.6, 111.0], [1458.7, 286.1, 111.0], [1057.0, 408.3, 111.0], [1142.8, 713.8, 111.0],
        [906.2, 572.1, 111.0], [1083.0, 449.9, 111.0], [1244.2, 564.3, 110.0], [756.7, 483.7, 110.0], [930.9, 635.8, 110.0], [1383.3, 230.2, 110.0], [1124.6, 209.4, 110.0], [850.3, 570.8, 110.0],
        [1187.0, 540.9, 110.0], [1348.2, 539.6, 110.0], [949.1, 595.5, 110.0], [875.0, 670.9, 110.0], [1336.5, 674.8, 110.0], [1245.5, 201.6, 109.0], [1375.5, 501.9, 109.0], [1244.2, 699.5, 109.0],
        [1123.3, 448.6, 109.0], [1083.0, 429.1, 109.0], [876.3, 200.3, 109.0], [888.0, 573.4, 109.0], [1055.7, 451.2, 109.0], [1422.3, 431.7, 109.0], [1187.0, 903.6, 108.0], [1348.2, 433.0, 108.0],
        [1055.7, 621.5, 108.0], [1353.4, 310.8, 108.0], [1206.5, 629.3, 108.0], [667.0, 563.0, 108.0], [933.5, 764.5, 108.0], [1155.8, 815.2, 108.0], [1057.0, 812.6, 108.0], [912.7, 633.2, 108.0],
        [1079.1, 928.3, 108.0], [1398.9, 501.9, 108.0], [1054.4, 472.0, 108.0], [682.6, 543.5, 108.0], [894.5, 240.6, 108.0], [1166.2, 186.0, 107.0], [858.1, 608.5, 107.0], [912.7, 343.3, 107.0],
        [1053.1, 600.7, 107.0], [1163.6, 338.1, 107.0], [1164.9, 295.2, 107.0], [682.6, 563.0, 107.0], [1155.8, 949.1, 107.0], [1138.9, 691.7, 107.0], [1101.2, 296.5, 107.0], [1374.2, 472.0, 106.0],
        [1483.4, 306.9, 106.0], [893.2, 633.2, 106.0], [1422.3, 473.3, 106.0], [1382.0, 209.4, 106.0], [1449.6, 501.9, 106.0], [1099.9, 448.6, 106.0], [1374.2, 540.9, 106.0], [1122.0, 624.1, 106.0],
        [837.3, 590.3, 106.0], [820.4, 590.3, 106.0], [1144.1, 646.2, 106.0], [1099.9, 777.5, 106.0], [1070.0, 836.0, 106.0], [1482.1, 205.5, 105.0], [1235.1, 790.5, 105.0], [782.7, 264.0, 105.0],
        [881.5, 501.9, 105.0], [1398.9, 540.9, 105.0], [1083.0, 212.0, 105.0], [1158.4, 858.1, 105.0], [633.2, 560.4, 105.0], [1398.9, 578.6, 104.0], [1538.0, 264.0, 104.0], [1185.7, 494.1, 104.0],
        [699.5, 524.0, 104.0], [1083.0, 472.0, 104.0], [650.1, 561.7, 104.0], [1222.1, 630.6, 104.0], [1098.6, 815.2, 103.0], [1453.5, 455.1, 103.0], [839.9, 202.9, 103.0], [634.5, 542.2, 103.0],
        [782.7, 304.3, 103.0], [1450.9, 473.3, 103.0], [617.6, 579.9, 103.0], [893.2, 323.8, 103.0], [1404.1, 894.5, 102.0], [1098.6, 930.9, 102.0], [1233.8, 829.5, 102.0], [855.5, 592.9, 102.0],
        [1166.2, 208.1, 102.0], [1382.0, 271.8, 102.0], [912.7, 178.2, 102.0], [1201.3, 473.3, 102.0], [682.6, 583.8, 102.0], [1375.5, 433.0, 102.0], [1049.2, 982.9, 102.0], [1157.1, 837.3, 102.0],
        [1053.1, 643.6, 101.0], [932.2, 802.2, 101.0], [1366.4, 724.2, 101.0], [930.9, 447.3, 101.0], [1116.8, 668.3, 101.0], [781.4, 205.5, 101.0], [949.1, 238.0, 101.0], [855.5, 425.2, 101.0],
        [830.8, 670.9, 101.0], [1133.7, 833.4, 101.0], [617.6, 540.9, 101.0], [1352.1, 889.3, 100.0], [837.3, 608.5, 100.0], [1501.6, 544.8, 100.0], [947.8, 617.6, 100.0], [1382.0, 291.3, 100.0],
        [911.4, 384.9, 100.0], [1354.7, 231.5, 100.0], [781.4, 244.5, 100.0], [1242.9, 722.9, 100.0], [1016.7, 488.9, 100.0], [1135.0, 787.9, 100.0], [1123.3, 426.5, 100.0], [1482.1, 225.0, 99.0],
        [1144.1, 448.6, 99.0], [1054.4, 888.0, 99.0], [1145.4, 206.8, 99.0], [1094.7, 646.2, 99.0], [1142.8, 494.1, 99.0], [911.4, 447.3, 99.0], [1211.7, 945.2, 99.0], [1428.8, 305.6, 98.0],
        [912.7, 301.7, 98.0], [911.4, 218.5, 98.0], [1528.9, 475.9, 98.0], [1457.4, 226.3, 98.0], [1220.8, 609.8, 98.0], [1536.7, 527.9, 98.0], [894.5, 303.0, 98.0], [868.5, 715.1, 97.0],
        [812.6, 568.2, 97.0], [954.3, 855.5, 97.0], [1389.8, 726.8, 97.0], [1184.4, 650.1, 97.0], [1094.7, 668.3, 97.0], [1564.0, 305.6, 97.0], [1101.2, 535.7, 97.0], [1131.1, 383.6, 97.0],
        [893.2, 426.5, 96.0], [858.1, 180.8, 96.0], [832.1, 568.2, 96.0], [964.7, 823.0, 96.0], [1133.7, 877.6, 96.0], [832.1, 547.4, 96.0], [1098.6, 891.9, 96.0], [1244.2, 542.2, 96.0],
        [1226.0, 651.4, 96.0], [1054.4, 686.5, 96.0], [1480.8, 266.6, 95.0], [1184.4, 738.5, 95.0], [1449.6, 543.5, 95.0], [1206.5, 739.8, 95.0], [1222.1, 472.0, 95.0], [930.9, 592.9, 95.0],
        [1222.1, 361.5, 95.0], [1093.4, 602.0, 95.0], [1122.0, 470.7, 95.0], [1504.2, 433.0, 95.0], [1181.8, 509.7, 95.0], [667.0, 524.0, 95.0], [782.7, 143.1, 95.0], [1246.8, 87.2, 95.0],
        [1475.6, 543.5, 95.0], [1122.0, 537.0, 94.0], [1185.7, 717.7, 94.0], [1223.4, 720.3, 94.0], [795.7, 689.1, 94.0], [1536.7, 284.8, 94.0], [586.4, 559.1, 94.0], [1592.6, 152.2, 94.0],
        [1112.9, 992.0, 94.0], [1163.6, 560.4, 94.0], [784.0, 626.7, 94.0], [1093.4, 624.1, 94.0], [1375.5, 908.8, 94.0], [1246.8, 109.3, 94.0], [1400.2, 599.4, 94.0], [1476.9, 433.0, 94.0],
        [1114.2, 839.9, 94.0], [1062.2, 170.4, 94.0], [1077.8, 813.9, 93.0], [1145.4, 187.3, 93.0], [1244.2, 746.3, 93.0], [1406.7, 230.2, 93.0], [1402.8, 680.0, 93.0], [1206.5, 695.6, 93.0],
        [1564.0, 262.7, 93.0], [1205.2, 966.0, 93.0], [1222.1, 316.0, 93.0], [1457.4, 369.3, 93.0], [942.6, 553.9, 93.0], [786.6, 605.9, 93.0], [1172.7, 361.5, 93.0], [876.3, 304.3, 92.0],
        [1222.1, 382.3, 92.0], [868.5, 548.7, 92.0], [1207.8, 561.7, 92.0], [586.4, 539.6, 92.0], [634.5, 521.4, 92.0], [930.9, 364.1, 92.0], [1427.5, 522.7, 92.0], [893.2, 405.7, 92.0],
        [1422.3, 543.5, 92.0], [794.4, 569.5, 92.0], [1450.9, 431.7, 92.0], [1452.2, 979.0, 92.0], [1530.2, 503.2, 92.0], [1183.1, 846.4, 92.0], [1163.6, 492.8, 92.0], [1188.3, 825.6, 92.0],
        [1332.6, 174.3, 92.0], [1245.5, 132.7, 92.0], [1460.0, 206.8, 92.0], [617.6, 560.4, 91.0], [911.4, 362.8, 91.0], [1242.9, 631.9, 91.0], [1090.8, 950.4, 91.0], [953.0, 911.4, 91.0],
        [1077.8, 1029.7, 91.0], [699.5, 582.5, 91.0], [650.1, 581.2, 91.0], [1457.4, 267.9, 91.0], [1538.0, 304.3, 90.0], [1565.3, 283.5, 90.0], [1252.0, 855.5, 90.0], [1454.8, 902.3, 90.0],
        [1101.2, 559.1, 90.0], [1383.3, 750.2, 90.0], [1400.2, 188.6, 90.0], [1557.5, 474.6, 90.0], [1042.7, 171.7, 90.0], [1434.0, 166.5, 90.0], [912.7, 240.6, 90.0], [838.6, 384.9, 90.0],
        [1101.2, 579.9, 90.0], [1401.5, 933.5, 89.0], [1462.6, 124.9, 89.0], [875.0, 405.7, 89.0], [1357.3, 638.4, 89.0], [1382.0, 455.1, 89.0], [1188.3, 941.3, 89.0], [893.2, 343.3, 89.0],
        [820.4, 628.0, 89.0], [875.0, 364.1, 89.0], [932.2, 156.1, 89.0], [1398.9, 433.0, 89.0], [802.2, 447.3, 89.0], [1111.6, 954.3, 88.0], [1050.5, 945.2, 88.0], [1227.3, 968.6, 88.0],
        [1222.1, 566.9, 88.0], [1223.4, 430.4, 88.0], [850.3, 548.7, 88.0], [893.2, 652.7, 88.0], [1222.1, 295.2, 88.0], [1248.1, 616.3, 88.0], [1547.1, 585.1, 88.0], [1222.1, 698.2, 88.0],
        [1480.8, 903.6, 88.0], [1224.7, 1007.6, 88.0], [1060.9, 491.5, 88.0], [894.5, 200.3, 88.0], [1475.6, 474.6, 88.0], [1539.3, 222.4, 88.0], [1350.8, 967.3, 88.0], [1382.0, 368.0, 87.0],
        [794.4, 546.1, 87.0], [1222.1, 587.7, 87.0], [929.6, 426.5, 87.0], [1402.8, 971.2, 87.0], [1151.9, 383.6, 87.0], [1356.0, 210.7, 87.0], [954.3, 764.5, 87.0], [858.1, 201.6, 87.0],
        [1092.1, 838.6, 87.0], [1155.8, 925.7, 87.0], [1379.4, 657.9, 87.0], [1375.5, 846.4, 87.0], [1487.3, 80.7, 87.0], [894.5, 179.5, 86.0], [930.9, 176.9, 86.0], [784.0, 123.6, 86.0],
        [1132.4, 923.1, 86.0], [667.0, 543.5, 86.0], [1179.2, 470.7, 86.0], [1530.2, 544.8, 86.0], [893.2, 364.1, 86.0], [1501.6, 473.3, 86.0], [1457.4, 309.5, 86.0], [812.6, 669.6, 86.0],
        [1123.3, 557.8, 86.0], [910.1, 404.4, 86.0], [665.7, 582.5, 86.0], [634.5, 581.2, 86.0], [839.9, 344.6, 86.0], [1352.1, 348.5, 85.0], [856.8, 322.5, 85.0], [927.0, 819.1, 85.0],
        [1203.9, 849.0, 85.0], [1358.6, 617.6, 85.0], [875.0, 383.6, 85.0], [1591.3, 70.3, 85.0], [1206.5, 717.7, 85.0], [1206.5, 674.8, 85.0], [1385.9, 127.5, 85.0], [804.8, 245.8, 84.0],
        [1114.2, 691.7, 84.0], [856.8, 304.3, 84.0], [791.8, 522.7, 84.0], [1505.5, 986.8, 84.0], [1220.8, 676.1, 84.0], [602.0, 540.9, 84.0], [930.9, 218.5, 84.0], [865.9, 763.2, 84.0],
        [1228.6, 851.6, 84.0], [924.4, 551.3, 84.0], [1584.8, 404.4, 84.0], [802.2, 586.4, 84.0], [803.5, 326.4, 84.0], [855.5, 629.3, 84.0], [912.7, 199.0, 84.0], [846.4, 724.2, 84.0],
        [1132.4, 899.7, 84.0], [1076.5, 872.4, 84.0], [813.9, 607.2, 83.0], [1089.5, 988.1, 83.0], [875.0, 651.4, 83.0], [1220.8, 338.1, 83.0], [1353.4, 331.6, 83.0], [1188.3, 786.6, 83.0],
        [1528.9, 689.1, 83.0], [1336.5, 746.3, 83.0], [1467.8, 780.1, 83.0], [784.0, 162.6, 83.0], [1567.9, 136.6, 83.0], [1187.0, 884.1, 83.0], [1158.4, 880.2, 83.0], [1544.5, 97.6, 83.0],
        [1567.9, 95.0, 83.0], [1388.5, 70.3, 83.0], [1409.3, 88.5, 82.0], [782.7, 183.4, 82.0], [1462.6, 144.4, 82.0], [1348.2, 191.2, 82.0], [885.4, 764.5, 82.0], [1404.1, 455.1, 82.0],
        [912.7, 652.7, 82.0], [932.2, 135.3, 82.0], [1541.9, 76.8, 82.0], [1132.4, 811.3, 82.0], [1220.8, 451.2, 82.0], [803.5, 366.7, 82.0], [1361.2, 750.2, 81.0], [1222.1, 407.0, 81.0],
        [856.8, 365.4, 81.0], [1460.0, 603.3, 81.0], [1083.0, 169.1, 81.0], [585.1, 577.3, 81.0], [1409.3, 148.3, 81.0], [1010.2, 725.5, 81.0], [1353.4, 290.0, 81.0], [1500.3, 501.9, 81.0],
        [932.2, 301.7, 81.0], [904.9, 551.3, 80.0], [1502.9, 583.8, 80.0], [1506.8, 287.4, 80.0], [1332.6, 290.0, 80.0], [1133.7, 945.2, 80.0], [1070.0, 947.8, 80.0], [1076.5, 888.0, 80.0],
        [1049.2, 1011.5, 80.0], [856.8, 222.4, 80.0], [1207.8, 495.4, 80.0], [1142.8, 470.7, 80.0], [1228.6, 544.8, 80.0], [1174.0, 405.7, 79.0], [803.5, 386.2, 79.0], [1223.4, 742.4, 79.0],
        [833.4, 752.8, 79.0], [912.7, 157.4, 79.0], [756.7, 262.7, 79.0], [1590.0, 360.2, 79.0], [876.3, 180.8, 79.0], [803.5, 345.9, 79.0], [1458.7, 347.2, 79.0], [1493.8, 781.4, 79.0],
        [856.8, 241.9, 79.0], [929.6, 238.0, 79.0], [964.7, 933.5, 79.0], [1584.8, 434.3, 78.0], [891.9, 446.0, 78.0], [1119.4, 780.1, 78.0], [1531.5, 178.2, 78.0], [1509.4, 179.5, 78.0],
        [1014.1, 527.9, 78.0], [1475.6, 503.2, 78.0], [1434.0, 144.4, 78.0], [1441.8, 642.3, 78.0], [1164.9, 713.8, 78.0], [949.1, 196.4, 78.0], [886.7, 547.4, 78.0], [1352.1, 906.2, 78.0],
        [1378.1, 598.1, 78.0], [1258.5, 794.4, 78.0], [1557.5, 546.1, 77.0], [1401.5, 522.7, 77.0], [1513.3, 140.5, 77.0], [821.7, 204.2, 77.0], [1483.4, 366.7, 77.0], [1560.1, 430.4, 77.0],
        [1115.5, 1034.9, 77.0], [1564.0, 345.9, 77.0], [1206.5, 652.7, 77.0], [1327.4, 429.1, 77.0], [1203.9, 1006.3, 77.0], [1150.6, 750.2, 76.0], [1583.5, 550.0, 76.0], [804.8, 225.0, 76.0],
        [875.0, 241.9, 76.0], [855.5, 405.7, 76.0], [1440.5, 600.7, 76.0], [839.9, 182.1, 76.0], [949.1, 318.6, 76.0], [1232.5, 907.5, 76.0], [1240.3, 1053.1, 76.0], [1385.9, 88.5, 76.0],
        [1487.3, 123.6, 75.0], [1328.7, 470.7, 75.0], [1588.7, 271.8, 75.0], [920.5, 733.3, 75.0], [932.2, 654.0, 75.0], [1353.4, 153.5, 75.0], [1410.6, 106.7, 75.0], [1502.9, 683.9, 75.0],
        [1328.7, 539.6, 75.0], [1461.3, 581.2, 75.0], [1352.1, 171.7, 75.0], [1070.0, 984.2, 75.0], [838.6, 325.1, 75.0], [1257.2, 951.7, 75.0], [1452.2, 525.3, 75.0], [681.3, 524.0, 75.0],
        [1584.8, 507.1, 74.0], [651.4, 521.4, 74.0], [1166.2, 163.9, 74.0], [820.4, 426.5, 74.0], [803.5, 426.5, 74.0], [1252.0, 971.2, 74.0], [838.6, 365.4, 74.0], [1123.3, 603.3, 74.0],
        [1252.0, 1011.5, 74.0], [875.0, 343.3, 74.0], [1530.2, 433.0, 74.0], [1462.6, 622.8, 74.0], [1133.7, 854.2, 74.0], [1122.0, 647.5, 74.0], [876.3, 137.9, 74.0], [820.4, 304.3, 74.0],
        [1180.5, 998.5, 73.0], [1397.6, 1036.2, 73.0], [1482.1, 603.3, 73.0], [1424.9, 368.0, 73.0], [1330.0, 191.2, 73.0], [1157.1, 902.3, 73.0], [1447.0, 1003.7, 73.0], [903.6, 759.3, 73.0],
        [1098.6, 873.7, 73.0], [876.3, 158.7, 73.0], [858.1, 160.0, 73.0], [1462.6, 104.1, 72.0], [1079.1, 1014.1, 72.0], [1486.0, 685.2, 72.0], [1084.3, 145.7, 72.0], [1207.8, 539.6, 72.0],
        [1142.8, 604.6, 72.0], [1142.8, 625.4, 72.0], [1120.7, 712.5, 72.0], [1259.8, 910.1, 72.0], [1163.6, 672.2, 72.0], [873.7, 425.2, 72.0], [1402.8, 659.2, 72.0], [1564.0, 219.8, 72.0],
        [951.7, 260.1, 72.0], [786.6, 586.4, 72.0], [650.1, 542.2, 71.0], [1180.5, 963.4, 71.0], [1163.6, 694.3, 71.0], [1557.5, 504.5, 71.0], [1512.0, 161.3, 71.0], [1538.0, 457.7, 71.0],
        [1378.1, 577.3, 71.0], [1330.0, 309.5, 71.0], [945.2, 336.8, 71.0], [1476.9, 183.4, 71.0], [1187.0, 184.7, 71.0], [1564.0, 176.9, 71.0], [1103.8, 167.8, 71.0], [1376.8, 806.1, 71.0],
        [1452.2, 812.6, 71.0], [1370.3, 988.1, 71.0], [914.0, 95.0, 70.0], [586.4, 520.1, 70.0], [1057.0, 794.4, 70.0], [1124.6, 166.5, 70.0], [820.4, 404.4, 70.0], [1487.3, 163.9, 70.0],
        [1384.6, 169.1, 70.0], [1142.8, 582.5, 70.0], [1525.0, 583.8, 70.0], [1350.8, 369.3, 70.0], [855.5, 383.6, 70.0], [894.5, 157.4, 70.0], [839.9, 161.3, 70.0], [1505.5, 306.9, 70.0],
        [821.7, 183.4, 70.0], [1335.2, 114.5, 70.0], [893.2, 219.8, 70.0], [880.2, 732.0, 70.0], [933.5, 260.1, 70.0], [875.0, 447.3, 69.0], [602.0, 560.4, 69.0], [838.6, 222.4, 69.0],
        [1566.6, 158.7, 69.0], [856.8, 344.6, 69.0], [1440.5, 581.2, 69.0], [1358.6, 71.6, 69.0], [876.3, 119.7, 69.0], [803.5, 204.2, 68.0], [1400.2, 834.7, 68.0], [1502.9, 453.8, 68.0],
        [1460.0, 183.4, 68.0], [1044.0, 505.8, 68.0], [1441.8, 729.4, 68.0], [821.7, 244.5, 68.0], [914.0, 136.6, 68.0], [1123.3, 494.1, 68.0], [1462.6, 734.6, 68.0], [1335.2, 132.7, 68.0],
        [962.1, 504.5, 68.0], [1235.1, 876.3, 68.0], [1405.4, 368.0, 68.0], [1197.4, 756.7, 67.0], [800.9, 628.0, 67.0], [1345.6, 989.4, 67.0], [1479.5, 348.5, 67.0], [803.5, 304.3, 67.0],
        [1461.3, 682.6, 67.0], [1072.6, 524.0, 67.0], [932.2, 92.4, 66.0], [1435.3, 105.4, 66.0], [1328.7, 498.0, 66.0], [1371.6, 868.5, 66.0], [932.2, 72.9, 66.0], [1539.3, 366.7, 66.0],
        [1110.3, 746.3, 66.0], [1487.3, 144.4, 66.0], [950.4, 153.5, 66.0], [1358.6, 92.4, 66.0], [929.6, 405.7, 66.0], [1370.3, 1029.7, 66.0], [803.5, 646.2, 66.0], [855.5, 446.0, 66.0],
        [949.1, 656.6, 65.0], [812.6, 546.1, 65.0], [1584.8, 477.2, 65.0], [1410.6, 128.8, 65.0], [1513.3, 101.5, 65.0], [785.3, 102.8, 65.0], [1197.4, 1047.9, 65.0], [839.9, 241.9, 65.0],
        [1378.1, 677.4, 65.0], [673.5, 213.3, 65.0], [1588.7, 249.7, 65.0], [895.8, 117.1, 64.0], [789.2, 282.2, 64.0], [1564.0, 366.7, 64.0], [674.8, 173.0, 64.0], [1411.9, 730.7, 64.0],
        [1591.3, 205.5, 64.0], [894.5, 278.3, 64.0], [1163.6, 538.3, 64.0], [1209.1, 227.6, 64.0], [804.8, 184.7, 63.0], [838.6, 405.7, 63.0], [1145.4, 165.2, 63.0], [1387.2, 148.3, 63.0],
        [1414.5, 763.2, 63.0], [1174.0, 452.5, 63.0], [1424.9, 351.1, 63.0], [1258.5, 872.4, 63.0], [1512.0, 80.7, 63.0], [841.2, 696.9, 63.0], [852.9, 745.0, 63.0], [1402.8, 349.8, 62.0],
        [820.4, 365.4, 62.0], [1595.2, 98.9, 62.0], [1072.6, 251.0, 62.0], [673.5, 232.8, 62.0], [1357.3, 114.5, 62.0], [823.0, 143.1, 62.0], [821.7, 162.6, 62.0], [1164.9, 628.0, 62.0],
        [1124.6, 143.1, 62.0], [1062.2, 148.3, 62.0], [1502.9, 369.3, 61.0], [1073.9, 967.3, 61.0], [1164.9, 605.9, 61.0], [617.6, 520.1, 61.0], [1229.9, 108.0, 61.0], [1210.4, 867.2, 61.0],
        [821.7, 223.7, 61.0], [785.3, 82.0, 61.0], [894.5, 137.9, 61.0], [820.4, 722.9, 60.0], [914.0, 504.5, 60.0], [1461.3, 165.2, 60.0], [1352.1, 452.5, 60.0], [820.4, 344.6, 60.0],
        [1422.3, 187.3, 60.0], [894.5, 96.3, 60.0], [932.2, 113.2, 60.0], [949.1, 215.9, 60.0], [1254.6, 269.2, 60.0], [1109.0, 267.9, 60.0], [820.4, 384.9, 59.0], [803.5, 405.7, 59.0],
        [873.7, 691.7, 59.0], [1116.8, 933.5, 59.0], [1417.1, 681.3, 59.0], [1196.1, 288.7, 59.0], [1164.9, 583.8, 59.0], [1187.0, 864.6, 59.0], [787.9, 656.6, 58.0], [929.6, 321.2, 58.0],
        [820.4, 323.8, 58.0], [838.6, 305.6, 58.0], [858.1, 119.7, 58.0], [1163.6, 650.1, 57.0], [673.5, 309.5, 57.0], [950.4, 383.6, 57.0], [673.5, 348.5, 57.0], [914.0, 778.8, 57.0],
        [914.0, 115.8, 57.0], [1385.9, 106.7, 57.0], [858.1, 140.5, 57.0], [1213.0, 787.9, 56.0], [656.6, 446.0, 56.0], [950.4, 405.7, 56.0], [1409.3, 169.1, 56.0], [910.1, 425.2, 56.0],
        [1146.7, 76.8, 56.0], [821.7, 102.8, 56.0], [876.3, 479.8, 56.0], [1036.2, 734.6, 55.0], [793.1, 724.2, 55.0], [1187.0, 206.8, 55.0], [854.2, 280.9, 55.0], [895.8, 479.8, 54.0],
        [1146.7, 526.6, 54.0], [1146.7, 511.0, 54.0], [1063.5, 127.5, 54.0], [837.3, 446.0, 54.0], [841.2, 478.5, 53.0], [858.1, 79.4, 53.0], [1145.4, 121.0, 53.0], [838.6, 426.5, 52.0],
        [602.0, 521.4, 52.0], [1107.7, 508.4, 51.0], [897.1, 724.2, 51.0], [929.6, 383.6, 50.0], [898.4, 691.7, 49.0], [897.1, 669.6, 49.0], [824.3, 478.5, 49.0], [1081.7, 743.7, 48.0],
        [859.4, 478.5, 48.0], [950.4, 674.8, 48.0], [950.4, 364.1, 47.0], [964.7, 734.6, 46.0], [1133.7, 277.0, 45.0], [833.4, 521.4, 45.0], [950.4, 465.5, 45.0], [912.7, 672.2, 44.0],
        [1128.5, 509.7, 43.0], [958.2, 439.5, 43.0], [865.9, 503.2, 43.0], [966.0, 339.4, 42.0], [930.9, 612.4, 42.0], [933.5, 505.8, 42.0], [914.0, 479.8, 41.0], [904.9, 524.0, 40.0],
        [950.4, 481.1, 40.0], [877.6, 529.2, 40.0], [1194.8, 339.4, 40.0], [1055.7, 739.8, 39.0], [930.9, 479.8, 37.0], [872.4, 611.1, 37.0], [963.4, 551.3, 36.0], [914.0, 462.9, 35.0],
        [817.8, 505.8, 34.0], [1213.0, 273.1, 34.0], [954.3, 533.1, 34.0], [915.3, 282.2, 33.0], [825.6, 288.7, 32.0], [1162.3, 274.4, 32.0], [851.6, 529.2, 32.0], [1196.1, 431.7, 30.0],
        [943.9, 280.9, 29.0], [1059.6, 279.6, 29.0], [1194.8, 316.0, 28.0], [966.0, 321.2, 27.0], [1090.8, 517.5, 27.0], [1196.1, 387.5, 26.0], [949.1, 715.1, 26.0],
    ];
    const ENIAC_SOCKET_AT = [0.6, 0.33];    // the empty socket: the tube nearest this point (of the print)
    const TUBE_GLOW_R = 15;                 // a glow's radius, print px
    const TUBE_ON_S = 0.08;                 // time constant of a glow coming up or going out
    const DEAD_GLASS_R = 8;                 // a blown tube's dark glass, print px
    const SMOKE_R = 16;                     // a puff of its smoke, print px (it grows as it rises)
    const SMOKE_RISE = 110;                 // how far a puff rises before it's gone, print px
    const WAVE_MS_PER_PX = 1.6;             // the machine comes on outward from the socket, this much later a px
    const ENIAC_GLOW_MAX_DPR = 1.5;
    const eniacTubes = ENIAC_TUBES.map(([x, y, s]) => ({
        x, y,
        base: 0.5 + Math.min(1, s / 80) * 0.45,
        phase: Math.random() * Math.PI * 2,
        rate: 6 + Math.random() * 10,
        on: 0,              // 0..1, eased toward want
        want: 0,
        onAt: 0,            // when the wave reaches it (ms, performance.now); 0 = not waiting
        flash: 0,           // seconds left of the blow-out flash
        dead: false,
        deadAt: 0,
    }));
    const eniacSocket = eniacTubes.reduce((best, tb, i) => {
        const d = (tb.x - ENIAC_PRINT_W * ENIAC_SOCKET_AT[0]) ** 2 + (tb.y - ENIAC_PRINT_H * ENIAC_SOCKET_AT[1]) ** 2;
        return d < best.d ? { i, d } : best;
    }, { i: 0, d: Infinity }).i;
    const eniacCtx = eniacGlowEl.getContext('2d');
    let glowSprite = null;
    let smokeSprite = null;
    let glowScale = 1;
    let eniacOn = false;
    let eniacLastT = null;
    let eniacDrawUntil = 0;
    let eniacDrawn = false;     // the canvas holds something to clear

    function makeSprite(r, stops) {
        const c = document.createElement('canvas');
        c.width = c.height = Math.ceil(r * 2);
        const g = c.getContext('2d');
        const grad = g.createRadialGradient(r, r, 0, r, r, r);
        stops.forEach(([o, col]) => grad.addColorStop(o, col));
        g.fillStyle = grad;
        g.fillRect(0, 0, c.width, c.height);
        return c;
    }

    // The canvas matches the print's box (unturned px) at the screen's density. Again on resize.
    function layoutEniacGlow() {
        const dpr = Math.min(ENIAC_GLOW_MAX_DPR, window.devicePixelRatio || 1);
        eniacGlowEl.width = Math.round(eniacPrintEl.offsetWidth * dpr);
        eniacGlowEl.height = Math.round(eniacPrintEl.offsetHeight * dpr);
        glowScale = eniacGlowEl.width / ENIAC_PRINT_W;
        glowSprite = makeSprite(TUBE_GLOW_R * glowScale, [[0, 'rgba(255,214,150,0.95)'], [0.25, 'rgba(255,170,80,0.55)'], [1, 'rgba(255,120,40,0)']]);
        smokeSprite = makeSprite(SMOKE_R * glowScale, [[0, 'rgba(215,205,195,0.8)'], [1, 'rgba(215,205,195,0)']]);
    }

    window.addEventListener('resize', () => { if (eniacArrived) layoutEniacGlow(); });

    // Each frame, while the page is on screen (or sliding away): ease every glow toward on or off, draw the
    // lit ones additively, then the smoke over the blown ones; the hum follows how much of the machine is lit.
    function stepEniac(t) {
        const dt = eniacLastT === null ? 0 : Math.min(0.05, (t - eniacLastT) / 1000);
        eniacLastT = t;
        if (!eniacArrived || (sceneIndex !== 3 && t > eniacDrawUntil)) return;
        if (!eniacOn && !eniacDrawn) return;    // dark, and nothing on the canvas yet
        const ctx = eniacCtx;
        const s = t / 1000;
        const ease = 1 - Math.exp(-dt / TUBE_ON_S);
        ctx.clearRect(0, 0, eniacGlowEl.width, eniacGlowEl.height);
        ctx.globalCompositeOperation = 'lighter';
        const r = glowSprite.width / 2;
        let lit = 0;
        for (const tb of eniacTubes) {
            if (tb.onAt && t >= tb.onAt) { tb.onAt = 0; tb.want = 1; }
            tb.on += (tb.want - tb.on) * ease;
            lit += tb.on;
            if (tb.flash > 0) tb.flash -= dt;
            let a = tb.on * tb.base * (0.9 + 0.1 * Math.sin(s * tb.rate + tb.phase));
            if (tb.flash > 0) a = 1.6;
            if (a < 0.02) continue;
            ctx.globalAlpha = Math.min(1, a);
            const x = tb.x * glowScale;
            const y = tb.y * glowScale;
            ctx.drawImage(glowSprite, x - r, y - r);
            if (a > 1) ctx.drawImage(glowSprite, x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2);
        }
        // Smoke: a dark, dead glass, and three puffs rising and fading, staggered.
        ctx.globalCompositeOperation = 'source-over';
        const sr = smokeSprite.width / 2;
        for (const i of deadOrder) {
            const tb = eniacTubes[i];
            const x = tb.x * glowScale;
            const y = tb.y * glowScale;
            ctx.globalAlpha = 0.85;
            ctx.fillStyle = '#0b0705';
            ctx.beginPath();
            ctx.arc(x, y, DEAD_GLASS_R * glowScale, 0, Math.PI * 2);
            ctx.fill();
            for (let k = 0; k < 3; k++) {
                const p = ((s - tb.deadAt) * 0.45 + k / 3) % 1;
                ctx.globalAlpha = Math.sin(p * Math.PI) * 0.9;
                const grow = 0.6 + p * 1.6;
                ctx.drawImage(smokeSprite, x - sr * grow + Math.sin(p * 5 + k) * 6 * glowScale, y - p * SMOKE_RISE * glowScale - sr * grow, sr * 2 * grow, sr * 2 * grow);
            }
        }
        ctx.globalAlpha = 1;
        eniacDrawn = true;
        hum(lit / eniacTubes.length);
    }

    // The machine comes on: the empty socket's tube first, then outward from it, each a little later the further
    // it is. Then the tubes start to blow.
    function turnEniacOn() {
        eniacOn = true;
        eniacEl.classList.remove('is-dark');
        eniacEl.classList.add('is-on');
        const now = performance.now();
        const from = eniacTubes[eniacSocket];
        let last = 0;
        eniacTubes.forEach((tb, i) => {
            if (i === eniacSocket) {
                tb.want = 1;
                tb.flash = 0.25;
                return;
            }
            const wait = 250 + Math.hypot(tb.x - from.x, tb.y - from.y) * WAVE_MS_PER_PX + Math.random() * 120;
            tb.onAt = now + wait;
            last = Math.max(last, wait);
        });
        setTimeout(scheduleBlow, last);
    }

    /* ===================== ENIAC - tubes blow, and are replaced ===================== */
    // Once it runs, a lit tube blows every BLOW_EVERY_MS (a flash, a pop, then smoke), up to MAX_DEAD at once
    // so the machine never goes out. ✏️ 2026-11-28: each blown tube is replaced by itself REPLACE_AFTER_MS later
    // (it used to rise in your hand to be clicked in). It never ends (the user's call), and blows only while the
    // page is on screen.
    const BLOW_EVERY_MS = [5000, 8000];
    const MAX_DEAD = 3;
    const REPLACE_AFTER_MS = [2500, 4000];
    const deadOrder = [];                   // blown tubes, oldest first
    let blowTimer = 0;

    function scheduleBlow() {
        clearTimeout(blowTimer);
        blowTimer = 0;
        if (!eniacOn || sceneIndex !== 3) return;
        const [least, most] = BLOW_EVERY_MS;
        blowTimer = setTimeout(blowOne, least + Math.random() * (most - least));
    }

    function blowOne() {
        blowTimer = 0;
        if (deadOrder.length < MAX_DEAD) {
            for (let k = 0; k < 50; k++) {
                const i = Math.floor(Math.random() * eniacTubes.length);
                const tb = eniacTubes[i];
                if (tb.dead || tb.want === 0) continue;
                tb.dead = true;
                tb.deadAt = performance.now() / 1000;
                tb.flash = 0.14;
                tb.want = 0;
                deadOrder.push(i);
                playBlow();
                const [soonest, latest] = REPLACE_AFTER_MS;
                setTimeout(() => replaceTube(i), soonest + Math.random() * (latest - soonest));
                break;
            }
        }
        scheduleBlow();
    }

    // A new tube in a blown socket: it lights again with a small flash, and the plug's click.
    function replaceTube(i) {
        const tb = eniacTubes[i];
        if (!tb.dead) return;
        tb.dead = false;
        tb.want = 1;
        tb.flash = 0.08;
        deadOrder.splice(deadOrder.indexOf(i), 1);
        playPlug();
    }

    /* ===================== ENIAC - Colossus's label ===================== */
    // The word "โคลอสซัส" opens it once the page has arrived: the card comes up under the text, Colossus's print
    // rises beside it, ENIAC steps back. Clicking the word again, anywhere but the card, scrolling, or leaving
    // closes it.
    let colossusOpen = false;

    function setColossus(open) {
        if (open === colossusOpen) return;
        colossusOpen = open;
        eniacEl.classList.toggle('is-colossus-open', open);
    }

    eniacHotspotEl.addEventListener('click', (e) => {
        if (!eniacReady) return;
        e.stopPropagation();
        setColossus(!colossusOpen);
    });
    document.addEventListener('click', (e) => {
        if (colossusOpen && !colossusCardEl.contains(e.target)) setColossus(false);
    });

    /* ===================== The radio - arrival ===================== */
    // Plays once, the first time the page is reached (CSS on .is-arriving): the radio slides in, then the text.
    // From .is-ready "ชิป" opens its label. ✏️ 2026-11-28: the radio comes on by itself as the real objects start
    // (css "Page 5"), and its tune dies away as the chip goes into the Apollo computer (opening its front is gone).
    const FX_RADIO_QUIET_MS = 6900;     // from .is-play: the computer takes the chip
    const RADIO_ARRIVE_AFTER_MS = 350;
    const RADIO_DONE_MS = 2200;
    let radioArrived = false;
    let radioReady = false;

    function startRadioArrival() {
        if (radioArrived) return;
        radioArrived = true;
        radioEl.classList.add('is-arriving');
        playFx(radioEl);
        fxLater(() => {
            radioPlaying = true;
            syncRadioSound(true);
        }, 0);
        fxLater(() => {
            radioPlaying = false;
            syncRadioSound();
        }, FX_RADIO_QUIET_MS);
        // The Moon's art decodes in the background now, so it isn't decoded while the track slides it in.
        moonEl.querySelectorAll('img').forEach((img) => img.decode().catch(() => {}));
        setTimeout(() => {
            radioEl.classList.add('is-ready');
            radioReady = true;
        }, RADIO_DONE_MS);
    }

    let radioPlaying = false;               // the radio's sound (syncRadioSound): on from the start of the objects

    /* ===================== The radio - the chip's label ===================== */
    // The word "ชิป" opens it once the page has arrived. Clicking again, anywhere but the card, scrolling, or
    // leaving closes it.
    let icOpen = false;

    function setIc(open) {
        if (open === icOpen) return;
        icOpen = open;
        radioEl.classList.toggle('is-ic-open', open);
    }

    radioHotspotEl.addEventListener('click', (e) => {
        if (!radioReady) return;
        e.stopPropagation();
        setIc(!icOpen);
    });
    document.addEventListener('click', (e) => {
        if (icOpen && !radioIcEl.contains(e.target)) setIc(false);
    });

    /* ===================== The Moon - arrival ===================== */
    // Plays once, the first time the page is reached (CSS on .is-arriving): the set's light comes up, then the
    // set, then the text. ✏️ 2026-11-28: then the set goes off by itself and the ending runs on (no clicks).
    const FX_MOON_OFF_MS = 4000;        // from .is-play
    const MOON_ARRIVE_AFTER_MS = 350;
    const MOON_DONE_MS = 2200;
    let moonArrived = false;

    function startMoonArrival() {
        if (moonArrived) return;
        moonArrived = true;
        moonEl.classList.add('is-arriving');
        playFx(moonEl);
        fxLater(switchOff, FX_MOON_OFF_MS);
        setTimeout(() => moonEl.classList.add('is-ready'), MOON_DONE_MS);
    }

    /* ===================== The Moon - the set off, a message to the Moon ===================== */
    // The set goes off by itself: the picture folds to a bright line, the line to a dot, and the dot stays. The
    // room stays dark (the user's call): the old set fades out, the dateline counts on to tonight, and the real
    // Moon is up there in the dark; the street is heard again. The dot opens out into a phone standing where the
    // set was, lit with the viewer's own date and time and a message, which goes by itself: a light runs to the
    // Moon in MOON_LIGHT_S (light's real time over that distance), the Moon glows, and the light comes back.
    // ✏️ 2026-11-28: it all plays once, by itself (it used to be clicks, and could be played again). The site
    // ends here.
    // The picture tube's face: a superellipse (n = 4.2 fits the 14KD's glass), as a clip-path in % of its box.
    const GLASS_N = 4.2;
    function glassShape(n, count = 96) {
        const pts = [];
        for (let i = 0; i < count; i++) {
            const a = (i / count) * Math.PI * 2;
            const c = Math.cos(a);
            const s = Math.sin(a);
            pts.push(`${(50 + 50 * Math.sign(c) * Math.abs(c) ** (2 / n)).toFixed(2)}% ${(50 + 50 * Math.sign(s) * Math.abs(s) ** (2 / n)).toFixed(2)}%`);
        }
        return `polygon(${pts.join(', ')})`;
    }
    moonGlassEl.style.clipPath = glassShape(GLASS_N);

    // The dateline once the set has gone: tonight, the viewer's own year.
    const MOON_DATELINE_NOW = `คืนนี้ ปี ${new Date().getFullYear()}`;
    const MOON_YEAR_THEN = '1969';          // the year ribbon's, until the set has gone

    // The run after the click, ms from the click.
    const MOON_FOLD_MS = 460;               // the picture folds to a line, then a dot (which stays)
    const MOON_NOW_AT = 1400;               // the set fades out, the Moon comes up, the dateline turns to tonight
    const MOON_LINE1_AT = 2600;             // "ดวงจันทร์ยังอยู่ตรงนั้น ..."
    const MOON_TRAFFIC_AT = 3400;           // the street is heard again
    const MOON_PHONE_AT = 3800;             // the dot opens out into the phone ...
    const MOON_PHONE_MS = 1300;             // ... over this long
    const MOON_PHONE_LIT_AFTER = 700;       // its screen lights partway, with "โทรศัพท์บนโต๊ะสว่างขึ้น"
    const MOON_SEND_AFTER = 1200;           // the message goes this long after the phone has opened out
    const MOON_COUNT_MS = 1800;             // the dateline and the ribbon count from 1969 to tonight
    // Earth to Moon at light's speed: about 384,400 km / 299,792 km/s (docs/writing-guide.md, sources).
    const MOON_LIGHT_S = 1.28;
    const SNOW_EVERY_MS = 70;
    let moonOff = false;
    let moonTraffic = false;
    let moonSent = false;                   // the last line waits for the first message back
    let moonTimers = [];
    let moonAnims = [];
    let moonTimerRaf = 0;
    const moonLater = (fn, ms) => moonTimers.push(setTimeout(fn, ms));

    function stopMoonRun() {
        moonTimers.forEach(clearTimeout);
        moonTimers = [];
        moonAnims.forEach((a) => a.cancel());
        moonAnims = [];
        cancelAnimationFrame(moonTimerRaf);
    }

    function switchOff() {
        stopMoonRun();
        moonOff = true;
        moonEl.classList.add('is-off');
        playThump();
        syncMoonSound();
        moonAnims.push(moonPictureEl.animate([
            { transform: 'scale(1, 1)', filter: 'brightness(1)', opacity: 1 },
            { transform: 'scale(1, 0.008)', filter: 'brightness(4)', opacity: 1, offset: 0.45 },
            { transform: 'scale(0.01, 0.008)', filter: 'brightness(4)', opacity: 1, offset: 0.9 },
            { transform: 'scale(0.01, 0.008)', filter: 'brightness(4)', opacity: 0 },
        ], { duration: MOON_FOLD_MS, easing: 'ease-in', fill: 'forwards' }));
        moonLater(placeMoonDot, MOON_FOLD_MS - 80);
        moonLater(() => {
            moonEl.classList.add('is-now');
            countToTonight();
        }, MOON_NOW_AT);
        moonLater(() => moonLineEls[0].classList.add('is-shown'), MOON_LINE1_AT);
        moonLater(() => {
            moonTraffic = true;
            syncMoonSound();
        }, MOON_TRAFFIC_AT);
        moonLater(openPhone, MOON_PHONE_AT);
    }

    // ✏️ The dateline and the year ribbon count on from 1969 to tonight's year, then the dateline says "คืนนี้".
    function countToTonight() {
        const from = Number(MOON_YEAR_THEN);
        const to = new Date().getFullYear();
        const t0 = performance.now();
        const tick = () => {
            const k = Math.min(1, (performance.now() - t0) / MOON_COUNT_MS);
            const y = Math.round(from + (to - from) * (1 - (1 - k) ** 2));
            moonDatelineEl.textContent = k < 1 ? `ปี ${y}` : MOON_DATELINE_NOW;
            TimelineNav.setYear(5, String(y));
            if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }

    // The dot sits on the glass's centre (in the page's own box: the track may be moving it).
    function placeMoonDot() {
        const page = moonEl.getBoundingClientRect();
        const glass = moonGlassEl.getBoundingClientRect();
        moonDotEl.style.left = `${glass.left + glass.width / 2 - page.left}px`;
        moonDotEl.style.top = `${glass.top + glass.height / 2 - page.top}px`;
        moonDotEl.classList.add('is-on');
    }

    // The dot opens out into the phone: the phone starts as a speck on the dot and grows to its place.
    function openPhone() {
        const dot = moonDotEl.getBoundingClientRect();
        const phone = moonPhoneEl.getBoundingClientRect();
        const dx = dot.left + dot.width / 2 - (phone.left + phone.width / 2);
        const dy = dot.top + dot.height / 2 - (phone.top + phone.height / 2);
        moonEl.classList.add('is-phone');
        moonAnims.push(moonPhoneEl.animate([
            { transform: `translate(${dx}px, ${dy}px) scale(0.06, 0.03)`, borderRadius: '50%', filter: 'brightness(3)' },
            { transform: `translate(${dx * 0.3}px, ${dy * 0.3}px) scale(0.5, 0.4)`, borderRadius: '30%', filter: 'brightness(1.6)', offset: 0.5 },
            { transform: 'none', borderRadius: '1.5vw', filter: 'brightness(1)' },
        ], { duration: MOON_PHONE_MS, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' }));
        moonLater(() => moonDotEl.classList.remove('is-on'), 150);
        moonLater(() => {
            updateMoonClock();
            moonEl.classList.add('is-lit-phone');
            moonLineEls[1].classList.add('is-shown');
        }, MOON_PHONE_LIT_AFTER);
        moonLater(playTap, MOON_PHONE_MS);
        moonLater(sendToMoon, MOON_PHONE_MS + MOON_SEND_AFTER);
    }

    // A point on an element, in the page's own box (the track may be moving it): fx, fy are fractions of its box.
    function moonPoint(el, fx, fy) {
        const page = moonEl.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        return [r.left + r.width * fx - page.left, r.top + r.height * fy - page.top];
    }

    // The message goes: the light runs from the phone to the Moon, the Moon glows, the light runs back. The timer
    // on the phone counts the way there and back; the last two lines come up. (The hidden send button is where
    // the light starts.)
    function sendToMoon() {
        const from = moonPoint(moonSendEl, 0.5, 0);
        const to = moonPoint(moonSkyEl, 0.4, 0.6);
        const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
        moonTrailEl.style.left = `${from[0]}px`;
        moonTrailEl.style.top = `${from[1]}px`;
        moonTrailEl.style.width = `${len}px`;
        moonTrailEl.style.rotate = `${Math.atan2(to[1] - from[1], to[0] - from[0])}rad`;
        const legMs = MOON_LIGHT_S * 1000;
        const leg = (a, b) => moonPulseEl.animate([
            { left: `${a[0]}px`, top: `${a[1]}px`, opacity: 1 },
            { left: `${b[0]}px`, top: `${b[1]}px`, opacity: 1 },
        ], { duration: legMs, easing: 'linear', fill: 'forwards' });
        moonAnims.push(moonTrailEl.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 0.6, offset: 0.9 }, { opacity: 0 }], { duration: legMs * 2 }));
        moonLineEls[2].classList.add('is-shown');
        playPing(MOON_SOUND.sendHz);
        const t0 = performance.now();
        const count = () => {
            const s = (performance.now() - t0) / 1000;
            if (s < MOON_LIGHT_S) moonTimerEl.textContent = `กำลังไป ${s.toFixed(2)} วินาที`;
            else moonTimerEl.textContent = `ถึงแล้ว ${MOON_LIGHT_S.toFixed(2)} วินาที · กำลังกลับ`;
            if (s < MOON_LIGHT_S * 2) moonTimerRaf = requestAnimationFrame(count);
        };
        moonTimerRaf = requestAnimationFrame(count);
        const there = leg(from, to);
        moonAnims.push(there);
        there.onfinish = () => {
            moonSkyEl.classList.remove('is-pinged');
            void moonSkyEl.offsetWidth;   // restart the glow
            moonSkyEl.classList.add('is-pinged');
            playPing(MOON_SOUND.moonHz);
            const back = leg(to, from);
            moonAnims.push(back);
            back.onfinish = () => {
                back.cancel();
                there.cancel();
                playTap();
                moonTimerEl.textContent = `ไปกลับ ${(MOON_LIGHT_S * 2).toFixed(2)} วินาที`;
                if (!moonSent) {
                    moonSent = true;
                    moonLineEls[3].classList.add('is-shown');
                }
            };
        };
    }

    // The phone's lock screen: the viewer's own date and time.
    const moonClockEl = document.getElementById('moon-screen-clock');
    const moonDateEl = document.getElementById('moon-screen-date');
    function updateMoonClock() {
        const now = new Date();
        moonClockEl.textContent = now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false });
        moonDateEl.textContent = now.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long' });
    }
    updateMoonClock();
    setInterval(updateMoonClock, 10000);

    // The snow on the picture, redrawn every SNOW_EVERY_MS while the set is on and its page is on screen.
    const snowCtx = moonSnowEl.getContext('2d');
    const snowImage = snowCtx.createImageData(moonSnowEl.width, moonSnowEl.height);
    let snowAt = 0;
    function stepMoon(t) {
        if (sceneIndex !== 5 || moonOff || t - snowAt < SNOW_EVERY_MS) return;
        snowAt = t;
        const d = snowImage.data;
        for (let i = 0; i < d.length; i += 4) {
            const v = Math.random() * 255;
            d[i] = v;
            d[i + 1] = v;
            d[i + 2] = v;
            d[i + 3] = 255;
        }
        snowCtx.putImageData(snowImage, 0, 0);
    }

    /* ===================== Sound - the Bombe, ENIAC, the radio and the set ===================== */
    // The Bombe's clatter while it runs: a dry tick for every rotor step, a heavier knock each time the top
    // drums come round, a low motor hum that follows the speed, and one hard thunk at the stop. Only while
    // this page is on screen, and always through the site's shared mute (js/audio-settings.js). Browsers only
    // let sound start after a click, tap or key press, so the context is made on the first of those anywhere
    // in the chapter (as in chapter 5).
    const SOUND = {
        tickLevel: 0.05,        // one rotor step
        tickHz: 2600,
        knockLevel: 0.14,       // the top drums coming round
        knockHz: 850,
        motorLevel: 0.03,       // the motor at full speed
        motorHz: 50,
        thunkLevel: 0.45,       // the stop
        maxTicksPerFrame: 6,
    };
    // ENIAC's page: a click as a tube goes into its socket, the machine's hum (US mains, 60 Hz) rising with how
    // much of it is lit, and a pop and a short hiss as a tube blows.
    const ENIAC_SOUND = {
        plugLevel: 0.35,
        plugHz: 1300,
        humLevel: 0.035,        // all of it lit
        humHz: 60,
        popLevel: 0.4,
        popHz: 3200,
        hissLevel: 0.06,
    };
    // The radio's page: while it plays (from the start of the page's objects), the radio plays -- a hiss and a
    // little waltz through a small speaker (both synthesised; the tune is made up for the page) -- dying away as
    // the transistors become a chip.
    const RADIO_SOUND = {
        staticLevel: 0.025,
        staticHz: 2600,
        musicLevel: 0.05,
        speakerHz: 1100,        // the small speaker's middle
        beatS: 0.34,
        fadeS: 0.4,             // time constant of coming on and dying away
    };
    // The tune: MIDI notes (0 = a rest) and their length in beats, looped.
    const RADIO_TUNE = [[64, 1], [67, 1], [72, 1], [71, 1], [69, 1], [67, 1], [65, 1], [69, 1], [74, 1], [72, 1], [71, 1], [67, 1],
        [64, 1], [67, 1], [72, 1], [76, 1], [74, 1], [72, 1], [71, 1], [67, 1], [69, 1], [72, 2], [0, 1]];
    // The Moon's page: the set's hiss while it's on; a dull thump as it goes off; a switch's click as it comes back
    // on; the street (a low rumble, and a car passing now and then); a soft tap as the phone lights; a high ping as
    // a message goes, a lower one as it reaches the Moon.
    const MOON_SOUND = {
        hissLevel: 0.03,
        hissHz: 3200,
        thumpLevel: 0.5,
        pingLevel: 0.07,
        sendHz: 1760,
        moonHz: 988,
        trafficLevel: 0.12,
        carLevel: 0.35,
        carEveryMs: 2600,       // a chance of a car this often
        carChance: 0.6,
        tapLevel: 0.12,
    };
    const TUNE_AHEAD_S = 0.3;
    const TUNE_TICK_MS = 100;
    const AUDIO_SUSPEND_MS = 500;
    let audioCtx = null;
    let clickBuf = null;
    let thunkBuf = null;
    let tickBus = null;
    let knockBus = null;
    let thunkBus = null;
    let motorGain = null;
    let lastMotor = -1;
    let hissBuf = null;
    let plugBus = null;
    let popBus = null;
    let hissBus = null;
    let humGain = null;
    let lastHum = -1;
    let radioStaticGain = null;
    let radioMusicGain = null;
    let radioSpeaker = null;
    let tuneTimer = 0;
    let tuneNoteAt = 0;
    let tuneIndex = 0;
    let tvHissGain = null;
    let trafficGain = null;
    let brownBuf = null;
    let carBus = null;
    let carTimer = 0;
    let audioUnlocked = false;
    let audioSuspendTimer = 0;

    function buildAudio() {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
        const rate = audioCtx.sampleRate;
        // A click: a short burst of noise that dies in a few ms. The thunk: a longer one, dulled.
        const burst = (seconds, decay) => {
            const buf = audioCtx.createBuffer(1, Math.round(rate * seconds), rate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (rate * decay));
            return buf;
        };
        clickBuf = burst(0.04, 0.005);
        thunkBuf = burst(0.3, 0.045);
        const band = (type, hz, q) => {
            const f = audioCtx.createBiquadFilter();
            f.type = type;
            f.frequency.value = hz;
            f.Q.value = q;
            f.connect(audioCtx.destination);
            return f;
        };
        tickBus = band('bandpass', SOUND.tickHz, 1.2);
        knockBus = band('bandpass', SOUND.knockHz, 0.9);
        thunkBus = band('lowpass', 380, 0.7);
        const motor = audioCtx.createOscillator();
        motor.type = 'sawtooth';
        motor.frequency.value = SOUND.motorHz;
        const motorDull = audioCtx.createBiquadFilter();
        motorDull.type = 'lowpass';
        motorDull.frequency.value = 220;
        motorGain = audioCtx.createGain();
        motorGain.gain.value = 0;
        motor.connect(motorDull).connect(motorGain).connect(audioCtx.destination);
        motor.start();
        // ENIAC: the hiss is a longer, softer burst, kept to the top.
        hissBuf = burst(0.7, 0.18);
        plugBus = band('bandpass', ENIAC_SOUND.plugHz, 1.4);
        popBus = band('bandpass', ENIAC_SOUND.popHz, 0.8);
        hissBus = band('highpass', 3500, 0.7);
        const humOsc = audioCtx.createOscillator();
        humOsc.type = 'sawtooth';
        humOsc.frequency.value = ENIAC_SOUND.humHz;
        const humDull = audioCtx.createBiquadFilter();
        humDull.type = 'lowpass';
        humDull.frequency.value = 180;
        humGain = audioCtx.createGain();
        humGain.gain.value = 0;
        humOsc.connect(humDull).connect(humGain).connect(audioCtx.destination);
        humOsc.start();
        // The radio: looped noise, band-passed, for the hiss; the tune's notes go through the small speaker.
        const noiseBuf = audioCtx.createBuffer(1, rate * 2, rate);
        const nd = noiseBuf.getChannelData(0);
        for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
        const noise = audioCtx.createBufferSource();
        noise.buffer = noiseBuf;
        noise.loop = true;
        const noiseBand = audioCtx.createBiquadFilter();
        noiseBand.type = 'bandpass';
        noiseBand.frequency.value = RADIO_SOUND.staticHz;
        noiseBand.Q.value = 0.6;
        radioStaticGain = audioCtx.createGain();
        radioStaticGain.gain.value = 0;
        noise.connect(noiseBand).connect(radioStaticGain).connect(audioCtx.destination);
        noise.start();
        radioMusicGain = audioCtx.createGain();
        radioMusicGain.gain.value = 0;
        radioMusicGain.connect(audioCtx.destination);
        radioSpeaker = audioCtx.createBiquadFilter();
        radioSpeaker.type = 'bandpass';
        radioSpeaker.frequency.value = RADIO_SOUND.speakerHz;
        radioSpeaker.Q.value = 0.5;
        radioSpeaker.connect(radioMusicGain);
        // The set: the same noise, higher, for its hiss.
        const tvBand = audioCtx.createBiquadFilter();
        tvBand.type = 'bandpass';
        tvBand.frequency.value = MOON_SOUND.hissHz;
        tvBand.Q.value = 0.6;
        tvHissGain = audioCtx.createGain();
        tvHissGain.gain.value = 0;
        noise.connect(tvBand).connect(tvHissGain).connect(audioCtx.destination);
        // The street: brown noise (a random walk), looped and kept low; a passing car is a stretch of it through
        // a band that rises and falls.
        brownBuf = audioCtx.createBuffer(1, rate * 4, rate);
        const bd = brownBuf.getChannelData(0);
        let walk = 0;
        for (let i = 0; i < bd.length; i++) {
            walk = (walk + 0.02 * (Math.random() * 2 - 1)) / 1.02;
            bd[i] = walk * 3.5;
        }
        const street = audioCtx.createBufferSource();
        street.buffer = brownBuf;
        street.loop = true;
        const streetDull = audioCtx.createBiquadFilter();
        streetDull.type = 'lowpass';
        streetDull.frequency.value = 520;
        trafficGain = audioCtx.createGain();
        trafficGain.gain.value = 0;
        street.connect(streetDull).connect(trafficGain).connect(audioCtx.destination);
        street.start();
        carBus = audioCtx.createGain();
        carBus.connect(audioCtx.destination);
    }

    // Sound is for the Bombe's page, ENIAC's, the radio's and the Moon's.
    function audioWanted() {
        const muted = window.AudioSettings ? AudioSettings.muted : false;
        return audioUnlocked && !muted && sceneIndex >= 2 && sceneIndex <= 5;
    }

    // Whether page's sounds can be heard now.
    const audioLive = (page) => audioCtx && audioCtx.state === 'running' && audioWanted() && sceneIndex === page;

    // The context only runs while it can be heard: on the Bombe's page or ENIAC's, unmuted, after a
    // click/tap/key. Anywhere else it is suspended (a running context costs a little even silent), once the
    // motor and the hum have faded. Each page's steady sound fades as soon as its page isn't the one on screen.
    function syncAudioRunning() {
        if (!audioCtx) return;
        if (motorGain && !(audioWanted() && sceneIndex === 2)) { motorGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.08); lastMotor = 0; }
        if (humGain && !(audioWanted() && sceneIndex === 3)) { humGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.08); lastHum = 0; }
        syncRadioSound();
        syncMoonSound();
        if (audioWanted()) {
            clearTimeout(audioSuspendTimer);
            audioSuspendTimer = 0;
            if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        } else {
            if (audioCtx.state === 'running' && !audioSuspendTimer) {
                audioSuspendTimer = setTimeout(() => {
                    audioSuspendTimer = 0;
                    if (!audioWanted() && audioCtx.state === 'running') audioCtx.suspend().catch(() => {});
                }, AUDIO_SUSPEND_MS);
            }
        }
    }

    function unlockAudio() {
        audioUnlocked = true;
        ChapterAudio.unlock();
        if (!audioCtx) buildAudio();
        if (audioCtx && audioCtx.state === 'suspended' && audioWanted()) audioCtx.resume().catch(() => {});
        syncAudioRunning();
    }

    // Build the sound ahead, once the title has drawn and the page is idle, and leave it suspended: making the
    // context blocks the main thread for a moment, which inside a click would stall what the click opened.
    setTimeout(() => {
        const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 0));
        idle(() => {
            if (audioCtx) return;
            buildAudio();
            if (audioCtx && !audioWanted()) audioCtx.suspend().catch(() => {});
        }, { timeout: 2000 });
    }, BLUEPRINT_DONE_MS + 800);

    // In the capture phase, so a click whose handler stops it (a hotspot, the radio's front) still unlocks.
    ['click', 'touchend', 'keydown'].forEach((type) => window.addEventListener(type, unlockAudio, { passive: true, capture: true }));
    if (window.AudioSettings) {
        // The mute button joins the navbar; an unmute click is itself an unlocking gesture.
        AudioSettings.mountControls(unlockAudio);
        AudioSettings.onChange(syncAudioRunning);
    }

    function playBurst(buf, bus, level, when, rate) {
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = rate;
        const g = audioCtx.createGain();
        g.gain.value = level;
        src.connect(g).connect(bus);
        src.start(when);
    }

    // Called each frame the machine moves, with where the count was and is: a tick for each whole step it
    // passed, spread over the frame, a knock where column 0's top drum came round; the motor follows the speed.
    function clatter(before, after, dt) {
        if (!audioLive(2)) return;
        const now = audioCtx.currentTime;
        const motor = SOUND.motorLevel * Math.min(1, bombeSpeed / BOMBE_RUN_STEPS);
        if (Math.abs(motor - lastMotor) > 0.001) {
            motorGain.gain.setTargetAtTime(motor, now, 0.1);
            lastMotor = motor;
        }
        const from = Math.floor(before);
        const steps = Math.min(SOUND.maxTicksPerFrame, Math.floor(after) - from);
        for (let k = 1; k <= steps; k++) {
            const when = now + (k / steps) * dt;
            playBurst(clickBuf, tickBus, SOUND.tickLevel * (0.7 + Math.random() * 0.6), when, 0.85 + Math.random() * 0.3);
            if ((from + k + bombeDrums[0].start) % 26 === 0) playBurst(clickBuf, knockBus, SOUND.knockLevel, when, 0.6);
        }
    }

    function playThunk() {
        if (!audioLive(2)) return;
        motorGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.05);
        lastMotor = 0;
        playBurst(thunkBuf, thunkBus, SOUND.thunkLevel, audioCtx.currentTime, 1);
    }

    // ENIAC: the hum to the share of the machine lit (0..1), each frame.
    function hum(share) {
        if (!audioLive(3)) return;
        const level = ENIAC_SOUND.humLevel * share;
        if (Math.abs(level - lastHum) > 0.001) {
            humGain.gain.setTargetAtTime(level, audioCtx.currentTime, 0.15);
            lastHum = level;
        }
    }

    function playPlug() {
        if (!audioLive(3)) return;
        playBurst(clickBuf, plugBus, ENIAC_SOUND.plugLevel, audioCtx.currentTime, 0.7);
    }

    // The radio's hiss and tune: on while it plays and its page can be heard, otherwise dying away (and the tune
    // stops being scheduled). swell: the hiss comes up louder for a moment, as a set does when switched on.
    function syncRadioSound(swell) {
        if (!audioCtx || !radioStaticGain) return;
        const now = audioCtx.currentTime;
        const on = radioPlaying && audioWanted() && sceneIndex === 4;
        radioStaticGain.gain.cancelScheduledValues(now);
        radioMusicGain.gain.cancelScheduledValues(now);
        if (on) {
            if (swell) {
                radioStaticGain.gain.setTargetAtTime(RADIO_SOUND.staticLevel * 3, now, 0.05);
                radioStaticGain.gain.setTargetAtTime(RADIO_SOUND.staticLevel, now + 0.4, RADIO_SOUND.fadeS);
            } else {
                radioStaticGain.gain.setTargetAtTime(RADIO_SOUND.staticLevel, now, RADIO_SOUND.fadeS);
            }
            radioMusicGain.gain.setTargetAtTime(RADIO_SOUND.musicLevel, now + (swell ? 0.4 : 0), RADIO_SOUND.fadeS);
            if (!tuneTimer) {
                tuneNoteAt = now + (swell ? 0.5 : 0.05);
                tuneTimer = setInterval(scheduleTune, TUNE_TICK_MS);
            }
        } else {
            radioStaticGain.gain.setTargetAtTime(0, now, RADIO_SOUND.fadeS);
            radioMusicGain.gain.setTargetAtTime(0, now, RADIO_SOUND.fadeS);
            clearInterval(tuneTimer);
            tuneTimer = 0;
        }
    }

    // Every tick, the tune's notes due in the next TUNE_AHEAD_S: each a soft triangle note with a quick rise and
    // a decay, through the small speaker.
    function scheduleTune() {
        if (audioCtx.state !== 'running') return;
        while (tuneNoteAt < audioCtx.currentTime + TUNE_AHEAD_S) {
            const [note, beats] = RADIO_TUNE[tuneIndex++ % RADIO_TUNE.length];
            const len = beats * RADIO_SOUND.beatS;
            if (note) {
                const osc = audioCtx.createOscillator();
                osc.type = 'triangle';
                osc.frequency.value = 440 * 2 ** ((note - 69) / 12);
                const g = audioCtx.createGain();
                g.gain.setValueAtTime(0, tuneNoteAt);
                g.gain.linearRampToValueAtTime(1, tuneNoteAt + 0.02);
                g.gain.setTargetAtTime(0, tuneNoteAt + 0.05, len * 0.35);
                osc.connect(g).connect(radioSpeaker);
                osc.start(tuneNoteAt);
                osc.stop(tuneNoteAt + len + 0.3);
            }
            tuneNoteAt += len;
        }
    }

    // The set's hiss (while it's on) and the street (once it's back), both only while the Moon's page can be
    // heard. swell: the hiss comes up louder for a moment, as the set comes on.
    function syncMoonSound(swell) {
        if (!audioCtx || !tvHissGain) return;
        const now = audioCtx.currentTime;
        const here = audioWanted() && sceneIndex === 5;
        const hiss = here && !moonOff ? MOON_SOUND.hissLevel : 0;
        tvHissGain.gain.cancelScheduledValues(now);
        if (swell && hiss) {
            tvHissGain.gain.setTargetAtTime(hiss * 3, now, 0.03);
            tvHissGain.gain.setTargetAtTime(hiss, now + 0.3, 0.3);
        } else {
            tvHissGain.gain.setTargetAtTime(hiss, now, hiss ? 0.4 : 0.05);
        }
        const street = here && moonTraffic;
        trafficGain.gain.cancelScheduledValues(now);
        trafficGain.gain.setTargetAtTime(street ? MOON_SOUND.trafficLevel : 0, now, street ? 1.2 : 0.3);
        if (street && !carTimer) carTimer = setInterval(maybeCar, MOON_SOUND.carEveryMs);
        if (!street && carTimer) {
            clearInterval(carTimer);
            carTimer = 0;
        }
    }

    // A car going by: 3.4 s of the street through a band that rises as it comes and falls as it goes.
    function maybeCar() {
        if (!audioLive(5) || Math.random() > MOON_SOUND.carChance) return;
        const now = audioCtx.currentTime;
        const src = audioCtx.createBufferSource();
        src.buffer = brownBuf;
        const f = audioCtx.createBiquadFilter();
        f.type = 'bandpass';
        f.Q.value = 0.9;
        f.frequency.setValueAtTime(380, now);
        f.frequency.linearRampToValueAtTime(820, now + 1.6);
        f.frequency.linearRampToValueAtTime(330, now + 3.4);
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(MOON_SOUND.carLevel, now + 1.6);
        g.gain.linearRampToValueAtTime(0, now + 3.4);
        src.connect(f).connect(g).connect(carBus);
        src.start(now, Math.random() * 0.5);
        src.stop(now + 3.5);
    }

    function playThump() {
        if (!audioLive(5)) return;
        const now = audioCtx.currentTime;
        playBurst(thunkBuf, thunkBus, MOON_SOUND.thumpLevel, now, 0.55);
        playBurst(clickBuf, hissBus, 0.15, now, 1);
    }

    // A soft sine ping, for the message to the Moon.
    function playPing(hz) {
        if (!audioLive(5)) return;
        const now = audioCtx.currentTime;
        const tone = audioCtx.createOscillator();
        tone.type = 'sine';
        tone.frequency.value = hz;
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(MOON_SOUND.pingLevel, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        tone.connect(g).connect(audioCtx.destination);
        tone.start(now);
        tone.stop(now + 0.65);
    }

    function playTap() {
        if (!audioLive(5)) return;
        playBurst(clickBuf, plugBus, MOON_SOUND.tapLevel, audioCtx.currentTime, 1.4);
    }

    function playBlow() {
        if (!audioLive(3)) return;
        const now = audioCtx.currentTime;
        playBurst(clickBuf, popBus, ENIAC_SOUND.popLevel, now, 0.5);
        playBurst(hissBuf, hissBus, ENIAC_SOUND.hissLevel, now + 0.02, 1);
    }

    /* ===================== Input ===================== */
    const WHEEL_DEADZONE = 10; // px; swallows trackpad micro-deltas
    let lastWheelAt = -Infinity;
    let wheelGap = Infinity;

    function handleWheel(e) {
        e.preventDefault();
        const now = performance.now();
        // A swipe says itself whether it's a new round (e.gap, see the touch handlers); the wheel is timed.
        wheelGap = e.gap !== undefined ? e.gap : now - lastWheelAt;
        lastWheelAt = now;
        if (sceneTransitioning || Math.abs(e.deltaY) < WHEEL_DEADZONE) return;
        const dir = Math.sign(e.deltaY);
        if (sceneIndex === 0) {
            // The title: on to Bletchley once the blueprint is drawn. Nothing before it to go back to.
            if (dir > 0 && blueprintReady && holdOpen(1)) goToScene(1);
            return;
        }
        if (sceneIndex === 1) {
            if (wheelGap > LEAVE_ROUND_GAP_MS) setEnigma(false);
            // On to the Bombe, or back to the title.
            if (dir > 0 && holdOpen(1)) goToScene(2);
            else if (dir < 0 && holdOpen(-1)) goToScene(0);
            return;
        }
        if (sceneIndex === 2) {
            if (wheelGap > LEAVE_ROUND_GAP_MS) setTuring(false);
            // On to ENIAC, or back to Bletchley.
            if (dir > 0 && holdOpen(1)) goToScene(3);
            else if (dir < 0 && holdOpen(-1)) goToScene(1);
            return;
        }
        if (sceneIndex === 3) {
            if (wheelGap > LEAVE_ROUND_GAP_MS) setColossus(false);
            // On to the radio, or back to the Bombe.
            if (dir > 0 && holdOpen(1)) goToScene(4);
            else if (dir < 0 && holdOpen(-1)) goToScene(2);
            return;
        }
        if (sceneIndex === 4) {
            if (wheelGap > LEAVE_ROUND_GAP_MS) setIc(false);
            // On to the Moon, or back to ENIAC.
            if (dir > 0 && holdOpen(1)) goToScene(5);
            else if (dir < 0 && holdOpen(-1)) goToScene(3);
            return;
        }
        if (sceneIndex === 5) {
            // Back to the radio. A scroll-down does nothing here: once the page has played out, the "จบการเดินทาง"
            // sign counts those scrolls itself (The end of the journey, below).
            if (dir < 0 && holdOpen(-1)) goToScene(4);
        }
    }

    window.addEventListener('wheel', handleWheel, { passive: false });

    // The pages move by transform; the document itself never scrolls. Something can still scroll it by script
    // (bringing an element into view: ENIAC's tube in your hand reaches below the edge, and a later page sits
    // below), which lifts the whole page off its place -- so put it straight back.
    window.addEventListener('scroll', () => {
        if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
    }, { passive: true });

    // Touch devices never fire 'wheel' events, so a swipe is routed through the same logic (on the sheet too:
    // there a tap moves the lens, see above).
    // One swipe is one round of the wheel: its first chunk comes as a new round (gap: Infinity), the rest as the
    // same round (gap: 0), so the holds count swipes, not how fast the finger moved. A swipe that changes the
    // page stops there, and a second finger (a pinch) is not a swipe.
    // ✏️ 2026-12-06: the rest of a page-changing swipe is still held from the browser (touchSpent). Let go, the
    // browser took it over as a scroll of its own, and then ate the next tap as "stop scrolling" -- the first
    // tap on a page's hotspot after swiping to it did nothing on a phone.
    const TOUCH_THRESHOLD = 40;
    const TOUCH_BLOCK_PX = 10;  // past this it's a swipe, not a tap: keep the browser's own gestures out
    let touchStartY = null;
    let touchFresh = false;
    let touchScene = 0;
    let touchSpent = false;
    let touchSwipe = false;   // this touch has moved past TOUCH_BLOCK_PX

    window.addEventListener('touchstart', (e) => {
        touchSpent = false;
        touchSwipe = false;
        if (e.touches.length > 1) { touchStartY = null; return; }
        touchStartY = e.touches[0].clientY;
        touchFresh = true;
        touchScene = sceneIndex;
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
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
    }, { passive: false });
    const endTouch = () => { touchStartY = null; };
    window.addEventListener('touchend', endTouch, { passive: true });
    window.addEventListener('touchcancel', endTouch, { passive: true });

    /* ===================== ✏️ The end of the journey (2026-11-30) ===================== */
    // The user's pick from output/ch6-ending/ (closing lines A, "โทรศัพท์มือถือ / ในวันนี้"). Once the Moon page has
    // played out (its last line up) and rested, the chapters' "scroll on" sign (js/next-chapter.js) comes up as
    // "จบการเดินทาง". Two scrolls down, or a click on it, bring the last screen (#journey-end in chapter6.html,
    // css/chapter6.css "The end of the journey"):
    // - it comes in from the right edge, and the year rolls back from this year to two million years ago;
    // - the year goes up small, and the six things you held come up left to right, the year stepping forward to each
    //   one's data-year;
    // - the closing lines come up, then the way on: back to the eras, or Chapter 1 again.
    // While it is up it takes the wheel and swipes; once it has played out, two scrolls up (two swipes down) take it
    // away, back to the Moon page. Times are at the hand-over's pace (NextChapter.K stretches them, as there).
    function initJourneyEnd() {
        const journeyEl = document.getElementById('journey-end');
        if (!journeyEl) return;     // a page without it (the old mocks in output/ load this script)
        const journeyFigs = [...journeyEl.querySelectorAll('.c6end-obj')];
        const journeyLines = [...journeyEl.querySelectorAll('.c6end-lines p')];
        const journeyActions = journeyEl.querySelector('.c6end-actions');
        const JOURNEY_NOW = new Date().getFullYear();
        const JOURNEY_BACK_TO = -2000000;               // the year it rolls back to (Chapter 1's flake)
        const journeyYears = journeyFigs.map((f) => (f.dataset.year === 'now' ? JOURNEY_NOW : Number(f.dataset.year)));
        const JK = NextChapter.K;
        let journeyOpen = false;        // the screen is up: input goes to it, not to the pages
        let journeyDone = false;        // ... and has played out: only then do scrolls up take it away
        let journeyYear = null;         // the year counter (NextChapter.counter), made fresh each time
        let journeyAnims = [];
        let journeyClosed = null;       // resolves the sign's wait (onPlay's promise)
        let journeyBack = 0;

        const journeyWait = (ms) => new Promise((r) => setTimeout(r, ms * JK));
        const journeyAnim = (node, frames, ms, easing = 'ease', delay = 0) => {
            const a = node.animate(frames, { duration: ms * JK, delay: delay * JK, easing, fill: 'both' });
            journeyAnims.push(a);
            return a;
        };
        const journeyEase = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
        function journeyRoll(from, to, ms) {
            return new Promise((done) => {
                const t0 = performance.now();
                (function frame(now) {
                    const p = Math.max(0, Math.min(1, (now - t0) / (ms * JK)));
                    journeyYear.set(from + (to - from) * journeyEase(p));
                    if (p < 1) requestAnimationFrame(frame);
                    else done();
                })(t0);
            });
        }

        function openJourney() {
            journeyOpen = true;
            journeyDone = false;
            journeyBack = 0;
            const now = new Date();
            document.getElementById('journey-phone-date').textContent = now.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long' });
            document.getElementById('journey-phone-clock').textContent = now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false });
            journeyYear = NextChapter.counter(JOURNEY_NOW, JOURNEY_BACK_TO);
            journeyYear.set(JOURNEY_NOW);
            journeyEl.prepend(journeyYear.node);
            journeyEl.hidden = false;
            playJourney();
            return new Promise((r) => { journeyClosed = r; });
        }

        async function playJourney() {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                journeyYear.node.style.opacity = '0';
                [...journeyFigs, ...journeyLines, journeyActions].forEach((n) => { n.style.opacity = '1'; });
                journeyActions.classList.add('is-on');
                journeyDone = true;
                return;
            }
            journeyAnim(journeyEl, [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], 700, 'cubic-bezier(0.7, 0, 0.2, 1)');
            journeyAnim(journeyYear.node, [{ opacity: 0 }, { opacity: 1 }], 500, 'ease', 350);
            await journeyWait(600);
            await journeyRoll(JOURNEY_NOW, JOURNEY_BACK_TO, 1700);
            await journeyWait(400);
            // The year goes up small, its leading zeros folding away as it steps forward with the objects.
            journeyAnim(journeyYear.node, [{ translate: '-50% -50%', scale: '1' }, { translate: '-50% calc(-50% - 27dvh)', scale: '0.36' }], 700, 'cubic-bezier(0.4, 0, 0.2, 1)');
            journeyYear.fold(true);
            await journeyWait(700);
            for (let i = 0; i < journeyFigs.length; i++) {
                journeyAnim(journeyFigs[i], [{ opacity: 0, translate: '0 4dvh' }, { opacity: 1, translate: '0 0' }], 700, 'cubic-bezier(0.2, 0.8, 0.3, 1)');
                if (i > 0) await journeyRoll(journeyYears[i - 1], journeyYears[i], 520);
                else await journeyWait(520);
                await journeyWait(160);
            }
            await journeyWait(500);
            journeyAnim(journeyYear.node, [{ opacity: 1 }, { opacity: 0 }], 600);
            for (const p of journeyLines) {
                journeyAnim(p, [{ opacity: 0, translate: '0 1dvh' }, { opacity: 1, translate: '0 0' }], 900, 'cubic-bezier(0.2, 0.8, 0.3, 1)');
                await journeyWait(1100);
            }
            journeyAnim(journeyActions, [{ opacity: 0 }, { opacity: 1 }], 700);
            journeyActions.classList.add('is-on');
            journeyDone = true;
        }

        function closeJourney() {
            if (!journeyOpen) return;
            journeyOpen = false;
            const out = journeyEl.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)' }],
                { duration: 700, easing: 'cubic-bezier(0.7, 0, 0.2, 1)', fill: 'forwards' });
            out.finished.then(() => {
                journeyEl.hidden = true;
                out.cancel();
                journeyAnims.forEach((a) => a.cancel());
                journeyAnims = [];
                [...journeyFigs, ...journeyLines, journeyActions].forEach((n) => { n.style.opacity = ''; });
                journeyActions.classList.remove('is-on');
                journeyYear.node.remove();
                journeyYear = null;
                journeyClosed();
            });
        }

        function journeyRound(dir) {
            if (!journeyDone) return;
            if (dir > 0) { journeyBack = 0; return; }
            if (++journeyBack >= LEAVE_ROUNDS) closeJourney();
        }
        // Capture on window runs before the pages' own handlers; stopping it there keeps them from moving the track.
        let journeyWheelAt = -Infinity;
        window.addEventListener('wheel', (e) => {
            if (!journeyOpen) return;
            e.stopPropagation();
            e.preventDefault();
            const now = performance.now();
            const gap = now - journeyWheelAt;
            journeyWheelAt = now;
            if (Math.abs(e.deltaY) >= WHEEL_DEADZONE && gap > LEAVE_ROUND_GAP_MS) journeyRound(Math.sign(e.deltaY));
        }, { capture: true, passive: false });
        let journeyTouchY = null;
        window.addEventListener('touchstart', (e) => {
            if (journeyOpen) journeyTouchY = e.touches.length === 1 ? e.touches[0].clientY : null;
        }, { capture: true, passive: true });
        window.addEventListener('touchmove', (e) => {
            if (!journeyOpen) return;
            e.stopPropagation();
            if (e.cancelable) e.preventDefault();
            if (journeyTouchY === null) return;
            const dy = journeyTouchY - e.touches[0].clientY;
            if (Math.abs(dy) > TOUCH_THRESHOLD) {
                journeyTouchY = null;   // one swipe, one round
                journeyRound(Math.sign(dy));
            }
        }, { capture: true, passive: false });

        NextChapter.mount({
            from: 6,
            label: 'จบการเดินทาง',
            atEnd: () => sceneIndex === 5 && !sceneTransitioning && moonSent && !journeyOpen,
            onPlay: openJourney,
        });
    }
    initJourneyEnd();

    /* ===================== Torch ===================== */
    // ✏️ 2026-11-27: a faint warm light follows the pointer on every page (since 2026-11-28 behind the pictures and
    // the text: .c6-backdrop::after in css/chapter6.css reads --torch-x / --torch-y). Copied from initChapter5Torch in js/chapter5.js: on a touch screen there is no
    // pointer to follow between touches, so it sweeps slowly by itself when nobody has touched for a while
    // (not with reduced motion).
    function initChapter6Torch() {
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
    initChapter6Torch();

    // The title carries Bletchley's year, and the Bombe (no dateline of its own) the year before it.
    TimelineNav.mount({
        years: ['1940', '1940', '1940', '1946', '1947', MOON_YEAR_THEN],
        canJump: () => !sceneTransitioning && blueprintReady,
        prepare: decodePage,
        scrub: scrubTrack,
        jump: jumpToScene,
    });
});
