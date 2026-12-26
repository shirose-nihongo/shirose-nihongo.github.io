#!/usr/bin/env bash
# bash render.sh cek            -> beberapa gambar diam ukuran penuh
# bash render.sh frame          -> semua frame kedua tempat (terputus? jalankan lagi, yang sudah jadi dilewati)
# bash render.sh video          -> gabung frame + judul + musik, lalu pasang ke assets/wisata
set -euo pipefail
cd "$(dirname "$0")"
B="${BLENDER:-/opt/blender/blender} -b --python-exit-code 1 -P blender/render.py --"
case "$1" in
cek)
  $B akihabara --still 40,120,185 2>&1 | grep -E "BANGUN|FRAME|Error"
  $B asakusa --still 40,135,216 2>&1 | grep -E "BANGUN|FRAME|Error"
  bash lembar.sh akihabara 40 120 185
  bash lembar.sh asakusa 40 135 216
  ;;
frame)
  $B akihabara --out out/frames
  $B asakusa --out out/frames
  ;;
video)
  for s in akihabara asakusa; do
    ffmpeg -v error -y -framerate 24 -i "out/frames/$s-%04d.png" -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.4" -c:v libx264 -crf 14 -pix_fmt yuv420p "public/$s.mp4"
  done
  for c in Tokyo Akihabara Asakusa; do npx remotion render src/index.tsx "$c" "out/$c.mp4" --crf=18 --concurrency=2 --log=error; done
  d=../../assets/wisata
  mkdir -p $d
  while read -r c id at; do
    ffmpeg -v error -y -i "out/$c.mp4" -vf scale=720:1280 -c:v libx264 -crf 25 -preset slow -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$d/$id.mp4"
    ffmpeg -v error -y -ss "$at" -i "out/$c.mp4" -frames:v 1 -vf scale=540:960 -quality 82 "$d/$id.webp"
  done <<<"Akihabara akihabara 2
Asakusa sensoji 2"
  ;;
esac
