#!/bin/bash
# Pasang tool CLI yang dipakai skill video di .claude/skills. Aman dijalankan ulang.
#   bash tools/setup-video-skills.sh
# Butuh: ffmpeg, node, python3, uv.
set -euo pipefail
SKILLS="$(cd "$(dirname "$0")/../.claude/skills" && pwd)"

uv tool install yt-dlp
uv tool install auto-editor
uv tool install openai-whisper --torch-backend cpu
npm install -g ffmpeg-skill hyperframes
python3 -m pip install --quiet --break-system-packages opencv-python-headless google-genai pillow numpy

# Skill ini mencari berkasnya sendiri di ~/.claude/skills.
mkdir -p "$HOME/.claude/skills"
for n in ghost-editor shorts zernio-publish; do
  if [ ! -e "$HOME/.claude/skills/$n" ]; then ln -sfn "$SKILLS/$n" "$HOME/.claude/skills/$n"; fi
done

# Efek suara dan musik Ghost Editor (lisensi gratis Mixkit).
python3 "$SKILLS/ghost-editor/scripts/library_restore.py" --music-only && python3 "$SKILLS/ghost-editor/scripts/library_restore.py" --sfx-only --licensed-only || echo "Peringatan: sebagian audio Ghost Editor gagal diunduh"
echo "Selesai."
