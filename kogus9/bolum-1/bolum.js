// 1. Bölüm: Gönüllü mahkûm
B({no:'1',ust:'9. KOĞUŞ · 1. BÖLÜM',gun:1,muzik:'tense',bpm:92,s:[
[[['A','Hapse girmek için, yalan söyledin.',.3]],k=>({z:[1.28,1.04],ses:[['hapse','impact',2],['yalan','impact',0]],sars:[[k.w('yalan'),16]],kat:[RES('01')],damga:[[k.w('yalan'),'YALAN',400,170]]})],
[[['A','Hâkim sordu:',.12],['H','Suçu kabul ediyor musun?',.3]],k=>({z:[1,1.14],ses:[['sordu','thud',-7]],kat:[RES('02')],ust:(g,f)=>toz(g,f)})],
[[['A','Suçsuzdun.',.35],['A','Ediyorum, dedin.',.35]],k=>({z:[1.05,1.3],ses:[['ediyorum','stamp',0]],sars:[[k.w('ediyorum'),14]],kat:[RES('03')]})],
[[['A','Çünkü kardeşin Ozan, bu hapishaneye girdi.',.3],['A','Ve bir daha çıkmadı.',.4]],k=>({z:[1,1.2],ses:[['hapishaneye','swish',-6],['çıkmadı','impact',1]],par:[k.w('daha')],kat:[RES('04')],ust:(g,f)=>yagmur(g,f)})],
[[['A','Kayıtlarda, tahliye edildi yazıyordu.',.25],['A','Ama kapı kamerasında, çıktığı hiç görünmüyordu.',.35]],k=>({z:[1.02,1.24],ses:[['tahliye','stamp',0],['hiç','buzz',-8]],kat:[RES('05')],damga:[[k.w('tahliye'),'TAHLİYE EDİLDİ',420,120]],ust:(g,f)=>toz(g,f,.3)})],
[[['A','Dokuzuncu koğuşun kapısı, arkandan kapandı.',.2]],k=>({z:[1.16,1],ses:[['kapandı','door',2],['kapandı','impact',0]],sars:[[k.w('kapandı'),26]],kat:[RES('06'),{d:1,ciz:g=>{g.save();g.globalAlpha=.5;g.translate(668,590);yaz(g,'9',0,0,110,'#c9b98a',{kon:0});g.restore()}}]})],
[[['A','Herkes sustu.',.55]],k=>({z:[1,1.12],kat:[RES('07')],ust:(g,f)=>toz(g,f)})],
[[['A','Kardeşinin fotoğrafını gösterdin.',.2],['A','Kimse bakmadı.',.35]],k=>({z:[1,1.16],ses:[['fotoğrafını','paper',-3]],kat:[RES('08')]})],
[[['A','Sadece yaşlı bir adam gülümsedi:',.2],['R','Hoş geldin, Cihan.',.45]],k=>({z:[1,1.22],ses:[['hoş','sting',-4]],kat:[RES('09')],ust:(g,f)=>toz(g,f)})],
[[['A','Ama sen, adını kimseye söylememiştin.',.4]],k=>({z:[1.3,1.06],ses:[['adını','impact',2]],sars:[[k.w('adını'),18]],par:[k.w('kimseye')],kat:[RES('10')]})],
[[['A','Gece, yastığının altında bir kâğıt buldun.',.2],['A','Kardeşinin el yazısıydı.',.3]],k=>({z:[1,1.2],ses:[['kâğıt','paper',-2]],kat:[RES('11')]})],
[[['O','Abi, arkandaki adama güvenme.',.5]],k=>({z:[1.02,1.2],ses:[['abi','paper',-3],['güvenme','impact',0]],kat:[RES('12'),{d:1,key:k.n('abi','arkandaki','güvenme'),ciz:(g,[v])=>{g.save();g.translate(540,760);g.rotate(-.04);['Abi,','arkandaki adama','GÜVENME.'].slice(0,v).forEach((t,i)=>yaz(g,t,0,i*125-100,i==2?104:76,i==2?'#a81f1b':'#1c2340',{w:900}));g.restore()}}]})],
[[['A','Yavaşça döndün.',.35],['A','Yaşlı adam, uyanıktı.',.9]],k=>({z:[1,1.34],ses:[['yaşlı','sting',0],['uyanıktı','impact',3]],sars:[[k.w('uyanıktı'),22]],par:[k.w('uyanıktı')],kat:[RES('13')]})],
[[['D','İkinci bölüm için, takipte kalın.',.7]],k=>TAKIP(k,'13','2. BÖLÜM')],
]});
