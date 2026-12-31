from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
O='cikti'; os.makedirs(O+'/bolum-kapaklari',exist_ok=True)
def F(s,w=900):
    f=ImageFont.truetype('fonts/Nunito.ttf',s); f.set_variation_by_axes([w]); return f
G='#e0b04a'; K='#ffe9b8'; Y='#2f4a3a'; M='#1d1622'
def fit(d,t,maxw,s):
    while d.textlength(t,font=F(s))>maxw: s-=2
    return F(s)
# afiş
a=Image.open('ham/afis.png').convert('RGB'); W,H=a.size
sh=Image.new('RGBA',a.size,(0,0,0,0)); d=ImageDraw.Draw(sh); B=(835,522,1700,918)
d.rounded_rectangle((B[0]+8,B[1]+14,B[2]+8,B[3]+14),26,fill=(0,0,0,150)); sh=sh.filter(ImageFilter.GaussianBlur(10)); a.paste(sh,(0,0),sh); d=ImageDraw.Draw(a)
d.rounded_rectangle(B,26,fill=M); d.rounded_rectangle((B[0]+7,B[1]+7,B[2]-7,B[3]-7),21,fill=G); d.rounded_rectangle((B[0]+19,B[1]+19,B[2]-19,B[3]-19),13,fill=Y)
cx=(B[0]+B[2])//2
d.text((cx,606),'GİZEMLİ',font=F(112),fill=K,anchor='mm'); d.text((cx,746),'TAMİRHANE',font=F(126),fill=K,anchor='mm')
d.text((cx,848),'Her gece bir kutu. Her kutuda bir sır.',font=fit(d,'Her gece bir kutu. Her kutuda bir sır.',770,46),fill='#ffffff',anchor='mm')
a.save(O+'/kanal-afisi-2560x1440.jpg',quality=93)
g=a.copy(); d=ImageDraw.Draw(g); d.rectangle((507,508,2053,931),outline='red',width=5); g.save('guvenli.png')
# profil
p=Image.open('ham/profil.png').convert('RGB'); c,y,r=789,735,545; p=p.crop((c-r,y-r,c+r,y+r)).resize((800,800),Image.LANCZOS); p.save(O+'/profil-resmi-800x800.png')
# filigran
f=Image.new('L',(600,600),0); ImageDraw.Draw(f).ellipse((6,6,594,594),fill=255); q=p.resize((600,600)); q.putalpha(f); d=ImageDraw.Draw(q); d.ellipse((8,8,592,592),outline=K,width=20); q.resize((150,150),Image.LANCZOS).save(O+'/filigran-150x150.png')
# kapaklar
E=[('1-400','GECE YARISI','PAKETİ'),('2-614','SUSMAYAN','RADYO'),('3-563','ÜÇ TEKERLEKLİ','TREN'),('4-465','YALAN SÖYLEMEYEN','KAMERA'),('5-328','KENDİ YAZAN','DAKTİLO'),('6-363','KIRIK','AYNA'),('7-905','ANAHTARIN','KAPISI'),('8-850','DURAN','GECE'),('9-244','DOKUZUNCU','GÜN')]
for i,(n,l1,l2) in enumerate(E,1):
    im=Image.open(f'ham/ep{n}.png').convert('RGBA'); w,h=im.size
    s=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(s)
    for y in range(1130,h): d.line((0,y,w,y),fill=(18,12,26,int(225*min(1,(y-1130)/270))))
    im=Image.alpha_composite(im,s); d=ImageDraw.Draw(im)
    b=f'{i}. BÖLÜM'; bf=F(58); bw=d.textlength(b,font=bf)/2+40; d.rounded_rectangle((540-bw,1290,540+bw,1384),47,fill='#ffd24a',outline=M,width=6); d.text((540,1337),b,font=bf,fill=M,anchor='mm')
    d.text((540,1452),l1,font=fit(d,l1,940,112),fill='white',anchor='mm',stroke_width=9,stroke_fill=M)
    d.text((540,1614),l2,font=fit(d,l2,940,158),fill='#ffd24a',anchor='mm',stroke_width=10,stroke_fill=M)
    im.convert('RGB').save(f'{O}/bolum-kapaklari/kapak-{i}.jpg',quality=92)
