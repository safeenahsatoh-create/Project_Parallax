CHAPTER 4 AUDIO MAP
===================

Chapter 4 is paged (7 scenes, index 0-6). Its sound goes through the shared
chapters 4-6 mixer, js/chapter-audio.js; the slots, volumes and the page each
plays on are in ChapterAudio.mount() near the top of js/chapter4.js. Each file
name starts with where it came from and who made it, as in the other folders.

Every file is CC0 or public domain, so no credit is required; the sources are
listed anyway. Processing (2026-12-02, ffmpeg): cut, looped with a baked-in
equal-power crossfade so the loop point is seamless, and normalised -- music to
-20 LUFS, loops to -23 LUFS, one-shots to a -2 dB peak -- so the volumes in
the config compare like for like.

  slot        page  file / source                                                    cut
  ----------  ----  ---------------------------------------------------------------  ---------------------
  music       all   commons-chopin-nocturne-op27-no1-luke-faulkner.mp3                whole piece, loops (3s
                    Chopin, Nocturne Op. 27 No. 1 (written 1835), Luke Faulkner for Musopen. Public domain. crossfade end->start)
                    https://commons.wikimedia.org/wiki/File:Chopin_-_Nocturne_No._7_in_C-sharp_minor,_Op._27_No._1_(Luke_Faulkner).flac
                    Ducked to 0.8 under the loom/engine pages, 0.75 under the train.
  manchester  2     freesound-sleepcircle-wind-22331-jwaudio-factory-798045.mp3       loop, 29s
                    wind.ogg by sleepCircle (https://freesound.org/s/22331/), CC0, mixed with a distant
                    factory hum by JW_Audio (https://freesound.org/s/798045/), CC0, at -9 dB, low-passed.
  crowd       3     freesound-trezz77-crowd-murmur-546676.mp3                         loop, 37s
                    https://freesound.org/s/546676/  CC0
  loom        4     freesound-naima-loom-shuttle-510266.mp3                           loop, 54s
                    "navette de metier a tisser" (a loom's shuttle) https://freesound.org/s/510266/  CC0
  engine      5     freesound-3bagbrew-steam-engine-museum-73416.mp3                  loop, 48s
                    a museum steam engine https://freesound.org/s/73416/  CC0
  train       6     freesound-keithpeter-steam-train-125211.mp3                       loop of 46-58s, x2
                    https://freesound.org/s/125211/  CC0
  whoosh      1->2  freesound-florianreichelt-quick-woosh-683101.mp3                  the tile zooming out
                    https://freesound.org/s/683101/  CC0
  card        3     freesound-mmarin2358-card-slap-774754.mp3                         each card landing
                    one slap, 8.98-9.5s of https://freesound.org/s/774754/  CC0
  key         4     freesound-yottasounds-typewriter-key-380137.mp3                   every other typed letter
                    https://freesound.org/s/380137/  CC0
  coin        5     freesound-ericssoundschmiede-coin-flip-709261.mp3                 the penny flipping
                    https://freesound.org/s/709261/  CC0
  label       5     freesound-breviceps-unfold-map-447931.mp3                         the museum label opening
                    https://freesound.org/s/447931/  CC0
  whistle     6     freesound-bidone-steam-whistle-71778.mp3                          the engine running in
                    https://freesound.org/s/71778/  CC0
  watch       6     freesound-robo9418-pocket-watch-874974.mp3                        the watch swinging in
                    first 6s of https://freesound.org/s/874974/  CC0
  lamp        7     freesound-fillsoko-switch-257958-hipoidogs-edison-bulb-866662.mp3  the lamp lighting
                    a switch click (https://freesound.org/s/257958/, CC0) then an Edison bulb's flicker
                    and warm-up (https://freesound.org/s/866662/, CC0)
