BPM=132;a=[x[0] for x in Z];b_=[x[1] for x in Z];Y1=b_[2]+2.4;MV=b_[4]+1.7;Y2=b_[4]+3.4
SUS=[(b_[2],a[3]),(b_[4],a[5])]
# Kalp atışı bütün deneme boyunca aynı hızda: yeşilin geldiğini ele vermez
for u,w in ((b_[2]+.15,a[3]-.3),(b_[4]+.15,a[5]-.3)):
    x=u
    while x<w:add(F,x,kick(),.45);x+=.37
for x in (a[1],a[3],a[6],a[8],a[9]):add(F,max(0,x-.25),whoosh(),.3)
add(F,a[1]+.95,pop(700),.3);add(F,a[2],metal(),.35)
for i,f in enumerate((523.3,659.3,784)):add(F,a[3]+i*.08,pluck(f,.6),.25)
add(F,MV+.12,metal(),.4);add(F,a[5],metal(),.4)
for i,x in enumerate((a[6],a[6]+.7,b_[6]-.9)):add(F,x,pop(420+150*i),.35)
add(F,a[7]+.5,ding(),.2)
for i in range(1,4):add(F,a[8]+i*.5,pop(360*1.22**i),.4)
add(F,a[9],pop(560),.3)
