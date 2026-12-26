#!/usr/bin/env bash
# Unduh font (lisensi OFL) dan siapkan musik dari repo.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p blender/fonts public out
g=https://raw.githubusercontent.com/google/fonts/main/ofl
curl -fsS -o blender/fonts/NotoSansJP.ttf "$g/notosansjp/NotoSansJP%5Bwght%5D.ttf"
curl -fsS -o blender/fonts/DelaGothicOne.ttf "$g/delagothicone/DelaGothicOne-Regular.ttf"
curl -fsS -o blender/fonts/YujiSyuku.ttf "$g/yujisyuku/YujiSyuku-Regular.ttf"
cp blender/fonts/*.ttf public/
ffmpeg -v error -y -i ../../assets/musik/jelajah.mp3 -t 18 -af "afade=t=out:st=16.2:d=1.6,loudnorm=I=-14:TP=-1.5" -ar 48000 -c:a aac -b:a 192k public/musik.m4a
printf 'node_modules/\nout/\npublic/\nblender/fonts/\n__pycache__/\n' > .gitignore
