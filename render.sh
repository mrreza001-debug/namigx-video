# render.sh <ids...> : Remotion render at 720x1280, then lanczos upscale to 1080x1920
cd "$(dirname "$0")"
for s in "$@"; do st=$(date +%s); cp public/${s}_tl.json props_$s.json
  npx remotion render src/index.ts Story out/${s}_raw.mp4 --props=props_$s.json --gl=swangle --concurrency=4 --crf=18 || exit 1
  ffmpeg -y -loglevel error -i out/${s}_raw.mp4 -vf scale=1080:1920:flags=lanczos -c:v libx264 -preset veryfast -crf 19 -c:a aac -b:a 192k out/$s.mp4 || exit 1
  echo DONE $(( $(date +%s)-st )) $(stat -c %s out/$s.mp4); done
