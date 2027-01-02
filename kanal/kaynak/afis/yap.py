# python yap.py : koyu çizgi tarzında kanal kapağı (2560x1440, telefonda görünen alan x507-2053 y508-931)
import os,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
K=os.path.dirname(os.path.abspath(__file__)); FT=K+'/../../../emanet/ortak/Nunito.ttf'
def F(s):
    f=ImageFont.truetype(FT,s); f.set_variation_by_axes([900]); return f
def kes(ad,fn=None):
    i=Image.open(f'{K}/{ad}.png').convert('RGB'); bg=i.getpixel((4,4))
    if fn: fn(ImageDraw.Draw(i),bg)
    a=np.asarray(i).astype(float); m=np.minimum(a[...,0],a[...,2])-a[...,1]; ref=min(bg[0],bg[2])-bg[1]
    al=np.clip(1.25-1.5*m/ref,0,1); sp=np.clip(m,0,None)*(al<1); a[...,0]-=sp*.8; a[...,2]-=sp*.8
    o=Image.fromarray(np.dstack([a.clip(0,255),al*255]).astype('uint8'),'RGBA'); return o
def cihan(d,bg): d.rectangle((110,272,150,378),fill=bg); d.rectangle((490,272,530,378),fill=bg)
def kuzey(d,bg): d.ellipse((288,292,345,338),fill='white')
Z=Image.open(K+'/zemin.png').convert('RGB').resize((2560,1440),Image.LANCZOS); T=Z.copy().convert('RGBA')
for ad,fn,cx,y,k in(('k-cihan',cihan,1315,515,.72),('k-cemal',None,1812,512,.76),('k-kuzey',kuzey,1570,462,.86)):
    c=kes(ad,fn); c=c.resize((int(c.width*k),int(c.height*k)),Image.LANCZOS); x=cx-c.width//2
    sh=Image.new('RGBA',T.size); sh.paste((0,0,0,190),(x+10,y+12),c.split()[3]); T.alpha_composite(sh.filter(ImageFilter.GaussianBlur(16)))
    if ad=='k-kuzey':
        g=Image.new('RGBA',T.size); ImageDraw.Draw(g).ellipse((x+20,y+410,x+230,y+620),fill=(255,190,70,150)); T.alpha_composite(g.filter(ImageFilter.GaussianBlur(40)))
    T.alpha_composite(c,(x,y))
m=Image.new('L',T.size,0); ImageDraw.Draw(m).rectangle((0,994,2560,1440),fill=255); T.paste(Z,(0,0),m)
d=Image.new('RGBA',T.size); q=ImageDraw.Draw(d); q.rectangle((0,430,1130,1010),fill=(2,10,14,205)); T.alpha_composite(d.filter(ImageFilter.GaussianBlur(90)))
q=ImageDraw.Draw(T)
q.text((530,625),'GİZEMLİ',font=F(126),fill='white',anchor='lm',stroke_width=10,stroke_fill='black')
q.text((532,745),'TAMİRHANE',font=F(97),fill='#ff8a1f',anchor='lm',stroke_width=10,stroke_fill='black')
q.text((536,845),'Her bölüm bir sır.',font=F(54),fill='#ffe9bd',anchor='lm',stroke_width=6,stroke_fill='black')
T=T.convert('RGB'); T.save(K+'/../../kanal-afisi-koyu-2560x1440.jpg',quality=93)
T.crop((507,508,2053,931)).save(K+'/../../kanal-afisi-koyu-telefon.jpg',quality=92)
