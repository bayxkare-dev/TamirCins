# EMANET 1. bölüm: her cümleyi ayrı seslendir, kesin zamanlarla birleştir
import json,wave,numpy as np
from supertonic import TTS
L=[ # (sahne, ses, metin, sonraki boşluk sn)
(0,'M5',"Sana bir kutu bırakan adam, on yıl önce ölmüş.",.45),
(1,'M5',"Adın Cemal.",.2),
(2,'M5',"Mahallenin köşesinde küçük bir emanet dükkânın var.",.22),
(3,'M5',"Millet anahtarını, valizini, sırrını sana bırakır.",.22),
(4,'M5',"Tek kuralın var: Emanet açılmaz.",.45),
(5,'M5',"Kırk gün önce, yağmurlu bir gece kapı çaldı.",.22),
(6,'M5',"Şapkalı, yaşlı bir adam.",.2),
(7,'M5',"Önüne tahta bir kutu koydu.",.22),
(8,'M5',"Kırk gün sonra alırım, dedi. Sakın açma.",.35),
(9,'M5',"Adını deftere yazdın. Rıza Tunç.",.45),
(10,'M5',"Bu gece kırkıncı gece. Saat on iki. Gelen yok.",.3),
(11,'M5',"Defterdeki numarayı arıyorsun.",.2),
(12,'M5',"Telefonu bir kadın açıyor.",.25),
(12,'F1',"Rıza Tunç mu? Babam öleli on yıl oldu.",.6),
(13,'M5',"Elindeki telefon ağırlaşıyor.",.25),
(14,'M5',"Arkandaki raftan bir ses geliyor. Tık. Tık. Tık.",.3),
(15,'M5',"Biri, kutuya içeriden vuruyor.",.4),
(16,'M5',"Kutunun üstünde bir etiket var. Ve etikette senin adın yazıyor.",.45),
(17,'M5',"Tam o anda, kapının camına da biri vuruyor. Şapkalı. Sırılsıklam. Ama dışarıda yağmur yok.",.5),
(18,'M5',"Şimdi karar senin. Kutuyu mu açacaksın, kapıyı mı?",.3),
(19,'M5',"Yorumlara yaz. Çoğunluk ne derse, ikinci bölüm oradan başlar.",.9)]
t=TTS(auto_download=True); sty={v:t.get_voice_style(voice_name=v) for v in('M5','F1')}
out=[];T=[];pos=0;sr=t.sample_rate if hasattr(t,'sample_rate') else 44100
for i,(sc,v,m,b) in enumerate(L):
    w,_=t.synthesize(m,voice_style=sty[v],lang="tr",total_steps=16,speed=1.05); w=np.asarray(w).squeeze().astype(np.float32)
    e=np.convolve(np.abs(w),np.ones(441)/441,'same'); k=np.where(e>.006)[0]; w=w[max(0,k[0]-900):k[-1]+2600]
    if v!='M5': w=w*.95
    T.append(dict(sc=sc,v=v,m=m,s=pos/sr,e=(pos+len(w))/sr)); out+=[w,np.zeros(int(b*sr),np.float32)]; pos+=len(w)+int(b*sr)
a=np.concatenate(out); a=a/np.abs(a).max()*.8
with wave.open('ses.wav','wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes((a*32767).astype('<i2').tobytes())
# cümle içi sözcük zamanı: enerji duraklarına oturtulmuş, harf ağırlıklı
W=[]
for x in T:
    s0,s1=int(x['s']*sr),int(x['e']*sr); seg=np.abs(a[s0:s1]); h=int(.01*sr); en=seg[:len(seg)//h*h].reshape(-1,h).mean(1); act=(np.convolve(en,np.ones(5)/5,'same')>.012).astype(float)
    ws=x['m'].split(); wt=np.array([len(q.strip('.,:?'))+1.2 for q in ws]); c=np.r_[0,np.cumsum(wt)/wt.sum()]; ca=np.cumsum(act)/act.sum(); ts=[x['s']+np.searchsorted(ca,min(q,.9999))*.01 for q in c]
    for q,p,r in zip(ws,ts,ts[1:]): W.append(dict(w=q,s=round(p,3),e=round(r,3),sc=x['sc'],v=x['v']))
json.dump(dict(sr=sr,sure=len(a)/sr,cumle=T,soz=W),open('zaman.json','w'),ensure_ascii=False,indent=0)
print(sr,round(len(a)/sr,2)); [print(x['sc'],round(x['s']*30),round(x['e']*30),x['m']) for x in T]
