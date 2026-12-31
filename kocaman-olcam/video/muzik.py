# Müzik ve efektler sıfırdan üretilir (telifsiz), sesle karıştırılır
import numpy as np,subprocess,wave,os
R=44100;D=33;n=R*D;d=os.path.dirname(os.path.abspath(__file__));rng=np.random.default_rng(4)
vo=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',d+'/ses.mp3','-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32)
V=np.zeros(n);c=lambda a,b,t:V.__setitem__(slice(int(t*R),int(t*R)+len(vo[int(a*R):int(b*R)])),vo[int(a*R):int(b*R)])
c(0,10.76,0);c(10.76,14.08,13.16);c(14.08,99,17.48)
M=np.zeros(n);F=np.zeros(n)
def add(X,t,s,g):
    i=int(t*R);s=s[:max(0,n-i)];X[i:i+len(s)]+=s*g
T=lambda l:np.arange(int(l*R))/R
def pluck(f,l=.3):t=T(l);return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.15*np.sin(6*np.pi*f*t))*np.exp(-t*11)
def kick():t=T(.22);return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*30))))*np.exp(-t*17)
def hat():t=T(.05);return np.diff(rng.normal(size=len(t)),prepend=0)*np.exp(-t*90)
def bass(f):t=T(.24);return np.tanh(2*np.sin(2*np.pi*f*t))*np.exp(-t*7)
def whoosh(l=.4):t=T(l);x=np.cumsum(rng.normal(size=len(t)));x=x-np.convolve(x,np.ones(200)/200,'same');return x/np.abs(x).max()*np.sin(np.pi*t/l)**2
def pop(f=500):t=T(.13);return np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t*24)
b=60/124
for i in range(int(D/b*2)):
    t=i*b/2
    if 15.0<t<18.1 or t>32: continue
    r=[110,110,130.81,98][(i//8)%4]
    if i%2==0:add(M,t,kick(),.55)
    else:add(M,t,hat(),.05)
    if i%4!=3:add(M,t,bass(r/2),.16)
    add(M,t,pluck(r*[2,3,4,3,2.4,3,4,6][i%8]),.10)
for k in range(30):add(F,10.76+k*.08,pluck(500+k*28,.07),.22)
t=T(2.4);add(F,10.76,np.sin(2*np.pi*(90*t+60*t*t))*t/2.4,.16)
for x in (3.6,19.2,22.7,25.1,28.05):add(F,x,whoosh(),.3)
t=T(1.2);add(F,18.1,np.sin(2*np.pi*(180*t+190*t*t+4*np.sin(2*np.pi*6*t)/6))*np.sin(np.pi*t/1.2),.16)
for i in range(1,5):add(F,25.5+i*.5,pop(330*1.19**i),.4)
for x in (7.7,21,29.55,30.52):add(F,x,pop(600),.32)
t=T(.7);add(F,24.1,(np.sin(2*np.pi*55*t)+.4*rng.normal(size=len(t))*np.exp(-t*20))*np.exp(-t*6),.5)
for f in (440,554.4,659.3,880):add(F,31.65,pluck(f,1.2)*1,.12)
e=np.convolve(np.abs(V),np.ones(4000)/4000,'same');duck=1-.5*np.clip(e/.05,0,1)
X=V*1.5+M*.62*duck+F*.75;X=np.tanh(X*.95);X[-R//2:]*=np.linspace(1,0,R//2)
w=wave.open('/tmp/kocaman_mix.wav' if not os.environ.get('CIK') else os.environ['CIK'],'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((X*32000).astype('<i2').tobytes())
