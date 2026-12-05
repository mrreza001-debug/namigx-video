# render.sh <ids...> : stories with "engine":"mult" -> 2D multfilm engine (mult/), 4K 2160x3840;
#                       others -> Remotion at 720x1280, lanczos upscale to 1080x1920
cd "$(dirname "$0")"
for s in "$@"; do st=$(date +%s)
  ENG=$(python3 -c "import json;print(json.load(open('public/${s}_tl.json')).get('engine') or '')")
  if [ "$ENG" = "mult169" ]; then
    node mult/render169.mjs public/${s}_tl.json out/${s}_raw.mp4 30 2 || exit 1
    AUD=$(python3 -c "import json;print(json.load(open('public/${s}_tl.json'))['audio'])")
    ffmpeg -y -loglevel error -i out/${s}_raw.mp4 -i public/$AUD -map 0:v -map 1:a -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest out/$s.mp4 || exit 1
  elif [ "$ENG" = "mult" ]; then
    FPS=$(python3 -c "import json;print(json.load(open('src/story/${s}.json')).get('render_fps') or 60)")
    node mult/render.mjs public/${s}_tl.json out/${s}_raw.mp4 $FPS 2 || exit 1
    AUD=$(python3 -c "import json;print(json.load(open('public/${s}_tl.json'))['audio'])")
    ffmpeg -y -loglevel error -i out/${s}_raw.mp4 -i public/$AUD -map 0:v -map 1:a -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest out/$s.mp4 || exit 1
  else
    cp public/${s}_tl.json props_$s.json
    npx remotion render src/index.ts Story out/${s}_raw.mp4 --props=props_$s.json --gl=swangle --concurrency=4 --crf=18 || exit 1
    ffmpeg -y -loglevel error -i out/${s}_raw.mp4 -vf scale=1080:1920:flags=lanczos -c:v libx264 -preset veryfast -crf 19 -c:a aac -b:a 192k out/$s.mp4 || exit 1
  fi
  echo DONE $(( $(date +%s)-st )) $(stat -c %s out/$s.mp4); done
