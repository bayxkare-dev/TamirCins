"""EMANET 1. bölüm: 'yukle' 19 Ocak 2027 20.00 (TSİ) için zamanlanmış olarak yükler; 'liste' Gizemli Tamirhane listesini herkese açar."""
import yt,json,sys
assert yt.benim()['id']==yt.KANAL
R='/home/user/TamirCins/'; D=R+'kanal/kaynak/yuklenen.json'; Y=json.load(open(D))
if sys.argv[1]=='yukle':
    assert 'emanet1' not in Y
    A="""Emanetçi Cemal'in tek kuralı var: Emanet açılmaz. Ama kutuyu bırakan adam on yıl önce ölmüş ve şimdi kutu içeriden çalınıyor. 📦

Kararı sen ver: KUTU mu, KAPI mı? Yorumlara tek kelime yaz. 2. bölüm çoğunluğun seçimiyle başlayacak. 👇

EMANET, seyircinin yönettiği animasyon gerilim dizisi.

#shorts #emanet #animasyon #gerilim"""
    snip={'title':'Emaneti Bırakan Adam 10 Yıl Önce Ölmüş 📦 Kutu mu, Kapı mı? | EMANET 1','description':A,'tags':['emanet','emanet dizisi','animasyon','türkçe animasyon','gerilim','gizem','kısa hikaye','seçimli hikaye','animasyon dizi'],'categoryId':'1','defaultLanguage':'tr','defaultAudioLanguage':'tr'}
    st={'privacyStatus':'private','publishAt':'2027-01-19T17:00:00Z','selfDeclaredMadeForKids':False,'embeddable':True,'publicStatsViewable':True,'license':'youtube'}
    v=open(R+'emanet/bolum-01/emanet-bolum-01.mp4','rb').read()
    s,r,h=yt.http('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status&notifySubscribers=true',json.dumps({'snippet':snip,'status':st}).encode(),{'Authorization':'Bearer '+yt.token(),'Content-Type':'application/json','X-Upload-Content-Type':'video/mp4','X-Upload-Content-Length':str(len(v))},'POST')
    if s!=200: sys.exit(f'başlamadı {s} {r[:300]}')
    s,r,_=yt.http(h['Location'],v,{'Authorization':'Bearer '+yt.token(),'Content-Type':'video/mp4'},'PUT')
    if s not in(200,201): sys.exit(f'yüklenemedi {s} {r[:300]}')
    j=json.loads(r); Y['emanet1']=j['id']; json.dump(Y,open(D,'w'),indent=1); print(j['id'],j['status'])
if sys.argv[1]=='liste':
    p=yt.api('playlists',{'part':'snippet,status','id':Y['liste']})['items'][0]; s=p['snippet']
    r=yt.api('playlists',{'part':'snippet,status'},{'id':Y['liste'],'snippet':{k:s[k] for k in('title','description','defaultLanguage') if k in s},'status':{'privacyStatus':'public'}},'PUT'); print(r['snippet']['title'],r['status'])
