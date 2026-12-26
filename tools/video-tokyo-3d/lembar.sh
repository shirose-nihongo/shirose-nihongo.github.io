#!/usr/bin/env bash
# Lembar periksa: bash lembar.sh <akihabara|asakusa> 10 85 151 ...
set -euo pipefail
cd "$(dirname "$0")/out"
s=$1; shift
in=(); f=""; tag=""; i=0
for n in "$@"; do
  in+=(-i "$s-$(printf %04d "$n").png"); f+="[$i]scale=486:864[v$i];"; tag+="[v$i]"; i=$((i + 1))
done
ffmpeg -v error -y "${in[@]}" -filter_complex "$f${tag}hstack=$i" "lembar-$s.png"
