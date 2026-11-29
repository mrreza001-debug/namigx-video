# mix.sh <id> : add the original Turkish-style music bed under the narration, ducked under the voice
cd "$(dirname "$0")"
id=$1
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 public/$id.wav)
# Namiq 29 Kas: the synthesized music bed sounded like wind / sad noise -> OFF unless the story sets "music": true
if python3 -c "import json,sys;sys.exit(0 if json.load(open('src/story/$id.json')).get('music') else 1)"; then
python3 music.py $(python3 -c "print($D+1)") tmp/${id}_music.wav
ffmpeg -y -loglevel error -i public/$id.wav -i tmp/${id}_music.wav -filter_complex "[0:a]asplit=2[v][sc];[1:a]aresample=48000,volume=0.25[m];[m][sc]sidechaincompress=threshold=0.04:ratio=5:attack=15:release=350[d];[v][d]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95" -ar 48000 -ac 1 public/${id}_mix.wav
else
ffmpeg -y -loglevel error -i public/$id.wav -af "highpass=f=70,alimiter=limit=0.95" -ar 48000 -ac 1 public/${id}_mix.wav
fi
python3 sfx_mix.py $id || echo 'sfx skipped'
python3 - <<PY
import json
p='public/${id}_tl.json'; t=json.load(open(p)); t['audio']='${id}_mix.wav'; json.dump(t,open(p,'w'),ensure_ascii=False)
print('MIXED', t['audio'], t['total'])
PY
