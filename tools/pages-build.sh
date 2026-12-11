#!/usr/bin/env bash
# Build untuk Cloudflare Pages: salin situs ke dist/ TANPA folder berat & file kerja.
# Pages free maksimum 20.000 file/situs dan 25 MiB/file, jadi audio/ dan assets/ssw/ ada di R2.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist && mkdir dist
tar cf - \
  --exclude='./.git' --exclude='./.github' --exclude='./.claude' --exclude='./.idea' \
  --exclude='./dist' --exclude='./node_modules' --exclude='./backup' --exclude='./tools' --exclude='./docs' \
  --exclude='./functions' --exclude='./cloudflare' --exclude='./wrangler.toml' \
  --exclude='./audio' --exclude='./assets/ssw' \
  --exclude='./firestore.rules*' --exclude='./CNAME' --exclude='./_config.yml' --exclude='*.md' \
  --exclude='./data/jft/ppt' --exclude='./data/jft/slide' --exclude='./js/jft-slide.js' \
  . | tar xf - -C dist
n=$(find dist -type f | wc -l)
echo "dist: $n file (batas Pages 20000)"
[ "$n" -lt 19000 ] || { echo "Terlalu mepet batas 20.000 file"; exit 1; }
big=$(find dist -type f -size +24M | head -3)
[ -z "$big" ] || { echo "File >24MB (batas 25MiB): $big"; exit 1; }
