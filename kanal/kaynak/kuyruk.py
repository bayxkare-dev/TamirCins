"""Yükleme kuyruğu. python3 kuyruk.py [--dene]: 'gun' alanı bugün (TSİ) ya da daha eski olan, henüz yüklenmemiş videoları
yayın saati ayarlı olarak yükler, kapağını koyar, listeye ekler. Tekrar çalıştırmak güvenlidir. --dene hiçbir şey yazmaz."""
import json,re,sys,os,datetime as d
R='/home/user/TamirCins/'; D=R+'kanal/kaynak/yuklenen.json'; K=json.load(open(R+'kanal/kaynak/kuyruk.json')); Y=json.load(open(D)); M=open(R+'kanal/KANAL.md').read()
dene='--dene' in sys.argv; TS=d.timezone(d.timedelta(hours=3)); simdi=d.datetime.now(TS)
kaydet=lambda:json.dump(Y,open(D,'w'),indent=1)
def bilgi(q):
    if q['dizi']=='tamirhane':
        i=q['id']; b=M[M.index(f'### {i}. Bölüm'):]; t=[x.strip() for x in re.search(r'## Etiketler.*?```\n(.*?)\n```',M,re.S)[1].split(',')]+['demir usta']
        return re.search(r'\*\*Başlık:\*\* (.*)',b)[1],re.search(r'```\n(.*?)\n```',b,re.S)[1],t,f'dizi/bolum-{i}/gizemli-tamirhane-{i}.mp4',f'kanal/bolum-kapaklari/kapak-{i}.jpg'
    e=K['emanet']; return q['baslik'],q['aciklama']+'\n\n'+e['alt'],e['etiket'],q['video'],q['kapak']
L=[q for q in K['kuyruk'] if q['id'] not in Y and (dene or q['gun']<=simdi.date().isoformat())]
if not dene:
    import yt; assert yt.benim()['id']==yt.KANAL
    var={v['snippet']['title'] for v in yt.api('playlistItems',{'part':'snippet','playlistId':'UU'+yt.KANAL[2:],'maxResults':50})['items']}
for q in L:
    T,A,E,V,C=bilgi(q); z=d.datetime.fromisoformat(q['yayin']).replace(tzinfo=TS); assert len(T)<=100 and '<' not in T+A,(q['id'],len(T))
    v=os.path.exists(R+V); c=os.path.exists(R+C)
    if dene: print(q['gun'],q['id'],q['yayin'],'video' if v else 'VİDEO YOK','kapak' if c else 'KAPAK YOK',len(T),T); continue
    if T in var: print(q['id'],'aynı başlık kanalda var, atlandı'); continue
    if not v: print(q['id'],'VİDEO YOK'); continue
    st={'privacyStatus':'private','selfDeclaredMadeForKids':False,'embeddable':True,'publicStatsViewable':True,'license':'youtube'}
    if z>simdi+d.timedelta(minutes=10): st['publishAt']=z.astimezone(d.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    else: print(q['id'],'YAYIN SAATİ GEÇTİ, gizli yüklenecek')
    b=open(R+V,'rb').read(); h={'Authorization':'Bearer '+yt.token(),'Content-Type':'application/json','X-Upload-Content-Type':'video/mp4','X-Upload-Content-Length':str(len(b))}
    s,r,H=yt.http('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',json.dumps({'snippet':{'title':T,'description':A,'tags':E,'categoryId':'1','defaultLanguage':'tr','defaultAudioLanguage':'tr'},'status':st}).encode(),h,'POST')
    if s!=200: sys.exit(f"{q['id']} başlamadı {s} {re.findall(rb'reason.: .(.*?).,?$',r,re.M)} ")
    s,r,_=yt.http(H['Location'],b,{'Authorization':'Bearer '+yt.token(),'Content-Type':'video/mp4'},'PUT')
    if s not in(200,201): sys.exit(f"{q['id']} yüklenemedi {s} {r[:200]}")
    j=json.loads(r); Y[q['id']]=j['id']; kaydet(); print(q['id'],j['id'],j['status'].get('publishAt'),flush=True)
    if c: print('  kapak',yt.http('https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId='+j['id'],open(R+C,'rb').read(),{'Authorization':'Bearer '+yt.token(),'Content-Type':'image/jpeg'},'POST')[0])
    a='liste' if q['dizi']=='tamirhane' else 'liste_emanet'
    if a not in Y: Y[a]=yt.api('playlists',{'part':'snippet,status'},{'snippet':{'title':'EMANET | Tüm Bölümler','description':'Emanetçi Cemal’e kutu bırakan adam on yıl önce ölmüş. 1. bölümden başla, sırayla izle.','defaultLanguage':'tr'},'status':{'privacyStatus':'public'}},'POST')['id']; kaydet()
    yt.api('playlistItems',{'part':'snippet'},{'snippet':{'playlistId':Y[a],'resourceId':{'kind':'youtube#video','videoId':j['id']}}},'POST')
if not dene: print('bekleyen:',[q['id'] for q in K['kuyruk'] if q['id'] not in Y])
