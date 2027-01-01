BPM=104;a=[x[0] for x in Z];b_=[x[1] for x in Z];SUS=[(b_[3],a[4]-.1)]
for x in (a[1],a[2],a[6],a[9]):add(F,max(0,x-.25),whoosh(),.3)
add(F,.55,pop(520),.45);add(F,a[1]+2.05,ding(),.22);add(F,a[3]+.6,pop(180),.4)
for i in range(5):add(F,a[4]-1-i,pluck(330,.4),.2)
add(F,a[4],metal(),.4);add(F,a[4]+.5,pop(400),.35);add(F,a[4]+.8,pop(600),.35);add(F,a[5]+1.5,ding(),.3)
add(F,a[6]+1.7,pop(400),.3);add(F,a[6]+2,pop(600),.3);add(F,a[7]+.6,pop(300),.35);add(F,a[8],ding(),.25)
for i in range(1,4):add(F,a[8]+1.75+i*.5,pop(360*1.22**i),.4)
