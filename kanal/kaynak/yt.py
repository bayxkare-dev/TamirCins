"""Gizemli Tamirhane YouTube istemcisi. Anahtarlar ortamdan okunur, hiçbir yere yazdırılmaz."""
import os,json,urllib.request,urllib.parse,urllib.error
KANAL='UCyrknrGjfOJvUJS3DSeJmVg'; API='https://www.googleapis.com/youtube/v3/'
def http(url,data=None,h={},m=None):
    try:
        r=urllib.request.urlopen(urllib.request.Request(url,data=data,headers=h,method=m),timeout=100); return r.status,r.read(),r.headers
    except urllib.error.HTTPError as e: return e.code,e.read(),e.headers
_t=None
def token():
    global _t
    if not _t:
        e={k:os.environ.get('GT_YT_'+k.upper()) for k in('client_id','client_secret','refresh_token')}
        assert all(e.values()),'eksik: '+str([k for k,v in e.items() if not v])
        s,b,_=http('https://oauth2.googleapis.com/token',urllib.parse.urlencode({**e,'grant_type':'refresh_token'}).encode())
        j=json.loads(b); assert s==200,(s,j.get('error'),j.get('error_description')); _t=j['access_token']; print('kapsam:',j.get('scope'))
    return _t
def api(yol,q,body=None,m=None):
    s,b,_=http(API+yol+'?'+urllib.parse.urlencode(q),json.dumps(body).encode() if body is not None else None,{'Authorization':'Bearer '+token(),'Content-Type':'application/json'},m)
    j=json.loads(b) if b else {}
    if s>=300: raise SystemExit(f'{yol} HTTP {s}: '+json.dumps(j.get('error',{}).get('errors',j))[:500])
    return j
def benim():
    j=api('channels',{'part':'snippet,brandingSettings,status,statistics','mine':'true'}); return j['items'][0]
