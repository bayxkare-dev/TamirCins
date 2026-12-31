"""python3 kapak.py <bölüm...>: bolum-kapaklari/kapak-<n>.jpg dosyasını video kapağı yapar."""
import yt,json,sys
assert yt.benim()['id']==yt.KANAL
Y=json.load(open('yuklenen.json'))
for i in sys.argv[1:]:
    if i not in Y: print(i,'yüklü değil'); continue
    b=open(f'../bolum-kapaklari/kapak-{i}.jpg','rb').read(); assert len(b)<2e6,(i,len(b))
    s,r,_=yt.http('https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId='+Y[i],b,{'Authorization':'Bearer '+yt.token(),'Content-Type':'image/jpeg'},'POST'); print(i,s,'' if s==200 else r[:300],flush=True)
    if s!=200: break
