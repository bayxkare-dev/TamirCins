BPM=134;a=[x[0] for x in Z];b_=[x[1] for x in Z];SUS=[]
def tur(t0,t1,n):                                   # her kelimede tık, doğru renkte kısa nota
    d=(t1-t0)/n
    for i in range(n):add(F,t0+i*d,pop(520),.35);add(F,t0+i*d+.72*d,pluck(784,.25),.16)
tur(b_[2]+.1,a[3]-.05,5);tur(b_[3]+.1,a[4]-.05,7)
for x in (a[1],a[5],a[6],a[8]):add(F,max(0,x-.25),whoosh(),.3)
add(F,a[1]+1.3,ding(),.25);add(F,a[3]+.55,metal(),.5);add(F,a[7],ding(),.3)
for k in range(5):add(F,a[6]+.2+k*.393,pop(260),.25)
for i in range(1,4):add(F,a[7]+1.25+i*.4,pop(360*1.22**i),.4)
