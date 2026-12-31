import yt,json,re,os,glob
assert yt.benim()['id']==yt.KANAL
D='yuklenen.json'; Y=json.load(open(D)) if os.path.exists(D) else {}
def kaydet(): json.dump(Y,open(D,'w'),indent=1)
M=open('/home/user/TamirCins/kanal/KANAL.md').read()
if 'liste' not in Y:
    t=re.search(r'## Oynatma listesi\n- \*\*Ad:\*\* (.*)\n- \*\*Açıklama:\*\* (.*)',M)
    Y['liste']=yt.api('playlists',{'part':'snippet,status'},{'snippet':{'title':t[1],'description':t[2],'defaultLanguage':'tr'},'status':{'privacyStatus':'private'}},'POST')['id']; kaydet()
print('liste',Y['liste'])
tags=[x.strip() for x in re.search(r'## Etiketler.*?```\n(.*?)\n```',M,re.S)[1].split(',')]
for i in range(1,10):
    if str(i) in Y: continue
    b=M[M.index(f'### {i}. Bölüm'):]; T=re.search(r'\*\*Başlık:\*\* (.*)',b)[1]; A=re.search(r'```\n(.*?)\n```',b,re.S)[1]
    v=open(f'/home/user/TamirCins/dizi/bolum-0{i}/gizemli-tamirhane-0{i}.mp4','rb').read()
    body={'snippet':{'title':T,'description':A,'tags':tags,'categoryId':'1','defaultLanguage':'tr','defaultAudioLanguage':'tr'},'status':{'privacyStatus':'private'}}
    s,r,h=yt.http('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status&notifySubscribers=false',json.dumps(body).encode(),{'Authorization':'Bearer '+yt.token(),'Content-Type':'application/json','X-Upload-Content-Type':'video/mp4','X-Upload-Content-Length':str(len(v))},'POST')
    if s!=200: print(i,'başlamadı',s,r[:400]); break
    s,r,_=yt.http(h['Location'],v,{'Authorization':'Bearer '+yt.token(),'Content-Type':'video/mp4'},'PUT')
    if s not in(200,201): print(i,'yüklenemedi',s,r[:400]); break
    Y[str(i)]=json.loads(r)['id']; kaydet(); print(i,Y[str(i)],T,flush=True)
    yt.api('playlistItems',{'part':'snippet'},{'snippet':{'playlistId':Y['liste'],'resourceId':{'kind':'youtube#video','videoId':Y[str(i)]}}},'POST')
