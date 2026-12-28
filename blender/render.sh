#!/bin/bash
# Renders everything, then encodes it for the web into public/media.
# Usage: blender/render.sh [scene ...]   Finished frames are kept, so it can be resumed.
cd "$(dirname "$0")/.."
B=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}; O=blender/out; M=public/media; mkdir -p $O $M
SC=("$@"); [ ${#SC[@]} -eq 0 ] && SC=(lamp city nocturne soft switch tidal field lampstill)
jpg(){ ffmpeg -v error -y -i "$1" -q:v 3 "$2"; }
for s in "${SC[@]}"; do
  if [ $s = lampstill ]; then
    $B -b -P blender/scenes.py -- $s still $O 1200 128 >/dev/null 2>&1; jpg $O/$s-still.png $M/$s.jpg; echo "done $s"; continue
  fi
  $B -b -P blender/scenes.py -- $s still $O 1920 96 >/dev/null 2>&1; jpg $O/$s-still.png $M/$s.jpg
  for m in clay wire; do $B -b -P blender/scenes.py -- $s $m $O 1600 32 >/dev/null 2>&1; jpg $O/$s-$m.png $M/$s-$m.jpg; done
  echo "stills $s"
  FRAMES=96 $B -b -P blender/scenes.py -- $s anim $O 1280 36 >/dev/null 2>&1
  ffmpeg -v error -y -framerate 24 -i $O/$s/%03d.png -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -movflags +faststart -an $M/$s.mp4
  echo "done $s $(date +%T)"
done
