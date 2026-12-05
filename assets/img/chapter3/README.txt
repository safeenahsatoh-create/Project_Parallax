Chapter 3 images
================

Since 2026-12-05 the chapter is a teammate's page (the user's friend), so the live page uses the images in the
first section below. The older collage_*.webp and scriptorium_* files were for the chapter's earlier title page
and scriptorium page. Nothing uses them now, but they are kept, and their credits are further down.

The friend's images (used by chapter3.html, css/chapter3.css, js/chapter3.js)
------------------------------------------------------------------------------
Each one is a .webp copy of the friend's file of the same name, re-encoded by Chromium. Cut-outs were
encoded at quality 0.88, photos at 0.82, all at full size. They are not otherwise edited.

The page itself credits the backgrounds and the clock photo; the friend's labels say "Wikimedia Commons ·
public domain" for the manuscript pages. Where the friend gave no source, it says so below. Ask the friend
before publishing anything wider.

  File                       What                                         Source / licence (as the friend gave it)
  monkwearmouth.webp         St Peter's Church, Monkwearmouth (3.1 bg)    Steve Daniels, Wikimedia Commons, CC BY-SA 2.0
  clock-salisbury.webp       Salisbury Cathedral clock (3.2)              Immanuel Giel, Wikimedia Commons, public domain
  mainz-1633.webp            Engraved view of Mainz on the Rhine, 1633    Merian, Wikimedia Commons, public domain
                             (3.3 bg)
  nuremberg-1493.webp        Woodcut of Nuremberg, Nuremberg Chronicle    Wikimedia Commons, public domain
                             1493 (3.4 bg)
  ezra-amiatinus.webp        Ezra the scribe, Codex Amiatinus fol. 5r     Wikimedia Commons, public domain
  lindisfarne-matthew.webp   Lindisfarne Gospels fol. 27r                 Wikimedia Commons, public domain
  lindisfarne-carpet.webp    Lindisfarne Gospels fol. 26v (carpet page)   Wikimedia Commons, public domain
  bg3.webp                   Hero background                              not stated
  crusader_knight.webp       Mounted crusader knight (hero)               not stated
  bow.webp, arrow.webp       Bow and arrow (hero)                         not stated
  bible.webp                 Hand-copied Bible (hero note, 3.1 gallery)   not stated
  font.webp                  Metal type (hero note, 3.3)                  not stated
  yohannes.webp              Gutenberg portrait (3.3)                     not stated (a later, imagined portrait)
  printer.webp               Screw press (3.3)                            not stated
  coin1.webp                 Coin (3.4)                                   not stated

The older pages' images
-----------------------
Every image below is either CC0 or public domain, so none of them needs permission.

The processing script lives outside the repo (make_objects.py); everything it did is written below, so the
files can be rebuilt from the originals.

The title page's collage (collage_*.webp)
-----------------------------------------
Things, machines and places of the Middle Ages, cut off their ground. They are not tied to the chapter's
stories (the user's call): any of the era will do.

Every file had the same edits: the ground cut away (made transparent), cropped to the piece, scaled to 900px
on its long side, saved as webp. Extra edits are noted per group.

Museum objects
--------------
All from The Metropolitan Museum of Art, New York, Open Access: the photographs are CC0 (public domain
dedication), https://www.metmuseum.org/about-the-met/policies-and-documents/open-access

Edits: each object photographed on a plain grey sweep; the sweep (and, where noted, its white floor or
shadow) flooded off from the edges by colour and flatness, holes the ground shows through opened, the edge
softened by a pixel. No retouching of the objects themselves.

  File                     Object (Met title, date, culture)                           Met object no.
  collage_helmet.webp      Helmet, probably 15th century, Iranian                      32052
  collage_sword.webp       Sword, 15th century, German                                 25628
  collage_crossbow.webp    Crossbow, 15th century, German, possibly Austrian           34790
  collage_aquamanile.webp  Aquamanile in the Form of a Mounted Knight, ca. 1250, German 468633  (white floor removed)
  collage_chalice.webp     Chalice, ca. 1460-80, Hungarian                             464348
  collage_crozier.webp     Crozier Head, 1457, South Italian                           464501  (white floor removed; the hook's hole opened)
  collage_key.webp         Key, early 15th century, French                             468910  (the bow's three holes opened)
  collage_bell.webp        Bell, 1494, Austrian                                        471427
  collage_chess.webp       Bishop Chess Piece, 1150-1200, Scandinavian                 464231  (grey backdrop band removed)
  collage_glassnun.webp    Saint Gudule (stained glass), 1475-1500, North French or South Netherlandish  479793
  collage_pyx.webp         Pyx, ca. 1250-1300, French                                  467492
  collage_astrolabe.webp   Astrolabe, 1462, German or Italian                          923639  (cast shadow removed)
  collage_censer.webp      Censer, 13th century, French                                472382
  collage_ewer.webp        Ewer, 15th century, German                                  463571  (the handle's hole opened)

  Each object's page: https://www.metmuseum.org/art/collection/search/<Met object no.>
  Note: the crozier is 464501 on purpose. Another Met crozier head (463083) looked right but is an early
  20th-century copy.

Drawings of buildings and siege engines
---------------------------------------
Edits: the drawing's ink closed into one outline and everything outside it cut away; the paper inside kept,
toned to a warm white; a white margin left round the outline, as if cut out with scissors. Page numbers,
captions and side sketches outside the main drawing cut off.

collage_trebuchet.webp
  Picture   : a trebuchet (counterweight siege engine), perspective view.
  Author    : Eugène Viollet-le-Duc, Dictionnaire raisonné de l'architecture française du XIe au XVIe siècle,
              article "Engin" (1854-1868).
  Licence   : public domain
  Source    : https://commons.wikimedia.org/wiki/File:Trebuchet.png
  Edits     : the detail sketches at the top right cropped off.

collage_mangonel.webp
  Picture   : a mangonel being loaded, crew at the winches.
  Author    : Eugène Viollet-le-Duc, the same Dictionnaire, article "Engin" (fig. 14).
  Licence   : public domain
  Source    : https://commons.wikimedia.org/wiki/File:Mangonneau.png

collage_castle.webp
  Picture   : the keep of the château de Vez (Picardy), from inside the walls.
  Author    : Eugène Viollet-le-Duc, the same Dictionnaire, article "Donjon" (fig. 46).
  Licence   : public domain
  Source    : https://commons.wikimedia.org/wiki/File:Donjon.chateau.Vez.png

collage_cathedral.webp
  Picture   : Chartres Cathedral, elevation of the west front.
  Author    : Georg Dehio and Gustav von Bezold, Die kirchliche Baukunst des Abendlandes, Stuttgart 1887-1902,
              plate 407.
  Licence   : public domain (PD-old)
  Source    : https://commons.wikimedia.org/wiki/File:ChartresWestEndDB407.jpg
  Edits     : the caption under the drawing cropped off.
