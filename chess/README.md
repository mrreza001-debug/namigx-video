# Satranç video motoru (Lichess görünümü)
- lines.py: gambit listesi (isim, SAN hamleler, {ply: (TR, EN)} açıklama). python-chess ile doğrula.
- render.py: 16:9 (1920x1080). `python3 render.py video out.mp4`, `python3 render.py sounds` -> sounds.json, `python3 render.py stills 12.0`.
- render916.py: 9:16. `GI=5,7 python3 render916.py video v.mp4` (L içinden indeksler). mk.sh GI çıktı.mp4 = video+ses.
- Sesler snd/*.wav (Lichess standard Move/Capture, Check=lichess lisp seti, Victory=GenericNotify). mk.sh içinde yolları snd/ olarak kullan.
- Kurulum: pip install --break-system-packages chess cairosvg pillow soundfile numpy; ffmpeg.
