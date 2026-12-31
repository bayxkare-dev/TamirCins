"""Seslendirmeyi yerelde üretir (Supertonic 3, OpenRAIL). Çıktı: ses.wav ve kelime zamanları zaman.js
pip install supertonic faster-whisper soundfile     Ses seçimi: SES=M1 python3 ses.py"""
import difflib,json,os,re,subprocess,numpy as np,soundfile as sf,supertonic
from faster_whisper import WhisperModel
D=os.path.dirname(os.path.abspath(__file__));R=44100;SES=os.environ.get('SES','M1')
# (başlangıç, en geç bitiş, ekrandaki yazı, okunuş ya da None, altyazı grupları: kelime sayıları)
C=[(0,1.66,"Birazdan kolun kalkacak.",None,[3]),(1.72,3.74,"Ama onu sen kaldırmayacaksın!",None,[4]),(3.86,5.45,"Bir kapı aralığında dur.",None,[4]),
(5.5,7.55,"Ellerinin tersini kasaya daya",None,[4]),(7.6,10.74,"ve otuz saniye boyunca var gücünle bastır!","Ve otuz saniye boyunca, var gücünle bastır!",[4,3]),
(13.25,15.05,"Şimdi bir adım öne çık…","Şimdi, bir adım öne çık.",[5]),(15.15,16.5,"ve kollarını bırak.","Ve kollarını bırak.",[3]),(18.36,19.3,"Kalkıyor!",None,[1]),
(19.42,20.95,"Çünkü sen bıraktın,","Çünkü sen bıraktın.",[3]),(21,22.82,"ama omuz kasın hâlâ kasılıyor.","Ama omuz kasın hâlâ kasılıyor.",[5]),(23,24.05,"İlk boss’un bu:","İlk bossun bu.",[3]),
(24.12,25.25,"Hayalet Kol.","Hayalet kol!",[0]),(25.32,26.75,"Her boss’u yendiğinde,","Her bossu yendiğinde,",[3]),(26.8,28.2,"biraz daha büyüyeceksin.","Biraz daha büyüyeceksin.",[3]),
(28.32,29.5,"İçindeki Dev!",None,[0]),(29.6,32.1,"Abone ol, boss sensin.",None,[0])]
T=supertonic.TTS(auto_download=True);st=T.get_voice_style(SES);W=WhisperModel('small',compute_type='int8',cpu_threads=4)
n=lambda x:re.sub(r"[^a-zçğıöşü0-9 ]","",x.replace('İ','i').replace('I','ı').lower().replace('â','a').replace('ss','s').replace('30','otuz'))
def kirp(a):
    e=np.convolve(np.abs(a),np.ones(441)/441,'same');i=np.where(e>.012)[0]
    if not len(i): return None
    return a[max(0,i[0]-600):i[-1]+1800]
def duy(a):
    x=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(R),'-ac','1','-i','-','-f','f32le','-ar','16000','-'],input=np.concatenate([np.zeros(9000),a,np.zeros(9000)]).astype(np.float32).tobytes(),capture_output=True).stdout
    return ' '.join(s.text.strip() for s in W.transcribe(np.frombuffer(x,np.float32),language='tr',beam_size=2)[0])
top=np.zeros(33*R);G=[];kotu=0
for b,son,yazi,oku,gr in C:
    en=None
    for sp in (.98,1.05,1.05,1.14,1.24,1.32,1.4):
        a,_=T.synthesize(oku or yazi,st,total_steps=16,speed=sp,lang='tr');a=kirp(np.asarray(a).squeeze().astype(float))
        if a is None: continue
        if len(a)/R>son-b+.06 and sp<1.4: continue
        d=duy(a);s=difflib.SequenceMatcher(None,n(oku or yazi).strip(),n(d).strip()).ratio()
        if en is None or s>en[0]: en=(s,a,d,sp)
        if s>.93: break
    if en is None: raise SystemExit('Ses üretilemedi: '+yazi)
    s,a,d,sp=en;kotu+=s<.8;a=a/np.sqrt((a[np.abs(a)>.02]**2).mean())*.13
    f=np.ones(len(a));f[-900:]=np.linspace(1,0,900);i=int(b*R);a=(a*f)[:len(top)-i];top[i:i+len(a)]+=a
    print(f"{s:.2f} hiz {sp} {len(a)/R:.2f}/{son-b:.2f} | {yazi} -> {d}")
    ks=yazi.split();u=np.array([len(k)+1.5 for k in ks]);t=b+np.concatenate([[0],np.cumsum(u)/u.sum()])*(len(a)/R);j=0
    for g in gr:
        if g: G.append({'w':[[ks[k],round(float(t[k]),2)] for k in range(j,j+g)],'a':round(float(t[j]),2),'b':round(float(t[j+g])+.1,2)});j+=g
sf.write(D+'/ses.wav',np.clip(top,-1,1),R,subtype='PCM_16')
open(D+'/zaman.js','w').write('// ses.py üretir\nconst GR='+json.dumps(G,ensure_ascii=False)+';\n');print('zayif cumle:',kotu)
