# mult — 2D multfilm engine (Namiq's style since 30 Nov 2026)

Every video is made with this engine: bright, warm 2D cartoon (bold outlines, cel shading, round heads, real clothes),
rendered in **4K (2160x3840)**. Reference look: `docs/reference/style2d/multfilm_4k_parlak.jpg`.

**THE RULE (Namiq, mandatory): the picture shows exactly what the narration says.** Plane story → a plane flies, falls,
burns, the wreck; a survivor wakes up; a tiger → the tiger approaches and pounces; tavla → the tavla board is on screen.
A deaf viewer must understand the story from the picture alone. Never "people standing in a room" while the voice talks
about something else.

## Story JSON (src/story/<id>.json)
```json
{ "id": "ucak2", "engine": "mult", "room": "b",
  "voice_engine": "voicestudio", "vs_voice": "kaan",            // or "tag" + "audio_url" for ElevenLabs
  "looks": { "kaan": {...look...}, "anne": {...} },
  "scenes_js": "mult/scenes/ucak2.js",                          // optional: custom animated scenes (see below)
  "lines": [
    { "text": "spoken words only", "speaker": "kaan", "vs_voice": "aile_anne", "sfx": ["53"],
      "card": {"tag": "1954", "big": "COMET", "sub": "..."},
      "scene": { "bg": "sky", "bgOpt": {"sea": true},
                 "props":  [ {"type": "airplane", "x": [300, 700], "y": [700, 1250], "rot": [10, 38], "s": 0.7, "smoke": 1, "fire": 1} ],
                 "actors": [ {"id": "kaan", "x": [200, 500], "y": 1560, "s": 0.9, "pose": "walk", "face": "happy", "flip": false, "holdR": "phone"} ],
                 "cam": {"zoom": [1.0, 1.25], "center": [[540, 960], [600, 800]], "shake": [0, 1]},
                 "overlay": "graph", "graph": {"from": 0, "to": 1000000, "suffix": " TL", "label": "..."},
                 "flash": true, "custom": "crashScene" } } ] }
```
- Any number in scene/props/actors/cam can be `[start, end]` (eased over the line) or `{"kf": [[sec, value], ...]}`.
- Frame is 1080x1920 units; floor of rooms ≈ y 1232; people stand with FEET at (x, y); s=1 person ≈ 640 tall.
- `speaker` = whose mouth moves with the voice (narrator lines: the narrator character if on screen).
- Change the scene/camera EVERY line (new bg, new angle, zoom in/out, pan). Cut = automatic punch.

## Library (mult/lib.js)
- **bg**: home, living (sofa+TV, `bgOpt.tvOn`, `bgOpt.tvContent` svg), kitchen, school (`bgOpt.board`, `board2` chalk text), classroom, street, park, field, sky (`speed`, `sea`, `night`), sea, cabin (airliner inside), wreck (crash site with smoke), map (`from`,`to`,`fromName`,`toName`,`progress`,`plane`), blank (`color`).
- **props** (`type`): airplane{windows:'round'|'square', livery, smoke, fire, broken}, tiger{pounce 0..1, flip}, car{color, moving}, cloud, table{w,color,items:[{type,x,y,s}]}, sofa, bill, money (falling bills), sparkles, impact{at}, phone, teaGlass, plateEgg, book, tv, tavla, guitar, jar, envelope, box, sheep, cat, svg{svg: "<raw svg>"} — draw ANY missing object as raw SVG in this cartoon style (outline #2a1608, width 6-9, flat colours with a light/dark side).
- **poses**: idle, talk, explain, point, wave, cheer, shock, scared, cry, sad, tired, think, angry, hug, carry, phone, shy, eat, hold, pray, stop, walk (moving x makes them walk), sit*.
- **faces**: neutral, happy, laugh, shock, scared, sad, cry, angry, think, shy, tired, dollar.
- **look**: gender, age(kid|teen|adult|old), skin, hair{style: short|side|curly|bald|spiky|long|ponytail|bun|none, color}, eyes, top{type: suit|uniform|shirt|blouse|tshirt|hoodie|sweater|cardigan|dress, color, color2, tie, print}, bottom{type: trousers|jeans|skirt|longskirt|shorts, color}, shoes, sneakers, socks, tights, glasses, moustache, beard, stubble, hat(cap|flatcap|headscarf|pilot), hatColor, lipstick, nails, earrings, watch, apron, belly, acne, bow.
- overlays: `card` (fact card), `overlay:"graph"` (/graph style counter), `overlay:"speed"`, `flash`.
- The 6 animation skills in `animation-skills/` are references for extra moments: map-route → `bg:"map"`, graph → `overlay:"graph"`, breakdown → custom exploded view of an object, minimalistic-graphics → a calm line-art beat, stick-figure / zach-d-films → timing, whip cuts, impact moments.

## Custom scenes (scenes_js)
`export function crashScene(lt, c) { return '<svg content...>' }` — c = {t, k (0..1 in line), dur, line, L (lib), looks, actor(a), prop(p), envAt}.
Return the whole 1080x1920 picture (use `c.L.BG.sky(c.t)` etc. + your own SVG). Use for anything special: camera flying into a wreck,
a survivor waking up, an exploded view, a tiger jump, a historical scene.

## Check before rendering
`node mult/render.mjs public/<id>_tl.json stills /tmp/s 1,5,9,...` (needs the timeline; on Actions this runs inside render).
Render: `render.sh` does it automatically for `"engine":"mult"` → 4K mp4 with audio.

## 29 Kasım eklemeleri
- `blocky(look, st)` — blok karakter (varsayılan; `look.style:"person"` eski stil). Ek look alanları: `apron`, `hat:"chef"|"cap"|"flatcap"|"pilot"|"headscarf"`, `sneakers`, `top.print`.
- BG: `turkey` (`bgOpt: {city:"İstanbul", label}`), `world` (`bgOpt: {country:"Egypt", pin:[lon,lat], label}`), `cutaway` (`bgOpt: {groundY, water:[x1,x2], dig:0..1, tunnel:[[x,y]..]}`).
- Props: `bridge` (build 0..1), `ship`, `skyscraper` (h, build), `pyramid` (build), `squirrel` (dig, swim, face), `stat` (value, label), `dish` (kind: meat|kebab|soup|pastry|rice|dolma|dessert|manti), `pot`, `ingredient` (tomato|onion|pepper|egg|flour|meat|butter).
- Altyazı: beyaz + aktif kelime siyah (otomatik). HUSS (sfx 70) otomatik: yeni holdR/holdL; elle `"grab": saniye`.
- Haritalar: mult/data/turkey.json (© OpenStreetMap contributors, ODbL — köşede yazılı), mult/data/world.json (Natural Earth, public domain).

## 29 Kasım 15:27 — cool kıyafetler (Namiq: "cool kofta, okul koftaları")
Gençlere/çocuklara/yetişkinlere DÜZ tek renk üst VERME. `top.graphic`: flame | bolt | smiley | galaxy | camo | checker | tiedye | controller | shark | star | varsity | stripes | drip | split | number | wave | dino (+ `g1`,`g2` renk, `text` harf/sayı). `top.sleeve` farklı kol rengi (varsity), `top.cuff`, `top.sleeveStripe`. Örnekler: docs/reference/rbx/outfits.html → kiyafetler.jpg. İş adamı (suit), yaşlı (cardigan), heavy (shirt) olduğu gibi kalsın.
