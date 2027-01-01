BPM=124;a=[x[0] for x in Z];b_=[x[1] for x in Z];SUS=[(b_[6],a[7]+.05)]
for x in (a[1],a[8],a[10],a[11]):add(F,max(0,x-.25),whoosh(),.3)
for i in (3,4,5):add(F,a[i]+.2,pop(420+i*60),.25);add(F,b_[i]-.4,ding(),.16)
add(F,a[2]+.3,pop(300),.3);add(F,a[6]+.45,metal(),.4);add(F,b_[6],zor(a[7]-b_[6]),.17)
for k in range(3):add(F,b_[6]+k*(a[7]-b_[6])/3,pluck(660+110*k,.2),.35)
add(F,a[7],metal(),.5);add(F,a[8]+1.9,pop(700),.35);add(F,a[9]+1.3,metal(),.35);add(F,a[10]+.1,pop(520),.3);add(F,a[11]+.75,pop(620),.35);add(F,a[11]+1.5,pop(780),.3)
