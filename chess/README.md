# Satranç video motoru (Lichess görünümü)
- lines.py: gambit listesi (isim, SAN hamleler, {ply: (TR, EN)} açıklama). python-chess ile doğrula.
- render.py: 16:9 (1920x1080). `python3 render.py video out.mp4`, `python3 render.py sounds` -> sounds.json, `python3 render.py stills 12.0`.
- render916.py: 9:16. `GI=5,7 python3 render916.py video v.mp4` (L içinden indeksler). mk.sh GI çıktı.mp4 = video+ses.
- Sesler snd/*.wav (Lichess standard Move/Capture, Check=lichess lisp seti, Victory=GenericNotify). mk.sh içinde yolları snd/ olarak kullan.
- Kurulum: pip install --break-system-packages chess cairosvg pillow soundfile numpy; ffmpeg.
- HOOK (ilk 2 sn): son pozisyon + büyük yazı ("8 hamlede MAT!"). Env: HOOK=2.0, HOOK_TEXT="...", HOOK_IMG=/yol/resim.png (Namiq'in gönderdiği başlık resmi; liste yanındaki boş alana yerleşir). mk.sh bu env'leri geçirir.
