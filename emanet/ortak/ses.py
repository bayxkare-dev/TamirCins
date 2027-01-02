# python3 ses.py <bölüm klasörü> <iş klasörü>: bolum.js içindeki metni seslendirir, sözcük zamanlarını yazar
import json,wave,sys,subprocess,numpy as np
from supertonic import TTS
B,O=sys.argv[1:3]
js="global.window={};global.B=d=>console.log(JSON.stringify(d.s.flatMap(([l],i)=>l.map(x=>[i,...x]))));(0,eval)(require('fs').readFileSync(process.argv[1]+'/bolum.js','utf8'))"
L=json.loads(subprocess.check_output(['node','-e',js,B])); SES={'A':'M5','K':'F1','N':'F2','R':'M1','H':'M3','O':'M2','V':'M4'}
t=TTS(auto_download=True); sty={v:t.get_voice_style(voice_name=v) for v in{SES[x[1]] for x in L}}
out=[];T=[];pos=0;sr=t.sample_rate if hasattr(t,'sample_rate') else 44100
for sc,h,m,b in L:
    v=SES[h]; w,_=t.synthesize(m,voice_style=sty[v],lang="tr",total_steps=16,speed=1.05); w=np.asarray(w).squeeze().astype(np.float32)
    e=np.convolve(np.abs(w),np.ones(441)/441,'same'); k=np.where(e>.006)[0]; w=w[max(0,k[0]-900):k[-1]+2600]
    if v!='M5': w=w*.95
    T.append(dict(sc=sc,v=v,m=m,s=pos/sr,e=(pos+len(w))/sr)); out+=[w,np.zeros(int(b*sr),np.float32)]; pos+=len(w)+int(b*sr)
a=np.concatenate(out); a=a/np.abs(a).max()*.8
with wave.open(O+'/work/voice.wav','wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes((a*32767).astype('<i2').tobytes())
W=[]
for x in T:
    s0,s1=int(x['s']*sr),int(x['e']*sr); seg=np.abs(a[s0:s1]); h=int(.01*sr); en=seg[:len(seg)//h*h].reshape(-1,h).mean(1); act=(np.convolve(en,np.ones(5)/5,'same')>.012).astype(float)
    ws=x['m'].split(); wt=np.array([len(q.strip('.,:?'))+1.2 for q in ws]); c=np.r_[0,np.cumsum(wt)/wt.sum()]; ca=np.cumsum(act)/act.sum(); ts=[x['s']+np.searchsorted(ca,min(q,.9999))*.01 for q in c]
    for q,p,r in zip(ws,ts,ts[1:]): W.append(dict(w=q,s=round(p,3),e=round(r,3),sc=x['sc'],v=x['v']))
json.dump(dict(sr=sr,sure=len(a)/sr,cumle=T,soz=W),open(O+'/zaman.json','w'),ensure_ascii=False,indent=0); print(B,round(len(a)/sr,2),'sn')
