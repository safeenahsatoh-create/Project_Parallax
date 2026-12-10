document.addEventListener('DOMContentLoaded', () => {
    // 1. Data Management
    let erasData = [];

    // Handle Return Transition
    if (document.documentElement.classList.contains('returning')) {
        setTimeout(() => {
            document.documentElement.classList.add('loaded');
        }, 50);
    }

    // Local covers; sources and reuse rights for eras 3–6: assets/img/eras/README.md.
    const eraImages = [
        "assets/img/hero/Homo habilis.webp", // 1
        "assets/img/chapter2/mayan_pyramid.webp", // 2
        "assets/img/eras/astrolabe-cutout.webp", // 3
        "assets/img/eras/trevithick-steam-engine-cutout.webp", // 4
        "assets/img/chapter5/edison_lamp_1879.webp", // 5
        "assets/img/chapter6/obj_hp9100.webp"  // 6
    ];
    const eraImageDescriptions = [
        null,
        null,
        "แอสโทรเลบ ค.ศ. 1462 เครื่องมือคำนวณตำแหน่งดวงดาวและบอกเวลาในยุคกลาง",
        "แบบจำลองเครื่องจักรไอน้ำเทรวิธิก ตัวเครื่องทองเหลืองและล้อหมุนบนฐานไม้",
        "หลอดไฟไส้คาร์บอนของเอดิสัน ค.ศ. 1879 บนฐานไม้",
        "เครื่องคำนวณตั้งโต๊ะแบบโปรแกรมได้ HP 9100A ค.ศ. 1968"
    ];

    const eraGlowColors = ['#d1a75f', '#d1a75f', '#d1a75f', '#ce9256', '#edc377', '#89bdb0'];

    // DOM Elements Cache
    const sliderTrack = document.getElementById('slider-track');
    const eraCategory = document.getElementById('era-category');
    const eraTitle = document.getElementById('era-title');
    const eraDescription = document.getElementById('era-description');
    const eraLink = document.getElementById('era-link');
    const sliderContainer = document.getElementById('slider-container');
    const portalLight = sliderContainer.querySelector('.portal-light');
    const portalBloom = sliderContainer.querySelector('.portal-bloom');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const ERA_TRANSITION_MS = 1100;

    // State Variables
    let currentIndex = 0;
    let isScrolling = false; // Throttle flag to prevent rapid jumping
    // ✏️ 2026-12-10 (the user): a scroll made while the portal's opening plays (scrollToMain) is not lost. Only a NEW
    // round counts (more than ROUND_GAP_MS since the last wheel event): the tail of the round that opened the portal
    // must not carry the picker on to era 2. The last such round is kept and played the moment the opening ends.
    const ROUND_GAP_MS = 250;
    let lastWheelAt = -Infinity;
    let opening = false;
    let pendingDelta = 0;
    let currentView = 'hero'; // 'hero' or 'main'
    let aboutOpen = false; // the About panel is over the page (openAbout / closeAbout below)

    // Audio Configuration
    // Two music beds crossfade with the view: bgmHero on the landing screen, bgmEras on
    // the era picker. Volumes and file paths are one-line edits here; see
    // assets/audio/index/README.txt for what each slot wants.
    //
    // Real files go in assets/audio/index/ under their ORIGINAL download name (same rule
    // as the chapter folders — the name is the attribution). Entries marked STAND-IN
    // borrow a chapter file so the page has sound before the real tracks land; swap the
    // path for 'assets/audio/index/<your-file>.mp3' as each one arrives.
    const AUDIO_DIR = 'assets/audio/index/';

    const AUDIO_CONFIG = {
        beds: {
            // The volumes are set by the view's needs, not the file's: bgmEras sits lower
            // because the slide whoosh plays over it constantly. See the README for the
            // loop-seam measurements on both of these files.
            bgmHero: {
                src: AUDIO_DIR + 'mfcc-ambient-ambient-music-479762.mp3', // 51.7s
                volume: 0.40
            },
            bgmEras: {
                // Higher than bgmHero despite sitting under the slide whoosh, because this
                // file is intrinsically much quieter: mean global_gain 142 against mfcc's
                // 163. Matching numbers here would not have matched loudness.
                src: AUDIO_DIR + 'samuelfjohanns-ancient-99556.mp3', // 27.5s
                volume: 0.55
            }
        },
        sfx: {
            // Shared with both chapters rather than duplicated — same click, same folder.
            uiClick: { src: 'assets/audio/chapter1/universfield-mouse-click-351398.mp3', volume: 0.35, startAt: 0.10 },
            // 0.30, not 0.40: this is the same file in the same role as Chapter 2's
            // slideChange, which sits at 0.30, and it fires on every era change over a
            // bed running at 0.55. Two pages, one whoosh, one level.
            slideChange: { src: 'assets/audio/chapter2/dragon-studio-simple-whoosh-382724.mp3', volume: 0.30 }, // STAND-IN
            viewTransition: { src: AUDIO_DIR + 'lordsonny-whoosh-cinematic-161021.mp3', volume: 0.45 },
            // startAt measured, not guessed: the file rises 110->146 (global_gain) over its
            // first 0.78s and plateaus after. Only ~350ms is audible before the page
            // navigates, so starting at 0.50 puts that window on the body of the sound
            // instead of its attack.
            enterChapter: { src: 'assets/audio/chapter1/universfield-mystic-reveal-567294.mp3', volume: 0.40, maxDuration: 1.2, startAt: 0.50 } // STAND-IN
        }
    };

    // How long the hero <-> eras crossfade takes. Matches the 1.5s white flash in
    // scrollToMain/scrollToHero, so the swap finishes exactly as the screen clears.
    const BED_CROSSFADE_MS = 1500;

    // Entering the era picker uses a quicker flash (0.6x) than going back to the hero.
    // Matches the faster .light-transition rules in css/index.css.
    const ENTER_FLASH_MS = 900;

    // Delay before the Enter Chapter link navigates, so its sound is audible first.
    // Same 350ms the navbar's light flash uses in js/navbar.js.
    const ENTER_CHAPTER_DELAY_MS = 350;

    const audioBeds = {};
    Object.keys(AUDIO_CONFIG.beds).forEach(key => {
        const el = new Audio(AUDIO_CONFIG.beds[key].src);
        el.loop = true;
        el.volume = 0;
        el.preload = 'auto'; // only two beds on this page, both wanted within a few seconds
        audioBeds[key] = el;
    });

    const audioSfx = {};
    Object.keys(AUDIO_CONFIG.sfx).forEach(key => {
        const el = new Audio(AUDIO_CONFIG.sfx[key].src);
        el.preload = 'auto'; // all short one-shots
        audioSfx[key] = el;
    });

    // Mute lives in js/audio-settings.js, shared with both chapters,
    // so muting here carries into a chapter instead of stopping at the page boundary.
    const isMuted = () => AudioSettings.muted;
    let audioUnlocked = false; // true once a real user gesture has let audio start playing

    // 2. Initialize Slider Images dynamically
    function initSlider() {
        const specks = document.querySelector('.portal-specks');
        for (let i = 0; i < 26; i++) {
            const dot = document.createElement('i');
            dot.style.left = ((i * 37 + 13) % 97) + '%';
            dot.style.top = ((i * 29 + 9) % 94) + '%';
            specks.appendChild(dot);
        }
        erasData.forEach((era, index) => {
            const slide = document.createElement('div');
            slide.classList.add('slide');
            if (index === 0) slide.classList.add('active'); // First slide is active initially
            slide.setAttribute('aria-hidden', String(index !== 0));

            const img = document.createElement('img');
            img.src = eraImages[index] || eraImages[0];
            img.alt = eraImageDescriptions[index] || era.th.title;
            if (index === 0) img.classList.add('era-first-cover');
            if (index === 1) img.classList.add('era-cover-contain');
            if (index >= 2) img.classList.add('era-technology-cover');
            if (index === 5) img.classList.add('era-sixth-smaller');

            slide.appendChild(img);
            sliderTrack.appendChild(slide);
        });

        // Set initial text without animation
        updateTextContent(0);
    }

    // 3. Sync Logic: Instant Text Update
    function updateTextContent(index) {
        if (!erasData || erasData.length === 0) return;

        const data = erasData[index];
        const langData = data.th;

        // Update DOM Elements with new data immediately
        eraCategory.textContent = langData.subtitle;
        eraTitle.textContent = langData.title;
        // ✏️ 2026-12-10: each space-separated phrase is its own box (.era-phrase), so the balanced lines break at the
        // spaces, not inside a Thai phrase ("เงียบ / ไป").
        eraDescription.replaceChildren(...langData.description.split(' ').flatMap((phrase, i) => {
            const s = document.createElement('span');
            s.className = 'era-phrase';
            s.textContent = phrase;
            return i ? [' ', s] : [s];
        }));
        eraLink.querySelector('span').textContent = langData.button;
        document.querySelector('.split-layout').style.setProperty('--portal-glow', eraGlowColors[index]);
        eraLink.href = data.link;
    }

    // 4. All covers share the same position; only the current era is visible.
    function updateSliderPosition() {
        const slides = sliderTrack.querySelectorAll('.slide');
        slides.forEach((slide, index) => {
            slide.classList.toggle('active', index === currentIndex);
            slide.setAttribute('aria-hidden', String(index !== currentIndex));
        });
    }

    // 5. Scroll & Swipe Engine (Universal Support)

    // Core Scroll Logic (Hero to Main, No Loop)
    function processScroll(delta) {
        if (isScrolling) return;

        if (currentView === 'hero') {
            if (delta > 0) {
                // Scroll down from Hero to Main Section
                scrollToMain();
            }
        } else if (currentView === 'main') {
            if (delta > 0) {
                // Scroll down: next slide
                if (currentIndex < erasData.length - 1) {
                    currentIndex++;
                    triggerUpdate();
                }
            } else if (delta < 0) {
                // Scroll up: previous slide or back to hero
                if (currentIndex > 0) {
                    currentIndex--;
                    triggerUpdate();
                } else {
                    // At chapter 1, scroll up goes back to hero
                    scrollToHero();
                }
            }
        }
    }

    function scrollToMain() {
        isScrolling = true;
        opening = true;
        pendingDelta = 0;

        // Audio rides the flash: the whoosh hits as the white starts, and the beds swap
        // over the same span so the new track is fully in when the screen clears.
        playSfx('viewTransition');
        crossfadeBedsTo('main', ENTER_FLASH_MS);

        // Trigger Light Effect (White out)
        document.getElementById('hero').classList.add('light-transition');

        // Prepare Split Layout to be white
        const splitLayout = document.querySelector('.split-layout');
        splitLayout.classList.add('flash-active');

        // Wait for white flash to fill screen before translating layout
        setTimeout(() => {
            currentView = 'main';
            document.body.classList.add('era-picker-open');
            const appContainer = document.getElementById('app-container');

            // Disable transition for an instant cut
            appContainer.style.transition = 'none';
            appContainer.style.transform = `translateY(-100dvh)`;

            // Force reflow
            void appContainer.offsetHeight;

            // Re-enable transition
            appContainer.style.transition = '';

            document.getElementById('nav-eras').classList.add('active');

            // Now start fading out the white flash
            setTimeout(() => {
                splitLayout.classList.remove('flash-active');
            }, 50);

            setTimeout(() => {   // Cooldown for translating = the end of the opening
                isScrolling = false;
                opening = false;
                const d = pendingDelta;
                pendingDelta = 0;
                if (d && !aboutOpen) processScroll(d);   // the round remembered during the opening
            }, 1200);
        }, ENTER_FLASH_MS); // Wait for the light flash
    }

    function scrollToHero() {
        isScrolling = true;

        playSfx('viewTransition');
        crossfadeBedsTo('hero', BED_CROSSFADE_MS);

        const hero = document.getElementById('hero');
        const splitLayout = document.querySelector('.split-layout');
        
        // 1. Prepare hero section in the background by setting it to massive light state
        // Its white overlay will fade in over 1.5s
        hero.classList.add('light-transition');
        
        // 2. Fade split layout to solid white over 1.5s
        splitLayout.classList.add('flash-out');
        
        // Wait for both to turn solid white
        setTimeout(() => {
            currentView = 'hero';
            document.body.classList.remove('era-picker-open');
            const appContainer = document.getElementById('app-container');
            
            // Snap to hero section instantly
            appContainer.style.transition = 'none';
            appContainer.style.transform = `translateY(0)`;
            
            void appContainer.offsetHeight; // Force reflow
            appContainer.style.transition = '';
            
            document.getElementById('nav-eras').classList.remove('active');
            splitLayout.classList.remove('flash-out');
            
            // Now that we are on hero section (which is white), we remove light-transition
            // This triggers the light to shrink from scale(40) to scale(1) over 2s
            // And the white overlay will fade out over 1.5s (after a 0.5s delay)
            setTimeout(() => {
                hero.classList.remove('light-transition');
                
                setTimeout(() => {
                    isScrolling = false;
                }, 2000);
            }, 50);
            
        }, 1500); // Wait 1.5s for flash to cover screen
    }

    // Desktop: Mouse Wheel (Global)
    function handleWheel(e) {
        if (aboutOpen) return; // the panel scrolls itself; the eras behind it stay put
        e.preventDefault(); // Stop default vertical page scrolling
        unlockAudio(); // first wheel is usually the page's first user gesture
        const delta = Math.sign(e.deltaY);
        const now = performance.now();
        const newRound = now - lastWheelAt > ROUND_GAP_MS;
        lastWheelAt = now;
        if (opening) {
            if (newRound && delta) pendingDelta = delta;   // only a new round, never the tail of the one that opened it
            return;
        }
        processScroll(delta);
    }

    // Navigation Click Listeners
    document.getElementById('nav-logo').addEventListener('click', (e) => {
        e.preventDefault();
        if (isScrolling || currentView === 'hero') return;

        playSfx('uiClick');

        // Reset to first slide automatically when returning to hero
        currentIndex = 0;
        updateSliderPosition();
        updateTextContent(currentIndex);

        scrollToHero();
    });

    document.getElementById('nav-eras').addEventListener('click', (e) => {
        e.preventDefault();
        if (isScrolling || currentView === 'main') return;
        playSfx('uiClick');
        scrollToMain();
    });

    // About panel: one scrolling sheet over whichever view is showing. currentView is left
    // alone, so closing it puts the visitor back exactly where they were.
    const aboutPanel = document.getElementById('about');
    const navAbout = document.getElementById('nav-about');
    const navEras = document.getElementById('nav-eras');
    const aboutCloseBtn = aboutPanel.querySelector('.about-close');
    const ABOUT_FADE_MS = 300; // = .about's opacity transition in css/index.css
    let aboutHideTimer = 0;
    let erasWasActive = false;

    function openAbout() {
        // Not mid-flash: scrollToMain/scrollToHero set the navbar's active link when they land.
        if (aboutOpen || isScrolling) return;
        aboutOpen = true;
        clearTimeout(aboutHideTimer);
        playSfx('uiClick');
        erasWasActive = navEras.classList.contains('active');
        navEras.classList.remove('active');
        navAbout.classList.add('active');
        aboutPanel.scrollTop = 0;
        aboutPanel.hidden = false;
        // two frames, so the opacity/transform transitions start from the hidden state
        requestAnimationFrame(() => requestAnimationFrame(() => aboutPanel.classList.add('is-open')));
        aboutCloseBtn.focus({ preventScroll: true });
    }

    function closeAbout() {
        if (!aboutOpen) return;
        aboutOpen = false;
        playSfx('uiClick');
        aboutPanel.classList.remove('is-open');
        navAbout.classList.remove('active');
        if (erasWasActive) navEras.classList.add('active');
        aboutHideTimer = setTimeout(() => { aboutPanel.hidden = true; }, ABOUT_FADE_MS);
        navAbout.focus({ preventScroll: true });
    }

    navAbout.addEventListener('click', (e) => {
        e.preventDefault();
        openAbout();
    });

    // The backdrop and the × both carry data-close.
    aboutPanel.addEventListener('click', (e) => {
        if (e.target.closest('[data-close]')) closeAbout();
    });

    document.addEventListener('keydown', (e) => {
        if (!aboutOpen) return;
        if (e.key === 'Escape') {
            closeAbout();
        } else if (e.key === 'Tab') {
            // keep keyboard focus inside the panel while it is open
            const focusable = [...aboutPanel.querySelectorAll('button, a[href]')];
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
    });

    // Enter Chapter: hold the navigation back briefly so its sound is actually heard —
    // leaving the page mid-play would cut it off. Same 350ms as the navbar's light flash.
    eraLink.addEventListener('click', (e) => {
        const href = eraLink.getAttribute('href');
        if (!href || href === '#') return;

        e.preventDefault();
        playSfx('enterChapter');
        setTimeout(() => { window.location.href = href; }, ENTER_CHAPTER_DELAY_MS);
    });

    // Phones/tablets: Touch Swipe. One step per swipe; a second finger (a pinch) is not a swipe.
    let startY = 0;
    const touchSensitivity = 40; // Minimum distance to register as a swipe
    const touchBlockPx = 10;     // past this it's a swipe, not a tap: keep the browser's own gestures out

    function handleTouchStart(e) {
        startY = e.touches.length === 1 ? e.touches[0].clientY : 0;
    }

    function handleTouchMove(e) {
        if (aboutOpen) return; // same as the wheel: a swipe scrolls the panel, not the eras
        if (!startY) return;
        if (e.touches.length > 1) { startY = 0; return; }

        const currentY = e.touches[0].clientY;
        const diffY = startY - currentY; // Positive = Swipe Up (Scroll Down)
        if (Math.abs(diffY) > touchBlockPx && e.cancelable) e.preventDefault();
        // A swipe during the opening is remembered like a new wheel round (one per swipe; the swipe that opened the
        // portal already reset startY, so it can't count twice).
        if (opening) {
            if (Math.abs(diffY) > touchSensitivity) { pendingDelta = Math.sign(diffY); startY = 0; }
            return;
        }
        if (isScrolling) return;

        if (Math.abs(diffY) > touchSensitivity) {
            const delta = Math.sign(diffY);
            processScroll(delta);
            startY = 0; // Reset after trigger
        }
    }

    // Phones only let sound start from a touchend (or a click), not a touchstart.
    function handleTouchEnd() {
        startY = 0;
        unlockAudio();
    }

    async function triggerUpdate() {
        isScrolling = true;
        playSfx('slideChange');
        sliderContainer.setAttribute('aria-busy', 'true');
        const animations = [];
        try {
            if (!reducedMotion.matches) {
                animations.push(portalLight.animate([
                    { transform: 'translate(-50%, -50%) scale(1)', opacity: 0.72 },
                    { transform: 'translate(-50%, -50%) scale(.92)', opacity: 0.9 },
                    { transform: 'translate(-50%, -50%) scale(1)', opacity: 0.72 }
                ], { duration: ERA_TRANSITION_MS, easing: 'ease-in-out' }));
                // One continuous soft pulse spans both sides of the object swap.
                animations.push(portalBloom.animate([
                    { transform: 'translate(-50%, -50%) scale(.85)', opacity: 0, offset: 0 },
                    { transform: 'translate(-50%, -50%) scale(1)', opacity: 0.55, offset: 0.4 },
                    { transform: 'translate(-50%, -50%) scale(1.08)', opacity: 0.4, offset: 0.65 },
                    { transform: 'translate(-50%, -50%) scale(1.15)', opacity: 0, offset: 1 }
                ], { duration: ERA_TRANSITION_MS, easing: 'ease-in-out' }));
                const outgoing = sliderTrack.querySelector('.slide.active img');
                const shrink = outgoing.animate([
                    { transform: 'scale(1)', opacity: 1, filter: 'drop-shadow(0 12px 20px #0009) blur(0px)' },
                    { transform: 'scale(.12) rotate(6deg)', opacity: 0, filter: 'drop-shadow(0 12px 20px #0009) blur(8px)' }
                ], { duration: ERA_TRANSITION_MS * 0.4, easing: 'ease-in', fill: 'forwards' });
                animations.push(shrink);
                await shrink.finished;
            }

            // Swap the title and link with the object. Text styling stays unchanged.
            updateSliderPosition();
            updateTextContent(currentIndex);

            if (!reducedMotion.matches) {
                const incoming = sliderTrack.querySelector('.slide.active img');
                const expand = incoming.animate([
                    { transform: 'scale(.15) rotate(-4deg)', opacity: 0, filter: 'drop-shadow(0 12px 20px #0009) blur(8px)' },
                    { transform: 'scale(1)', opacity: 1, filter: 'drop-shadow(0 12px 20px #0009) blur(0px)' }
                ], { duration: ERA_TRANSITION_MS * 0.6, easing: 'cubic-bezier(.1, .8, .2, 1)' });
                animations.push(expand);
                await expand.finished;
            }
        } finally {
            animations.forEach(animation => animation.cancel());
            sliderContainer.removeAttribute('aria-busy');
            isScrolling = false;
        }
    }

    // Removed transition overlays and typewriter functions per user request

    // Global Event Listeners
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', () => { startY = 0; }, { passive: true });

    // 6. Audio System
    // Starts the bed that matches the view we're actually on — landing on ?era=N opens
    // straight into the era picker, so it must be bgmEras there, not bgmHero.
    //
    // Called twice over: once at the end of initApp on the chance the browser allows
    // autoplay, and again from the first wheel/touch/click. Browsers block non-muted
    // playback until a real user gesture, but the bar is per-origin rather than absolute
    // (Chrome's Media Engagement Index lets a frequently visited site through), so the
    // load-time attempt is worth making. When it is refused the catch below leaves
    // audioUnlocked false and the gesture listeners retry, which is the old behaviour
    // exactly — a blocked autoplay costs nothing.
    //
    // NOTE FOR TESTING: on localhost the load-time attempt nearly always succeeds, because
    // we visit it constantly. That says nothing about a first-time visitor. Check that case
    // in a fresh incognito window.
    function unlockAudio() {
        if (audioUnlocked) return;
        if (isMuted()) {
            // Nothing to play while muted, but stop trying on every later gesture.
            audioUnlocked = true;
            return;
        }
        const bed = currentView === 'hero' ? audioBeds.bgmHero : audioBeds.bgmEras;
        bed.play()
            .then(() => {
                audioUnlocked = true;
                crossfadeBedsTo(currentView, 600);
            })
            .catch(() => { /* rejected — retry on the next qualifying gesture */ });
    }

    // Ramps one bed toward `target` over `ms`. `target` is an ELEMENT volume, already
    // through AudioSettings.gain() — the ramp reads `from` off el.volume, so both ends
    // are on the same scale.
    // A bed that reaches 0 is paused, not left playing silently: iOS ignores el.volume, so a
    // silent bed there would still play at full over the other one (and mute would do nothing).
    // play() resumes a paused bed mid-loop, so sliding back still doesn't restart the track.
    // The timer lives on the element so a new fade cancels the old
    // one — otherwise a fast hero/eras flip leaves two fades fighting over the volume.
    function fadeBed(el, target, ms) {
        clearInterval(el.indexFadeTimer);

        if (isMuted() || !audioUnlocked) {
            el.volume = 0;
            if (!el.paused) el.pause();
            return;
        }
        if (target > 0 && el.paused) el.play().catch(() => {});

        const stepMs = 25;
        const steps = Math.max(1, Math.round(ms / stepMs));
        const from = el.volume;
        let step = 0;
        el.indexFadeTimer = setInterval(() => {
            step++;
            el.volume = Math.max(0, Math.min(1, from + (target - from) * (step / steps)));
            if (step >= steps) {
                clearInterval(el.indexFadeTimer);
                if (target <= 0) el.pause();
            }
        }, stepMs);
    }

    // Takes the view to fade *towards* rather than reading currentView, because the
    // transitions start the crossfade while the white flash is still covering the screen —
    // currentView doesn't flip until 1.5s later, halfway through the fade.
    function crossfadeBedsTo(view, ms) {
        fadeBed(audioBeds.bgmHero, view === 'hero' ? AudioSettings.gain(AUDIO_CONFIG.beds.bgmHero.volume) : 0, ms);
        fadeBed(audioBeds.bgmEras, view === 'hero' ? 0 : AudioSettings.gain(AUDIO_CONFIG.beds.bgmEras.volume), ms);
    }

    // Plays a one-shot, restarting it if it's already playing so repeated clicks give a
    // clean repeated hit instead of stacking. maxDuration trims clips that run longer than
    // the moment needs, ramping the volume down first so the cut doesn't pop. startAt seeks
    // past a file's own lead-in so the sound lands on the same frame as the click.
    function playSfx(key) {
        const cfg = AUDIO_CONFIG.sfx[key];
        const audioEl = audioSfx[key];
        if (!cfg || !audioEl || isMuted()) return;

        // Resolved once so the start level and the tail fade below agree even if the
        // visitor mutes while the clip is still playing.
        const volume = AudioSettings.gain(cfg.volume);

        clearInterval(audioEl.indexFadeTimer);
        clearTimeout(audioEl.indexStopTimer);

        // Seeking throws if metadata isn't loaded yet. Failing silently here would put the
        // lead-in back, so fall back to a listener that applies the offset once it can.
        const from = cfg.startAt || 0;
        try {
            audioEl.currentTime = from;
        } catch (err) {
            audioEl.addEventListener('loadedmetadata', () => { audioEl.currentTime = from; }, { once: true });
        }
        audioEl.volume = volume;
        audioEl.play().catch(() => {});

        if (!cfg.maxDuration) return;

        const fadeMs = 250;
        const stepMs = 25;
        const steps = fadeMs / stepMs;
        audioEl.indexStopTimer = setTimeout(() => {
            let step = 0;
            audioEl.indexFadeTimer = setInterval(() => {
                step++;
                audioEl.volume = Math.max(0, volume * (1 - step / steps));
                if (step >= steps) {
                    clearInterval(audioEl.indexFadeTimer);
                    audioEl.pause();
                }
            }, stepMs);
        }, Math.max(0, cfg.maxDuration * 1000 - fadeMs));
    }

    // The mute button and its speaker icons live in js/audio-settings.js now — the
    // same control was duplicated verbatim in all three page scripts. This just mounts
    // it and wires the two things the shared module cannot know: that an unmute click
    // is itself this page's unlocking gesture, and which mixer to re-run on a change.
    function createAudioControls() {
        AudioSettings.mountControls(() => {
            audioUnlocked = true; // this click itself counts as the unlocking gesture
            playSfx('uiClick');
        });

        // Fires on mute and unmute, so the beds follow the click rather than waiting
        // for the next view flip.
        AudioSettings.onChange(() => {
            crossfadeBedsTo(currentView, 400);
        });
    }

    // Startup Initialization
    async function initApp() {
        // Audio mute toggle
        createAudioControls();

        // Fallback unlock: covers anyone who clicks a nav control before ever scrolling.
        // Runs after the button handlers, so a click on "mute" is already reflected.
        document.addEventListener('click', unlockAudio, { once: true });

        // Ensure we start at hero section
        document.getElementById('nav-eras').classList.remove('active');

        // Fetch Data
        try {
            const response = await fetch('assets/data/content.json');
            if (!response.ok) throw new Error("Failed to fetch content.json");
            const data = await response.json();
            erasData = data.chapters;

            initSlider();

            // Check URL for era parameter to snap back to a specific era
            const urlParams = new URLSearchParams(window.location.search);
            const targetEra = urlParams.get('era');
            if (targetEra !== null) {
                const eraIndex = parseInt(targetEra, 10);
                if (!isNaN(eraIndex) && eraIndex >= 0 && eraIndex < erasData.length) {
                    currentIndex = eraIndex;
                    updateSliderPosition();
                    updateTextContent(currentIndex);

                    // Instantly snap to main layout
                    currentView = 'main';
                    document.body.classList.add('era-picker-open');
                    document.getElementById('app-container').style.transition = 'none';
                    document.getElementById('app-container').style.transform = `translateY(-100dvh)`;
                    document.getElementById('nav-eras').classList.add('active');

                    // Re-enable transition after a short delay
                    setTimeout(() => {
                        document.getElementById('app-container').style.transition = '';
                    }, 50);
                }
            }
        } catch (error) {
            console.error('Error loading data:', error);
            // Fallback gracefully or show error UI if necessary
        }

        // Try to start the music without waiting for a gesture. Must run after the block
        // above: ?era=N is what sets currentView to 'main', and unlockAudio picks its bed
        // from that. If the browser refuses, this is a no-op and the gesture path takes over.
        unlockAudio();
    }

    initApp();
});
