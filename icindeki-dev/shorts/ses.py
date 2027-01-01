"""Shorts seslendirmesi: cümleler art arda dizilir. Kullanım: python3 ses.py KLASOR  (metin.json okur; ses.wav, zaman.js, zaman.json yazar)"""
import difflib,json,os,re,subprocess,sys,numpy as np,soundfile as sf,supertonic
from faster_whisper import WhisperModel
D=sys.argv[1];R=44100;M=json.load(open(D+'/metin.json'))
for c in M: assert sum(c['grup'])==len(c['yazi'].split()),c  # altyazı grupları kelime sayısına eşit olmalı
T=supertonic.TTS(auto_download=True);st=T.get_voice_style(os.environ.get('SES','M2'));W=WhisperModel('small',compute_type='int8',cpu_threads=4)
n=lambda x:re.sub(r"[^a-zçğıöşü0-9]","",x.replace('İ','i').replace('I','ı').lower().replace('â','a').replace('ss','s'))
def kirp(a):
    i=np.where(np.convolve(np.abs(a),np.ones(441)/441,'same')>.012)[0]
    return a[max(0,i[0]-600):i[-1]+1800] if len(i) else None
def duy(a):
    z=np.zeros(9000);x=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(R),'-ac','1','-i','-','-f','f32le','-ar','16000','-'],input=np.concatenate([z,a,z]).astype(np.float32).tobytes(),capture_output=True).stdout
    return ' '.join(s.text.strip() for s in W.transcribe(np.frombuffer(x,np.float32),language='tr',beam_size=2)[0])
t=.05;parca=[];G=[];Z=[]
for c in M:
    en=None
    for sp in (1.02,1.02,1.08,1.0):
        a=kirp(np.asarray(T.synthesize(c.get('oku',c['yazi']),st,total_steps=16,speed=sp,lang='tr')[0]).squeeze().astype(float))
        if a is None: continue
        d=duy(a);s=difflib.SequenceMatcher(None,n(c['yazi']),n(d)).ratio()
        if en is None or s>en[0]: en=(s,a,d)
        if s>.95: break
    s,a,d=en;a=a/np.sqrt((a[np.abs(a)>.02]**2).mean())*.13;a[-900:]*=np.linspace(1,0,900);L=len(a)/R
    print(f"{s:.2f} {t:5.2f}-{t+L:5.2f} {c['yazi']} -> {d}",flush=True)
    k=c['yazi'].split();u=np.array([len(x)+1.5 for x in k]);b=t+np.concatenate([[0],np.cumsum(u)/u.sum()])*L;j=0
    for g in c['grup']: G.append({'w':[[k[q],round(float(b[q]),2)] for q in range(j,j+g)],'a':round(float(b[j]),2),'b':round(float(b[j+g])+.12,2)});j+=g
    assert j==len(k),c
    parca.append((t,a));Z.append([round(t,2),round(t+L,2)]);t+=L+c['ara']
V=np.zeros(int(t*R)+1)
for b,a in parca: i=int(b*R);V[i:i+len(a)]+=a[:len(V)-i]
sf.write(D+'/ses.wav',np.clip(V,-1,1),R,subtype='PCM_16')
json.dump({'D':round(t,2),'Z':Z},open(D+'/zaman.json','w'));open(D+'/zaman.js','w').write(f'// ses.py üretir\nconst D={t:.2f},Z={json.dumps(Z)},GR={json.dumps(G,ensure_ascii=False)};\n');print('SURE',round(t,2))
