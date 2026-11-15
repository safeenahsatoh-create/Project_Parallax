Chapter 6 images
================

Images here are public domain, CC0, or licensed for free use under the stock-photo licences listed below.
The two stock-photo backgrounds use the Pexels and Unsplash licences, not CC0. Add a new entry whenever you
add an image. "Story 6.x" is the scene id in assets/data/chapter6.json. Built so far: the title page (the
blueprint) and stories 6.1 to 6.5: the whole chapter.

The page also uses two images from assets/img/chapter5/ as they are: intercept_sheet_1940s_under1.webp and
_under2.webp, the sheets under the top one (see chapter 5's README). They are the same paper as chapter 5's
ending, so the night carries over.

The processing scripts live outside the repo (make_s61.py, make_s62.py, find_drums.py, make_cutouts.py, make_blueprint.py); everything they did is written below, so the
files can be rebuilt from the Commons originals.


intercept_sheet_typed.webp  (story 6.1, the sheet under the lens)
-----------------------------------------------------------------
  Photo     : "Typical Bletchley intercept sheet" - "Typical intercept sheet as received at Bletchley
              Park". Not dated; Second World War.
  Author    : USAF
  Licence   : public domain (US government work)
  Source    : https://commons.wikimedia.org/wiki/File:Typical_Bletchley_intercept_sheet.jpg
  Edits     : the same scan as chapter 5's intercept_sheet_1940s.jpg, with the same light and shadow, but
              transparent round the paper (canvas 1428 x 1920, 60px round the paper), so the sheets under it
              show at its edges.

decrypt_1945.webp  (story 6.1, what the lens shows)
---------------------------------------------------
  Photo     : "Bletchley decrypt" - a decrypt from Bletchley Park, formed from parts of two messages to the
              German Army Group Courland on 14 February 1945.
  Author    : USAF
  Licence   : public domain (US government work)
  Source    : https://commons.wikimedia.org/wiki/File:Bletchley_decrypt.jpg
  Edits     : scaled to the intercept sheet's paper width and top-aligned in the same canvas, lit and shadowed
              the same way, transparent round the paper. Its last rows fall below the canvas and are cut.
  Note      : this is a Lorenz ("Tunny") decrypt from 1945, not an Enigma one, and it is a different message
              from the intercept above it. The lens shows what a broken message looked like, not a decryption
              of that sheet. Lorenz is the cipher Colossus broke, and story 6.3 now names Colossus, so the
              chapter does reach this kind of decrypt.

enigma_machine.webp  (story 6.1, the Enigma's label)
----------------------------------------------------
  Photo     : "Enigma-Machine.jpg" - a three-rotor Enigma in its wooden case, lid open.
  Author    : United States Government (CIA)
  Licence   : public domain (US government work)
  Source    : https://commons.wikimedia.org/wiki/File:Enigma-Machine.jpg
  Edits     : a third of the original size; the white studio ground and its soft shadow cut away (flooded
              from the border: bright, near-grey pixels), the edge softened, the last sliver of ground under
              the case cropped off.

sixta_team_1943_framed.png  (story 6.1, the team at work)
---------------------------------------------------------
  Photo     : "SIXTA team at Bletchley Park" - the SIXTA traffic-analysis team at their desks, maybe 1943.
  Author    : unknown ("private shots are unlikely", says the file page)
  Licence   : public domain (as given on Commons)
  Source    : https://commons.wikimedia.org/wiki/File:SIXTA_team_at_Bletchley_Park_screenshot.png
  Edits     : chapter 5's warm tone and deckled print border (proc_frames.py). The original is only 1015px
              wide, so it is used as a small print.
  Note      : the file page doesn't name the photographer or the source of the picture; the licence rests on
              the uploader's reading.

obj_<name>.webp, obj_<name>_lines.webp  (the title page: the machines on the blueprint)
----------------------------------------------------------------------------------------
  Edits     : every object cut off its own ground (make_cutouts.py: the ground flooded from the border by
              its colour, the edge softened; the radio's wall also trimmed by an opening and only its main
              piece kept), at most 1000px. The _lines file is the blueprint drawing of the same picture on the
              same canvas: white lines from its outline and the edges inside it (make_blueprint.py).

  obj_enigma      the same Enigma photo as enigma_machine.webp (US Government, public domain)
  obj_punchcard   "Blue-punch-card-front-horiz.png", an IBM 80-column card, public domain
                  https://commons.wikimedia.org/wiki/File:Blue-punch-card-front-horiz.png
  obj_curta       "Handrechenmaschine Curta II DZM.jpg", a Curta II and its case, photo Andreas Praefcke,
                  public domain
                  https://commons.wikimedia.org/wiki/File:Handrechenmaschine_Curta_II_DZM.jpg
  obj_radio       "TR82 transistor radio ... Bush, 1959 - Design Museum", Daderot, CC0
                  https://commons.wikimedia.org/wiki/File:TR82_transistor_radio,_designed_by_David_Ogle,_manufactured_by_Bush,_1959_-_Design_Museum,_Kensington_-_London_-_DSC01609.jpg
  obj_core        "PDP-5 4k by 12 bit core.jpg", a core memory module, Douglas W. Jones, CC0
                  https://commons.wikimedia.org/wiki/File:PDP-5_4k_by_12_bit_core.jpg
  obj_sputnik     "Sputnik asm.jpg", Sputnik 1, NSSDC / NASA, public domain
                  https://commons.wikimedia.org/wiki/File:Sputnik_asm.jpg
  obj_hp9100      "HP 9100A Calculator 1968 front.jpg", Swtpc6800, public domain (released by the author)
                  https://commons.wikimedia.org/wiki/File:HP_9100A_Calculator_1968_front.jpg
  obj_dsky        "Agc view.jpg", the Apollo Guidance Computer and its DSKY keypad, NASA, public domain
                  https://commons.wikimedia.org/wiki/File:Agc_view.jpg

bombe_1945_print.webp  (story 6.2, the Bombe)
---------------------------------------------
  Photo     : "Wartime picture of a Bletchley Park Bombe" - a Bombe at Bletchley Park, 1945. From the set of
              wartime photos of GC&CS at Bletchley Park.
  Author    : unknown
  Licence   : public domain (as given on Commons)
  Source    : https://commons.wikimedia.org/wiki/File:Wartime_picture_of_a_Bletchley_Park_Bombe.jpg
  Edits     : scaled 1.4x (the original is only 946px wide), chapter 5's warm tone and deckled print border
              (proc_frames.py). The page turns the drums by laying a disc of this same file over each one; the
              108 drum centres and radii (find_drums.py: a row grid fitted by eye, each centre pulled to its
              bright hub) are in js/chapter6.js as BOMBE_DRUMS, in this file's px. Rebuild the print and they
              must be found again.

turing_1928_print.webp  (story 6.2, Turing's label)
---------------------------------------------------
  Photo     : "Alan Turing Aged 16" - passport photo of Alan Turing at 16, 1928-29.
  Author    : possibly Arthur Reginald Chaffin (1893-1954)
  Licence   : public domain
  Source    : https://commons.wikimedia.org/wiki/File:Alan_Turing_Aged_16.jpg
  Edits     : chapter 5's warm tone and deckled print border (proc_frames.py).

eniac_1946_print.webp  (story 6.3, ENIAC)
-----------------------------------------
  Photo     : "ENIAC-changing a tube.jpg" - U.S. Army photo from M. Weik, "The ENIAC Story": a technician
              (Glenn A. Beck) changes a tube.
  Author    : U.S. Army (via M. Weik)
  Licence   : public domain
  Source    : https://commons.wikimedia.org/wiki/File:ENIAC-changing_a_tube.jpg
  Edits     : the printed caption cropped off the bottom, scaled 1.3x, chapter 5's warm tone and deckled print
              border (make_s63.py, proc_frames.py). The page lights every tube top on it: the 887 points (local
              brightness peaks in the panels, the technician, the frame's uprights and the spare-tube cabinet's
              edge masked out) are in js/chapter6.js as ENIAC_TUBES, in this file's px. Rebuild the print and
              they must be found again.

eniac_room_bg.webp  (story 6.3, the room behind the page)
---------------------------------------------------------
  Photo     : "ARL ENIAC 01.png" - the left side of ENIAC as installed in BRL Building 328 at Aberdeen
              Proving Ground (the white cabinet at the back is the core memory, a late addition)
  Author    : U.S. Army Photo (archives of the ARL Technical Library)
  Licence   : public domain
  Source    : https://commons.wikimedia.org/wiki/File:ARL_ENIAC_01.png
  Note      : ABERDEEN, NOT PHILADELPHIA. ENIAC moved there in 1947, so this is the machine's later room, not
              the Moore School of 1946 in the text (the user's pick, over a Moore School photo).
  Edits     : scaled to 1920px wide, toned brown (black 10,8,6 / mid 80,64,46 / white 176,150,112), blurred
              2.2px. The page darkens it further.

tube_in_hand.webp  (story 6.3, the tube in your hand)
-----------------------------------------------------
  Photo     : "UX201A, RCA, c. 1925" - National Electronics Museum (chapter 5's tube, the one still in your hand)
  Author    : Daderot
  Licence   : CC0 1.0 (public domain dedication) - no attribution required
  Source    : https://commons.wikimedia.org/wiki/File:UX201A,_RCA,_c._1925_-_National_Electronics_Museum_-_DSC00129.JPG
  Edits     : chapter 5's cut-out (assets/img/chapter5/vacuum_tube_ux201a.png), as webp.

colossus_1944_print.webp  (story 6.3, Colossus's label)
-------------------------------------------------------
  Photo     : "Colossus.jpg" - a Colossus Mark 2 at Bletchley Park, operated by Dorothy Du Boisson and Elsie
              Booker. The label's facts are about the first machine (Mark 1, 1,600 valves); this is the Mark 2
              (2,400 valves, from June 1944), the photo that survives. Commons dates it 1943; a Mark 2 can't be
              earlier than mid-1944.
  Author    : unknown (UK government wartime photo)
  Licence   : public domain
  Source    : https://commons.wikimedia.org/wiki/File:Colossus.jpg
  Edits     : scaled to 1400px wide, chapter 5's warm tone and deckled print border (make_s63.py).

ic_flatpack.webp  (story 6.4, the chip the seven transistors become)
--------------------------------------------------------------------
  Photo     : "Agc flatp.jpg" - flat-pack chips on an Apollo Guidance Computer board (Block II), NASA
  Author    : NASA (uploaded by Grabert, German Wikipedia)
  Licence   : public domain
  Source    : https://commons.wikimedia.org/wiki/File:Agc_flatp.jpg
  Edits     : one chip cut out with its leads, scaled 2x (make_s64.py).

Story 6.4 also reuses two of the title's cut-outs: obj_radio.webp is the radio's front (the Bush TR82), and
obj_dsky.webp is the Apollo Guidance Computer that takes the chip. The inside of the radio is drawn in CSS
(css/chapter6.css, .radio-inside): seven transistors, a PP9 battery, the ferrite aerial, the tuning capacitor
and the speaker, as the text says. It is not the TR82's real layout: no free photo of the inside was found.

tv_14kd_1962.webp  (story 6.5, the set the Moon is on)
-----------------------------------------------------
  Photo     : "Toshiba 14KD black-and-white television set, 1962 AD - Edo-Tokyo Museum - Sumida, Tokyo, Japan"
  Author    : Daderot
  Licence   : CC0 1.0 (public domain dedication) - no attribution required
  Source    : https://commons.wikimedia.org/wiki/File:Toshiba_14KD_black-and-white_television_set,_1962_AD_-_Edo-Tokyo_Museum_-_Sumida,_Tokyo,_Japan_-_DSC06989.jpg
  Edits     : the set cut out along a hand-placed polygon (its front and lid; the stand, the museum's label and
              the room left out), scaled to 1400px wide (make_s65_cut.py). The picture tube's face is fitted as a
              superellipse (n 4.2) in js/chapter6.js and css/chapter6.css (.moon-glass, in % of this file):
              rebuild the cut-out and it must be fitted again.

moon_1969_tv.webp  (story 6.5, the picture on the set)
------------------------------------------------------
  Photo     : "Apollo 11 first step.jpg" - Neil Armstrong coming down the Lunar Module's ladder, from the TV
              pictures sent from the Moon, 20 July 1969
  Author    : NASA
  Licence   : public domain (US government work)
  Source    : https://commons.wikimedia.org/wiki/File:Apollo_11_first_step.jpg
  Edits     : grey, scaled 2x (the original is 538px wide). The scan lines, flicker and snow are added by the page.

The phone of story 6.5 is drawn in CSS (css/chapter6.css, .moon-phone): no hand holds it (the user's call,
2026-10-23). Its lock screen shows the viewer's own date and time, and the message sent to the Moon.

living_1959_bg.webp  (story 6.4, the room behind the radio)
-----------------------------------------------------------
  Photo     : "1950s living room interior at Strawbery Banke Museum, Portsmouth, New Hampshire" (LCCN2011631284)
  Author    : Carol M. Highsmith (Library of Congress, Carol M. Highsmith Archive)
  Licence   : public domain
  Source    : https://commons.wikimedia.org/wiki/File:1950s_living_room_interior_at_Strawbery_Banke_Museum,_Portsmouth,_New_Hampshire_LCCN2011631284.tif
  Edits     : scaled to 1600px wide, 85% sepia, Gaussian blur 5px (make_bg645.py). The page lays a dark sheet and
              a vignette over it.

living_1966_bg.webp  (story 6.5, the room of 1969, at night)
------------------------------------------------------------
  Photo     : "Gene Zema house showing living room, Seattle" (circa 1966)
  Author    : UW Digital Collections (University of Washington Libraries)
  Licence   : no known copyright restrictions ("No restrictions" on Commons)
  Source    : https://commons.wikimedia.org/wiki/File:Gene_Zema_house_showing_living_room,_Seattle_(4669580613).jpg
  Edits     : toned cool and dark, Gaussian blur 5px, scaled up to 1600px from 768px (the blur hides it).

moon_lro_nearside.webp  (story 6.5, the Moon in the dark, which the message is sent to)
----------------------------------------------------------------------------------------
  Photo     : "Moon nearside LRO.jpg" - the Moon's near side from the Lunar Reconnaissance Orbiter's wide-angle camera
  Author    : NASA / GSFC / Arizona State University
  Licence   : public domain (US government work)
  Source    : https://commons.wikimedia.org/wiki/File:Moon_nearside_LRO.jpg
  Edits     : scaled to 700 x 700 (the black ground is left; css/chapter6.css rounds it to the disc).

wall_hut_planks.svg, wall_brick.svg  (the pages' walls)
-------------------------------------------------------
  Drawn for the site (no source picture): the hut's painted boards (story 6.1) and the Bombe hut's brick (6.2).
  Retained from the earlier wall backgrounds; the pages now use the two photographic backgrounds below.

bletchley_map_bg.webp  (story 6.1, scene 2 including the title page)
------------------------------------------------------------------
  Photo     : "Close up of a Map" - a warmly lit vintage map detail showing the Indian Ocean.
  Author    : Nothing Ahead
  Licence   : Pexels License - free website and commercial use; modification allowed; attribution optional.
              https://www.pexels.com/license/
  Source    : https://www.pexels.com/photo/close-up-of-a-map-9494910/
  Checked   : 2026-11-15
  Edits     : downloaded at 3200px wide, cropped to 2560 x 1440 (16:9, centering 0.5 / 0.45); saturation 75%,
              brightness 94%, Gaussian blur 0.48px. Warm-black shading (#0c0a08) is baked into the image,
              strongest on the left for the text, with a light vignette and darker bottom edge. Matches the
              approved 1600 x 900 preview using a higher-resolution source. Encoded as WebP quality 88.
  Note      : atmospheric map texture, not a map of Bletchley Park, Europe or a specific wartime route.

bombe_gears_bg.webp  (story 6.2, scene 3 including the title page)
-----------------------------------------------------------------
  Photo     : "black and gray metal tool" - Scarborough Fair Collection (6 of 15), Scarborough, UK.
  Author    : Mike Hindle
  Licence   : Unsplash License - free website and commercial use; modification allowed; attribution optional.
              https://unsplash.com/license
  Source    : https://unsplash.com/photos/black-and-gray-metal-tool-_FrBK2KEjts
  Checked   : 2026-11-15
  Edits     : downloaded at 3200px wide; the full photo is scaled to 60% of a 2560 x 1440 canvas's width,
              placed at 30% from the left and 28% from the top. Grayscale is tinted from #292521 to #b7aa94,
              then blended with soft edges over a lighter vertical gradient (#594e41 to #302a24). This keeps
              the gears smaller and below the text, with a quiet warm area behind the foreground print.
              The blend mask is inset 140px horizontally / 100px vertically, filled to 220/255 and blurred
              by 85px. Only a light edge vignette remains. Encoded as WebP quality 88. Revised 2026-11-15
              after the full-screen crop was too enlarged and dark.
  Note      : machinery atmosphere, not a photograph of a Bombe. The interactive foreground is the actual
              wartime Bombe photograph credited above. Both new backgrounds use real photos, not generated art.
