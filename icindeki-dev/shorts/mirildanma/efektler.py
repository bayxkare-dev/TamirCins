BPM=116;a=[x[0] for x in Z];b_=[x[1] for x in Z];SUS=[(b_[1],a[4]-.1)]
def hum(l):
    u=T(l);f=147+2.5*np.sin(2*np.pi*5*u);ph=2*np.pi*np.cumsum(f)/R
    return sum(np.sin(k*ph)*g for k,g in((1,1),(2,.5),(3,.22),(4,.08)))*np.minimum(1,np.minimum(u/.08,(l-u)/.05))
add(F,b_[1]+.05,hum(a[2]+.7-b_[1]),.16)          # mırıltı burun kapanınca kesilir
add(F,a[2]+.72,pop(260),.5)
l=a[3]-b_[2];x=b_[2]+.1
while x<a[3]-.1:add(F,x,kick(),.4);x+=.42
add(F,a[3],metal(),.3);add(F,a[4]+1.1,hum(.9),.07);add(F,a[5]+1.1,metal(),.35)
add(F,a[6]+.45,hum(1.4),.13)
for i,f in enumerate((523.3,659.3,784,1046.5)):add(F,a[6]+.5+i*.08,pluck(f,.6),.22)
for x in (a[1],a[4],a[6],a[7],a[8],a[9]):add(F,max(0,x-.25),whoosh(),.3)
add(F,a[7]+.5,pop(700),.35)
for i in range(1,4):add(F,a[8]+i*.5,pop(360*1.22**i),.4)
add(F,a[9]+.1,pop(520),.3);add(F,a[9]+.35,pop(640),.3)
