BPM=128;a=[x[0] for x in Z];b_=[x[1] for x in Z];SUS=[(b_[4]+.1,b_[5]-.75)]
for x in (a[1],a[5],a[6],a[8],a[10],a[11]):add(F,max(0,x-.25),whoosh(),.3)
add(F,a[1],pop(420),.3);add(F,a[2],pop(520),.3)
# yaklaşma: yükselen gerilim ve hızlanan kalp atışı
l=a[5]-b_[4];u=T(l);add(F,b_[4],np.sin(2*np.pi*(80*u+14*u*u))*(u/l)**1.3,.13);x=b_[4]+.3
while x<a[5]-.15:
    add(F,x,kick(),.45);x+=max(.22,.8-.6*(x-b_[4])/l)
q=b_[5]-.75;add(F,q,metal(),.45)
for i,f in enumerate((523.3,659.3,784,1046.5)):add(F,q+i*.08,pluck(f,.7),.28)
add(F,a[6]+1.5,pop(700),.35);add(F,a[7],pop(300),.35);add(F,a[8]+.9,whoosh(1.),.35);add(F,a[9],pop(380),.25)
for i in range(1,4):add(F,a[10]+i*.5,pop(360*1.22**i),.4)
add(F,a[11],pop(560),.3);add(F,b_[11]-.9,ding(),.22)
