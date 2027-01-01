BPM=92;a=[x[0] for x in Z];b_=[x[1] for x in Z];SUS=[(a[2]-.1,a[3]-.1)]
for x in (a[1],a[4],a[7]):add(F,max(0,x-.25),whoosh(),.28)
m=int(a[2]-b_[1])
for i in range(m):add(F,a[2]-1-i,pluck(294 if i>2 else 440,.35),.16)
add(F,a[2],ding(),.3);add(F,a[3],pop(420),.35);add(F,a[3]+.25,pop(620),.4);add(F,a[4]+1.2,pop(200),.35);add(F,a[5]+.1,ding(),.28);add(F,a[6],ding(),.2)
for i in range(1,4):add(F,b_[6]-1.05+i*.3,pop(360*1.22**i),.35)
