#!/bin/bash
# yap.sh ses|kare|film <bölüm...>  (iş klasörü: $IS/<bölüm>)
O=$(cd "$(dirname "$0")" && pwd); R=$(dirname "$O"); IS=${IS:-/tmp/claude-0/s/131915275712/scratchpad/em}; KIT=/tmp/claude-0/s/131915275712/scratchpad/emanet/tools; A=$1; shift
for e in "$@"; do D=$IS/$e; mkdir -p $D/work $D/out; cd $D; cp $O/{Nunito.ttf,cizim.js,sahne.js} $R/bolum-$e/bolum.js .; [ -d tools ] || cp -r $KIT .
 [ $A = ses ] && python3 $O/ses.py $R/bolum-$e $D
 (echo '<!doctype html><meta charset=utf-8><style>@font-face{font-family:Baslik;src:url(Nunito.ttf);font-weight:200 1000}body{margin:0;background:#000}</style><canvas id=c width=1080 height=1920></canvas><script>window.ZAMAN='; cat zaman.json; echo '</script><script src=cizim.js></script><script src=sahne.js></script><script src=bolum.js></script>') > film.html
 node $O/cek.js x bilgi
 if [ $A = kare ]; then rm -rf st; node $O/cek.js st $(node -p "require('./bilgi.json').orta.join()"); python3 tools/sheet.py st st.jpg >/dev/null; fi
 if [ $A = film ]; then N=$(node -p "require('./bilgi.json').kare"); Q=$(((N+3)/4)); for j in 0 1 2 3; do a=$((j*Q)); b=$((a+Q-1)); [ $b -ge $N ] && b=$((N-1)); DEVAM=1 nice -n 10 node $O/cek.js frames $a-$b & done; wait; python3 tools/audio.py . | tail -3; python3 tools/finish.py . emanet-bolum-$e 2>&1 | tail -6; touch bitti; fi
done
