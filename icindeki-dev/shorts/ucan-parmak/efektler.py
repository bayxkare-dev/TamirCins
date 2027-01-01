BPM=112;a=[x[0] for x in Z];b_=[x[1] for x in Z];SUS=[(b_[2],a[3]-.2)]
for x in (a[1],a[2],a[5],a[6],a[8]):add(F,max(0,x-.25),whoosh(),.3)
add(F,a[1]+1.9,pop(420),.35)
for i in range(6):add(F,b_[2]+.5+i*.55,pluck(440*1.122**i,.5),.1)
add(F,a[3]+.1,ding(),.28);add(F,a[4]+1.6,ding(),.32);add(F,a[4]+1.5,whoosh(.6),.35);add(F,a[6]+1.5,metal(),.3)
for i in range(1,4):add(F,b_[7]-1.05+i*.3,pop(360*1.22**i),.35)
