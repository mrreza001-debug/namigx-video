export CHROME_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
mkdir -p ../work1312/covers
t() { python3 -c "import json;d=json.load(open('stories/film/data_$1.json'));l=[x for x in d['lines'] if x['id']=='$2'][0];print(f\"{l['start']+(l['end']-l['start'])*$3:.2f}\")"; }
node render.mjs long --w=1280 --h=720 --cover --stills=$(t long k9 .6) --out=../work1312/covers/kelime_16x9.jpg
node render.mjs long --w=1080 --h=1920 --cover --stills=$(t long k9 .6) --out=../work1312/covers/kelime_9x16.jpg
node render.mjs demir --w=1280 --h=720 --cover --stills=$(t demir n3 .97) --out=../work1312/covers/demir_16x9.jpg
node render.mjs demir --w=1080 --h=1920 --cover --stills=$(t demir n3 .97) --out=../work1312/covers/demir_9x16.jpg
