import yt,json,re,urllib.parse
c=yt.benim(); assert c['id']==yt.KANAL,'yanlış kanal'
json.dump(c,open('yedek-kanal.json','w'),ensure_ascii=False,indent=1)
s,b,_=yt.http(c['brandingSettings']['image']['bannerExternalUrl']+'=w2560'); open('yedek-afis.jpg','wb').write(b); print('eski afiş yedeği',s,len(b))
K='/home/user/TamirCins/kanal/'; M=open(K+'KANAL.md').read()
blok=lambda bas:re.search(re.escape(bas)+r'\n```\n(.*?)\n```',M,re.S).group(1)
ch=dict(c['brandingSettings']['channel']); ch['description']=blok('## Kanal açıklaması'); ch['keywords']=' '.join(f'"{k.strip()}"' if ' ' in k.strip() else k.strip() for k in blok('## Kanal anahtar kelimeleri').split(','))
H={'Authorization':'Bearer '+yt.token(),'Content-Type':'image/jpeg'}
s,b,_=yt.http('https://www.googleapis.com/upload/youtube/v3/channelBanners/insert?uploadType=media',open(K+'kanal-afisi-2560x1440.jpg','rb').read(),H,'POST'); print('afiş yükleme',s,b[:200] if s>=300 else '')
bs={'channel':ch}
if s<300: bs['image']={'bannerExternalUrl':json.loads(b)['url']}
yt.api('channels',{'part':'brandingSettings'},{'id':yt.KANAL,'brandingSettings':bs},'PUT')
# filigran: çok parçalı istek
sinir='xxgtxx'; meta=json.dumps({'timing':{'type':'offsetFromStart','offsetMs':'0'},'position':{'type':'corner','cornerPosition':'topRight'}})
g=(f'--{sinir}\r\nContent-Type: application/json\r\n\r\n{meta}\r\n--{sinir}\r\nContent-Type: image/png\r\n\r\n').encode()+open(K+'filigran-150x150.png','rb').read()+f'\r\n--{sinir}--'.encode()
s,b,_=yt.http(f'https://www.googleapis.com/upload/youtube/v3/watermarks/set?uploadType=multipart&channelId={yt.KANAL}',g,{'Authorization':'Bearer '+yt.token(),'Content-Type':f'multipart/related; boundary={sinir}'},'POST'); print('filigran',s,b[:250])
print(json.dumps(yt.benim()['brandingSettings'],ensure_ascii=False,indent=1))
j=yt.api('playlists',{'part':'snippet,status','mine':'true','maxResults':50}); print([(p['id'],p['snippet']['title']) for p in j['items']])
j=yt.api('playlistItems',{'part':'snippet','playlistId':'UU'+yt.KANAL[2:],'maxResults':50}); print([p['snippet']['title'] for p in j['items']])
