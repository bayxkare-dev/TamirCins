# ses-el.py <bölüm klasörü> <iş klasörü>: ElevenLabs kayıtlarını (ses/<K>.mp3 + sozler.json = söz başı/sonu çiftleri) bolum.js sırasına dizer
import json,wave,sys,subprocess,numpy as np
B,O=sys.argv[1:3]; sr=44100
js="global.window={};global.B=d=>console.log(JSON.stringify(d.s.flatMap(([l],i)=>l.map(x=>[i,...x]))));(0,eval)(require('fs').readFileSync(process.argv[1]+'/bolum.js','utf8'))"
L=json.loads(subprocess.check_output(['node','-e',js,B])); Z={k:np.array(v).reshape(-1,2) for k,v in json.load(open(B+'/ses/sozler.json')).items()}
X={}
for k in Z:
    w=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f'{B}/ses/{k}.mp3','-ac','1','-ar',str(sr),'-f','f32le','-']),np.float32).copy()
    on=w[np.abs(w)>.02]; X[k]=w*(.12/np.sqrt((on**2).mean()))*(.85 if k=='O' else 1)
n={k:sum(len(m.split()) for _,h,m,_ in L if h==k) for k in Z}
for k in Z: assert n[k]==len(Z[k]),(k,n[k],len(Z[k]))
def kes(w,a,b): # a-b sn arasındaki en sessiz nokta
    i,j=int(max(0,a)*sr),int(min(len(w)/sr,b)*sr); e=np.convolve(np.abs(w[i:j]),np.ones(882)/882,'same'); return i+int(e.argmin())
p={k:0 for k in Z}; out=[];T=[];W=[];pos=0
for no,(sc,h,m,b) in enumerate(L):
    if no<len(L)-1: b=round(b*.6,2) # kayıtların kendi nefes payı var
    w=X[h];z=Z[h];q=m.split();i=p[h];j=i+len(q);p[h]=j
    s=kes(w,z[i-1,1]-.1,z[i,0]+.06) if i else kes(w,0,z[0,0]+.02)
    e=kes(w,z[j-1,1]-.08,z[j,0]+.06) if j<len(z) else len(w)
    g=w[s:e]; en=np.convolve(np.abs(g),np.ones(441)/441,'same'); a=np.where(en>.004)[0]; s0=max(0,a[0]-1300); g=g[s0:a[-1]+3500].copy(); s+=s0
    if h=='H': g*=1.5 # hâkim müziğin altında kalmasın
    f=220; g[:f]*=np.linspace(0,1,f); g[-f*3:]*=np.linspace(1,0,f*3)
    T.append(dict(sc=sc,v='M5' if h in'AD' else h,m=m,s=pos/sr,e=(pos+len(g))/sr))
    for t,(x,y) in zip(q,z[i:j]): c=lambda v:round(float(np.clip(pos/sr+v-s/sr,pos/sr,(pos+len(g))/sr)),3); W.append(dict(w=t,s=c(x),e=c(y),sc=sc,v=T[-1]['v']))
    out+=[g,np.zeros(int(b*sr),np.float32)]; pos+=len(g)+int(b*sr); print(f"{T[-1]['s']:6.2f} {len(g)/sr:5.2f} {h} {m}")
a=np.concatenate(out); a=a/np.abs(a).max()*.85
with wave.open(O+'/work/voice.wav','wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes((a*32767).astype('<i2').tobytes())
json.dump(dict(sr=sr,sure=len(a)/sr,cumle=T,soz=W),open(O+'/zaman.json','w'),ensure_ascii=False,indent=0); print(round(len(a)/sr,2),'sn')
