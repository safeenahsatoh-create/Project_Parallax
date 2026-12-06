// Chapter 2 - populates every scene's copy from chapter2.json. Fixed labels that never
// vary (Scene 1's title, Scene 7's, Scene 10's) are plain text in chapter2.html instead.
document.addEventListener('DOMContentLoaded', async () => {
    // Before anything else (and before the first await), while nothing has been painted: moving an element
    // into its wrapper would restart its CSS entrance animation. See initChapter2Depth below.
    const depthLayers = wrapDepthLayers();

    const coin1El = document.querySelector('.layer-mayan-coin-1');
    const coin2El = document.querySelector('.layer-mayan-coin-2');
    const COIN1_REST_DEG = 26;
    const COIN2_REST_DEG = 8;

    // Once the CSS pop-in finishes, hand off to JS: fill-mode:both would otherwise
    // hold the animation's transform forever and silently win over any inline
    // style.transform we set later for the scroll-driven spin below.
    coin1El.addEventListener('animationend', (e) => {
        if (e.animationName !== 'scene1-coin-1-enter') return;
        coin1El.style.animation = 'none';
        coin1El.style.transform = `rotate(${COIN1_REST_DEG}deg)`;
    });
    coin2El.addEventListener('animationend', (e) => {
        if (e.animationName !== 'scene1-coin-2-enter') return;
        coin2El.style.animation = 'none';
        coin2El.style.transform = `rotate(${COIN2_REST_DEG}deg)`;
    });

    const glyphEls = [
        document.querySelector('.layer-glyph-1'),
        document.querySelector('.layer-glyph-2'),
        document.querySelector('.layer-glyph-3'),
        document.querySelector('.layer-glyph-4'),
    ];

    const res = await fetch('assets/data/chapter2.json');
    const data = await res.json();
    const scene = data.scenes.find(s => s.scene_id === '2.1');
    const scene22 = data.scenes.find(s => s.scene_id === '2.2');
    const scene23 = data.scenes.find(s => s.scene_id === '2.3');
    const scene24 = data.scenes.find(s => s.scene_id === '2.4');
    const scene25 = data.scenes.find(s => s.scene_id === '2.5');
    const scene28 = data.scenes.find(s => s.scene_id === '2.8');
    const scene29 = data.scenes.find(s => s.scene_id === '2.9');

    const textEl = document.querySelector('.scene2-text');
    const titleEl = document.querySelector('.scene2-title');
    const subtitleEl = document.querySelector('.scene2-subtitle');
    const bodyEl = document.querySelector('.scene2-body');

    // ✏️ Scene 3's two shaped frames (2026-11-19; before it, a gold-framed carousel). The beat puts
    // .scene3-show-2 on this box.
    const scene3FiguresEl = document.querySelector('.scene3-figures');

    const scene4TitleEl = document.querySelector('.scene4-title');
    const scene4SubtitleEl = document.querySelector('.scene4-subtitle');
    const scene4BodyEl = document.querySelector('.scene4-body');
    const scene4ScrollTextEl = document.querySelector('.scene4-scroll-text');

    const scene5SubtitleEl = document.querySelector('.scene5-subtitle');

    const scene6TextEl = document.querySelector('.scene6-text');
    const textPopupSledgeEl = document.getElementById('text-popup-sledge');

    const scene7TitleWord2El = document.querySelector('.scene7-title-word2');
    const scene7TextEl = document.querySelector('.scene7-text');

    const scene8TitleEl = document.querySelector('.scene8-title');
    const scene8TextEl = document.querySelector('.scene8-text');

    const scene9TitleEl = document.querySelector('.scene9-title');
    const scene9TextEl = document.querySelector('.scene9-text');
    const scene9ScrollTextEl = document.querySelector('.scene9-scroll-text');

    const scene10TextEl = document.querySelector('.scene10-text');

    const scene11TextEl = document.querySelector('.scene11-text');

    let scene3SlideIndex = 0; // 0 = Giza, 1 = El Castillo

    // A line break marks the end of the subtitle (it may contain spaces). Without one, try
    // the sentence-ending ". " and fall back to the first space.
    function splitSubtitleBody(text) {
        const newlineIdx = text.indexOf('\n');
        if (newlineIdx !== -1) {
            return { subtitle: text.slice(0, newlineIdx), body: text.slice(newlineIdx + 1).trim() };
        }
        const periodIdx = text.indexOf('. ');
        const idx = periodIdx !== -1 ? periodIdx + 1 : text.indexOf(' ');
        return { subtitle: text.slice(0, idx), body: text.slice(idx + 1).trim() };
    }

    function renderScene2() {
        if (!scene) return;
        titleEl.textContent = scene.title.th;
        const { subtitle, body } = splitSubtitleBody(scene.main_text.th);
        subtitleEl.textContent = subtitle;
        bodyEl.innerHTML = body.replace(/"([^"]+)"/g, '<span class="highlight">$1</span>');
    }

    // Each frame carries its own caption (2.6 Giza, 2.7 El Castillo): the Thai name, then the romanised
    // name and the date.
    function renderScene3Captions() {
        [['.scene3-fig-giza', '2.6'], ['.scene3-fig-castillo', '2.7']].forEach(([sel, id]) => {
            const fig = document.querySelector(sel);
            const s = data.scenes.find(x => x.scene_id === id);
            if (!fig || !s) return;
            fig.querySelector('.scene3-fig-title').textContent = s.title.th;
            fig.querySelector('.scene3-fig-body').textContent = [s.title.latin, s.main_text.th].filter(Boolean).join(' · ');
        });
    }

    // Real quotes from the period ("quotes" in chapter2.json), each on its page's .scene-quote. Line breaks
    // in the JSON stay line breaks (white-space: pre-line in css/chapter2.css).
    function renderQuotes() {
        (data.quotes || []).forEach((q) => {
            const fig = document.querySelector(`.scene-${q.page} .scene-quote`);
            if (!fig) return;
            fig.querySelector('.scene-quote-text').textContent = q.text.th;
            fig.querySelector('.scene-quote-by').textContent = q.source.th;
        });
    }

    function renderScene4() {
        const info = scene && scene.additional_info.find(i => i.trigger === 'อิมโฮเตป');
        if (!info) return;
        scene4TitleEl.textContent = info.title.th;
        // Not a translation -- the scene deliberately stacks the romanised spelling under
        // the Thai one, so this survives the site being Thai-only. See title.latin in
        // chapter2.json, scene 2.1. The tag on the portrait frame reads the romanised name too
        // (the user's call).
        scene4SubtitleEl.textContent = info.title.latin;
        scene4ScrollTextEl.textContent = info.title.latin;

        const fullText = info.text.th;
        const colonIdx = fullText.indexOf(': ');
        const label = fullText.slice(0, colonIdx);
        const body = fullText.slice(colonIdx + 2);
        const highlightWord = info.title.th;
        const highlightSplit = new RegExp(`(${highlightWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'g');

        // One .scene4-word span per Thai *word* (Intl.Segmenter), so the scroll-driven
        // feather (see initChapter2Paging) reveals the text right where its tip is.
        // Space-delimited chunks were too coarse: Thai chunks run long and wrap onto the
        // next line, so a whole next line could appear before the feather got there.
        // The highlighted name stays one unit (the segmenter doesn't know it and would
        // split it), and pieces glued by a word joiner (U+2060) stay in one span so the
        // joiner keeps holding them on the same line. Whitespace stays bare text.
        const segmenter = new Intl.Segmenter('th', { granularity: 'word' });
        const wrapWord = (html) => `<span class="scene4-word">${html}</span>`;
        const wordsHtml = body.split(highlightSplit).map((part) => {
            if (part === highlightWord) return wrapWord(`<span class="highlight">${part}</span>`);
            const units = [];
            for (const { segment } of segmenter.segment(part)) {
                const prev = units[units.length - 1];
                if (prev && (segment.startsWith('\u2060') || prev.endsWith('\u2060'))) {
                    units[units.length - 1] = prev + segment;
                } else {
                    units.push(segment);
                }
            }
            return units.map((u) => (/\S/.test(u) ? wrapWord(u) : u)).join('');
        }).join('');
        scene4BodyEl.innerHTML = `<strong>${label}</strong> ${wordsHtml}`;
    }

    function renderScene5() {
        if (!scene22) return;
        const text = scene22.main_text.th;
        const qIdx = text.indexOf('?');
        scene5SubtitleEl.textContent = qIdx !== -1 ? text.slice(0, qIdx + 1) : text;
    }

    function renderScene6() {
        if (!scene22) return;
        const text = scene22.main_text.th;
        const qIdx = text.indexOf('?');
        scene6TextEl.textContent = qIdx !== -1 ? text.slice(qIdx + 1).trim() : text;

        const sledgeInfo = scene22.additional_info.find((i) => i.trigger === 'คนงานลากหิน');
        if (sledgeInfo) textPopupSledgeEl.textContent = sledgeInfo.text.th;
    }

    function renderScene7() {
        if (!scene23) return;
        // Each space-delimited chunk is wrapped as its own .scene7-word span so
        // applyScene7TextReveal (see initChapter2Paging) has a unit to fade in per
        // visual line, same approach as .scene4-word.
        scene7TextEl.innerHTML = scene23.main_text.th.split(' ').map((word) => {
            const highlighted = word.replace(/"([^"]+)"/g, '<span class="highlight">$1</span>');
            return `<span class="scene7-word">${highlighted}</span>`;
        }).join(' ');
    }

    function renderScene8() {
        if (!scene28) return;
        scene8TitleEl.textContent = scene28.title.th;
        scene8TextEl.innerHTML = scene28.main_text.th.replace(/"([^"]+)"/g, '<span class="highlight">$1</span>');
    }

    function renderScene9() {
        if (!scene29) return;
        if (scene9TitleEl) scene9TitleEl.textContent = scene29.title.th;
        if (scene9TextEl) {
            scene9TextEl.innerHTML = scene29.main_text.th
                .replace(/\"([^\"]+)\"/g, '<span class="highlight">$1</span>')
                .replace(/\n/g, '<br>');
        }

        const scrollInfo = scene29.additional_info.find(i => i.trigger === 'stone_inscription');
        if (scrollInfo && scene9ScrollTextEl) {
            // ✏️ Scene 9's chisel (2026-11-22) cuts the label one letter at a time, so each letter gets its own
            // box -- by grapheme, which keeps a Thai vowel or tone mark with its consonant.
            const text = scrollInfo.text.th;
            const letters = window.Intl && Intl.Segmenter
                ? Array.from(new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(text), (s) => s.segment)
                : Array.from(text);
            scene9ScrollTextEl.replaceChildren(...letters.map((letter) => {
                const span = document.createElement('span');
                span.className = 'scene9-glyph';
                span.textContent = letter;
                return span;
            }));
        }
    }

    function renderScene10() {
        if (!scene24) return;
        const papyrusInfo = scene24.additional_info.find(i => i.trigger === 'ม้วนกระดาษปาปิรุส');
        if (papyrusInfo) scene10TextEl.textContent = papyrusInfo.text.th;
    }

    function renderScene11() {
        if (!scene25) return;
        scene11TextEl.textContent = scene25.main_text.th;
    }

    // Scene 1's title needs nothing here -- it is plain text in chapter2.html.
    renderScene2();
    renderScene3Captions();
    renderQuotes();
    renderScene4();
    renderScene5();
    renderScene6();
    renderScene7();
    renderScene8();
    renderScene9();
    renderScene10();
    renderScene11();

    // ===== CHAPTER 2 AUDIO -- START (marker used by the Node test harness) =====

    // Drop each file into assets/audio/chapter2/ and paste its name here. Keep the
    // original download name: the author handle baked into it is what the credits list
    // in that folder's README.txt is built from. An empty string means "not supplied
    // yet" -- the entry is skipped entirely, so no element is built and no 404 is
    // requested, which keeps the chapter fully playable while the library is still
    // being assembled.
    const AUDIO_DIR = 'assets/audio/chapter2/';
    const AUDIO_FILES = {
        // Music beds
        mWonder: 'freesound_community-mystical-music-54294.mp3',            // Scenes 1-3
        mEgypt: 'universfield-dramatic-flute-for-documentaries-165986.mp3', // Scenes 4-6
        mChaos: 'starostin-documentary-sad-sorrowful-music-479773.mp3',     // Scene 7
        // ---- TEMPORARY STAND-INS -- replace with real files, do not ship as-is ----
        // Scene 10 had no bed at all, which read as "Scene 10 is too loud": its cue was
        // playing with nothing under it. Pointing the empty slot at a file already here
        // fills the gap without touching a single range, so the designed crossovers stay
        // exactly as planned and swapping in the real file later is a one-line change.
        // Stretching the neighbouring beds' ranges instead would have overlapped the slots
        // these belong to, putting two ambience beds on a rest scene the moment the real
        // files arrived.
        mLaw: 'freesound_community-mystical-music-54294.mp3', // STAND-IN (mWonder's file)
        mCollapse: 'maciejm1992-your-adventure-has-come-to-an-end-477982.mp3', // Scene 11
        // Ambience beds
        aDesert: '',      // open desert wind -- Scenes 2-6
        // Was a stand-in on aHall's file, and has been emptied for exactly the reason
        // aPaper below was never filled with it. Pointing both slots at the same pad
        // meant one unbroken drone from Scene 6 through Scene 10, and worse, the
        // 6.50-6.90 handover crossfaded the pad with ITSELF -- two elements, one file,
        // at different playback positions -- which is not a scene change, it is the same
        // sound not stopping. Leaving it empty lets the pad belong to Scenes 8-9, and
        // drops Scene 7 to the level the rest of the chapter rests at. Fill this in when
        // a real crowd ambience is sourced; no range needs to move when it lands.
        aCrowd: '',       // market / crowd ambience -- Scenes 6-7
        aHall: 'idoberg-ambient-pads-loop-296968.mp3',                      // Scenes 8-9
        // ---- end temporary stand-ins ----
        // Deliberately left empty even though a stand-in was available. That file is a
        // dense pad -- median level -3dB, essentially no dynamics -- so it carries far more
        // energy than the sparse parchment texture this slot is for, and reads as loud at
        // any volume that is still audible. Borrowing it here also meant the same pad ran
        // unbroken from Scene 7 through Scene 10. Leaving it silent makes Scene 10 the
        // quiet beat it is meant to be, and the pad stopping is itself the sound of things
        // settling. Fill this in when a real parchment ambience is sourced.
        aPaper: '',       // parchment rustle -- Scene 10
        aRuin: 'universfield-apocalypse-153277.mp3',                        // Scene 11
        // Scene cues
        scrollUnfurl: 'lenspulse-foley-paper-handling-amp-page-turning-sfx-584919.mp3',
        stoneDrag: '',    // heavy stone dragged over sand -- Scene 6
        chisel: '',       // chisel / hammer on stone -- Scene 8
        lowGong: '',      // low ceremonial gong or horn -- Scene 9
        // Emptied deliberately, not "not sourced yet". good_b_music-grand-final-
        // orchestral-tutti was here and has been rejected by ear: the slot always wanted
        // a deep collapse rumble (see README's SOURCING GUIDE) and an orchestral tutti is
        // a different thing -- a triumphant finale on the scene where the empires fall.
        // README had it flagged as a known compromise from the day it landed. The file
        // (good_b_music-grand-final-orchestral-tutti-9927.mp3) was parked in candidates/
        // for a while and has since been deleted. assets/audio/ is not tracked by git,
        // so that filename is the only surviving record of which file this was.
        collapse: '',     // building-collapse rumble / deep boom -- Scene 11
        // Click sounds
        sledgeClick: 'dragon-studio-button-press-382713.mp3',
        slideChange: 'dragon-studio-simple-whoosh-382724.mp3',
        // Motion sounds. Short seamless loops (3-15s is plenty -- they only ever play in
        // 1-3 second bursts, so loop repetition is never heard). These four files cover
        // six set-pieces between them; see AUDIO_CONFIG.motion below for the sharing.
        coinSpin: 'universfield-spinning-coin-on-table-352448.mp3',
        glyphRoll: '',    // stone discs rolling -- Scene 2's glyph drag
        sphinxGrind: '',  // heavy stone sliding -- the sphinx and pharaoh figures
        featherWrite: '', // quill on parchment -- Scene 4's trace, Scene 7's text reveal
    };

    // The mute button's own click sound deliberately points at Chapter 1's copy rather
    // than duplicating a 33 KB file and a second licensing entry for the same sound.
    const UI_CLICK_SRC = 'assets/audio/chapter1/universfield-mouse-click-351398.mp3';

    function audioSrc(key) {
        return AUDIO_FILES[key] ? AUDIO_DIR + AUDIO_FILES[key] : '';
    }

    // Positions below are on a *scene* scale, not Chapter 1's scroll scale: 0 is Scene 1
    // at rest, 10 is Scene 11 at rest, and fractional values are the continuous
    // wheel-driven drags in between (see readScenePos). Crossovers sit mid-drag rather
    // than on a rest point, so the sound changes together with the picture.
    // See assets/audio/chapter2/README.txt for the full mapping and attribution notes.
    const AUDIO_CONFIG = {
        // Looping beds. `in` omitted = already at full volume at position 0. `out`
        // omitted = never fades out. A bed's volume is the max across its ranges.
        layers: [
            {
                // ✏️ 2026-12-05: every bed file in this chapter is now a seamless loop (its
                // silent head and faded tail cut off, the tail crossfaded into the head; see
                // README.txt), so no bed needs startAt/loopEnd any more and all loop natively.
                id: 'mWonder',
                src: audioSrc('mWonder'),
                volume: 0.40,
                ranges: [{ out: [2.40, 2.95] }]
            },
            {
                id: 'mEgypt',
                src: audioSrc('mEgypt'),
                volume: 0.38,
                ranges: [{ in: [2.40, 2.95], out: [5.40, 5.90] }]
            },
            {
                id: 'mChaos',
                src: audioSrc('mChaos'),
                volume: 0.40,
                ranges: [{ in: [5.40, 5.90], out: [6.40, 6.90] }]
            },
            {
                // The fade-out starts before Scene 10, so the music is already coming down
                // by the time that scene lands. It used to be [9.05, 9.60], which sits
                // entirely inside the one boundary the position JUMPS across -- so it
                // never actually faded at all and Scene 10 inherited the full 0.36 of the
                // law scenes. That made the chapter's calmest scene louder than Scenes
                // 1-6, the opposite of the intent, and is what read as the background
                // being too loud on the way in.
                //
                // The start then moved 8.40 -> 8.80, which is a correction of that fix
                // rather than a reversal of it. At 8.40 this bed was down to 0.19 when
                // Scene 10 landed, and since aPaper has no file and Scene 10 has no cue
                // and no motion sound, 0.19 of a tapering stand-in was the ENTIRE scene:
                // -14.3 dB, 7 dB under every other rest point, on a scene the reader can
                // sit on indefinitely. It was not quiet, it was inaudible. At 8.80 the bed
                // settles to 0.28 instead, which still puts Scene 10 nearly 4 dB below
                // Scenes 8-9 and makes it the quietest scene in the chapter -- the intent
                // -- without it dropping out from under the reader. Raise this again if
                // aPaper is ever filled: the two together should land near -11 dB.
                id: 'mLaw',
                src: audioSrc('mLaw'),
                volume: 0.36,
                ranges: [{ in: [6.40, 6.90], out: [8.80, 9.70] }]
            },
            {
                // Scenes 10 and 11 are the one boundary that really is a jump, so this
                // pair of ranges spans positions the track never occupies continuously.
                // Both targets flip at once and the rate limiter in updateAudio renders
                // the crossfade -- see AUDIO_FADE_MS.
                id: 'mCollapse',
                src: audioSrc('mCollapse'),
                volume: 0.42,
                ranges: [{ in: [9.05, 9.60] }]
            },
            {
                id: 'aDesert',
                src: audioSrc('aDesert'),
                volume: 0.26,
                ranges: [{ in: [0.50, 1.20], out: [5.50, 6.00] }]
            },
            {
                id: 'aCrowd',
                src: audioSrc('aCrowd'),
                volume: 0.28,
                ranges: [{ in: [5.50, 6.00], out: [6.50, 6.90] }]
            },
            {
                // Fades out over exactly aPaper's fade-in window below, so the handover
                // completes during the Scene 9 -> 10 drag. Running it to 9.05 (to line up
                // with the music crossover) instead left both ambience beds audible while
                // resting on Scene 10.
                // The window ends AT the arrival rather than 0.1 before it, so the ambience
                // is still moving as Scene 10 lands. Finishing early left the last stretch
                // of the drag completely flat, which is part of why the cue then felt like
                // it came out of nowhere.
                id: 'aHall',
                src: audioSrc('aHall'),
                volume: 0.24,
                ranges: [{ in: [6.50, 6.90], out: [8.50, 9.00] }]
            },
            {
                // Mirrors aHall's fade-out exactly, so the two cross cleanly and the pair
                // is still rising right up to the moment Scene 10 arrives. 0.14 keeps it
                // clearly under the tapering mLaw above rather than level with it -- this
                // is texture under the papyrus, not the voice of the scene.
                id: 'aPaper',
                src: audioSrc('aPaper'),
                volume: 0.14,
                ranges: [{ in: [8.50, 9.00], out: [9.05, 9.50] }]
            },
            {
                id: 'aRuin',
                src: audioSrc('aRuin'),
                volume: 0.26,
                ranges: [{ in: [9.05, 9.60] }]
            }
        ],
        // One-shots fired once when moving forward past `at`, re-armed on going back.
        // maxDuration (seconds) trims files that are longer than the moment needs.
        cues: [
            // The paper file is a foley PACK, not one sound: three separate takes at
            // 0.00-0.46s, 2.72-3.50s and 5.00-5.95s, with the noise floor between them.
            // An earlier window of 0.22s + 4s straddled takes 1 and 2, so Scene 4 played
            // two paper sounds back to back. The window now sits wholly inside take 3, the
            // loudest, since unfurling the scroll is the bigger moment. Take 2 fed Scene
            // 10's cue until that was removed (see below) and is now unused. ✏️ Take 1 is
            // Scene 9's papyrus floating in (sfx.paperFloat, 2026-11-22).
            { id: 'scrollUnfurl', src: audioSrc('scrollUnfurl'), volume: 0.40, at: 3.00, startAt: 5.00, maxDuration: 1.0 },
            { id: 'stoneDrag', src: audioSrc('stoneDrag'), volume: 0.42, at: 5.00, maxDuration: 6 },
            { id: 'chisel', src: audioSrc('chisel'), volume: 0.40, at: 7.00, maxDuration: 5 },
            { id: 'lowGong', src: audioSrc('lowGong'), volume: 0.38, at: 8.00, maxDuration: 7 },
            // Scene 10 has NO entry cue any more. It used to carry `paperUnroll` -- a
            // second element on scrollUnfurl's file (take 2's tail, at 9.00) -- and it read
            // as too loud through several rounds of tuning: retimed past the take's
            // transient, trimmed to 0.55s, faded in, dropped to 0.36. It kept announcing
            // itself because Scene 10 is the chapter's calmest beat and, with aPaper
            // deliberately empty, the only thing under it is the tapering mLaw. Removed
            // rather than lowered again: at a level quiet enough to belong there it would
            // not have been audible anyway. Scene 10's sound is now the mLaw -> mCollapse
            // handover alone. If a real parchment ambience is ever sourced for aPaper,
            // reconsider a cue on top of it -- not before.
            // No startAt: the 552ms it used to carry was measured off the rejected
            // orchestral-tutti file and belongs to that file, not this slot -- re-measure
            // when a real rumble lands. maxDuration is the slot's own intent (Scene 11 is
            // the short closing scene) and stays.
            { id: 'collapse', src: audioSrc('collapse'), volume: 0.45, at: 10.00, maxDuration: 8 }
        ],
        // startAt (seconds) skips lead-in silence baked into a file so a click sound
        // lands on the same frame as the click. The two Chapter 2 sounds have no value
        // yet because their files do not exist -- see README.txt for how to measure one.
        sfx: {
            // Both measured at 60ms of lead-in -- just over the ~50ms where a click starts
            // reading as a delayed reaction, so both get the offset.
            sledgeClick: { src: audioSrc('sledgeClick'), volume: 0.50, startAt: 0.04, maxDuration: 1.2 },
            slideChange: { src: audioSrc('slideChange'), volume: 0.30, startAt: 0.04, maxDuration: 1.0 },
            // Measured off this file's MP3 side-info gain envelope: silence through
            // 24ms, low-level room tone to ~96ms, transient at 120ms. Starting at 100ms
            // puts the click on the same frame as the press without clipping its attack.
            uiClick: { src: UI_CLICK_SRC, volume: 0.35, startAt: 0.10 },
            // ✏️ Scene 9's papyrus floating in as the page leaves (2026-11-22): take 1 of the
            // paper foley pack (0.00-0.46s, see the cues above), so it stops before take 2.
            paperFloat: { src: audioSrc('scrollUnfurl'), volume: 0.55, maxDuration: 0.7 }
        },
        // Loops for the big scroll-driven set-pieces. These cannot be layers: during all
        // three the track does not move at all (applyScene2GlyphTransform holds translateY
        // at exactly -100vh for the first 70% of its drag), so readScenePos is blind to
        // them and they need their own hooks -- see setMotion below.
        //
        // `span` is the gesture's own px threshold. Converting the 0..1 progress back into
        // px means one wheel tick contributes the same energy in every gesture, so a single
        // gain constant works for all three despite thresholds from 1000 to 4500.
        // `warmAt` is the scene position to start downloading at, fed to the same
        // AUDIO_PRELOAD_LEAD logic the beds use.
        // Six set-pieces, four files. Entries sharing a file still get their own id and
        // their own element -- sphinxGrind serves two of them: they fire on different
        // gestures with different spans and levels, so they cannot share playback state. The
        // pharaoh and sphinx figures are all heavy stone statues sliding, which is why so few
        // files cover so much. (Scene 8's sphinxes, the third user of sphinxGrind, and Scene 10's
        // calendar discs, which shared glyphRoll's file as discFlow, were taken off the page on
        // 2026-11-22.)
        motion: {
            // coinSpin / featherWrite spans equal their scrubs' spans in initChapter2Paging (halved 2026-11-23)
            coinSpin: { src: audioSrc('coinSpin'), volume: 0.28, span: 225, warmAt: 0.0 },
            glyphRoll: { src: audioSrc('glyphRoll'), volume: 0.34, span: 4500, warmAt: 1.0 },
            featherWrite: { src: audioSrc('featherWrite'), volume: 0.22, span: 1200, warmAt: 3.0 },
            sphinxEnter: { src: audioSrc('sphinxGrind'), volume: 0.26, span: 900, warmAt: 3.0 },
            pharaohEnter: { src: audioSrc('sphinxGrind'), volume: 0.24, span: 900, warmAt: 4.0 },
            // Quietest thing in the chapter on purpose: text arriving should be felt more
            // than heard, and it plays under mChaos at 0.40.
            textReveal: { src: audioSrc('featherWrite'), volume: 0.14, span: 2400, warmAt: 6.0 }
        }
    };

    const AUDIO_FADE_MS = 700;      // equals SCENE_TRANSITION_MS, so a jump-driven
                                    // crossfade lands with the CSS track transition
    const AUDIO_PRELOAD_LEAD = 1.5; // scenes of lead time before a bed/cue is needed
    // How far back past `at` a cue must go before it can fire again. 0.15 was far too
    // twitchy: every cue sits at a scene rest position reached by a 1200px drag, so 0.15
    // scene units is about 180px -- under two wheel notches. Nudging back and scrolling
    // forward again re-fired the cue, which read as the sound repeating itself. At 0.6 a
    // re-arm means travelling most of the way back to the previous scene, which is what
    // revisiting actually is; checked against every cue so a genuine return still re-arms.
    const AUDIO_CUE_REARM = 0.6;
    const AUDIO_IDLE_MS = 900;      // rAF keeps running this long after the last input

    // Motion-sound tuning. Level follows how fast a set-piece is being dragged, not where
    // it has got to, so a rolling-stone sound falls silent the moment scrolling stops even
    // though the stone is still mid-screen.
    const MOTION_DECAY = 0.85;     // energy retained per 16ms frame
    const MOTION_FULL_PX = 420;    // accumulated px of movement that counts as full level
    // Energy is capped at the saturation point. Without this a sustained drag banks far
    // more than it can use (a steady scroll settles near 900), and the exponential tail
    // then takes about a second to decay back to inaudible -- long after the thing on
    // screen stopped moving. Capped, silence lands ~450ms after the last tick.
    const MOTION_MAX_ENERGY = MOTION_FULL_PX;
    // Two guards against programmatic resets -- applyScene5PharaohSlide(0) when leaving
    // a scene -- being mistaken for real dragging
    // and firing a blip when nothing on screen moved. Clamping such a jump instead of
    // dropping it was tried first and was not enough; it still made a sound.
    //
    // The fractional rule is the one that actually characterises a reset: a reset always
    // jumps the WHOLE gesture, and real input never covers 90% of one in a single event.
    // It is what catches the 900px and 1000px resets, which sit under the absolute cap.
    //
    // The absolute cap is only a backstop for a wild delta, and is deliberately well clear
    // of real input: a hard trackpad flick legitimately produces a deltaY around 1000, and
    // on the 4500px glyph drag that is a perfectly valid 22% of the gesture. An earlier
    // 600px cap discarded exactly that, so the rolling sound dropped out whenever the user
    // scrolled hard -- the opposite of what these sounds are for.
    const MOTION_MAX_PX = 1500;
    const MOTION_RESET_T = 0.9;
    // Motion levels ramp far faster than beds. AUDIO_FADE_MS is sized for a scene
    // crossfade; reusing it here would fight the energy decay above and leave a
    // rolling-stone sound audible for a second after the stone stopped. The decay is
    // what shapes the tail -- this is only here to stop per-frame jitter.
    const MOTION_RAMP_MS = 150;

    // Entries with no file supplied yet are dropped here rather than at every use site.
    const audioLayerDefs = AUDIO_CONFIG.layers.filter(l => l.src);
    const audioCueDefs = AUDIO_CONFIG.cues.filter(c => c.src);
    const audioMotionDefs = Object.keys(AUDIO_CONFIG.motion)
        .filter(k => AUDIO_CONFIG.motion[k].src)
        .map(k => Object.assign({ id: k }, AUDIO_CONFIG.motion[k]));

    const audioTrackEl = document.querySelector('.chapter2-track');

    // A bed whose file opens with silence or a fade-in cannot just use el.loop: the browser
    // always restarts a loop at 0, so that lead-in comes back on every single cycle -- one
    // sourced track is silent for its first 2.7 seconds, which would be a hole in the sound
    // once a minute forever. Driving the loop by hand lets the bed cycle over a trimmed
    // window instead. `startAt` is where each cycle begins, `loopEnd` where it restarts
    // (used to cut a tail that fades out, which would otherwise dip at the seam).
    //
    // Trimming here rather than in an audio editor is deliberate and matches how cues are
    // handled -- the source files stay exactly as downloaded, so the credits still line up
    // with what was actually obtained.
    function attachLoopWindow(el, startAt, loopEnd) {
        const from = startAt || 0;
        const rewind = () => {
            try { el.currentTime = from; } catch (err) { /* metadata not in yet */ }
            if (el.paused) el.play().catch(() => {});
        };
        // `ended` covers the untrimmed tail; the timeupdate watch covers an early loopEnd.
        el.addEventListener('ended', rewind);
        if (loopEnd) {
            el.addEventListener('timeupdate', () => {
                if (el.currentTime >= loopEnd) rewind();
            });
        }
    }

    const audioLayers = {};
    const layerVolumes = {}; // volume actually applied to the element right now
    const layerTargets = {}; // volume the current scene position is asking for
    audioLayerDefs.forEach(layer => {
        const el = new Audio(layer.src);
        const trimmed = layer.startAt || layer.loopEnd;
        el.loop = !trimmed;
        if (trimmed) attachLoopWindow(el, layer.startAt, layer.loopEnd);
        el.volume = 0;
        // Beds with no fade-in on their first range are audible immediately, so preload
        // those. Everything else is fetched by warmAudio shortly before it is needed.
        el.preload = layer.ranges[0].in ? 'none' : 'auto';
        audioLayers[layer.id] = el;
        layerVolumes[layer.id] = 0;
        layerTargets[layer.id] = 0;
    });

    const audioCues = {};
    audioCueDefs.forEach(cue => {
        const el = new Audio(cue.src);
        el.preload = 'none';
        audioCues[cue.id] = el;
    });

    const audioSfx = {};
    Object.keys(AUDIO_CONFIG.sfx).forEach(key => {
        const cfg = AUDIO_CONFIG.sfx[key];
        if (!cfg.src) return;
        const el = new Audio(cfg.src);
        el.preload = 'auto'; // all small enough to fetch up front
        audioSfx[key] = el;
    });

    const audioMotion = {};
    const motionState = {}; // per set-piece: accumulated movement energy + last progress
    audioMotionDefs.forEach(def => {
        const el = new Audio(def.src);
        el.loop = true;
        el.volume = 0;
        el.preload = 'none';
        audioMotion[def.id] = el;
        motionState[def.id] = { energy: 0, lastT: 0, level: 0 };
    });

    const firedCues = new Set();
    const warmedAudio = new Set();

    // Mute lives in js/audio-settings.js, shared with the index page
    // and Chapter 1, so a visitor who muted before arriving here stays muted.
    const isMuted = () => AudioSettings.muted;
    let audioUnlocked = false; // set true once a real user gesture has let audio start

    function mapRange(value, inMin, inMax, outMin, outMax) {
        const clamped = Math.max(inMin, Math.min(value, inMax));
        return outMin + (outMax - outMin) * ((clamped - inMin) / (inMax - inMin));
    }

    // Chapter 2 has no scrollY to read: the track is paged and body overflow is hidden.
    // What it does have is nine applySceneNExit() functions plus goToScene(), all of
    // which write .chapter2-track's inline transform in exactly this shape, and nothing
    // else writes it. translateY in vh / 100 therefore *is* the continuous scene
    // position -- 0 at Scene 1, 10 at Scene 11, fractional mid-drag. Reading the inline
    // style rather than getComputedStyle is deliberate: it costs no style recalc, and
    // the one boundary that really jumps (Scene 10 -> 11) is absorbed by the volume
    // rate limiter instead. An empty string (page load) parses to 0, which is Scene 1.
    const AUDIO_POS_RE = /translateY\(-?([\d.]+)d?vh\)/;

    function readScenePos() {
        if (!audioTrackEl) return 0;
        const m = AUDIO_POS_RE.exec(audioTrackEl.style.transform);
        return m ? parseFloat(m[1]) / 100 : 0;
    }

    // Browsers block non-muted playback until a real user gesture, so audio cannot start
    // on page load. Called from the module's own gesture listeners (see
    // initChapter2Audio), which are separate from handleWheel so the navigation state
    // machine stays untouched.
    function unlockAudio() {
        if (audioUnlocked) return;
        if (isMuted()) {
            // Nothing to play while muted, but stop trying on every later gesture.
            audioUnlocked = true;
            return;
        }
        const openingLayers = audioLayerDefs.filter(l => !l.ranges[0].in);
        Promise.all(openingLayers.map(l => audioLayers[l.id].play()))
            .then(() => {
                audioUnlocked = true;
                kickAudioLoop();
            })
            .catch(() => { /* rejected -- retry on the next qualifying gesture */ });
    }

    // Plays a one-shot, restarting it if already playing so repeated clicks give a clean
    // repeated hit instead of stacking. maxDuration trims clips that run longer than the
    // moment needs, ramping the volume down first so the cut does not pop. startAt seeks
    // past a file's own lead-in so the sound is audible on the same frame as the click.
    function playOneShot(audioEl, rawVolume, maxDuration, startAt, fadeIn) {
        if (isMuted() || !audioEl) return;

        // Resolved once so the rise, the plateau and the tail fade all agree even if the
        // visitor mutes while the clip is still playing.
        const volume = AudioSettings.gain(rawVolume);

        clearInterval(audioEl.chapter2FadeTimer);
        clearInterval(audioEl.chapter2RiseTimer);
        clearTimeout(audioEl.chapter2StopTimer);

        // Seeking throws if metadata is not loaded yet. Failing silently here would put
        // the lead-in back, so fall back to a listener that applies it once it can.
        const from = startAt || 0;
        try {
            audioEl.currentTime = from;
        } catch (err) {
            audioEl.addEventListener('loadedmetadata', () => { audioEl.currentTime = from; }, { once: true });
        }
        const stepMs = 25;

        // fadeIn (seconds) swells a cue in instead of stepping to full on the frame it
        // fires. A one-shot landing at full volume is right for a hit -- a chisel, a
        // collapse -- but wrong where the moment is meant to arrive gently, and on a flat
        // bed it reads as the sound being too loud even when its level is modest.
        if (fadeIn) {
            audioEl.volume = 0;
            const riseSteps = Math.max(1, Math.round(fadeIn * 1000 / stepMs));
            let riseStep = 0;
            audioEl.chapter2RiseTimer = setInterval(() => {
                riseStep++;
                audioEl.volume = Math.min(volume, volume * (riseStep / riseSteps));
                if (riseStep >= riseSteps) clearInterval(audioEl.chapter2RiseTimer);
            }, stepMs);
        } else {
            audioEl.volume = volume;
        }
        audioEl.play().catch(() => {});

        if (!maxDuration) return;

        const fadeMs = 250;
        const steps = fadeMs / stepMs;
        audioEl.chapter2StopTimer = setTimeout(() => {
            // Stop any still-running rise, or the two ramps fight over the same property.
            clearInterval(audioEl.chapter2RiseTimer);
            const from = audioEl.volume; // may be mid-rise, so ramp down from where it got to
            let step = 0;
            audioEl.chapter2FadeTimer = setInterval(() => {
                step++;
                audioEl.volume = Math.max(0, from * (1 - step / steps));
                if (step >= steps) {
                    clearInterval(audioEl.chapter2FadeTimer);
                    audioEl.pause();
                }
            }, stepMs);
        }, Math.max(0, maxDuration * 1000 - fadeMs));
    }

    // Plays a click sound by its AUDIO_CONFIG.sfx key.
    function playSfx(key) {
        const cfg = AUDIO_CONFIG.sfx[key];
        if (!cfg || !cfg.src) return;
        playOneShot(audioSfx[key], cfg.volume, cfg.maxDuration, cfg.startAt, cfg.fadeIn);
    }

    // Starts downloading a file shortly before it is needed. Skips anything already set
    // to preload: load() resets a playing element, which would cut off the opening bed
    // the moment updateAudio() first runs.
    function warmAudio(id, audioEl) {
        if (warmedAudio.has(id) || audioEl.preload !== 'none') return;
        warmedAudio.add(id);
        audioEl.preload = 'auto';
        audioEl.load();
    }

    // Sets every bed's volume for the current scene position and fires any cues that
    // have been passed. Beds that fade to 0 keep playing silently rather than pausing,
    // so coming back into range resumes mid-loop without a restart artifact.
    function updateAudio(pos, dtMs) {
        if (isMuted() || !audioUnlocked) {
            audioLayerDefs.forEach(layer => {
                layerVolumes[layer.id] = 0;
                layerTargets[layer.id] = 0;
                audioLayers[layer.id].volume = 0; // muting is instant, never ramped
            });
            audioMotionDefs.forEach(def => {
                const st = motionState[def.id];
                st.energy = 0; // dump accumulated movement, so unmuting mid-drag is silent
                st.level = 0;
                const el = audioMotion[def.id];
                el.volume = 0;
                if (!el.paused) el.pause();
            });
            // Keep the cue list in sync while silent, so unmuting part-way through the
            // chapter does not fire every already-passed cue at once.
            audioCueDefs.forEach(cue => {
                if (pos >= cue.at) firedCues.add(cue.id);
                else if (pos < cue.at - AUDIO_CUE_REARM) firedCues.delete(cue.id);
            });
            return;
        }

        audioLayerDefs.forEach(layer => {
            const el = audioLayers[layer.id];

            // A bed can be active over several windows; the loudest one wins.
            let target = 0;
            layer.ranges.forEach(range => {
                let rangeVolume = layer.volume;
                if (range.in) {
                    rangeVolume = Math.min(rangeVolume, mapRange(pos, range.in[0], range.in[1], 0, layer.volume));
                }
                if (range.out) {
                    rangeVolume = Math.min(rangeVolume, mapRange(pos, range.out[0], range.out[1], layer.volume, 0));
                }
                target = Math.max(target, rangeVolume);
            });
            layerTargets[layer.id] = target;

            const startsAt = layer.ranges[0].in ? layer.ranges[0].in[0] : 0;
            if (pos >= startsAt - AUDIO_PRELOAD_LEAD) warmAudio(layer.id, el);

            // Rate-limited instead of assigned outright. On a drag boundary `target`
            // moves gradually and this cap barely binds, so the sound tracks the scroll
            // 1:1; on the Scene 10 -> 11 jump `target` flips in one frame and the cap
            // spreads it over AUDIO_FADE_MS, matching the CSS track transition.
            const current = layerVolumes[layer.id];
            const maxStep = layer.volume * (dtMs / AUDIO_FADE_MS);
            const next = current + Math.max(-maxStep, Math.min(maxStep, target - current));
            layerVolumes[layer.id] = next;
            el.volume = AudioSettings.gain(next);

            if (next > 0.0005 && el.paused) {
                // First play of a trimmed bed has to enter its window too, not just the
                // loops after it -- otherwise the very first pass replays the lead-in that
                // attachLoopWindow exists to skip.
                if (layer.startAt && el.currentTime < layer.startAt) {
                    try {
                        el.currentTime = layer.startAt;
                    } catch (err) {
                        el.addEventListener('loadedmetadata', () => { el.currentTime = layer.startAt; }, { once: true });
                    }
                }
                el.play().catch(() => {});
            }
        });

        audioCueDefs.forEach(cue => {
            const el = audioCues[cue.id];
            if (pos >= cue.at - AUDIO_PRELOAD_LEAD) warmAudio(cue.id, el);

            if (pos >= cue.at && !firedCues.has(cue.id)) {
                firedCues.add(cue.id);
                playOneShot(el, cue.volume, cue.maxDuration, cue.startAt, cue.fadeIn);
            } else if (pos < cue.at - AUDIO_CUE_REARM) {
                // Re-arm once the user has gone back clear of the trigger point.
                firedCues.delete(cue.id);
            }
        });

        audioMotionDefs.forEach(def => {
            const el = audioMotion[def.id];
            const st = motionState[def.id];
            if (pos >= def.warmAt - AUDIO_PRELOAD_LEAD) warmAudio(def.id, el);

            // Energy is only ever added by setMotion; here it just drains. With no further
            // movement this reaches silence in about 250ms, which is what makes the sound
            // stop when the user stops scrolling rather than when the gesture completes.
            st.energy *= Math.pow(MOTION_DECAY, dtMs / 16);
            const target = Math.min(1, st.energy / MOTION_FULL_PX) * def.volume;

            const maxStep = def.volume * (dtMs / MOTION_RAMP_MS);
            st.level += Math.max(-maxStep, Math.min(maxStep, target - st.level));
            // Snap relative to this sound's own peak: an exponential tail never quite
            // reaches zero, and 1% of peak is already far below audible under a bed.
            if (st.level < def.volume * 0.01) st.level = 0;
            el.volume = AudioSettings.gain(st.level);

            // Unlike a bed, a motion sound is idle most of the time, so it is paused when
            // silent rather than left looping under a zero volume.
            if (st.level > 0 && el.paused) el.play().catch(() => {});
            else if (st.level === 0 && !el.paused) el.pause();
        });
    }

    // Called from the three set-piece apply* functions with that gesture's own 0..1
    // progress. It records movement, not position: the rAF loop above turns accumulated
    // movement into level and drains it when the movement stops.
    function setMotion(id, t) {
        const st = motionState[id];
        const def = AUDIO_CONFIG.motion[id];
        if (!st || !def || !def.src) return;

        // Converted back into px via span, so one wheel tick weighs the same in every
        // gesture regardless of whether its threshold is 450px or 4500px.
        const stepT = Math.abs(t - st.lastT);
        const stepPx = stepT * def.span;
        st.lastT = t; // tracked even while muted, so unmuting mid-drag sees a small delta
        if (isMuted() || !audioUnlocked) return;
        if (stepT >= MOTION_RESET_T || stepPx > MOTION_MAX_PX) return; // a reset -- see above
        st.energy = Math.min(MOTION_MAX_ENERGY, st.energy + stepPx);
        kickAudioLoop();
    }

    // The loop only runs while there is something to do: a gesture landed recently, or a
    // bed is still ramping toward its target. Otherwise it stops, so a page sitting idle
    // on one scene is not burning a frame callback forever.
    let audioRafId = null;
    let audioLastFrame = 0;
    let audioLastKick = 0;

    function audioNow() {
        return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    }

    function audioFrame(now) {
        const dt = Math.min(now - audioLastFrame, 100); // clamp a tab-switch stall
        audioLastFrame = now;
        updateAudio(readScenePos(), dt);

        const ramping = audioLayerDefs.some(
            l => Math.abs(layerVolumes[l.id] - layerTargets[l.id]) > 0.0005
        ) || audioMotionDefs.some(
            // A motion sound still draining has to keep the loop alive, or it would be
            // left stuck at whatever level it held when the last gesture stopped.
            d => motionState[d.id].level > 0 || motionState[d.id].energy > 0.5
        );
        if (now - audioLastKick < AUDIO_IDLE_MS || ramping) {
            audioRafId = requestAnimationFrame(audioFrame);
        } else {
            audioRafId = null;
        }
    }

    function kickAudioLoop() {
        audioLastKick = audioNow();
        if (audioRafId === null) {
            audioLastFrame = audioLastKick;
            audioRafId = requestAnimationFrame(audioFrame);
        }
    }

    // The mute button and its speaker icons live in js/audio-settings.js now -- the
    // same control was duplicated verbatim in all three page scripts. This just mounts
    // it and wires the two things the shared module cannot know: that an unmute click
    // is itself this page's unlocking gesture, and which mixer to re-run on a change.
    //
    // The navbar is safe to query for: js/navbar.js is a synchronous IIFE that has
    // already written its markup by the time this runs, and never rewrites it.
    function createAudioControls() {
        AudioSettings.mountControls(() => {
            audioUnlocked = true; // this click itself counts as the unlocking gesture
            playSfx('uiClick');
        });

        // Fires on mute and unmute.
        AudioSettings.onChange(() => {
            // dt 0: muting silences instantly (the muted branch ignores dt), unmuting
            // just sets targets and lets the loop ramp them up from zero.
            updateAudio(readScenePos(), 0);
            kickAudioLoop();
        });
    }

    function initChapter2Audio() {
        if (!audioTrackEl) return;
        createAudioControls();

        // The module's own listeners, deliberately separate from handleWheel: they are
        // passive and do not call preventDefault, so the navigation state machine and
        // its priority chains stay completely untouched. unlockAudio is idempotent and
        // returns immediately once unlocked, so it is cheap to call on every gesture --
        // and calling it repeatedly is what lets a rejected first attempt retry.
        function onAudioGesture() {
            unlockAudio();
            kickAudioLoop();
        }

        window.addEventListener('wheel', onAudioGesture, { passive: true });
        window.addEventListener('touchstart', onAudioGesture, { passive: true });
        window.addEventListener('touchmove', onAudioGesture, { passive: true });
        // Phones only let sound start from a touchend (or a click), not touchstart/touchmove.
        window.addEventListener('touchend', onAudioGesture, { passive: true });
        window.addEventListener('click', onAudioGesture);
    }

    initChapter2Audio();

    // ===== CHAPTER 2 AUDIO -- END =====

    initChapter2Paging();
    initChapter2Torch();
    initChapter2Depth(depthLayers);

    // ✏️ The torch (2026-11-19): every page's engraving shows brighter and warm in a circle round the pointer
    // (.layer-engraving::after in css/chapter2.css reads --torch-x / --torch-y). On a touch screen there is no
    // pointer to follow between touches, so it sweeps slowly by itself when nobody has touched for a while.
    function initChapter2Torch() {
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

    // ✏️ Depth (2026-11-19): on a mouse, a page's objects drift with the pointer, nearer ones further, and
    // the engraving drifts the other way. Since 2026-11-20 only pages 2, 6 and 10 do (DEPTH_PAGES below). Each object goes inside a .depth-layer (wrapDepthLayers, which runs
    // first thing) and that box is what moves, so the object's own transform stays free for its arrival,
    // beats and scrubs. Touch screens and reduced motion get none of it.
    function initChapter2Depth(layers) {
        if (!layers) return;
        const MAX_X_PX = 18;
        const MAX_Y_PX = 12;
        const BG_X_PX = 8;
        const BG_Y_PX = 6;
        const engravingEls = Array.from({ length: 11 }, (_, i) => document.querySelector(`.scene-${i + 1} > .layer-engraving`));
        let px = 0;
        let py = 0;
        let wantX = 0;
        let wantY = 0;
        let shownPage = 0;
        let last = 0;
        let rafId = null;

        function place(page, reset) {
            if (!layers[page]) return; // ✏️ a page without drift keeps its engraving still too
            layers[page].forEach(({ box, depth }) => {
                box.style.transform = reset ? '' : `translate3d(${(px * MAX_X_PX * depth).toFixed(2)}px, ${(py * MAX_Y_PX * depth).toFixed(2)}px, 0)`;
            });
            const bg = engravingEls[page];
            if (bg) bg.style.transform = reset ? '' : `translate3d(${(-px * BG_X_PX).toFixed(2)}px, ${(-py * BG_Y_PX).toFixed(2)}px, 0)`;
        }

        // Eases toward the pointer, and stops once it has caught up.
        function frame(now) {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            const page = Math.round(readScenePos());
            if (page !== shownPage) {
                place(shownPage, true);
                shownPage = page;
            }
            const k = Math.min(1, dt * 5);
            px += (wantX - px) * k;
            py += (wantY - py) * k;
            place(page, false);
            rafId = Math.abs(wantX - px) + Math.abs(wantY - py) > 0.002 ? requestAnimationFrame(frame) : null;
        }

        window.addEventListener('pointermove', (e) => {
            if (e.pointerType !== 'mouse') return;
            wantX = (e.clientX / window.innerWidth - 0.5) * 2;
            wantY = (e.clientY / window.innerHeight - 0.5) * 2;
            if (rafId === null) {
                last = performance.now();
                rafId = requestAnimationFrame(frame);
            }
        }, { passive: true });
    }

    // Puts each listed object inside its own .depth-layer, with how strongly it drifts (1 = MAX_X_PX / MAX_Y_PX
    // in initChapter2Depth). The box copies the object's z-index, so the page still stacks the same; the object
    // keeps its own pointer-events, the box takes none. Returns page index -> [{ box, depth }], or null when the
    // effect is off (touch screens, reduced motion).
    function wrapDepthLayers() {
        if (window.matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches) return null;
        const DEPTHS = [
            [1, '.scene1-year', 0.25],
            [1, '.layer-greek-statue', 0.9], [1, '.layer-mayan-statue', 0.9],
            [1, '.layer-mayan-coin-1', 0.5], [1, '.layer-mayan-coin-2', 0.5],
            [2, '.layer-mist-1', 0.15], [2, '.layer-mist-2', 0.25], [2, '.layer-mist-3', 0.35], [2, '.scene2-pyramid', 0.35],
            [2, '.layer-glyph-1', 0.6], [2, '.layer-glyph-2', 0.8], [2, '.layer-glyph-3', 0.7], [2, '.layer-glyph-4', 0.9],
            [3, '.scene3-fig-giza', 0.4], [3, '.scene3-fig-castillo', 0.8],
            [4, '.scene4-portrait-wrap', 0.55], [4, '.layer-sphinx', 1],
            [5, '.layer-pendant-1', 0.35], [5, '.layer-pendant-2', 0.45], [5, '.layer-pharaoh-left-1', 0.75], [5, '.layer-pharaoh-left-2', 0.75],
            [5, '.layer-rock-pile', 1], [5, '.layer-pharaoh-right-1', 0.75], [5, '.layer-pharaoh-right-2', 0.75],
            // ✏️ 2026-12-02: only the framed copy drifts on page 6; the sledge, its water and rope stay put, as in the mock
            [6, '.scene6-plate', 0.35],
            [7, '.layer-king-scribe-wrap', 0.55], [7, '.layer-worshippers-wrap', 0.9],
            [8, '.scene8-tablet-wrap', 0.7], [8, '.scene8-tablet-wrap-2', 0.7], [8, '.scene8-portrait-wrap', 0.35],
            [8, '.scene8-bronze-wrap', 0.8],
            [9, '.frame-1', 0.6], [9, '.frame-2', 0.8], [9, '.frame-3', 0.5], [9, '.frame-4', 0.9], [9, '.scene9-scroll-wrap', 0.6],
            [10, '.scene10-scroll-wrap', 0.6], [10, '.scene10-scroll-wrap-2', 0.6], [10, '.scene10-plant-wrap', 0.8], [10, '.scene10-plant-wrap-2', 0.8],
            [11, '.scene11-dust', 0.4],
        ];
        // ✏️ Only these pages drift (2026-11-20, the user's pick): the ones whose things already look afloat. Add a
        // page number here to give it back its drift; its rows above are kept for that.
        const DEPTH_PAGES = new Set([2, 6, 10]);
        const layers = {};
        for (const [page, sel, depth] of DEPTHS) {
            if (!DEPTH_PAGES.has(page)) continue;
            const el = document.querySelector(`.scene-${page} ${sel}`);
            if (!el) continue;
            const cs = getComputedStyle(el);
            const box = document.createElement('div');
            box.className = 'depth-layer';
            if (cs.zIndex !== 'auto') box.style.zIndex = cs.zIndex;
            el.style.pointerEvents = cs.pointerEvents;
            el.parentNode.insertBefore(box, el);
            box.appendChild(el);
            (layers[page - 1] = layers[page - 1] || []).push({ box, depth });
        }
        return layers;
    }

    // Pages work as in chapters 3, 5 and 6 now: each page is a 100vh sibling in one track, and a page change
    // is a timed slide, not a drag that follows the wheel. Inside a page:
    //   - its things arrive by themselves a moment into the slide (.is-arriving, CSS in the
    //     "Page arrivals" block at the end of css/chapter2.css, data-arrive in chapter2.html);
    //   - a few pages have a beat: one scroll plays the next step through on its own (Scene 3's
    //     second photo, Scene 5's nemes figures, Scene 7's falling word), and scrolling up
    //     plays it back;
    //   - five things follow the wheel itself (scrubs): Scene 1's coins, whose two full turns
    //     open Scene 2, Scene 2's pyramid building, Scene 4's feather writing the caption,
    //     Scene 9's walk up to the stones, and Scene 11's papyrus crumbling;
    //   - a few page changes carry a flourish that plays as the page leaves (Scene 2's discs roll
    //     off, Scene 9's stones fall and a papyrus floats on).
    // A page with nothing to play takes two separate scrolls to go on, and two to go back. Since 2026-11-23
    // (the user: chapter 2 was too slow) a beat or a scrub that has just played to its end counts as the first
    // of the two, nothing waits for a page's arrival, and a scroll during a beat is kept: the page turns
    // the moment the beat ends.
    function initChapter2Paging() {
        const trackEl = document.querySelector('.chapter2-track');
        if (!trackEl || !scene3FiguresEl) return;

        const SCENE_COUNT = 11;
        const sceneEls = Array.from({ length: SCENE_COUNT }, (_, i) => document.querySelector(`.scene-${i + 1}`));
        const scene4El = sceneEls[3];
        const scene4FeatherEl = document.querySelector('.layer-feather');
        const nemesLeftEl = document.querySelector('.layer-pharaoh-left-2');
        const nemesRightEl = document.querySelector('.layer-pharaoh-right-2');
        const scene6HitboxSledgeEl = document.getElementById('hitbox-sledge');
        const scene6PopupSledgeEl = document.getElementById('popup-sledge');

        const SCENE_TRANSITION_MS = 700; // keep in sync with .chapter2-track's CSS transition-duration (and AUDIO_FADE_MS)
        const SUB_TRANSITION_MS = 900;   // keep in sync with .scene3-track's CSS transition-duration
        const ARRIVE_AFTER_MS = 300;     // a page's things start arriving this long into the slide
        // How long each page's arrival runs (Scene 7 works its own out from its line count); then the page
        // gets .is-ready. Since 2026-11-23 only Scene 1 waits for it before the wheel may move anything:
        // its load entrance in css/chapter2.css, which the coins' scrub would cut short.
        const ARRIVAL_MS = [2100, 2400, 2000, 2800, 2200, 2400, 0, 2700, 2700, 2500, 2600];
        // The year ribbon's label per page; a minus sign is before the common era. The title carries the year of the
        // page after it. Page 3 (the carousel) swaps its year with the slide: Giza, then El Castillo.
        const SCENE_YEARS = ['-2650', '-2650', '-2580', '-2650', '-2650', '-2650', '-1750', '-1792', '-1750', '-2560', '-2560'];
        const SCENE3_SLIDE_YEARS = ['-2580', '800'];

        let sceneIndex = 0;
        let sceneTransitioning = false;
        let settledAt = 0; // when the last slide ended (performance.now)
        const arrived = new Array(SCENE_COUNT).fill(false); // its arrival has played (it plays once)
        const ready = new Array(SCENE_COUNT).fill(false);   // ...and finished, so its beat may start
        arrived[0] = true;
        // ✏️ 2026-11-28: arriving through the hand-over from Chapter 1, Scene 1's CSS arrival is paused under the cover
        // (html.nx-holding, css/next-chapter.css), so its clock starts when the cover has gone (js/next-chapter.js).
        NextChapter.ready.then(() => setTimeout(() => { ready[0] = true; }, ARRIVAL_MS[0]));

        /* ===================== Tweens ===================== */
        const ease = {
            inOutCubic: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
            outCubic: (k) => 1 - Math.pow(1 - k, 3),
            inCubic: (k) => k * k * k,
            inOutSine: (k) => -(Math.cos(Math.PI * k) - 1) / 2,
        };

        // A value that eases toward a target on its own and hands every frame to apply(). go() can be
        // called mid-run (a scroll back while a beat is still playing) and turns round from wherever the
        // value has got to. msPerUnit is how long a whole 0 -> 1 run takes; a shorter run takes less.
        function makeTween(apply) {
            let value = 0;
            let from = 0;
            let to = 0;
            let start = 0;
            let duration = 0;
            let easing = ease.inOutCubic;
            let rafId = null;
            let onDone = null;

            function frame(now) {
                const k = duration > 0 ? Math.min(1, (now - start) / duration) : 1;
                value = from + (to - from) * easing(k);
                apply(value);
                if (k < 1) {
                    rafId = requestAnimationFrame(frame);
                    return;
                }
                rafId = null;
                const done = onDone;
                onDone = null;
                if (done) done();
            }

            return {
                get value() { return value; },
                get target() { return to; },
                get busy() { return rafId !== null; },
                go(target, msPerUnit, easingFn, done) {
                    if (rafId !== null) cancelAnimationFrame(rafId);
                    from = value;
                    to = target;
                    duration = Math.abs(to - from) * msPerUnit;
                    easing = easingFn || ease.inOutCubic;
                    onDone = done || null;
                    start = performance.now();
                    rafId = requestAnimationFrame(frame);
                },
                set(v) {
                    if (rafId !== null) cancelAnimationFrame(rafId);
                    rafId = null;
                    onDone = null;
                    value = from = to = v;
                    apply(v);
                },
            };
        }

        /* ===================== Scene 1: the coins spin with the wheel (a scrub, below) ===================== */
        const SCENE1_COIN_TURNS = 2;

        function applyScene1Coins(t) {
            coin1El.style.transform = `rotate(${COIN1_REST_DEG + t * 360 * SCENE1_COIN_TURNS}deg)`;
            coin2El.style.transform = `rotate(${COIN2_REST_DEG - t * 360 * SCENE1_COIN_TURNS}deg)`;
            setMotion('coinSpin', t);
        }
        const coinTween = makeTween(applyScene1Coins);

        /* ===================== Scene 2: the glyph discs roll in, and roll off as it leaves ===================== */
        // g = -1: parked off-screen left (the CSS default), 0: at rest along the bottom, 1: off-screen right.
        // The discs are 36vw across, so 110vw of travel is about one turn.
        const GLYPH_OFF_VW = 110;
        const GLYPH_ROLL_DEG = 360;

        function applyScene2Glyphs(g) {
            const transform = `translate(${g * GLYPH_OFF_VW}vw, 0) rotate(${g * GLYPH_ROLL_DEG}deg)`;
            glyphEls.forEach((el) => { el.style.transform = transform; });
            setMotion('glyphRoll', (g + 1) / 2);
        }
        const glyphTween = makeTween(applyScene2Glyphs);
        glyphTween.set(-1);

        /* ===================== Scene 2: the step pyramid builds itself with the wheel (a scrub, below) ===================== */
        // ✏️ 2026-11-19, from the ideas mock. Six tiers drawn into .scene2-pyramid's SVG (viewBox 600x330): each
        // tier's outline draws itself, then its fill and coursing come in, while the tier count and the height
        // climb (Djoser's pyramid stood about 62 m).
        const PYRAMID_TIERS = 6;
        const PYRAMID_HEIGHT_M = 62;
        const SVG_NS = 'http://www.w3.org/2000/svg';
        const scene2PyramidEl = document.querySelector('.scene2-pyramid');
        const pyramidSvgEl = scene2PyramidEl.querySelector('svg');
        const pyramidCountEl = scene2PyramidEl.querySelector('.scene2-pyramid-n');
        const pyramidHeightEl = scene2PyramidEl.querySelector('.scene2-pyramid-h');
        const pyramidHintEl = scene2PyramidEl.querySelector('.scene2-pyramid-hint');
        const svgEl = (tag, attrs) => {
            const n = document.createElementNS(SVG_NS, tag);
            Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
            return n;
        };
        pyramidSvgEl.appendChild(svgEl('line', { class: 'ground', x1: 0, y1: 314, x2: 600, y2: 314 }));
        const pyramidTiers = [];
        for (let i = 0; i < PYRAMID_TIERS; i++) {
            // yb: the tier's base line; hb / ht: half-widths at its base and top
            const cx = 300, yb = 312 - i * 48, yt = yb - 46, hb = 282 - i * 38, ht = hb - 10;
            const points = `${cx - hb},${yb} ${cx - ht},${yt} ${cx + ht},${yt} ${cx + hb},${yb}`;
            const g = svgEl('g', {});
            const fill = svgEl('polygon', { class: 'tier-fill', points });
            const hatch = svgEl('g', { class: 'tier-hatch' });
            for (const f of [0.25, 0.5, 0.75]) { // coursing lines across the tier
                const y = yb - 46 * f, h = hb - (hb - ht) * f;
                hatch.appendChild(svgEl('line', { x1: cx - h, y1: y, x2: cx + h, y2: y }));
            }
            for (let r = 0; r < 4; r++) { // staggered block joints between the courses
                const y1 = yb - 46 * (r / 4), y2 = yb - 46 * ((r + 1) / 4), h = hb - (hb - ht) * ((r + 0.5) / 4);
                for (let x = cx - h + (r % 2 ? 17 : 34); x < cx + h - 8; x += 34) hatch.appendChild(svgEl('line', { x1: x, y1, x2: x, y2 }));
            }
            const out = svgEl('polygon', { class: 'tier-out', points });
            g.append(fill, hatch, out);
            pyramidSvgEl.appendChild(g);
            pyramidTiers.push({ g, fill, hatch, out, len: 0 });
        }

        // p: 0 = bare ground, 1 = all six tiers. Each tier takes a sixth: outline first, then fill.
        function applyScene2Pyramid(p) {
            pyramidTiers.forEach((t, k) => {
                if (!t.len) {
                    t.len = t.out.getTotalLength() || 1500;
                    t.out.style.strokeDasharray = t.len;
                }
                const s = Math.max(0, Math.min(1, p * PYRAMID_TIERS - k));
                const draw = Math.min(1, s / 0.65);
                const fillIn = Math.max(0, Math.min(1, (s - 0.45) / 0.55));
                t.out.style.strokeDashoffset = t.len * (1 - draw);
                t.out.style.opacity = s > 0 ? 1 : 0;
                t.fill.style.opacity = fillIn;
                t.hatch.style.opacity = 0.55 * fillIn;
                t.g.style.transform = `translateY(${(1 - s) ** 3 * 14}px)`; // each tier settles as it lands
            });
            pyramidCountEl.textContent = Math.min(PYRAMID_TIERS, Math.floor(p * PYRAMID_TIERS + 0.02));
            pyramidHeightEl.textContent = Math.round(PYRAMID_HEIGHT_M * p);
            pyramidHintEl.style.opacity = p > 0.02 ? 0 : '';
        }
        // ✏️ Scene 2's scrub has two parts (2026-11-19, the user: once the pyramid stands, the wheel drives the
        // discs below). v runs 0 -> 1: up to SCENE2_SPLIT it builds the pyramid; past it the discs roll off to the
        // right with the wheel, and when they are gone the next page comes (the leave in scrubs[1]).
        // ✏️ Both halved on 2026-11-23 (the user: chapter 2 took far too many scrolls). 1100 was set because 600
        // rolled too fast; if 550 feels too fast now, raise SCENE2_ROLL_SPAN alone.
        const SCENE2_PYRAMID_SPAN = 450; // ✏️ px of wheel for the six tiers, about four or five notches
        const SCENE2_ROLL_SPAN = 550;    // ✏️ px of wheel for the discs to roll off, about five or six notches
        // ✏️ How long the discs take to glide one whole roll; a notch takes its share (about 200ms). The scrubs'
        // usual SCRUB_FOLLOW_MS made each notch a dart. The pyramid keeps the usual. Halved with the spans.
        const SCENE2_ROLL_FOLLOW_MS = 2000;
        const SCENE2_SPLIT = SCENE2_PYRAMID_SPAN / (SCENE2_PYRAMID_SPAN + SCENE2_ROLL_SPAN);
        // How much of the discs' full roll (GLYPH_OFF_VW) the wheel takes them: 0.8 is 88vw, just past the right
        // edge for the leftmost disc (its stone shows from about 17vw), so the page turns as it leaves the screen
        // rather than a notch later. The exit flourish rolls them the rest of the way, off screen.
        const SCENE2_ROLL_TO = 0.8;
        let scene2LastV = 0;
        let scene2SkipGlyphs = false;

        function applyScene2Scrub(v) {
            applyScene2Pyramid(Math.min(1, v / SCENE2_SPLIT));
            const g = Math.max(0, (v - SCENE2_SPLIT) / (1 - SCENE2_SPLIT)) * SCENE2_ROLL_TO;
            // The discs are the scrub's only past the split (or just on the way back from it); short of it they
            // belong to their arrival roll, so the scrub leaves them alone. glyphTween.set keeps its value true.
            if (!scene2SkipGlyphs && (g > 0 || scene2LastV > SCENE2_SPLIT)) glyphTween.set(g);
            scene2LastV = v;
        }
        const scene2Tween = makeTween(applyScene2Scrub);
        scene2Tween.set(0);

        // Puts the scrub at v without touching the discs (they stay where the leave or a flourish put them).
        function setScene2Quietly(v) {
            scene2SkipGlyphs = true;
            scene2Tween.set(v);
            scene2SkipGlyphs = false;
        }

        // Size the pyramid to the band between the text block and the row of glyph discs: about 290px tall at
        // 1440x900 but about 140px at 1280x720, so a fixed size hits one or the other. offsetTop/offsetHeight
        // ignore transforms, so the discs' roll and the text's arrival don't throw it off.
        const GLYPH_TOP_PAD = 0.2685; // mayan_glyph_disc.webp: the transparent rows above the disc, as a share of its height
        const scene2TextEl = document.querySelector('.scene2-text');
        const scene2PyramidMetaEl = scene2PyramidEl.querySelector('.scene2-pyramid-meta');

        function fitScene2Pyramid() {
            const glyph = glyphEls[1];
            if (!glyph.offsetHeight) return; // its image hasn't loaded yet; its load calls this again
            const narrow = window.innerWidth <= 700;
            const textBottom = scene2TextEl.offsetTop + scene2TextEl.offsetHeight;
            // on a phone the band also stops above the year ribbon's tag, which sits about 88% down on this page
            const discTop = Math.min(glyph.offsetTop + glyph.offsetHeight * GLYPH_TOP_PAD,
                narrow ? window.innerHeight * 0.83 : Infinity);
            const gap = Math.max(10, window.innerHeight * 0.025);
            const metaH = narrow ? scene2PyramidMetaEl.offsetHeight + 6 : 0; // phones keep the counter under the base
            // the tiers fill y 24..314 of the 600x330 viewBox
            const fitW = (discTop - textBottom - 2 * gap - metaH) / (290 / 600);
            // ✏️ 2026-12-06: a phone lets it grow to 0.84 of the width (0.62 left it small over a long empty band),
            // and centres it in the band between the text and the discs
            const w = Math.max(90, Math.min(window.innerWidth * (narrow ? 0.84 : 0.4), fitW));
            const spare = narrow ? Math.max(0, (fitW - w) * (290 / 600) / 2) : 0;
            scene2PyramidEl.style.width = `${w.toFixed(1)}px`;
            scene2PyramidEl.style.top = `${(textBottom + gap + spare - w * 24 / 600).toFixed(1)}px`;
        }
        window.addEventListener('resize', fitScene2Pyramid);
        if (document.fonts) document.fonts.ready.then(fitScene2Pyramid);
        glyphEls[1].addEventListener('load', fitScene2Pyramid);
        fitScene2Pyramid();

        /* ===================== Scene 3: one beat brings the second pyramid ===================== */
        let subTransitioning = false;
        const scene3FigEls = Array.from(scene3FiguresEl.querySelectorAll('.scene3-fig'));

        function goToSubSlide(newIndex) {
            if (subTransitioning || newIndex === scene3SlideIndex) return;
            playSfx('slideChange'); // the one place a scene changes without moving the track
            subTransitioning = true;
            scene3SlideIndex = newIndex;
            TimelineNav.setYear(2, SCENE3_SLIDE_YEARS[scene3SlideIndex]);
            // ✏️ El Castillo slides in over Giza (css/chapter2.css, .scene3-figures.scene3-show-2)
            scene3FiguresEl.classList.toggle('scene3-show-2', scene3SlideIndex === 1);
            setTimeout(() => { subTransitioning = false; }, SUB_TRANSITION_MS);
        }

        // Back to Giza alone at once, without the slide (the ribbon starting the page over).
        function resetSubSlide() {
            if (scene3SlideIndex === 0) return;
            scene3SlideIndex = 0;
            scene3FigEls.forEach((el) => { el.style.transition = 'none'; });
            scene3FiguresEl.classList.remove('scene3-show-2');
            void scene3FiguresEl.offsetWidth;
            scene3FigEls.forEach((el) => { el.style.transition = ''; });
            TimelineNav.setYear(2, SCENE3_SLIDE_YEARS[0]);
        }

        /* ===================== Scene 4: the feather writes the caption with the wheel (a scrub, below) ===================== */
        // Whole-span getBoundingClientRect() breaks down for Thai: a .scene4-word can wrap across lines, and
        // its bounding box is then the union of all of them. Range.getClientRects() returns one rect per visual
        // line fragment instead. Each fragment becomes a stretch of baseline x0..x1 at height y (just under the
        // letters, SCENE4_NIB_LINE_RATIO of the box), where the quill tip rides: .layer-feather is anchored by
        // its tip in CSS, so left/top at that point puts the tip on the line.
        const SCENE4_NIB_LINE_RATIO = 0.78;
        const SCENE4_LINE_Y_TOLERANCE = 8; // px; fragments within this band count as the same line
        // Dropping to the next line is charged this much path instead of its real diagonal length, so the
        // move back to the left edge is quick, like a hand returning.
        const SCENE4_LINE_RETURN_COST = 60;

        function getScene4LineFragmentsFrom(wordEls) {
            const sceneRect = scene4El.getBoundingClientRect();
            const fragments = [];
            wordEls.forEach((el, wordIndex) => {
                const range = document.createRange();
                range.selectNodeContents(el);
                // A chunk holding the highlighted name reports the nested span's box AND its text box -- the
                // same stretch twice. Merge every rect on one visual line, so the tip never doubles back.
                const merged = [];
                Array.from(range.getClientRects()).forEach((r) => {
                    if (r.width === 0) return;
                    const same = merged.find((m) => Math.abs(m.top - r.top) <= SCENE4_LINE_Y_TOLERANCE);
                    if (same) {
                        same.left = Math.min(same.left, r.left);
                        same.right = Math.max(same.right, r.right);
                    } else {
                        merged.push({ top: r.top, height: r.height, left: r.left, right: r.right });
                    }
                });
                merged.forEach((m) => {
                    fragments.push({
                        wordIndex,
                        x0: m.left - sceneRect.left,
                        x1: m.right - sceneRect.left,
                        y: m.top - sceneRect.top + m.height * SCENE4_NIB_LINE_RATIO,
                    });
                });
            });
            return fragments;
        }

        // The tip writes every fragment left to right; distance along that path is what the beat drives,
        // so a long line takes longer to write than a short one.
        function buildScene4FeatherPath(fragments) {
            const points = []; // { x, y, dist }
            const wordStartDist = []; // path distance at which each word's first fragment starts
            let dist = 0;
            fragments.forEach((f) => {
                const prev = points[points.length - 1];
                if (prev) {
                    dist += Math.abs(f.y - prev.y) > SCENE4_LINE_Y_TOLERANCE
                        ? SCENE4_LINE_RETURN_COST
                        : Math.abs(f.x0 - prev.x);
                }
                if (wordStartDist[f.wordIndex] === undefined) wordStartDist[f.wordIndex] = dist;
                points.push({ x: f.x0, y: f.y, dist });
                dist += f.x1 - f.x0;
                points.push({ x: f.x1, y: f.y, dist });
            });
            return { points, wordStartDist, total: dist };
        }

        // Measured when the beat starts (the page is at rest by then) and kept for the run.
        let scene4FeatherPath = null;

        function applyScene4Feather(t) {
            const wordEls = Array.from(scene4BodyEl.querySelectorAll('.scene4-word'));
            if (t <= 0) {
                scene4FeatherEl.style.left = ''; // back to its decorative CSS rest spot by the title
                scene4FeatherEl.style.top = '';
                wordEls.forEach((el) => el.classList.remove('is-revealed'));
                setMotion('featherWrite', 0);
                return;
            }
            if (!scene4FeatherPath) scene4FeatherPath = buildScene4FeatherPath(getScene4LineFragmentsFrom(wordEls));
            const { points, wordStartDist, total } = scene4FeatherPath;
            if (!points.length) return;
            const s = t * total;
            // Last point at or before s, interpolated toward the next one.
            let i = 0;
            while (i < points.length - 1 && points[i + 1].dist <= s) i++;
            const a = points[i];
            const b = points[Math.min(points.length - 1, i + 1)];
            const span = b.dist - a.dist;
            const localT = span > 0 ? Math.min(1, (s - a.dist) / span) : 0;
            scene4FeatherEl.style.left = `${a.x + (b.x - a.x) * localT}px`;
            scene4FeatherEl.style.top = `${a.y + (b.y - a.y) * localT}px`;
            // Each word shows once the tip reaches its start, and goes again when the feather writes back.
            wordEls.forEach((el, wi) => {
                el.classList.toggle('is-revealed', wordStartDist[wi] !== undefined && s >= wordStartDist[wi]);
            });
            setMotion('featherWrite', t);
        }
        const featherTween = makeTween(applyScene4Feather);

        /* ===================== Scene 5: one beat slides the nemes figures in ===================== */
        // Only the two pharaoh_nemes.webp figures move; the khepresh pair arrives with the page.
        const NEMES_SLIDE_VW = 30; // clears the viewport from their rest positions (left 5%, right 10%)

        function applyScene5PharaohSlide(t) {
            const offsetVw = (1 - t) * NEMES_SLIDE_VW;
            nemesLeftEl.style.transform = `translateX(-${offsetVw}vw)`;
            nemesRightEl.style.transform = `scaleX(-1) translateX(-${offsetVw}vw)`; // the CSS mirror, which an inline transform replaces
            setMotion('pharaohEnter', t);
        }
        const nemesTween = makeTween(applyScene5PharaohSlide);
        nemesTween.set(0);

        /* ===================== Scene 6: water on the ground, and the sledge slides ===================== */
        // ✏️ 2026-12-02, the user's picks from output/ch2-s6/s6-mock.html: layout 2, effects A (the jar pours), B (the
        // rope goes taut and the sledge slides), the ring, and E (the first scroll plays it: beats[5]); no sand.
        // Lepsius's copy of the Djehutihotep wall shows a man pouring water in front of the colossus's sledge; the
        // page then does the same with the real things (a sledge, a jar and a rope of the period, all Met). The ring
        // comes up on the man in the copy as the page arrives; the first scroll tips the jar, takes up the rope and
        // slides the sledge, and scrolling back plays it back. A click on the jar plays it again; a click on the
        // sledge opens the Djehutihotep popup beside it. Reduced motion shows it already played.
        const scene6El = sceneEls[5];
        const scene6StageEl = scene6El.querySelector('.scene6-stage');
        const scene6PlateEl = scene6El.querySelector('.scene6-plate');
        const scene6RingEl = scene6El.querySelector('.scene6-ring');
        const scene6RigEl = scene6El.querySelector('.scene6-rig');
        const scene6JarEl = scene6El.querySelector('.scene6-jar-wrap');
        const scene6MouthEl = scene6El.querySelector('.scene6-mouth');
        const scene6WetEl = scene6El.querySelector('.scene6-wet');
        const scene6WaterEl = scene6El.querySelector('.scene6-water');
        const scene6StreamEl = scene6El.querySelector('.scene6-stream');
        const scene6FlowEl = scene6El.querySelector('.scene6-stream-flow');
        const scene6SplashesEl = scene6El.querySelector('.scene6-splashes');
        const scene6RopeLineEl = scene6El.querySelector('.scene6-rope-line');
        const scene6RopeShadowEl = scene6El.querySelector('.scene6-rope-shadow');
        const scene6LashEls = Array.from(scene6El.querySelectorAll('.scene6-rope-lash i'));
        const scene6Still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const SCENE6_TILT_DEG = 78;          // how far the jar tips
        const SCENE6_SLIDE_VW = 8;           // how far the sledge slides
        const SCENE6_RING_AFTER_MS = 2100;   // the ring comes up once the copy is in
        const SCENE6_PLAY_MS = 8200;         // the whole play: ring 1200, jar 4000, rope and slide 2800, a rest
        const SCENE6_BACK_MS = 900;          // scrolling back: the sledge slides back this long

        let scene6Step = 0;         // the beat: 0 before the play, 1 once it has played (or is playing)
        let scene6Token = 0;        // bumping it drops a play's steps still to come
        let scene6Anims = [];
        let scene6Timers = [];
        let scene6BusyUntil = 0;
        let scene6Pouring = false;
        let scene6RingShown = false;
        let scene6ArrivedAt = 0;

        function scene6At(ms, fn) {
            const token = scene6Token;
            scene6Timers.push(setTimeout(() => { if (token === scene6Token) fn(); }, ms));
        }

        function scene6Anim(el, keyframes, opts) {
            const a = el.animate(keyframes, Object.assign({ fill: 'forwards' }, opts));
            scene6Anims.push(a);
            return a;
        }

        // Where the water falls and lands, in px of the stage. The jar is measured tipped, where it pours from.
        function measureScene6() {
            const sr = scene6StageEl.getBoundingClientRect();
            if (!sr.width) return null;
            const keep = scene6JarEl.style.transform;
            scene6JarEl.style.transform = `rotate(${SCENE6_TILT_DEG}deg)`;
            const m = scene6MouthEl.getBoundingClientRect();
            scene6JarEl.style.transform = keep;
            const rr = scene6RigEl.getBoundingClientRect();
            const mx = m.left + 1 - sr.left;
            const my = m.top + 1 - sr.top;
            const gx = mx + rr.width * 0.02;
            const gy = rr.top - sr.top + rr.height * 0.9;
            scene6WaterEl.setAttribute('viewBox', `0 0 ${sr.width} ${sr.height}`);
            const d = `M ${mx} ${my} Q ${mx + rr.width * 0.03} ${my + (gy - my) * 0.25} ${gx} ${gy}`;
            scene6StreamEl.setAttribute('d', d);
            scene6FlowEl.setAttribute('d', d);
            const len = scene6StreamEl.getTotalLength();
            scene6StreamEl.style.strokeDasharray = `${len} ${len}`;
            if (!scene6Pouring) scene6StreamEl.style.strokeDashoffset = `${len}`;
            Object.assign(scene6WetEl.style, {
                left: `${gx + rr.width * 0.04}px`, top: `${gy}px`,
                width: `${rr.width * 0.52}px`, height: `${rr.width * 0.13}px`,
            });
            layoutScene6Rope();
            return { rr, gx, gy, len };
        }

        // The popup opens beside the sledge, its tail on the front of the far runner; if there's no room on the
        // right (phones), above the sledge with the tail pointing down at it.
        function placeScene6Popup() {
            const sr = scene6El.getBoundingClientRect();
            const rr = scene6RigEl.getBoundingClientRect();
            const vw = sr.width / 100;
            const gap = 1.4 * vw;
            const ribbon = 7.5 * vw; // the year ribbon's strip
            const pw = scene6PopupSledgeEl.offsetWidth;
            const ph = scene6PopupSledgeEl.offsetHeight;
            const rx = rr.right - sr.left;
            const ry = rr.top - sr.top;
            let left;
            let top;
            let side;
            if (rx + gap + pw <= sr.width - ribbon) {
                side = 'right';
                left = rx + gap;
                top = ry + rr.height * 0.55 + 34 - ph; // the tail (26px up from the bottom) meets the runner's tip
                // not over the copy's caption on a short window
                const pl = scene6PlateEl.getBoundingClientRect();
                if (left < pl.right - sr.left && left + pw > pl.left - sr.left) top = Math.max(top, pl.bottom - sr.top + vw);
            } else {
                side = 'above';
                left = Math.min(Math.max(4 * vw, rr.left - sr.left + rr.width * 0.25), sr.width - pw - 4 * vw);
                top = ry - ph - gap;
            }
            Object.assign(scene6PopupSledgeEl.style, { left: `${left}px`, top: `${Math.max(8, top)}px`, right: 'auto' });
            scene6PopupSledgeEl.dataset.side = side;
        }

        /* --- the rope --- */
        // In px inside the rig (so it slides with the sledge). Fractions are of the sledge picture: the near runner's
        // tip has its front edge at 72.7% x / 78% y, and the runners rest on the ground at ~99% y. Slack: from behind
        // the tip it droops to the ground by LAND and lies there in a lazy wiggle, running GROUND_DEG downhill (towards
        // the haulers, off the right edge). Taut: one straight line from the tip, TAUT_DEG uphill to the haulers'
        // hands. The shadow stays on the ground, so you see it lift.
        const SCENE6_ROPE_TIE = [0.70, 0.79];
        const SCENE6_ROPE_LAND = 0.81;
        const SCENE6_ROPE_GROUND = 0.992;
        const SCENE6_ROPE_GROUND_DEG = 5;
        const SCENE6_ROPE_TAUT_DEG = -2;
        // the turns round the tip: centre x (of W), centre y (of H), length (of H); slanted along the runner's end
        const SCENE6_LASH = [[0.676, 0.815, 0.235], [0.690, 0.815, 0.225], [0.704, 0.81, 0.2]];
        const SCENE6_LASH_DEG = 65;
        let scene6Rope = null;
        let scene6RopeTaut = false;
        let scene6RopeRaf = 0;

        function scene6RopeGeo() {
            const W = scene6RigEl.offsetWidth;
            const H = scene6RigEl.offsetHeight;
            if (!W) return null;
            const th = Math.max(5, H * 0.03);
            const x0 = W * SCENE6_ROPE_TIE[0];
            const y0 = H * SCENE6_ROPE_TIE[1];
            const xEnd = scene6StageEl.clientWidth - scene6RigEl.offsetLeft + W * 0.4 + window.innerWidth * SCENE6_SLIDE_VW / 100;
            const tg = Math.tan(SCENE6_ROPE_GROUND_DEG * Math.PI / 180);
            const tt = Math.tan(SCENE6_ROPE_TAUT_DEG * Math.PI / 180);
            const lx = W * SCENE6_ROPE_LAND;
            const gY = (x) => H * SCENE6_ROPE_GROUND + (x - lx) * tg;
            const ly = gY(lx);
            // the droop: a cubic that leaves the tip almost level and meets the ground flat, read back by x
            const P = [[x0, y0], [x0 + (lx - x0) * 0.55, y0 + th * 0.3], [lx - (lx - x0) * 0.3, ly], [lx, ly]];
            const bez = [];
            for (let i = 0; i <= 40; i++) {
                const t = i / 40;
                const m = 1 - t;
                const k = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t];
                bez.push([0, 1].map((c) => k[0] * P[0][c] + k[1] * P[1][c] + k[2] * P[2][c] + k[3] * P[3][c]));
            }
            const droop = (x) => {
                for (let i = 1; i < bez.length; i++) {
                    if (bez[i][0] >= x) {
                        const a = bez[i - 1];
                        const b = bez[i];
                        return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1);
                    }
                }
                return ly;
            };
            // lying on the ground it isn't ruler-straight
            const wig = (x) => {
                const d = x - lx;
                if (d <= 0) return 0;
                return Math.min(1, d / (W * 0.25)) * th * (0.9 * Math.sin(d / (W * 0.42)) + 0.5 * Math.sin(d / (W * 0.17) + 1.3));
            };
            const step = Math.max(8, th * 2);
            const xs = [];
            for (let x = x0; x < xEnd; x += step) xs.push(x);
            xs.push(xEnd);
            return {
                W, H, th, x0, xEnd, xs,
                slack: xs.map((x) => (x <= lx ? droop(x) : gY(x) + wig(x))),
                plain: xs.map(gY),
                wig: xs.map(wig),
                taut: xs.map((x) => y0 + (x - x0) * tt),
            };
        }

        function layoutScene6Rope() {
            scene6Rope = scene6RopeGeo();
            const R = scene6Rope;
            if (!R) return;
            const n = R.xs.length - 1;
            while (scene6RopeLineEl.children.length < n) scene6RopeLineEl.appendChild(document.createElement('i'));
            while (scene6RopeLineEl.children.length > n) scene6RopeLineEl.lastChild.remove();
            while (scene6RopeShadowEl.children.length < n) scene6RopeShadowEl.appendChild(document.createElementNS(SVG_NS, 'line'));
            while (scene6RopeShadowEl.children.length > n) scene6RopeShadowEl.lastChild.remove();
            SCENE6_LASH.forEach(([cx, cy, l], i) => {
                const len = R.H * l;
                Object.assign(scene6LashEls[i].style, {
                    width: `${len}px`, height: `${R.th}px`,
                    transform: `translate(${R.W * cx - len / 2}px, ${R.H * cy - R.th / 2}px) rotate(${SCENE6_LASH_DEG}deg)`,
                    backgroundPositionX: `${-i * 37}px`,
                });
            });
            drawScene6Rope(scene6RopeTaut ? 1 : 0);
        }

        // lift(u): 0 slack .. 1 taut (may overshoot) for a point u along the rope (0 at the tip, 1 at the far end); a
        // number means the same for every point. wob: px of twang, biggest mid-rope. Each piece carries on the rope
        // picture where the last one left off, so the twist runs on unbroken.
        function drawScene6Rope(lift, wob = 0) {
            const R = scene6Rope;
            if (!R) return;
            const f = typeof lift === 'number' ? () => lift : lift;
            const n = R.xs.length;
            const span = R.xEnd - R.x0;
            const pts = [];
            for (let i = 0; i < n; i++) {
                const u = (R.xs[i] - R.x0) / span;
                const e = f(u);
                const y = R.slack[i] + (R.taut[i] - R.slack[i]) * e + wob * Math.sin(Math.PI * u);
                const g = R.plain[i] + R.wig[i] * Math.max(0, 1 - e); // the ground under it
                pts.push([R.xs[i], y, Math.max(0, g - y), g]);
            }
            const segs = scene6RopeLineEl.children;
            const shades = scene6RopeShadowEl.children;
            let cum = 0;
            for (let i = 0; i < n - 1; i++) {
                const a = pts[i];
                const b = pts[i + 1];
                const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
                const s = segs[i].style;
                s.width = `${len + 1.5}px`;
                s.height = `${R.th}px`;
                s.transform = `translate(${a[0]}px, ${a[1] - R.th / 2}px) rotate(${Math.atan2(b[1] - a[1], b[0] - a[0])}rad)`;
                s.backgroundPositionX = `${-cum}px`;
                cum += len;
                // shadow: tight and dark where the rope lies on the ground, wider and fainter the higher it is
                const h = (a[2] + b[2]) / 2;
                const l = shades[i];
                l.setAttribute('x1', a[0] + a[2] * 0.3);
                l.setAttribute('y1', a[3] + R.th * 0.25);
                l.setAttribute('x2', b[0] + b[2] * 0.3);
                l.setAttribute('y2', b[3] + R.th * 0.25);
                l.setAttribute('stroke-width', R.th * (0.85 + h / 60));
                l.setAttribute('stroke-opacity', (0.06 + 0.6 * Math.exp(-h / 14)).toFixed(3));
            }
        }

        // The haulers take up the slack: the far end lifts first, the lift runs back to the sledge, the rope snaps a
        // little past straight and twangs.
        function tightenScene6Rope(ms) {
            const token = scene6Token;
            const t0 = performance.now();
            const LAG = 0.45;
            const TWANG_MS = 520;
            const back = (s) => 1 + 2.2 * Math.pow(s - 1, 3) + 1.2 * Math.pow(s - 1, 2);
            scene6RopeTaut = true;
            const step = (now) => {
                if (token !== scene6Token || !scene6Rope) return;
                const el = now - t0;
                const t = el / ms;
                const lift = (u) => back(Math.min(1, Math.max(0, (t - LAG * (1 - u)) / (1 - LAG))));
                const wob = el > ms ? scene6Rope.th * 0.7 * Math.sin((el - ms) / 1000 * 2 * Math.PI * 9) * Math.exp(-(el - ms) / 150) : 0;
                drawScene6Rope(lift, wob);
                if (el < ms + TWANG_MS) scene6RopeRaf = requestAnimationFrame(step);
                else drawScene6Rope(1);
            };
            scene6RopeRaf = requestAnimationFrame(step);
        }

        // Scrolling back: the rope drops back to the ground.
        function slackenScene6Rope(ms) {
            const t0 = performance.now();
            const step = (now) => {
                const k = Math.min(1, (now - t0) / ms);
                drawScene6Rope(1 - ease.inOutCubic(k));
                if (k < 1) scene6RopeRaf = requestAnimationFrame(step);
                else scene6RopeTaut = false;
            };
            scene6RopeRaf = requestAnimationFrame(step);
        }

        /* --- the play --- */
        // Back to before the play, at once (the ring stays if the page has shown it).
        function resetScene6() {
            scene6Token++;
            scene6Timers.forEach(clearTimeout);
            scene6Timers = [];
            scene6Anims.forEach((a) => a.cancel());
            scene6Anims = [];
            cancelAnimationFrame(scene6RopeRaf);
            scene6RopeTaut = false;
            scene6SplashesEl.replaceChildren();
            scene6StageEl.querySelectorAll('.scene6-puff').forEach((p) => p.remove());
            scene6Pouring = false;
            scene6BusyUntil = 0;
            scene6Step = 0;
            if (scene6RingShown) scene6Anim(scene6RingEl, [{ opacity: 1, scale: 1 }], { duration: 1 });
            measureScene6();
        }

        // As it is once the play has run.
        function endScene6() {
            resetScene6();
            scene6Step = 1;
            scene6RingShown = true;
            scene6Anim(scene6RingEl, [{ opacity: 0.35, scale: 1 }], { duration: 1 });
            scene6Anim(scene6WetEl, [{ opacity: 1, scale: '1 1' }], { duration: 1 });
            scene6RopeTaut = true;
            drawScene6Rope(1);
            scene6Anim(scene6RigEl, [{ transform: `translateX(${SCENE6_SLIDE_VW}vw)` }], { duration: 1 });
        }

        function showScene6Ring() {
            if (scene6RingShown) return;
            scene6RingShown = true;
            scene6Anim(scene6RingEl, [{ opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1 }], { duration: scene6Still ? 1 : 900, easing: 'ease-out' });
        }

        // The beat. Nothing waits for a page's arrival in this chapter, but the play measures the sledge, so a scroll
        // made while it is still sliding in starts the play the moment it has arrived.
        function playScene6() {
            if (scene6Still) {
                endScene6();
                return;
            }
            resetScene6();
            scene6Step = 1;
            const wait = Math.max(0, scene6ArrivedAt + ARRIVAL_MS[5] - performance.now());
            scene6BusyUntil = performance.now() + wait + SCENE6_PLAY_MS;
            scene6At(wait, runScene6);
        }

        function runScene6() {
            const g = measureScene6();
            if (!g) return;
            // 0. the ring on the man pouring in the copy
            if (scene6RingShown) {
                scene6Anim(scene6RingEl, [{ opacity: 1, scale: 1 }, { opacity: 1, scale: 1.12, offset: 0.4 }, { opacity: 1, scale: 1 }],
                    { duration: 900, easing: 'ease-in-out' });
            } else {
                scene6RingShown = true;
                scene6Anim(scene6RingEl, [{ opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, offset: 0.6 }, { opacity: 1, scale: 1.08, offset: 0.8 }, { opacity: 1, scale: 1 }],
                    { duration: 1100, easing: 'ease-out' });
            }
            scene6At(2600, () => scene6Anim(scene6RingEl, [{ opacity: 1, scale: 1 }, { opacity: 0.35, scale: 1 }], { duration: 900 }));
            let t = 1200;

            // 1. the jar tips and pours, and the water lands in front of the sledge
            scene6At(t, () => {
                scene6Anim(scene6JarEl, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${SCENE6_TILT_DEG}deg)` }],
                    { duration: 900, easing: 'cubic-bezier(0.45, 0, 0.3, 1)' });
            });
            scene6At(t + 800, () => {
                scene6Pouring = true;
                scene6Anim(scene6StreamEl, [{ strokeDashoffset: g.len }, { strokeDashoffset: 0 }], { duration: 320, easing: 'ease-in' });
                scene6Anim(scene6FlowEl, [{ strokeDashoffset: 0 }, { strokeDashoffset: -42 }], { duration: 420, iterations: Infinity, easing: 'linear' });
                scene6Anim(scene6FlowEl, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
                splashScene6(g, 2400);
            });
            scene6At(t + 1100, () => {
                scene6Anim(scene6WetEl, [{ opacity: 0, scale: '0.25 0.25' }, { opacity: 0.85, scale: '0.75 0.7', offset: 0.5 }, { opacity: 1, scale: '1 1' }],
                    { duration: 1900, easing: 'ease-out' });
            });
            scene6At(t + 3200, () => {
                scene6Anim(scene6StreamEl, [{ strokeDashoffset: 0 }, { strokeDashoffset: -g.len }], { duration: 380, easing: 'ease-out' });
                scene6Anim(scene6FlowEl, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
            });
            scene6At(t + 3400, () => {
                scene6Pouring = false;
                scene6Anim(scene6JarEl, [{ transform: `rotate(${SCENE6_TILT_DEG}deg)` }, { transform: 'rotate(0deg)' }],
                    { duration: 750, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
            });
            t += 4000;

            // 2. the rope goes taut and the sledge slides onto the wet ground
            scene6At(t, () => tightenScene6Rope(700));
            scene6At(t + 750, () => {
                scene6Anim(scene6RigEl, [{ transform: 'translateX(0)' }, { transform: `translateX(${SCENE6_SLIDE_VW}vw)` }],
                    { duration: 2000, easing: 'cubic-bezier(0.5, 0, 0.25, 1)' });
                puffScene6(2000);
            });
            scene6At(t + 2800, () => {
                if (scene6PopupSledgeEl.classList.contains('show')) placeScene6Popup();
            });
        }

        // Scrolling back plays it back: the sledge slides back, the rope drops, the jar stands up, the water goes.
        function unplayScene6() {
            if (scene6Still) {
                resetScene6();
                return;
            }
            // where things are now, before the play's animations are dropped
            const rigFrom = getComputedStyle(scene6RigEl).transform;
            const jarFrom = getComputedStyle(scene6JarEl).transform;
            const wetCs = getComputedStyle(scene6WetEl);
            const wetFrom = { opacity: wetCs.opacity, scale: wetCs.scale };
            const wasTaut = scene6RopeTaut;
            resetScene6();
            if (rigFrom !== 'none') {
                scene6Anim(scene6RigEl, [{ transform: rigFrom }, { transform: 'translateX(0)' }], { duration: SCENE6_BACK_MS, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
            }
            if (jarFrom !== 'none') {
                scene6Anim(scene6JarEl, [{ transform: jarFrom }, { transform: 'rotate(0deg)' }], { duration: 500, easing: 'ease-out' });
            }
            if (+wetFrom.opacity > 0) {
                scene6Anim(scene6WetEl, [wetFrom, { opacity: 0, scale: wetFrom.scale }], { duration: 600, easing: 'ease-out' });
            }
            if (wasTaut) {
                scene6RopeTaut = true;
                drawScene6Rope(1); // in the same frame as the reset, so it never shows slack first
                slackenScene6Rope(600);
            }
            scene6BusyUntil = performance.now() + SCENE6_BACK_MS;
            scene6At(SCENE6_BACK_MS, () => {
                if (scene6PopupSledgeEl.classList.contains('show')) placeScene6Popup();
            });
        }

        // Drops and small rings where the water lands, for as long as it pours.
        function splashScene6(g, ms) {
            const token = scene6Token;
            const t0 = performance.now();
            const one = () => {
                if (token !== scene6Token || performance.now() - t0 > ms) return;
                const e = document.createElementNS(SVG_NS, 'ellipse');
                e.setAttribute('class', 'scene6-splash');
                e.setAttribute('cx', g.gx);
                e.setAttribute('cy', g.gy);
                e.setAttribute('rx', g.rr.width * 0.035);
                e.setAttribute('ry', g.rr.width * 0.01);
                e.style.transformBox = 'view-box';
                e.style.transformOrigin = `${g.gx}px ${g.gy}px`;
                scene6SplashesEl.appendChild(e);
                e.animate([{ transform: 'scale(0.2)', opacity: 0.9 }, { transform: 'scale(1.6)', opacity: 0 }],
                    { duration: 700, easing: 'ease-out' }).onfinish = () => e.remove();
                for (let k = 0; k < 2; k++) {
                    const c = document.createElementNS(SVG_NS, 'circle');
                    c.setAttribute('class', 'scene6-drop');
                    c.setAttribute('cx', g.gx);
                    c.setAttribute('cy', g.gy);
                    c.setAttribute('r', 1.6);
                    scene6SplashesEl.appendChild(c);
                    const dx = (Math.random() - 0.3) * g.rr.width * 0.07;
                    const up = g.rr.width * (0.025 + Math.random() * 0.03);
                    c.animate([
                        { transform: 'translate(0, 0)', opacity: 1 },
                        { transform: `translate(${dx * 0.5}px, ${-up}px)`, opacity: 1, offset: 0.45 },
                        { transform: `translate(${dx}px, ${up * 0.2}px)`, opacity: 0 },
                    ], { duration: 520 + Math.random() * 200, easing: 'ease-out' }).onfinish = () => c.remove();
                }
                setTimeout(one, 170 + Math.random() * 120);
            };
            one();
        }

        // Dust kicked up behind the runners as the sledge moves.
        function puffScene6(ms) {
            const token = scene6Token;
            const t0 = performance.now();
            const one = () => {
                if (token !== scene6Token || performance.now() - t0 > ms * 0.85) return;
                const sr = scene6StageEl.getBoundingClientRect();
                const rr = scene6RigEl.getBoundingClientRect();
                [[0.12, 0.55], [0.4, 0.9], [0.62, 0.97]].forEach(([fx, fy]) => {
                    const p = document.createElement('i');
                    p.className = 'scene6-puff';
                    p.style.left = `${rr.left - sr.left + rr.width * fx}px`;
                    p.style.top = `${rr.top - sr.top + rr.height * fy}px`;
                    scene6StageEl.appendChild(p);
                    p.animate([
                        { opacity: 0, scale: 0.4, translate: '-50% -50%' },
                        { opacity: 0.9, scale: 1, offset: 0.25 },
                        { opacity: 0, scale: 2.2, translate: `calc(-50% - ${2 + Math.random() * 3}vw) calc(-50% - ${1 + Math.random() * 2}vw)` },
                    ], { duration: 1100, easing: 'ease-out' }).onfinish = () => p.remove();
                });
                setTimeout(one, 260);
            };
            one();
        }

        scene6JarEl.addEventListener('click', () => {
            if (sceneIndex !== 5 || performance.now() < scene6BusyUntil) return;
            playScene6();
        });

        scene6HitboxSledgeEl.addEventListener('click', () => {
            playSfx('sledgeClick');
            if (!scene6PopupSledgeEl.classList.contains('show')) placeScene6Popup();
            scene6PopupSledgeEl.classList.toggle('show');
        });

        let scene6ResizeRaf = 0;
        window.addEventListener('resize', () => {
            cancelAnimationFrame(scene6ResizeRaf);
            scene6ResizeRaf = requestAnimationFrame(() => {
                if (performance.now() < scene6BusyUntil) return;
                if (scene6Step === 1) endScene6();
                else resetScene6();
                if (scene6PopupSledgeEl.classList.contains('show')) placeScene6Popup();
            });
        });

        requestAnimationFrame(resetScene6);

        /* ===================== Scene 7: the text arrives line by line; one beat tips the title ===================== */
        const SCENE7_LINE_Y_TOLERANCE = 8;  // px; words within this band count as the same line
        const SCENE7_TEXT_START_MS = 700;   // the first line starts after the title and pictures
        const SCENE7_LINE_STAGGER_MS = 380;
        const SCENE7_WORD2_TILT_DEG = 15;
        const SCENE7_TILT_MS = 900;         // keep in sync with .scene7-title-word2's CSS transition

        // A .scene7-word can wrap across two lines in Thai, so each word is bucketed by where it starts.
        function getScene7WordLines() {
            const wordEls = Array.from(scene7TextEl.querySelectorAll('.scene7-word'));
            let lineY = null;
            let lineIndex = -1;
            return wordEls.map((el) => {
                const range = document.createRange();
                range.selectNodeContents(el);
                const rect = range.getClientRects()[0] || el.getBoundingClientRect();
                if (lineY === null || Math.abs(rect.top - lineY) > SCENE7_LINE_Y_TOLERANCE) {
                    lineY = rect.top;
                    lineIndex++;
                }
                return { el, lineIndex };
            });
        }

        // Returns when the last line has finished, which is when the page counts as arrived.
        function revealScene7Text() {
            const wordLines = getScene7WordLines();
            let last = 0;
            wordLines.forEach(({ el, lineIndex }) => {
                const delay = SCENE7_TEXT_START_MS + lineIndex * SCENE7_LINE_STAGGER_MS;
                last = Math.max(last, delay);
                el.style.transition = `opacity 900ms ease-out ${delay}ms`;
                el.style.opacity = '1';
            });
            return last + 900;
        }

        let scene7Tilted = false;
        let scene7TiltBusyUntil = 0;

        function setScene7Tilt(on) {
            scene7Tilted = on;
            scene7TitleWord2El.style.transform = on ? `rotate(${SCENE7_WORD2_TILT_DEG}deg)` : 'rotate(0deg)';
            scene7TiltBusyUntil = performance.now() + SCENE7_TILT_MS;
        }

        /* ===================== Scene 8: a cylinder seal rolls along the clay under the text ===================== */
        // ✏️ 2026-11-22, the user's pick F from output/ch2-redesign/s8-props-mock.html (strip height 9.5dvh, in
        // css/chapter2.css). A real seal (Met 323995) rolls across a strip of clay once the strip is in, and its
        // impression appears behind it. The seal shows the side whose carving it is pressing at that moment: its
        // four photographed sides are crossfaded by how far it has turned. It rolls once with the page's arrival;
        // a click on the strip rolls it again. Reduced motion shows it already rolled. No sound yet.
        // (The two sphinxes that parted like a door as this page left were taken off the same day.)
        const scene8StripEl = sceneEls[7].querySelector('.scene8-seal-strip');
        const scene8BandEl = sceneEls[7].querySelector('.scene8-seal-band');
        const scene8SealEl = sceneEls[7].querySelector('.scene8-seal');
        const scene8SealSideEls = Array.from(scene8SealEl.querySelectorAll('img'));
        const scene8SealCaptionEl = sceneEls[7].querySelector('.scene8-seal-caption');
        // ✏️ 2026-12-06: was 2500, the quote's arrival, when the strip sat under the quote; now the strip's own
        // (1100ms delay + 900ms fade, chapter2.html) before it rolls
        const SCENE8_SEAL_AFTER_MS = 2000;
        // Where each photographed side's carving sits in one turn of the impression (0..1, left to right): the
        // inscription, the goddess with raised hands, the worshipper, the seated figure under the crescent.
        const SCENE8_SEAL_SIDE_PHASE = [0.18, 0.39, 0.58, 0.83];
        const SCENE8_SEAL_TURN_OF_BAND = 859 / 560; // one turn of the impression is this many strip heights long
        const scene8SealStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let scene8SealTurns = 1; // how many turns the whole strip takes, measured when a roll starts
        let scene8SealTimer = null;

        // Shows the two sides nearest the phase, the nearer one on the bottom at full strength.
        function turnScene8Seal(phase) {
            phase = ((phase % 1) + 1) % 1;
            const w = SCENE8_SEAL_SIDE_PHASE.map((c) => {
                let d = Math.abs(phase - c);
                d = Math.min(d, 1 - d);
                return Math.max(0, 1 - d / 0.2);
            });
            const [a, b] = [0, 1, 2, 3].sort((i, j) => w[j] - w[i]);
            scene8SealSideEls.forEach((img, i) => {
                img.style.zIndex = i === a ? 1 : i === b ? 2 : 0;
                img.style.opacity = i === a ? 1 : i === b ? (w[b] / (w[a] + w[b] || 1)).toFixed(3) : 0;
            });
        }

        // p 0..1: how far along the strip the seal has rolled. In % so a resized window keeps it in place.
        function applyScene8SealRoll(p) {
            scene8SealEl.style.left = `${p * 100}%`;
            turnScene8Seal(p * scene8SealTurns);
            scene8BandEl.style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0)`;
        }
        const scene8SealTween = makeTween(applyScene8SealRoll);

        function rollScene8Seal() {
            clearTimeout(scene8SealTimer);
            scene8SealEl.getAnimations().forEach((a) => a.cancel());
            scene8SealCaptionEl.classList.remove('is-shown');
            const stripW = scene8StripEl.clientWidth;
            if (!stripW) return; // hidden (phones)
            scene8SealTurns = stripW / (scene8StripEl.clientHeight * SCENE8_SEAL_TURN_OF_BAND);
            scene8SealEl.style.opacity = '1';
            const lift = () => scene8SealEl.animate([{ transform: 'none' }, { transform: 'translate(6%, -14%) rotate(4deg)' }],
                { duration: scene8SealStill ? 0 : 500, easing: 'ease-out', fill: 'forwards' });
            if (scene8SealStill) {
                scene8SealTween.set(1);
                lift();
                scene8SealCaptionEl.classList.add('is-shown');
                return;
            }
            scene8SealTween.set(0);
            // set down on the clay, then rolled
            scene8SealEl.animate([{ transform: 'translateY(-40%)', opacity: 0 }, { transform: 'none', opacity: 1 }],
                { duration: 420, easing: 'cubic-bezier(0.3, 1.3, 0.6, 1)' });
            scene8SealTimer = setTimeout(() => {
                scene8SealTween.go(1, Math.min(3600, Math.max(2000, stripW * 6)), ease.inOutSine, () => {
                    lift();
                    scene8SealCaptionEl.classList.add('is-shown');
                });
            }, 450);
        }
        scene8StripEl.addEventListener('click', rollScene8Seal);

        /* ===================== Scene 9: the stones you walk up to, and the paper that leaves with you ===================== */
        // ✏️ 2026-11-22, the user's pick from output/ch2-redesign/s9-fx-mock.html (A, C, D and E there, at the
        // mock's default numbers). The page says stone can't be moved -- whoever wants to read it walks up to it --
        // and the next page is the papyrus you can carry, so:
        //   - the walk (a scrub, below): scrolling down walks you up to the frames. The gallery grows round the
        //     middle of the group, and Hammurabi's words, blurred from afar, come sharp once you are close;
        //   - the chisel: once the page is in, "ศิลาจารึก" is cut one letter at a time, chips flying (arrive);
        //   - too heavy to lift: click a frame and it strains, trembles and drops back with a thud and dust;
        //   - the exit: as the page leaves for Scene 10 the frames fall, the page shakes, and a papyrus floats
        //     down onto Scene 10's scroll (playExitFlourish); coming back lifts them into place again.
        // The chisel's tink and the thud are made with Web Audio (no files for them yet), silent when muted.
        // Reduced motion keeps only the walk. The frames must stay direct children of the gallery (Scene 9 is out
        // of DEPTH_PAGES): the frame maths below reads their offsets inside it.
        const scene9El = sceneEls[8];
        const scene9GalleryEl = scene9El.querySelector('.scene9-gallery');
        const scene9FrameEls = Array.from(scene9GalleryEl.querySelectorAll('.scene9-frame'));
        const scene9GlyphEls = Array.from(scene9El.querySelectorAll('.scene9-glyph'));
        const scene9NoteEl = scene9El.querySelector('.scene9-heavy-note');
        const scene9Still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const SCENE9_ZOOM = 1.6;             // ✏️ how close the walk gets: the gallery's scale at the end
        const SCENE9_WALK_SPAN = 600;        // ✏️ px of wheel for the whole walk (1200 until 2026-11-23)
        const SCENE9_CHISEL_MS = 260;        // ✏️ per letter
        const SCENE9_CHISEL_AFTER_MS = 1400; // into the arrival, as the label fades in
        const SCENE9_FALL_MS = 650;          // ✏️ how long the frames take to fall
        const SCENE9_SHAKE_PX = 4;           // ✏️ how hard the page shakes as they land
        const SCENE9_LIFT_MS = 1150;
        const SCENE9_DROP_DELAYS = [60, 0, 120, 30]; // ms per frame, so they don't fall as one
        const SCENE9_DROP_TILTS = [-7, 5, -3, 8];    // deg each frame tips as it falls
        // Each frame's painted part inside its 1920x1080 padded canvas (the alpha bounding box), as fractions.
        const SCENE9_BOXES = [[658, 310, 1263, 769], [709, 221, 1211, 858], [667, 158, 1253, 923], [713, 226, 1207, 854]]
            .map(([x0, y0, x1, y1]) => ({ x: x0 / 1920, y: y0 / 1080, w: (x1 - x0) / 1920, h: (y1 - y0) / 1080 }));

        const scene9FxEl = document.createElement('div');
        scene9FxEl.className = 'scene9-fx-layer';
        scene9FxEl.setAttribute('aria-hidden', 'true');
        document.body.appendChild(scene9FxEl);

        let scene9Scale = 1; // the gallery's scale right now (the walk)

        // A frame's angle on screen: its CSS rotate() plus whatever the rotate property adds (arrival, lift, fall).
        function scene9AngleOf(f) {
            const cs = getComputedStyle(f);
            const m = new DOMMatrixReadOnly(cs.transform === 'none' ? undefined : cs.transform);
            let a = Math.atan2(m.b, m.a);
            if (cs.rotate && cs.rotate !== 'none') a += parseFloat(cs.rotate) * Math.PI / 180;
            return a;
        }

        // viewport point -> the frame's own untransformed box (px from its top-left)
        function scene9ToLocal(f, px, py) {
            const r = f.getBoundingClientRect();
            const th = -scene9AngleOf(f);
            const dx = (px - (r.left + r.width / 2)) / scene9Scale;
            const dy = (py - (r.top + r.height / 2)) / scene9Scale;
            return {
                x: dx * Math.cos(th) - dy * Math.sin(th) + f.offsetWidth / 2,
                y: dx * Math.sin(th) + dy * Math.cos(th) + f.offsetHeight / 2,
            };
        }

        // the frame's own box -> viewport point
        function scene9ToViewport(f, lx, ly) {
            const r = f.getBoundingClientRect();
            const th = scene9AngleOf(f);
            const dx = (lx - f.offsetWidth / 2) * scene9Scale;
            const dy = (ly - f.offsetHeight / 2) * scene9Scale;
            return {
                x: r.left + r.width / 2 + dx * Math.cos(th) - dy * Math.sin(th),
                y: r.top + r.height / 2 + dx * Math.sin(th) + dy * Math.cos(th),
            };
        }

        // The topmost frame whose painted part (not its transparent padding) is under a viewport point, or -1.
        function scene9FrameAt(px, py) {
            const order = scene9FrameEls.map((f, i) => i)
                .sort((a, b) => (+getComputedStyle(scene9FrameEls[b]).zIndex || 0) - (+getComputedStyle(scene9FrameEls[a]).zIndex || 0));
            for (const i of order) {
                const f = scene9FrameEls[i];
                const p = scene9ToLocal(f, px, py);
                const b = SCENE9_BOXES[i];
                const W = f.offsetWidth;
                const H = f.offsetHeight;
                if (p.x >= b.x * W && p.x <= (b.x + b.w) * W && p.y >= b.y * H && p.y <= (b.y + b.h) * H) return i;
            }
            return -1;
        }

        // ---- sound: made here, no files; silent when muted ----
        let scene9Ac = null;
        function scene9Audio() {
            if (isMuted()) return null;
            try {
                scene9Ac = scene9Ac || new (window.AudioContext || window.webkitAudioContext)();
                if (scene9Ac.state === 'suspended') scene9Ac.resume();
                return scene9Ac;
            } catch (err) {
                return null;
            }
        }
        // A wheel turn doesn't count as a gesture that may start sound; a click, a key or a tap does.
        ['pointerdown', 'keydown', 'touchend'].forEach((t) => window.addEventListener(t, () => scene9Audio(), { passive: true }));

        function scene9Noise(c, secs) {
            const b = c.createBuffer(1, Math.ceil(c.sampleRate * secs), c.sampleRate);
            const d = b.getChannelData(0);
            for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
            return b;
        }

        // the chisel striking: a short metallic ring over a hiss
        function scene9Tink() {
            const c = scene9Audio();
            if (!c) return;
            const t = c.currentTime;
            const g = c.createGain();
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(0.22, t + 0.004);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
            g.connect(c.destination);
            [2650, 3990, 5300].forEach((hz, k) => {
                const o = c.createOscillator();
                o.frequency.value = hz * (0.97 + Math.random() * 0.06);
                const og = c.createGain();
                og.gain.value = [1, 0.5, 0.25][k];
                o.connect(og).connect(g);
                o.start(t);
                o.stop(t + 0.18);
            });
            const n = c.createBufferSource();
            n.buffer = scene9Noise(c, 0.05);
            const hp = c.createBiquadFilter();
            hp.type = 'highpass';
            hp.frequency.value = 3000;
            const ng = c.createGain();
            ng.gain.setValueAtTime(0.25, t);
            ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
            n.connect(hp).connect(ng).connect(c.destination);
            n.start(t);
        }

        // stone landing: a falling low tone under a muffled crunch
        function scene9Thud(power) {
            const c = scene9Audio();
            if (!c) return;
            const t = c.currentTime;
            const o = c.createOscillator();
            o.type = 'sine';
            o.frequency.setValueAtTime(95, t);
            o.frequency.exponentialRampToValueAtTime(38, t + 0.35);
            const g = c.createGain();
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(0.7 * power, t + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
            o.connect(g).connect(c.destination);
            o.start(t);
            o.stop(t + 0.55);
            const n = c.createBufferSource();
            n.buffer = scene9Noise(c, 0.4);
            const lp = c.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.value = 500;
            const ng = c.createGain();
            ng.gain.setValueAtTime(0.5 * power, t);
            ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
            n.connect(lp).connect(ng).connect(c.destination);
            n.start(t);
        }

        // dust puffs rising round a viewport point
        function scene9Dust(x, y, count, spread) {
            for (let k = 0; k < count; k++) {
                const d = document.createElement('div');
                d.className = 'scene9-dust';
                const size = 24 + Math.random() * 46;
                d.style.width = `${size}px`;
                d.style.height = `${size}px`;
                scene9FxEl.appendChild(d);
                const sx = x + (Math.random() - 0.5) * spread;
                const ex = sx + (sx < x ? -1 : 1) * (30 + Math.random() * 90);
                const ey = y - 20 - Math.random() * 50;
                d.animate([
                    { transform: `translate(${sx - size / 2}px, ${y - size / 2}px) scale(0.4)`, opacity: 0 },
                    { opacity: 1, offset: 0.15 },
                    { transform: `translate(${ex - size / 2}px, ${ey - size / 2}px) scale(1.6)`, opacity: 0 },
                ], { duration: 900 + Math.random() * 600, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' }).onfinish = () => d.remove();
            }
        }

        function shakeScene9(px) {
            scene9El.animate([
                { translate: '0 0' }, { translate: `${px}px ${-px * 0.7}px` }, { translate: `${-px * 0.8}px ${px * 0.5}px` },
                { translate: `${px * 0.4}px ${-px * 0.3}px` }, { translate: '0 0' },
            ], { duration: 360, easing: 'ease-out' });
        }

        // ---- the walk: w = 0 where you stand, 1 up close ----
        // T is the middle of the group of frames (their painted parts) in the gallery's own px; S is where it ends
        // up, the middle of the screen a little low.
        function scene9WalkGeometry() {
            const pts = scene9FrameEls.map((f, i) => ({
                cx: f.offsetLeft + f.offsetWidth / 2,
                cy: f.offsetTop + f.offsetHeight / 2,
                hw: SCENE9_BOXES[i].w * f.offsetWidth / 2,
                hh: SCENE9_BOXES[i].h * f.offsetHeight / 2,
            }));
            const x0 = Math.min(...pts.map((p) => p.cx - p.hw));
            const x1 = Math.max(...pts.map((p) => p.cx + p.hw));
            const y0 = Math.min(...pts.map((p) => p.cy - p.hh));
            const y1 = Math.max(...pts.map((p) => p.cy + p.hh));
            return {
                T: { x: (x0 + x1) / 2, y: (y0 + y1) / 2 },
                S: { x: scene9El.clientWidth * 0.5 - scene9GalleryEl.offsetLeft, y: scene9El.clientHeight * 0.56 - scene9GalleryEl.offsetTop },
            };
        }

        function applyScene9Walk(w) {
            scene9El.style.setProperty('--scene9-walk', w.toFixed(4));
            scene9El.classList.toggle('is-walked', w > 0.04);
            scene9Scale = 1 + (SCENE9_ZOOM - 1) * w;
            if (w <= 0) {
                scene9GalleryEl.style.transform = '';
                scene9GalleryEl.style.transformOrigin = '';
                return;
            }
            const { T, S } = scene9WalkGeometry();
            scene9GalleryEl.style.transformOrigin = `${T.x.toFixed(1)}px ${T.y.toFixed(1)}px`;
            scene9GalleryEl.style.transform = `translate(${((S.x - T.x) * w).toFixed(1)}px, ${((S.y - T.y) * w).toFixed(1)}px) scale(${scene9Scale.toFixed(4)})`;
        }
        const scene9WalkTween = makeTween(applyScene9Walk);
        // The walk's end point comes from the layout, so a resize mid-walk works it out again.
        window.addEventListener('resize', () => {
            if (scene9WalkTween.value > 0) applyScene9Walk(scene9WalkTween.value);
        });

        // ---- the chisel ----
        let scene9ChiselTimers = [];
        let scene9Chiseled = false; // cut, or being cut: it plays once (the ribbon starts it over)

        // a spark at the chisel's edge and a few stone chips falling away
        function scene9Chips(x, y) {
            const spark = document.createElement('div');
            spark.className = 'scene9-spark';
            spark.style.transform = `translate(${x}px, ${y}px)`;
            scene9FxEl.appendChild(spark);
            spark.animate([{ opacity: 1, scale: 0.4 }, { opacity: 0, scale: 1.4 }], { duration: 260, easing: 'ease-out' }).onfinish = () => spark.remove();
            for (let k = 0; k < 7; k++) {
                const chip = document.createElement('div');
                chip.className = 'scene9-chip';
                const s = 2 + Math.random() * 3;
                chip.style.width = `${s}px`;
                chip.style.height = `${s * (0.6 + Math.random() * 0.8)}px`;
                if (Math.random() < 0.35) chip.style.background = '#d9b46a';
                scene9FxEl.appendChild(chip);
                const vx = (Math.random() - 0.3) * 120;
                const vy = -60 - Math.random() * 90;
                const steps = [];
                for (let n = 0; n <= 6; n++) {
                    const t = n / 6;
                    steps.push({
                        transform: `translate(${x + vx * t}px, ${y + vy * t + 260 * t * t}px) rotate(${t * 540 * (vx > 0 ? 1 : -1)}deg)`,
                        opacity: t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3,
                    });
                }
                chip.animate(steps, { duration: 520 + Math.random() * 260, easing: 'linear' }).onfinish = () => chip.remove();
            }
        }

        function resetScene9Chisel() {
            scene9ChiselTimers.forEach(clearTimeout);
            scene9ChiselTimers = [];
            scene9GlyphEls.forEach((g) => g.classList.remove('is-cut'));
            scene9Chiseled = false;
        }

        function playScene9Chisel(afterMs) {
            if (scene9Still) return; // the label simply shows (css)
            resetScene9Chisel();
            scene9Chiseled = true;
            scene9GlyphEls.forEach((g, k) => {
                scene9ChiselTimers.push(setTimeout(() => {
                    g.classList.add('is-cut');
                    const r = g.getBoundingClientRect();
                    scene9Chips(r.right - r.width * 0.2, r.top + r.height * 0.35);
                    scene9Tink();
                }, afterMs + k * SCENE9_CHISEL_MS));
            });
        }

        // ---- too heavy to lift ----
        let scene9Hover = -1;
        const scene9Lifting = new Set();
        let scene9FramesDown = false; // fallen with the exit and not lifted back yet
        let scene9NoteAnim = null;

        function scene9CanLift() {
            return !scene9Still && sceneIndex === 8 && !sceneTransitioning && ready[8] && !scene9FramesDown;
        }

        function setScene9Hover(i) {
            if (i === scene9Hover) return;
            if (scene9Hover >= 0) scene9FrameEls[scene9Hover].classList.remove('is-lift-hover');
            scene9Hover = i;
            if (i >= 0) scene9FrameEls[i].classList.add('is-lift-hover');
            scene9GalleryEl.style.cursor = i >= 0 ? 'pointer' : '';
        }

        // Only a frame's painted part counts (the images are mostly transparent padding), so it is worked out
        // from the frame boxes rather than from the event's target.
        window.addEventListener('pointermove', (e) => {
            if (sceneIndex !== 8 && scene9Hover < 0) return;
            const overGallery = e.target instanceof Element && scene9GalleryEl.contains(e.target);
            setScene9Hover(e.pointerType === 'mouse' && overGallery && scene9CanLift() ? scene9FrameAt(e.clientX, e.clientY) : -1);
        }, { passive: true });

        scene9GalleryEl.addEventListener('click', (e) => {
            if (!scene9CanLift()) return;
            const i = scene9FrameAt(e.clientX, e.clientY);
            if (i >= 0 && !scene9Lifting.has(i)) liftScene9Frame(i, e.clientX, e.clientY);
        });

        // The frame strains up, trembles, and drops back with a thud; the note rises from the click.
        function liftScene9Frame(i, cx, cy) {
            const f = scene9FrameEls[i];
            scene9Lifting.add(i);
            f.animate([
                { translate: '0 0', rotate: '0deg' },
                { translate: '0 -9px', rotate: '0deg', offset: 0.14 },
                { translate: '2px -12px', rotate: '0.5deg', offset: 0.22 },
                { translate: '-2px -11px', rotate: '-0.5deg', offset: 0.3 },
                { translate: '2px -12px', rotate: '0.4deg', offset: 0.38 },
                { translate: '-1px -10px', rotate: '-0.3deg', offset: 0.46 },
                { translate: '1px -11px', rotate: '0.2deg', offset: 0.54 },
                { translate: '0 3px', rotate: '0deg', offset: 0.66, easing: 'ease-out' },
                { translate: '0 -3px', rotate: '0deg', offset: 0.76 },
                { translate: '0 1px', rotate: '0deg', offset: 0.86 },
                { translate: '0 0', rotate: '0deg' },
            ], { duration: SCENE9_LIFT_MS, easing: 'linear', composite: 'add' }).onfinish = () => scene9Lifting.delete(i);
            setTimeout(() => {
                scene9Thud(0.8);
                shakeScene9(3);
                const b = SCENE9_BOXES[i];
                const W = f.offsetWidth;
                const H = f.offsetHeight;
                const p = scene9ToViewport(f, (b.x + b.w / 2) * W, (b.y + b.h) * H);
                scene9Dust(p.x, p.y, 12, b.w * W * scene9Scale * 0.8);
            }, SCENE9_LIFT_MS * 0.66);
            const r = scene9El.getBoundingClientRect();
            const x = cx - r.left;
            const y = cy - r.top;
            if (scene9NoteAnim) scene9NoteAnim.cancel();
            scene9NoteAnim = scene9NoteEl.animate([
                { transform: `translate(${x}px, ${y - 10}px) translate(-50%, -100%)`, opacity: 0 },
                { opacity: 1, offset: 0.15 },
                { opacity: 1, offset: 0.7 },
                { transform: `translate(${x}px, ${y - 44}px) translate(-50%, -100%)`, opacity: 0 },
            ], { duration: 1700, easing: 'ease-out' });
        }

        // ---- the exit: the stones fall, the paper floats on ----
        let scene9DropAnims = [];
        let scene9PaperEl = null;

        function dropScene9Frames() {
            scene9DropAnims.forEach((a) => a.cancel());
            scene9DropAnims = scene9FrameEls.map((f, i) => f.animate([
                { translate: '0 0', rotate: '0deg' },
                { translate: '0 80dvh', rotate: `${SCENE9_DROP_TILTS[i]}deg` },
            ], { duration: SCENE9_FALL_MS, delay: SCENE9_DROP_DELAYS[i], easing: 'cubic-bezier(0.55, 0, 1, 0.45)', fill: 'forwards' }));
            scene9FramesDown = true;
        }

        function raiseScene9Frames(delay) {
            const anims = scene9DropAnims;
            scene9DropAnims = [];
            scene9FramesDown = false;
            scene9FrameEls.forEach((f, i) => {
                if (anims[i]) anims[i].cancel();
                f.animate([
                    { translate: '0 80dvh', rotate: `${SCENE9_DROP_TILTS[i]}deg` },
                    { translate: '0 0', rotate: '0deg' },
                ], { duration: 1100, delay: delay + SCENE9_DROP_DELAYS[i] * 2, easing: 'cubic-bezier(0.34, 1.25, 0.64, 1)', fill: 'backwards' });
            });
        }

        function removeScene9Paper() {
            if (scene9PaperEl) scene9PaperEl.remove();
            scene9PaperEl = null;
        }

        // A papyrus sways down from the top right and lands where Scene 10's scroll will be once the page has slid
        // up (Scene 10 sits one page below), then fades as that scroll unfurls.
        function floatScene9Paper(leadMs) {
            const real = sceneEls[9].querySelector('.scene10-scroll-wrap');
            if (!real) return;
            removeScene9Paper();
            const r = real.getBoundingClientRect();
            const w = real.offsetWidth;
            const h = real.offsetHeight;
            const ex = r.left + r.width / 2 - w / 2;
            const ey = r.top + r.height / 2 - window.innerHeight - h / 2;
            const paper = document.createElement('img');
            paper.className = 'scene9-paper';
            // the very picture it lands on (a tight cut-out, so it fills the same w x h box)
            paper.src = real.querySelector('img').src;
            paper.alt = '';
            paper.style.width = `${w}px`;
            paper.style.height = `${h}px`;
            scene9FxEl.appendChild(paper);
            scene9PaperEl = paper;
            const sx = window.innerWidth * 0.78 - w / 2;
            const sy = -h * 1.3;
            const start = SCENE9_FALL_MS * 0.35;
            const dur = Math.max(900, leadMs + 900 - start);
            const lerp = (a, b, t) => a + (b - a) * t;
            const steps = [];
            for (let n = 0; n <= 14; n++) {
                const t = n / 14;
                const e = 1 - Math.pow(1 - t, 2.2);
                const sway = Math.sin(t * Math.PI * 2.6) * (1 - t);
                steps.push({
                    transform: `translate(${lerp(sx, ex, t) + sway * window.innerWidth * 0.06}px, ${lerp(sy, ey, e)}px) rotate(${lerp(16, -4, t) + sway * 14}deg) scale(${lerp(0.7, 1, t)})`,
                    opacity: n === 0 ? 0 : 1,
                });
            }
            setTimeout(() => playSfx('paperFloat'), start);
            paper.animate(steps, { duration: dur, delay: start, easing: 'linear', fill: 'both' }).onfinish = () => {
                paper.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease', fill: 'forwards' }).onfinish = () => {
                    if (scene9PaperEl === paper) removeScene9Paper();
                };
            };
        }

        // Returns how long the slide waits: the frames hit the ground just before the page moves.
        function playScene9Exit() {
            if (scene9Still) return 0;
            setScene9Hover(-1);
            dropScene9Frames();
            setTimeout(() => {
                scene9Thud(1);
                shakeScene9(SCENE9_SHAKE_PX);
                for (let k = 0; k < 5; k++) scene9Dust(window.innerWidth * (0.25 + k * 0.12), window.innerHeight + 10, 6, 120);
            }, SCENE9_FALL_MS * 0.92 + 60);
            const lead = SCENE9_FALL_MS + 140;
            floatScene9Paper(lead);
            return lead;
        }

        // ✏️ Scene 10 has no beat since 2026-11-22: its seven Mayan calendar discs, which ran round once on a
        // scroll, were taken off the page (the user: too busy). On 2026-11-23 the user turned down the replacement
        // beats too (output/ch2-redesign/s10-beat-mock.html: a boat, papyrus-making, scribe's tools), so the page
        // just holds for the usual two scrolls.

        /* ===================== Scene 11: the closing sentence rises as the page arrives ===================== */
        // Started as a mirror of Chapter 1's ending (a 50 -> -100px rise); the end point sits at -50px here.
        const SCENE11_TEXT_FROM_PX = 50;
        const SCENE11_TEXT_TO_PX = -50; // the dust's layout (below) works out where this leaves the text

        function applyScene11Text(t) {
            // The fade completes at 80% of the rise, so the sentence is readable before it stops.
            scene11TextEl.style.opacity = mapRange(t, 0, 0.8, 0, 1);
            const y = mapRange(t, 0, 1, SCENE11_TEXT_FROM_PX, SCENE11_TEXT_TO_PX);
            // An inline transform replaces the CSS translate(-50%, -50%), so the centring is restated here.
            scene11TextEl.style.transform = `translate(-50%, calc(-50% + ${y}px))`;
        }
        const scene11Tween = makeTween(applyScene11Text);
        scene11Tween.set(0);

        /* ===================== Scene 11: the papyrus crumbles to dust with the wheel (a scrub, below) ===================== */
        // ✏️ 2026-11-19, from the ideas mock. The scroll is sampled on a grid; every opaque cell becomes a speck
        // with its own release point (edges first, the middle last). A released cell is cut out of the scroll and
        // flies up as dust. When it has all gone, the candle and the feather of the closing lines appear.
        const scene11El = sceneEls[10];
        const dustEl = scene11El.querySelector('.scene11-dust');
        const dustCanvas = dustEl.querySelector('canvas');
        const dustCtx = dustCanvas.getContext('2d');
        const dustCandleEl = dustEl.querySelector('.scene11-candle');
        const dustFeatherEl = dustEl.querySelector('.scene11-feather');
        const dustHintEl = dustEl.querySelector('.scene11-dust-hint');
        const FEATHER_ASPECT = 454 / 540; // red_feather_crop.webp
        const DUST_CELL_PX = 4;
        const DUST_MAX_SPECKS = 2600;
        const dustPapyrus = new Image();
        dustPapyrus.src = 'assets/img/chapter2/papyrus_hieratic_scroll_crop.webp';
        let dustCells = [];
        let dustSpecks = [];
        let dustRect = null;
        let dustDpr = 1;
        let dustShown = 0;
        let dustRafId = null;
        let dustLastFrame = 0;

        // Everything sits in the band between the top of the page and the closing lines, so it is measured.
        // offsetTop ignores the text's rise, so the text's top is worked out for where applyScene11Text leaves it.
        // ✏️ 2026-12-06: the band started under the quote; the quote is a window over the page now, so it starts
        // 12% down, under the navbar.
        function layoutScene11Dust() {
            const w = dustCanvas.clientWidth || window.innerWidth;
            const h = dustCanvas.clientHeight || window.innerHeight;
            dustDpr = Math.min(1.5, window.devicePixelRatio || 1);
            dustCanvas.width = Math.round(w * dustDpr);
            dustCanvas.height = Math.round(h * dustDpr);
            if (!dustPapyrus.naturalWidth) return;
            const narrow = w < 700;
            const bandTopRaw = h * 0.12;
            const bandBotRaw = scene11TextEl.offsetTop - scene11TextEl.offsetHeight / 2 + SCENE11_TEXT_TO_PX;
            const gap = Math.max(8, h * 0.02);
            const bandTop = bandTopRaw + gap;
            const bandBot = bandBotRaw - gap;
            const bandH = Math.max(60, bandBot - bandTop);
            const ph = Math.min(h * (narrow ? 0.15 : 0.3), bandH);
            const pw = ph * dustPapyrus.naturalWidth / dustPapyrus.naturalHeight;
            dustRect = { x: (w - pw) / 2, y: bandTop + (bandH - ph) / 2, w: pw, h: ph };

            // the candle and the feather stand on the band's floor (their flame and glow rise into it)
            const ch = Math.min(h * (narrow ? 0.07 : 0.1), bandH * 0.62);
            Object.assign(dustCandleEl.style, { top: `${(bandBot - ch).toFixed(1)}px`, height: `${ch.toFixed(1)}px`, width: `${(ch * 0.22).toFixed(1)}px` });
            const fw = ch * 1.3;
            // the feather's -14deg tilt reaches a little lower than its box
            Object.assign(dustFeatherEl.style, { width: `${fw.toFixed(1)}px`, top: `${(bandBot - fw * FEATHER_ASPECT - fw * 0.13).toFixed(1)}px`, left: `calc(50% + ${(ch * 0.3).toFixed(1)}px)` });
            // the hint sits beside the scroll: under it there is no room on short windows
            Object.assign(dustHintEl.style, { left: `${(dustRect.x + dustRect.w + 14).toFixed(1)}px`, top: `${(dustRect.y + dustRect.h / 2).toFixed(1)}px`, transform: 'translateY(-50%)' });

            const off = document.createElement('canvas');
            off.width = Math.round(pw);
            off.height = Math.round(ph);
            const o = off.getContext('2d');
            o.drawImage(dustPapyrus, 0, 0, off.width, off.height);
            const px = o.getImageData(0, 0, off.width, off.height).data;
            const G = DUST_CELL_PX;
            dustCells = [];
            for (let y = 0; y < off.height; y += G) {
                for (let x = 0; x < off.width; x += G) {
                    const i = ((Math.min(off.height - 1, y + (G >> 1))) * off.width + Math.min(off.width - 1, x + (G >> 1))) * 4;
                    if (px[i + 3] < 60) continue;
                    const dx = (x / off.width - 0.5) * 2;
                    const dy = (y / off.height - 0.5) * 2;
                    const d = Math.min(1, Math.hypot(dx * 1.1, dy));
                    dustCells.push({
                        x: dustRect.x + x, y: dustRect.y + y,
                        c: `rgb(${px[i]},${px[i + 1]},${px[i + 2]})`,
                        t0: (1 - d) * 0.78 + Math.random() * 0.2 + 0.01, // the edges go first, the middle last, a little ragged
                    });
                }
            }
            kickScene11Dust();
        }
        dustPapyrus.addEventListener('load', layoutScene11Dust);
        window.addEventListener('resize', layoutScene11Dust);
        if (document.fonts) document.fonts.ready.then(layoutScene11Dust);

        function drawScene11Dust(dt) {
            const w = dustCanvas.width / dustDpr;
            const h = dustCanvas.height / dustDpr;
            dustCtx.setTransform(dustDpr, 0, 0, dustDpr, 0, 0);
            dustCtx.clearRect(0, 0, w, h);
            if (!dustRect) return;
            if (dustShown < 0.999) {
                dustCtx.drawImage(dustPapyrus, dustRect.x, dustRect.y, dustRect.w, dustRect.h);
                dustCtx.globalCompositeOperation = 'destination-out';
                for (const c of dustCells) {
                    if (c.t0 < dustShown) dustCtx.fillRect(c.x - 0.3, c.y - 0.3, DUST_CELL_PX + 0.6, DUST_CELL_PX + 0.6);
                }
                dustCtx.globalCompositeOperation = 'source-over';
            }
            for (let i = dustSpecks.length - 1; i >= 0; i--) {
                const f = dustSpecks[i];
                f.age += dt;
                if (f.age > f.life) {
                    dustSpecks.splice(i, 1);
                    continue;
                }
                f.vy -= 8 * dt;
                f.x += (f.vx + Math.sin(f.age * 3 + f.ph) * 18) * dt;
                f.y += f.vy * dt;
                dustCtx.globalAlpha = (1 - f.age / f.life) * 0.9;
                dustCtx.fillStyle = f.c;
                dustCtx.fillRect(f.x, f.y, f.s, f.s);
            }
            dustCtx.globalAlpha = 1;
        }

        // Draws a frame, and keeps drawing while specks are still in the air.
        function dustFrame(now) {
            const dt = Math.min(0.05, (now - dustLastFrame) / 1000);
            dustLastFrame = now;
            drawScene11Dust(dt);
            dustRafId = dustSpecks.length ? requestAnimationFrame(dustFrame) : null;
        }

        function kickScene11Dust() {
            if (dustRafId !== null) return;
            dustLastFrame = performance.now();
            dustRafId = requestAnimationFrame(dustFrame);
        }

        // p: 0 = the whole scroll, 1 = all dust. Moving forward releases the cells whose turn has come.
        function applyScene11Dust(p) {
            const prev = dustShown;
            dustShown = p;
            if (p > prev) {
                for (const c of dustCells) {
                    if (c.t0 < prev || c.t0 >= p || dustSpecks.length >= DUST_MAX_SPECKS) continue;
                    dustSpecks.push({
                        x: c.x, y: c.y, c: c.c, age: 0,
                        vx: 10 + Math.random() * 45, vy: -(20 + Math.random() * 60),
                        life: 1.3 + Math.random() * 1.4, s: 1.2 + Math.random() * 2.2, ph: Math.random() * 6.28,
                    });
                }
            }
            dustEl.classList.toggle('is-started', p > 0.02);
            dustEl.classList.toggle('is-gone', p > 0.97);
            kickScene11Dust();
        }
        const dustTween = makeTween(applyScene11Dust);

        /* ===================== Beats ===================== */
        // Pages with steps to play before the page can be left, keyed by page index. get() is the step the
        // page is at (or heading to), run(b) plays toward step b, busy() is true while a step is playing,
        // reset() puts the page back at its start at once (the ribbon starts a page over).
        const beats = {
            2: {
                count: 1,
                get: () => scene3SlideIndex,
                run: (b) => goToSubSlide(b),
                busy: () => subTransitioning,
                reset: resetSubSlide,
            },
            4: {
                count: 1,
                get: () => nemesTween.target,
                run: (b) => nemesTween.go(b, 1600, ease.outCubic),
                busy: () => nemesTween.busy,
                reset: () => nemesTween.set(0),
            },
            // ✏️ 2026-12-02: Scene 6's water and sledge (the user's E: the first scroll plays it)
            5: {
                count: 1,
                get: () => scene6Step,
                run: (b) => (b === 1 ? playScene6() : unplayScene6()),
                busy: () => performance.now() < scene6BusyUntil,
                reset: resetScene6,
            },
            6: {
                count: 1,
                get: () => (scene7Tilted ? 1 : 0),
                run: (b) => setScene7Tilt(b === 1),
                busy: () => performance.now() < scene7TiltBusyUntil,
                reset: () => setScene7Tilt(false),
            },
        };

        /* ===================== Scrubs ===================== */
        // Two things still follow the wheel itself, as they did before the rewrite (the user's call, 2026-11-15):
        // Scene 1's coins and Scene 4's feather; Scene 2's pyramid-then-discs and Scene 11's papyrus joined them
        // on 2026-11-19, Scene 9's walk on 2026-11-22. Every wheel event moves them by deltaY / span -- span is
        // the px of wheel for the whole run -- and scrolling back runs them backwards. A short tween carries the picture to each new point,
        // so it glides instead of jumping a notch at a time. Scene 1's coins open the next page the moment they
        // finish their two turns, and Scene 2's discs the moment they have rolled off; the others, once full,
        // hand over to the two-scroll hold like any page.
        const SCRUB_FOLLOW_MS = 600; // tween length for a whole 0 -> 1 jump; one notch is a fraction of it
        const scrubs = {
            // ✏️ Spans halved on 2026-11-23 (the user: too many scrolls). The coins' and the feather's are also
            // the `span` of their sounds in AUDIO_CONFIG.motion; change both together.
            0: {
                span: 225,
                target: 0,
                tween: coinTween,
                leaveWhenFull: true,
                // Once the coins' pop-in is over JS owns their transform anyway; this makes sure.
                start: () => {
                    coin1El.style.animation = 'none';
                    coin2El.style.animation = 'none';
                },
            },
            // ✏️ 2026-11-19: Scene 2 builds the pyramid, then rolls the discs off with the wheel and goes on
            // (applyScene2Scrub). Scrolling back rolls the discs back, then takes the pyramid down.
            1: {
                span: SCENE2_PYRAMID_SPAN + SCENE2_ROLL_SPAN,
                target: 0,
                tween: scene2Tween,
                leaveWhenFull: true,
                start: () => {},
                // the discs glide slower than the pyramid builds
                followMs: (from, to) => (Math.max(from, to) > SCENE2_SPLIT ? SCENE2_ROLL_FOLLOW_MS : SCRUB_FOLLOW_MS),
                // Unlike the coins (two turns end where they began), the discs and the pyramid can't drop back to
                // 0 as the page goes: let the discs finish rolling off, then turn the page, and leave the scrub at
                // the split -- pyramid up, discs off to the right -- for arrive(1) to roll them back in.
                leave: (i) => {
                    const s = scrubs[i];
                    s.leaving = true;
                    s.target = 1;
                    s.tween.go(1, SCENE2_ROLL_FOLLOW_MS, ease.outCubic, () => {
                        s.leaving = false;
                        goToScene(i + 1);
                        setScene2Quietly(SCENE2_SPLIT);
                        s.target = SCENE2_SPLIT;
                    });
                },
            },
            // Scene 11's papyrus, like the feather, hands over to the two-scroll hold once full; scrolling back
            // puts the scroll back together.
            3: {
                span: 1200,
                target: 0,
                tween: featherTween,
                leaveWhenFull: false,
                start: () => { scene4FeatherPath = null; }, // measure the words afresh
            },
            // ✏️ Scene 9's walk up to the stones (2026-11-22): once you are there it hands over to the two-scroll
            // hold, and scrolling back walks you away again.
            8: {
                span: SCENE9_WALK_SPAN,
                target: 0,
                tween: scene9WalkTween,
                leaveWhenFull: false,
                start: () => {},
            },
            10: {
                span: 700,
                target: 0,
                tween: dustTween,
                leaveWhenFull: false,
                start: () => {},
            },
        };

        function resetScrub(i) {
            scrubs[i].leaving = false;
            scrubs[i].target = 0;
            scrubs[i].tween.set(0);
        }

        // Moves page i's scrub by one wheel event. Returns false when it is already at the end the wheel is
        // pushing toward, so the event falls through to the page rules (the hold, or going back).
        function moveScrub(i, deltaY) {
            const s = scrubs[i];
            if (s.leaving) return true; // Scene 2's discs are finishing their roll before the page turns
            let next = Math.max(0, Math.min(1, s.target + deltaY / s.span));
            // Snap the float drift of many small steps, or six notches down and six back up would stop
            // a hair above 0 -- one word still showing and the feather off its rest spot.
            if (next < 1e-6) next = 0;
            else if (next > 1 - 1e-6) next = 1;
            // Scene 2's discs still rolling in as the page arrives: the pyramid may build, but the discs' part
            // waits at the split, or glyphTween.set would cut their roll short and they would jump.
            if (i === 1 && glyphTween.busy && next > SCENE2_SPLIT) {
                next = Math.max(s.target, SCENE2_SPLIT);
                if (next === s.target) return true; // swallowed: the discs aren't at rest yet
            }
            if (next === s.target) return false;
            // Only Scene 1 waits for its arrival (the coins' pop-in, which start() would cut). Every other page's
            // scrub moves at once and its arrival plays on underneath (2026-11-23).
            if (i === 0 && !ready[0]) return true;
            if (s.target === 0 && s.tween.value === 0) s.start();
            s.target = next;
            if (next >= 1 && s.leaveWhenFull && s.leave) {
                s.leave(i);
            } else if (next >= 1 && s.leaveWhenFull) {
                // Two whole turns end where they started, so the coins drop back to 0 with no jump.
                s.tween.go(1, SCRUB_FOLLOW_MS, ease.outCubic, () => s.tween.set(0));
                s.target = 0;
                goToScene(i + 1);
            } else {
                s.tween.go(next, s.followMs ? s.followMs(s.tween.value, next) : SCRUB_FOLLOW_MS, ease.outCubic);
            }
            return true;
        }

        /* ===================== The quotes ===================== */
        // ✏️ 2026-12-06 (the user: the quotes were hard to read where they sat on the pictures): each is a full-screen
        // window over its page, as in chapter 4, brought up by a scroll of its own. Scenes 4 and 9 bring it up after
        // their scrub (the feather has written, you have walked up to the stones); Scene 11 before its dust, and the
        // scroll after takes it away and starts the dust; Scenes 8 and 10, which have nothing else to play, on the
        // first scroll -- the one that used to do nothing -- so they still take two. A scroll back takes a quote away
        // first. It counts as the first of the two scrolls like any beat (countEffectAsFirst).
        // after = after the page's scrub, before = before it, only = the page has no scrub.
        const QUOTE_PAGES = { 3: 'after', 7: 'only', 8: 'after', 9: 'only', 10: 'before' };
        const quoteEls = {};
        Object.keys(QUOTE_PAGES).forEach((i) => { quoteEls[i] = sceneEls[i].querySelector('.scene-quote'); });
        let quoteRoundAt = NaN; // the round that brought a quote up or took it away: its other events are spent

        function isQuoteOn(i) {
            return quoteEls[i].classList.contains('is-q');
        }

        // instant: no fade (a page arriving afresh, which comes in clean)
        function setQuote(i, on, instant) {
            const el = quoteEls[i];
            if (!el || isQuoteOn(i) === on) return;
            if (instant) {
                el.style.transition = 'none';
                el.querySelector('figure').style.transition = 'none';
            }
            el.classList.toggle('is-q', on);
            el.setAttribute('aria-hidden', String(!on));
            if (instant) {
                void el.offsetWidth; // let the change land before the transitions come back
                el.style.transition = '';
                el.querySelector('figure').style.transition = '';
            }
        }

        // One new round on a quote page. Returns true when the round went to the quote.
        function quoteStep(i, dir) {
            const kind = QUOTE_PAGES[i];
            const on = isQuoteOn(i);
            if (dir > 0) {
                if (on) {
                    // Scene 11: the scroll after the quote takes it away and goes on into the dust (false: the
                    // same event then drives the scrub)
                    if (kind === 'before') setQuote(i, false);
                    return false;
                }
                const t = scrubs[i] ? scrubs[i].target : 0;
                const due = kind === 'only' || (kind === 'after' && t >= 1) || (kind === 'before' && t <= 0);
                if (!due) return false;
                setQuote(i, true);
                quoteRoundAt = roundStartAt;
                countEffectAsFirst(kind === 'before' ? 0 : 1);
                return true;
            }
            if (!on) return false;
            setQuote(i, false);
            quoteRoundAt = roundStartAt;
            countEffectAsFirst(kind === 'after' ? 0 : -1); // after: the scrub plays back next
            return true;
        }

        /* ===================== Page changes ===================== */
        // The flourish a page change plays on the way out. Returns how long to wait before the slide
        // starts, so a door can open before the page moves.
        function playExitFlourish(from, to) {
            if (from === 1 && to === 2) {
                glyphTween.go(1, 1400, ease.inCubic);
                return 150;
            }
            if (from === 8 && to === 9) {
                setQuote(8, false); // or the window would hide the frames falling
                return playScene9Exit();
            }
            return 0;
        }

        // What a page does as it comes into view: its arrival the first time, plus putting back anything a
        // flourish moved (Scene 2's discs roll back in, Scene 9's frames rise).
        function arrive(i) {
            if (i === 1) fitScene2Pyramid();
            if (i === 1 && glyphTween.value !== 0) glyphTween.go(0, 1900, ease.outCubic);
            if (i === 8) {
                removeScene9Paper(); // back before the papyrus had landed
                if (scene9FramesDown) raiseScene9Frames(50);
                if (!scene9Chiseled) playScene9Chisel(SCENE9_CHISEL_AFTER_MS);
            }
            if (arrived[i]) return;
            arrived[i] = true;
            sceneEls[i].classList.add('is-arriving');
            let readyMs = ARRIVAL_MS[i];
            if (i === 5) {
                scene6ArrivedAt = performance.now();
                setTimeout(showScene6Ring, SCENE6_RING_AFTER_MS);
            }
            if (i === 6) readyMs = revealScene7Text();
            if (i === 7) scene8SealTimer = setTimeout(rollScene8Seal, SCENE8_SEAL_AFTER_MS);
            if (i === 10) scene11Tween.go(1, 2400, ease.outCubic);
            setTimeout(() => {
                ready[i] = true;
                sceneEls[i].classList.add('is-ready');
            }, readyMs);
        }

        // ✏️ Every page is dark since 2026-11-19, so the navbar is light throughout (css/chapter2.css); the
        // .is-dark-scene toggle for the two dark-wall pages is gone.
        function slideTo(i) {
            trackEl.style.transition = '';
            trackEl.style.transform = `translateY(-${i * 100}dvh)`;
            TimelineNav.setActive(i);
            kickAudioLoop();
            setTimeout(() => arrive(i), ARRIVE_AFTER_MS);
            setTimeout(() => {
                sceneTransitioning = false;
                settledAt = performance.now();
            }, SCENE_TRANSITION_MS);
        }

        function goToScene(newIndex) {
            if (sceneTransitioning || newIndex < 0 || newIndex >= SCENE_COUNT || newIndex === sceneIndex) return;
            const from = sceneIndex;
            sceneTransitioning = true;
            sceneIndex = newIndex;
            resetHold();
            scene6PopupSledgeEl.classList.remove('show');
            // A page arrived at going on comes in clean, its quote still to come; going back, a quote that was up
            // is still up, at rest (nothing replays on the way back).
            if (newIndex > from && QUOTE_PAGES[newIndex]) setQuote(newIndex, false, true);
            const leadMs = playExitFlourish(from, newIndex);
            if (leadMs > 0) setTimeout(() => slideTo(newIndex), leadMs);
            else slideTo(newIndex);
        }

        /* ===================== Holding a page ===================== */
        // As in chapters 3, 5 and 6 (the user's call): a page takes LEAVE_ROUNDS scroll-downs to go on, and
        // LEAVE_ROUNDS scroll-ups to go back -- the first does nothing, the second goes. Each has to be its own
        // round of the wheel, so one long trackpad swipe counts once. Changing page starts the count again.
        // ✏️ 2026-11-23 (the user: chapter 2 was too slow): a beat or a scrub that has just played to its end
        // counts as the first of the two (countEffectAsFirst), so a page with something to play takes the
        // effect plus one scroll. Pages with nothing to play, or revisited with it already played, keep two.
        const LEAVE_ROUNDS = 2;
        const LEAVE_ROUND_GAP_MS = 250;
        let leaveRounds = 0;
        let backRounds = 0;
        let leaveToken = 0; // bumping it cancels a page change waiting in leaveWhenFree

        function resetHold() {
            leaveRounds = 0;
            backRounds = 0;
            leaveToken++;
        }

        // k = 1: the page's beat or scrub has just played to its end going on; -1: it has just been played
        // back to its start; 0: it is somewhere in between.
        function countEffectAsFirst(k) {
            resetHold();
            if (k > 0) leaveRounds = 1;
            else if (k < 0) backRounds = 1;
        }

        function holdOpen(dir) {
            if (dir > 0) return ++leaveRounds >= LEAVE_ROUNDS;
            return ++backRounds >= LEAVE_ROUNDS;
        }

        // Changes page as soon as page i's beat or scrub has stopped moving (at once when it already has), so
        // a scroll made while the nemes are still sliding or the feather is finishing its last stroke is kept,
        // not thrown away. Scrolling the other way, or the ribbon moving the page, calls it off.
        function leaveWhenFree(i, dir) {
            const token = ++leaveToken;
            const tryLeave = () => {
                if (token !== leaveToken || sceneIndex !== i || sceneTransitioning) return;
                const busy = (beats[i] && beats[i].busy()) || (scrubs[i] && scrubs[i].tween.busy);
                if (busy) {
                    requestAnimationFrame(tryLeave);
                    return;
                }
                goToScene(i + dir);
            };
            tryLeave();
        }

        // One wheel event (or one step of a swipe): dir 1 = on, -1 = back. A scrub takes every event; the
        // beats and the hold only act on the first event of a round.
        let roundStartAt = -Infinity; // when the current round of the wheel (or the current touch) began
        function scrollScene(dir, newRound, deltaY) {
            if (sceneTransitioning) return;
            const i = sceneIndex;
            if (roundStartAt === quoteRoundAt) return; // the rest of the round that moved a quote
            if (QUOTE_PAGES[i] && newRound && quoteStep(i, dir)) return;
            if (scrubs[i]) {
                // A gesture that began before this page settled -- a trackpad still gliding from the last page --
                // doesn't drive its scrub; the next one does.
                if (roundStartAt < settledAt) return;
                if (moveScrub(i, deltaY)) {
                    // Scene 1's coins and Scene 2's discs may already have turned the page inside moveScrub.
                    if (sceneIndex === i) {
                        const t = scrubs[i].target;
                        countEffectAsFirst(t >= 1 ? 1 : (t <= 0 ? -1 : 0));
                    }
                    return;
                }
            }
            if (!newRound) return;
            const beat = beats[i];
            if (dir > 0) {
                if (beat && beat.get() < beat.count) {
                    beat.run(beat.get() + 1); // at once, even while the page is still arriving
                    countEffectAsFirst(beat.get() >= beat.count ? 1 : 0);
                    return;
                }
                if (i === SCENE_COUNT - 1) return;
                if (holdOpen(1)) leaveWhenFree(i, 1);
            } else {
                if (beat && beat.get() > 0) {
                    beat.run(beat.get() - 1); // turns round even mid-step
                    countEffectAsFirst(beat.get() <= 0 ? -1 : 0);
                    return;
                }
                if (i === 0) return;
                if (holdOpen(-1)) leaveWhenFree(i, -1);
            }
        }

        /* ===================== Input ===================== */
        const WHEEL_DEADZONE = 10; // px; swallows trackpad micro-deltas
        let lastWheelAt = -Infinity;

        function handleWheel(e) {
            e.preventDefault();
            const now = performance.now();
            const newRound = now - lastWheelAt > LEAVE_ROUND_GAP_MS;
            lastWheelAt = now;
            if (newRound) roundStartAt = now;
            // A scrub takes even the small trackpad deltas, or a slow trackpad stroke would barely move it.
            if (Math.abs(e.deltaY) >= WHEEL_DEADZONE || (scrubs[sceneIndex] && e.deltaY !== 0)) {
                scrollScene(Math.sign(e.deltaY), newRound, e.deltaY);
            }
        }

        window.addEventListener('wheel', handleWheel, { passive: false });

        // The pages move by transform; the document itself never scrolls. If something scrolls it by script,
        // put it straight back.
        window.addEventListener('scroll', () => {
            if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
        }, { passive: true });

        // Touch devices never fire 'wheel' events, so a swipe is routed through the same logic: once per swipe,
        // except on a scrub page, where the finger drives the coins / feather the whole way (the first step of
        // the swipe counts as its round).
        const TOUCH_THRESHOLD = 40;
        const TOUCH_BLOCK_PX = 10;
        const TOUCH_SCRUB_GAIN = 3; // a swipe is far shorter than the wheel travel a scrub expects
        let touchStartY = null;
        let touchLastY = null;
        let touchHandled = false;

        window.addEventListener('touchstart', (e) => {
            touchStartY = e.touches.length === 1 ? e.touches[0].clientY : null;
            touchLastY = touchStartY;
            touchHandled = false;
            roundStartAt = performance.now(); // a touch is its own round
        }, { passive: true });
        window.addEventListener('touchmove', (e) => {
            if (touchStartY === null) return;
            const y = e.touches[0].clientY;
            const diffY = touchStartY - y;
            // Past TOUCH_BLOCK_PX it's a swipe, not a tap: keep the browser's own gestures out from there.
            if ((touchHandled || Math.abs(diffY) > TOUCH_BLOCK_PX) && e.cancelable) e.preventDefault();
            if (!touchHandled && Math.abs(diffY) <= TOUCH_THRESHOLD) return;
            if (scrubs[sceneIndex]) {
                const dy = (touchLastY - y) * TOUCH_SCRUB_GAIN;
                touchLastY = y;
                if (dy !== 0) scrollScene(Math.sign(dy), !touchHandled, dy);
                touchHandled = true;
                return;
            }
            if (touchHandled) return;
            touchHandled = true;
            scrollScene(Math.sign(diffY), true, diffY);
        }, { passive: false });
        window.addEventListener('touchend', () => { touchStartY = null; }, { passive: true });
        window.addEventListener('touchcancel', () => { touchStartY = null; }, { passive: true });

        /* ===================== Year ribbon (js/timeline-nav.js) ===================== */
        // Dragging the ribbon scrolls the track with it (scrubTrack); letting go slides from there onto the
        // page it lands on (jumpToScene), which starts its beats over. Its arrival still plays only once.
        function scrubTrack(f) {
            trackEl.style.transition = 'none';
            // Rounded: the sound reads this string back (AUDIO_POS_RE), and a tiny number would print as 1e-7.
            const vh = Math.round(f * (SCENE_COUNT - 1) * 100 * 1000) / 1000;
            trackEl.style.transform = `translateY(-${vh}dvh)`;
            kickAudioLoop();
        }

        function jumpToScene(newIndex) {
            if (sceneTransitioning) {
                trackEl.style.transition = '';
                trackEl.style.transform = `translateY(-${sceneIndex * 100}dvh)`;
                return false;
            }
            if (newIndex === sceneIndex) {
                trackEl.style.transition = '';
                trackEl.style.transform = `translateY(-${sceneIndex * 100}dvh)`;
                return true;
            }
            if (beats[newIndex]) beats[newIndex].reset();
            if (scrubs[newIndex]) resetScrub(newIndex);
            if (newIndex === 8) resetScene9Chisel(); // arrive(8) cuts the label again
            if (QUOTE_PAGES[newIndex]) setQuote(newIndex, false, true);
            sceneTransitioning = true;
            sceneIndex = newIndex;
            resetHold();
            scene6PopupSledgeEl.classList.remove('show');
            slideTo(newIndex);
            return true;
        }

        TimelineNav.mount({
            years: SCENE_YEARS,
            canJump: () => !sceneTransitioning,
            scrub: scrubTrack,
            jump: jumpToScene,
        });

        // ✏️ 2026-11-28: the hand-over to Chapter 3 (js/next-chapter.js): its sign comes up once Scene 11 has arrived
        // and its papyrus has crumbled away (at once since 2026-12-02, no rest).
        const LAST = SCENE_COUNT - 1;
        NextChapter.mount({ from: 2, atEnd: () => sceneIndex === LAST && !sceneTransitioning && ready[LAST] && scrubs[LAST].target >= 1 });
    }
});
