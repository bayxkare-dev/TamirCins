"""2. sezonu gizli yükler, listeye ekler; 'zamanla' ile 18 bölümü günde 6 (TSİ 10,12,14,16,18,20) ayarlar."""
import yt,json,re,sys,datetime as d
assert yt.benim()['id']==yt.KANAL
R='/home/user/TamirCins/'; D=R+'kanal/kaynak/yuklenen.json'; Y=json.load(open(D)); M=open(R+'kanal/KANAL.md').read()
kaydet=lambda:json.dump(Y,open(D,'w'),indent=1)
tags=[x.strip() for x in re.search(r'## Etiketler.*?```\n(.*?)\n```',M,re.S)[1].split(',')]
def meta(i):
    b=M[M.index(f'### {i}. Bölüm'):]; return re.search(r'\*\*Başlık:\*\* (.*)',b)[1],re.search(r'```\n(.*?)\n```',b,re.S)[1]
def snip(i):
    T,A=meta(i); return {'title':T,'description':A,'tags':tags+(['demir usta'] if i>9 else []),'categoryId':'1','defaultLanguage':'tr','defaultAudioLanguage':'tr'}
if sys.argv[1]=='yukle':
    for i in range(10,19):
        if str(i) in Y: continue
        v=open(f'{R}dizi/bolum-{i}/gizemli-tamirhane-{i}.mp4','rb').read()
        s,r,h=yt.http('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status&notifySubscribers=false',json.dumps({'snippet':snip(i),'status':{'privacyStatus':'private','selfDeclaredMadeForKids':False}}).encode(),{'Authorization':'Bearer '+yt.token(),'Content-Type':'application/json','X-Upload-Content-Type':'video/mp4','X-Upload-Content-Length':str(len(v))},'POST')
        if s!=200: print(i,'başlamadı',s,r[:400]); break
        s,r,_=yt.http(h['Location'],v,{'Authorization':'Bearer '+yt.token(),'Content-Type':'video/mp4'},'PUT')
        if s not in(200,201): print(i,'yüklenemedi',s,r[:400]); break
        Y[str(i)]=json.loads(r)['id']; kaydet(); print(i,Y[str(i)],flush=True)
        yt.api('playlistItems',{'part':'snippet'},{'snippet':{'playlistId':Y['liste'],'resourceId':{'kind':'youtube#video','videoId':Y[str(i)]}}},'POST')
if sys.argv[1]=='zamanla':
    t0=d.datetime.fromisoformat(sys.argv[2]+'T07:00:00+00:00'); an=lambda i:t0+d.timedelta(days=(i-1)//6,hours=2*((i-1)%6)); simdi=d.datetime.now(d.timezone.utc)
    for i in range(1,19):
        if an(i)<simdi+d.timedelta(minutes=30): print(i,'tarihi geçti, dokunulmadı'); continue
        if str(i) not in Y: print(i,'henüz yüklü değil, atlandı'); continue
        z=an(i).strftime('%Y-%m-%dT%H:%M:%SZ')
        r=yt.api('videos',{'part':'snippet,status'},{'id':Y[str(i)],'snippet':snip(i),'status':{'privacyStatus':'private','publishAt':z,'selfDeclaredMadeForKids':False,'embeddable':True,'publicStatsViewable':True,'license':'youtube'}},'PUT'); print(i,r['status'].get('publishAt'),r['snippet']['title'],flush=True)
