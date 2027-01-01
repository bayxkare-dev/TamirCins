BPM=126;a=[x[0] for x in Z];b_=[x[1] for x in Z];SUS=[]
for x in (a[1],a[3],a[4],a[5],a[7],a[8],a[9]):add(F,max(0,x-.25),whoosh(),.3)
def don(t0,t1,yon):                                # ayağın dönüşü: yükselen ya da alçalan hışırtı
    x=t0
    while x<t1:add(F,x,pluck(330*(1.5 if yon>0 else .75),.12),.14);add(F,x+.2,pluck(330*(1.9 if yon>0 else .6),.12),.12);x+=.8
don(a[2],b_[3]+1.5,1);add(F,b_[3]+1.5,metal(),.45);don(b_[3]+1.6,a[4],-1);add(F,1.,metal(),.4)
add(F,a[4],pop(300),.4);add(F,a[5]+.8,pop(620),.35);add(F,a[6]+1.35,pop(320),.4);add(F,a[7]+.3,ding(),.2)
for i in range(1,4):add(F,a[8]+i*.45,pop(360*1.22**i),.4)
