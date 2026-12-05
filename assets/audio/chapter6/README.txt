CHAPTER 6 AUDIO MAP
===================

Chapter 6 is paged (6 pages, index 0-5). The Bombe, ENIAC, the radio and the
Moon (pages 2-5) make their own sound with WebAudio in js/chapter6.js; the
files here are the music and the sounds of the first two pages, played through
the shared chapters 4-6 mixer, js/chapter-audio.js. Slots, volumes and pages
are in ChapterAudio.mount() at the top of js/chapter6.js.

Every file is CC0 or public domain; sources listed anyway. Processing
(2026-12-02, ffmpeg) as in chapter 4: music -20 LUFS, loops -23 LUFS with a
baked crossfade, one-shots to a -2 dB peak.

  slot      page  file / source                                                when
  --------  ----  -----------------------------------------------------------  -------------------------
  music     all   commons-bach-goldberg-aria-musopen.mp3                        whole aria, loops (3s
                  J. S. Bach, Goldberg Variations, Aria, Musopen recording. CC0.   crossfade end->start)
                  https://commons.wikimedia.org/wiki/File:Bach,_Goldberg_Variations,_Aria_(Musopen_version).ogg
                  Ducked to 0.7 under the Bombe and ENIAC, 0.3 under the radio's tune, 0.5 under the set.
  teletype  2     freesound-craigsmith-teletype-483336.mp3                      loop, Bletchley
                  https://freesound.org/s/483336/  CC0
  pencil    1     freesound-sirrealist2-pencil-strokes-278159.mp3               as the blueprint draws (only
                  1.5-5.95s of https://freesound.org/s/278159/  CC0              if sound is already allowed:
                                                                                it starts on page load)
  sheets    2     freesound-mafon2-paper-rustle-360646.mp3                      the intercept sheets sliding in
                  0.8-3.4s of https://freesound.org/s/360646/  CC0
