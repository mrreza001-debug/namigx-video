export CHROME_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
mkdir -p ../work/n1612/covers
t() { python3 -c "import json;d=json.load(open('stories/n16/data_$1.json'));l=[x for x in d['lines'] if x['id']=='$2'][0];print(f\"{l['start']+(l['end']-l['start'])*$3:.2f}\")"; }
for x in ${COV:-"cb_c1_.3" "gz_g10_.2" "guc_k1_.25"}; do set -- ${x//_/ }
node render.mjs $1 --s=n16 --w=1280 --h=720 --cover --stills=$(t $1 $2 $3) --tw=1280 --cols=1 --out=../work/n1612/covers/$1_16x9.jpg
node render.mjs $1 --s=n16 --w=1080 --h=1920 --cover --stills=$(t $1 $2 $3) --tw=1080 --cols=1 --out=../work/n1612/covers/$1_9x16.jpg
done
