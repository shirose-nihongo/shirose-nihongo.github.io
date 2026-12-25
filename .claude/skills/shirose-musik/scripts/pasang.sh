#!/usr/bin/env bash
# Pasang alat render musik (Ubuntu/Debian). Aman dijalankan berulang.
set -e
SUDO=""; [ "$(id -u)" = 0 ] || SUDO=sudo
if ! command -v fluidsynth >/dev/null || ! command -v ffmpeg >/dev/null || [ ! -f /usr/share/sounds/sf2/FluidR3_GM.sf2 ]; then
  $SUDO apt-get update -qq || true
  $SUDO apt-get install -y -qq fluidsynth fluid-soundfont-gm ffmpeg >/dev/null
fi
python3 -c "import mido, numpy, scipy" 2>/dev/null || python3 -m pip install -q --break-system-packages mido numpy scipy
echo "Siap: $(fluidsynth --version | head -1)"
