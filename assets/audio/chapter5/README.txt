CHAPTER 5 AUDIO MAP
===================

Chapter 5 is paged (6 pages, index 0-5). The tuning page (3) and the ending
(5) make their own sound with WebAudio in js/chapter5.js; the files here are
the music and the sounds of the other pages, played through the shared chapters
4-6 mixer, js/chapter-audio.js. Slots, volumes and pages are in
ChapterAudio.mount() near the top of js/chapter5.js.

Every file is CC0 or public domain; sources listed anyway. Processing
(2026-12-02, ffmpeg) as in chapter 4: music -20 LUFS, loops -23 LUFS with a
baked crossfade, one-shots to a -2 dB peak.

  slot       page  file / source                                                 when
  ---------  ----  ------------------------------------------------------------  ---------------------------
  music      all   commons-joplin-solace-1909.mp3                                 whole piece, loops (3s
                   Scott Joplin, Solace (1909), recording by Gnissah, public domain.  crossfade end->start)
                   https://commons.wikimedia.org/wiki/File:Scott_Joplin_-_Solace_(1909).ogg
                   Ducked to 0.35 under the tuning, 0.5 under the ending.
  hum        1     freesound-chungus43a-mains-hum-733736.mp3                      loop: exactly 250 cycles of
                   https://freesound.org/s/733736/  CC0                            50 Hz (5.0s) x4, no crossfade
  power      2     freesound-logant547-transformer-buzz-677736.mp3                loop; rises as the spark runs
                   https://freesound.org/s/677736/  CC0
  tube       3     freesound-soundsofthemachine-vacuum-tube-hum-832951.mp3        loop; from beat 2 (filament lit)
                   https://freesound.org/s/832951/  CC0
  night      5     freesound-kyles-quiet-night-street-413949.mp3                  loop, election night
                   https://freesound.org/s/413949/  CC0
  arc        2     freesound-follytowers-high-voltage-discharge-415962.mp3        Buffalo lighting up
                   1.5-4.6s of https://freesound.org/s/415962/  CC0
  filament   3     freesound-fillsoko-light-switch-257958.mp3                     beat 2, one click
                   https://freesound.org/s/257958/  CC0
  audion     3     freesound-bassmosphere-relay-click-384701.mp3                  the Audion's grid going in
                   https://freesound.org/s/384701/  CC0
  broadcast  5     freesound-nobodyyouknowof-am-tuning-261873.mp3                 beat 1, the rings leaving
                   0.8-2.6s of https://freesound.org/s/261873/  CC0                 the aerial
