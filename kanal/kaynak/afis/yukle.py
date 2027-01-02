# python yukle.py : kanal-afisi-koyu'yu kanala koyar, ayarların geri kalanına dokunmaz
import sys,os,json; D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D+'/..'); import yt
c=yt.benim(); assert c['id']==yt.KANAL; bs=c['brandingSettings']; eski=json.dumps(bs.get('channel'),sort_keys=True,ensure_ascii=False)
s,b,_=yt.http('https://www.googleapis.com/upload/youtube/v3/channelBanners/insert?uploadType=media',open(D+'/../../kanal-afisi-koyu-2560x1440.jpg','rb').read(),{'Authorization':'Bearer '+yt.token(),'Content-Type':'image/jpeg'},'POST')
if s>=300: raise SystemExit((s,b[:300]))
print('eski:',bs.get('image',{}).get('bannerExternalUrl')); bs['image']={'bannerExternalUrl':json.loads(b)['url']}
yt.api('channels',{'part':'brandingSettings'},{'id':yt.KANAL,'brandingSettings':bs},'PUT')
n=yt.benim()['brandingSettings']; print('yeni:',n['image']['bannerExternalUrl']); print('ayarlar aynı:',json.dumps(n.get('channel'),sort_keys=True,ensure_ascii=False)==eski)
s,b,_=yt.http(n['image']['bannerExternalUrl']+'=w1280'); open('/tmp/claude-0/s/131915275712/scratchpad/yeni-afis.jpg','wb').write(b); print(s,len(b))
