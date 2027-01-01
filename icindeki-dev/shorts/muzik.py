"""Müzik ve efektler sıfırdan üretilir (telifsiz). Kullanım: CIK=mix.wav python3 muzik.py KLASOR  (efektler.py zamanları verir)"""
import json,os,sys,numpy as np,soundfile as sf
d=sys.argv[1];z=json.load(open(d+'/zaman.json'));D,Z=z['D'],z['Z'];R=44100;n=int(D*R);rng=np.random.default_rng(7)
V=np.zeros(n);v=sf.read(d+'/ses.wav')[0][:n];V[:len(v)]=v;M=np.zeros(n);F=np.zeros(n)
def add(X,t,s,g):
    i=int(t*R);s=s[:max(0,n-i)];X[i:i+len(s)]+=s*g
T=lambda l:np.arange(int(l*R))/R
def pluck(f,l=.3):t=T(l);return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.15*np.sin(6*np.pi*f*t))*np.exp(-t*11)
def kick():t=T(.22);return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*30))))*np.exp(-t*17)
def hat():t=T(.05);return np.diff(rng.normal(size=len(t)),prepend=0)*np.exp(-t*90)
def bass(f):t=T(.24);return np.tanh(2*np.sin(2*np.pi*f*t))*np.exp(-t*7)
def whoosh(l=.4):t=T(l);x=np.cumsum(rng.normal(size=len(t)));x=x-np.convolve(x,np.ones(200)/200,'same');return x/np.abs(x).max()*np.sin(np.pi*t/l)**2
def pop(f=600):t=T(.13);return np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t*24)
def ding():return pluck(880,.6)+.8*np.roll(pluck(1318.5,.6),int(.07*R))
def metal():t=T(.5);return sum(np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,k in((820,16),(1370,20),(2210,28),(3150,40)))*.5+.5*np.sin(2*np.pi*70*t)*np.exp(-t*12)
def zor(l):t=T(l);return np.sin(2*np.pi*(95*t+22*t*t))*(.6+.4*np.sin(2*np.pi*11*t))*t/l
exec(open(d+'/efektler.py').read())
b=60/BPM
for i in range(int(D/b*2)):
    t=i*b/2
    if any(x<t<y for x,y in SUS):continue
    r=[110,110,146.83,130.81][(i//8)%4]
    add(M,t,kick(),.55) if i%2==0 else add(M,t,hat(),.05)
    if i%4!=3:add(M,t,bass(r/2),.16)
    add(M,t,pluck(r*[2,3,4,3,2.4,3,4,6][i%8]),.10)
e=np.convolve(np.abs(V),np.ones(4000)/4000,'same');X=V*1.25+M*.58*(1-.5*np.clip(e/.05,0,1))+F*.75;X=np.tanh(X*.95);X[-4000:]*=np.linspace(1,0,4000)
sf.write(os.environ['CIK'],X,R,subtype='PCM_16')
