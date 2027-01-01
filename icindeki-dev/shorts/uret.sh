#!/bin/bash
# Bir Shorts'u baştan sona üretir: ./uret.sh KLASOR      Ses hazırsa: SES_ATLA=1 ./uret.sh KLASOR
# Zamanlı testlerde FPS=60 ver. Çıktı: KLASOR/KLASOR.mp4 ve kare özeti (GECICI/KLASOR.png)
set -e
cd "$(dirname "$0")"; K=$(basename "$1"); G=${GECICI:-/tmp/icindekidev}; mkdir -p "$G"; export FPS=${FPS:-30} KARE="$G/$K-kare" CIK="$G/$K.wav"
[ -n "$SES_ATLA" ] || python3 ses.py "$K" 2>&1 | grep -v -e Fetching -e Warning -e "Your IP"
python3 muzik.py "$K" & M=$!; node render.js "$K"; wait $M
ffmpeg -y -v error -framerate $FPS -i "$KARE/%05d.jpg" -i "$CIK" -af "volume=1.8dB,loudnorm=I=-14:TP=-1.5:LRA=9" -ar 48000 -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "$K/$K.mp4"
ffprobe -v error -show_entries format=duration,size -of compact "$K/$K.mp4"
ffmpeg -hide_banner -i "$K/$K.mp4" -af loudnorm=print_format=summary -f null - 2>&1 | grep -E "Input (Int|True)"
python3 - "$KARE" "$G/$K.png" <<'P'
import glob,sys
from PIL import Image
f=sorted(glob.glob(sys.argv[1]+'/*.jpg'));im=Image.new('RGB',(6*310,4*545))
for i in range(24): im.paste(Image.open(f[int((i+.5)*len(f)/24)]).resize((304,540)),(i%6*310,i//6*545))
im.save(sys.argv[2]);print('Kare özeti:',sys.argv[2])
P
rm -rf "$KARE"
