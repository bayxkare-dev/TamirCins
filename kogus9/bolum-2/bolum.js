// 2. Bölüm: Sıcak yatak
B({no:'2',ust:'9. KOĞUŞ · 2. BÖLÜM',gun:2,muzik:'mystery',bpm:88,s:[
[[['A','Kayıp kardeşinin yatağı, hâlâ sıcaktı.',.4]],k=>({z:[1.3,1.05],ses:[['kayıp','impact',0],['sıcaktı','impact',2]],sars:[[k.w('sıcaktı'),16]],par:[k.w('sıcaktı')],kat:[RES('01')]})],
[[['A','Oysa Ozan, bu hapishanede üç ay önce kaybolmuştu.',.4]],k=>({z:[1,1.2],ses:[['kaybolmuştu','impact',-3]],kat:[RES('02')],damga:[[k.w('üç'),'3 AY ÖNCE',420,130]],ust:(g,f)=>toz(g,f,.4)})],
[[['A','Onu bulmak için, suçsuz yere hapse girdin.',.2]],k=>({z:[1.02,1.18],ses:[['hapse','stamp',-2]],kat:[RES('03')]})],
[[['A','Ve ilk gece, bir not buldun.',.25],['O','Abi, arkandaki adama güvenme.',.35]],k=>({z:[1.02,1.2],ses:[['not','paper',-3],['güvenme','impact',0]],kat:[RES('04'),{d:1,key:k.n('abi','arkandaki','güvenme'),ciz:(g,[v])=>{g.save();g.translate(540,760);g.rotate(-.04);['Abi,','arkandaki adama','GÜVENME.'].slice(0,v).forEach((t,i)=>yaz(g,t,0,i*125-100,i==2?104:76,i==2?'#a81f1b':'#1c2340',{w:900}));g.restore()}}]})],
[[['A','Sabah o adam, kardeşinin yatağından kalkıyordu.',.4]],k=>({z:[1,1.24],ses:[['kardeşinin','sting',-3]],kat:[RES('05')],ust:(g,f)=>toz(g,f)})],
[[['A','Yakasına yapıştın.',.2],['A','Kardeşin neredeydi?',.4]],k=>({z:[1.25,1.04],ses:[['yapıştın','impact',0]],sars:[[k.w('yapıştın'),22]],kat:[RES('06')]})],
[[['R','Ben bu yatağı boş bırakırsam, onu sonsuza dek silerler.',.4]],k=>({z:[1,1.24],ses:[['silerler','thud',-5]],kat:[RES('07')],ust:(g,f)=>toz(g,f)})],
[[['A','Yatağın altından, bir çift ayakkabı çıkardı.',.15],['A','Ozan\'ın ayakkabılarıydı.',.3]],k=>({z:[1,1.22],ses:[['ayakkabı','swish',-5],['ayakkabılarıydı','impact',-2]],kat:[RES('08')]})],
[[['R','Tahliye olan adam, yalınayak mı gider?',.45]],k=>({z:[1.05,1.25],kat:[RES('09')]})],
[[['A','Rüstem, kardeşini saklamıyordu.',.2],['A','Onun yerini koruyordu.',.3]],k=>({z:[1.22,1.02],kat:[RES('07B')],ust:(g,f)=>toz(g,f)})],
[[['A','O zaman, o notu sana kim yazmıştı?',.5]],k=>({z:[1,1.28],ses:[['kim','sting',0]],sars:[[k.w('kim'),12]],par:[k.w('yazmıştı')],kat:[RES('10')]})],
[[['A','Sayım zili çaldı.',.15]],k=>({z:[1.2,1.02],ses:[['sayım','bell',-2]],sars:[[k.w('sayım'),18],[k.w('zili'),18]],kat:[RES('11')]})],
[[['A','Rüstem, kolunu hızla kapattı.',.25],['A','Ama sen görmüştün.',.2]],k=>({z:[1,1.2],ses:[['kapattı','whoosh',-2]],kat:[RES('12')]})],
[[['A','Eski, solmuş bir dövme.',.3],['A','Bir isim yazıyordu:',.5],['A','Cihan.',.9]],k=>({z:[1,1.35],ses:[['eski','thud',-6],['cihan','impact',3],['cihan','sting',0]],sars:[[k.w('cihan'),24]],par:[k.w('cihan')],kat:[RES('13'),{d:1,key:k.n('cihan'),ciz:(g,[v])=>{if(v)DOVME(g)}}]})],
[[['D','Üçüncü bölüm için, takipte kalın.',.7]],k=>TAKIP(k,'13','3. BÖLÜM')],
]});
