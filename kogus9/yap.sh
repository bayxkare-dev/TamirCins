#!/bin/bash
# yap.sh ses|kare|film <bölüm no>   Resimler önce $IS/<no>/img içine üretilir (bolum-<no>/resimler.py + koyu-cizgi skill'i)
K=$(cd "$(dirname "$0")" && pwd); O=$K/../emanet/ortak; T=/tmp/claude-0/s/131915275712/scratchpad; IS=${IS:-$T/k9}; A=$1; e=$2; D=$IS/$e; mkdir -p $D/work $D/out; cd $D
cp $O/{Nunito.ttf,cizim.js,sahne.js} $K/oynat.js $K/bolum-$e/bolum.js .; [ -d tools ] || cp -r $T/emanet/tools .
[ $A = ses ] && [ -f $K/bolum-$e/ses/sozler.json ] && { python3 $K/ses-el.py $K/bolum-$e $D; exit; }
[ $A = ses ] && { python3 $O/ses.py $K/bolum-$e $D; exit; }
(echo '<!doctype html><meta charset=utf-8><style>@font-face{font-family:Baslik;src:url(Nunito.ttf);font-weight:200 1000}body{margin:0;background:#000}img{display:none}</style><canvas id=c width=1080 height=1920></canvas>'; for i in img/*.png; do b=$(basename $i .png); echo "<img id=r$b src=$i>"; done; echo '<script>window.ZAMAN='; cat zaman.json; echo '</script><script src=cizim.js></script><script src=sahne.js></script><script src=oynat.js></script><script src=bolum.js></script>') > film.html
node $O/cek.js x bilgi
if [ $A = kare ]; then rm -rf st; node $O/cek.js st $(node -p "require('./bilgi.json').orta.join()"); python3 tools/sheet.py st st.jpg >/dev/null; fi
if [ $A = film ]; then N=$(node -p "require('./bilgi.json').kare"); Q=$(((N+3)/4)); for j in 0 1 2 3; do a=$((j*Q)); b=$((a+Q-1)); [ $b -ge $N ] && b=$((N-1)); nice -n 10 node $O/cek.js frames $a-$b & done; wait; python3 tools/audio.py . | tail -2; python3 tools/finish.py . kogus9-bolum-$e 2>&1 | tail -6; fi
