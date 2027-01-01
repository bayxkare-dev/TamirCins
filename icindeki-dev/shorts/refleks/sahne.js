// Refleks testi. İzleyici yeşilde videoyu durdurur; durduğu karedeki sayı, yeşilin başından beri geçen milisaniyedir.
// 60 kare/sn render edilir (FPS=60), yani sayı 17 ms adımlarla ilerler. Yeşile ses ipucu konmaz.
const X=490,MOR='#5b2378',KR='#c9304f',YS='#1fae5b',MV='#2f7df0';
const YES1=Z[2][1]+2.4,MAVI=Z[4][1]+1.7,YES2=Z[4][1]+3.4;
const derece=m=>m<150?['ERKEN BASTIN',W]:m<300?['DEV REFLEKSİ!',Y]:m<420?['GÜÇLÜ!',Y]:m<560?['NORMAL',W]:['KAPLUMBAĞA',W];
const duz=c=>`<rect width="1080" height="1920" fill="${c}"/>`;
const bekle=(t,r)=>duz(KR)+g(X,620,1,`<circle r="230" fill="${I}"/><circle r="186" fill="#ff5a74"/>`)+yazi(X,1060,170,'BEKLE…',W)+yazi(X,1230,80,'yeşilde durdur',W);
const sayac=(t,G)=>{const m=Math.round((t-G)*1000),[ad,r]=derece(m);return duz(YS)+yazi(X,560,330,m,W)+yazi(X,690,90,'milisaniye',W)+yazi(X,930,128,ad,r)+man(X,1560,m<150?.9:m<300?1.75:m<420?1.45:m<560?1.2:.7,m<420?'flex':'hip')};
function kare(t){const a=i=>Z[i][0],b=i=>Z[i][1];let s='';
 if(t<a(1)-.1){const q=t*1.9%1;
  s=isin(t,MOR,'#6d2f8d')+man(X,1250,2.1,'flex','wow')+yazi(X,340,240,Math.round(t*1000),Y)+yazi(X,450,76,'milisaniye',W)}
 else if(t<a(2)-.1){const y=t>a(1)+.95,d=back(t,b(1)-.75);
  s=duz(y?YS:KR)+`<rect x="290" y="250" width="400" height="760" rx="56" fill="${I}"/><rect x="316" y="290" width="348" height="680" rx="30" fill="${y?'#2fd673':'#ff5a74'}"/>`+(d>0?g(X,630,d,`<circle r="110" fill="${W}"/><rect x="-48" y="-52" width="34" height="104" rx="8" fill="${I}"/><rect x="14" y="-52" width="34" height="104" rx="8" fill="${I}"/>`)+g(X+70,760+40*Math.abs(Math.sin(t*9)),1,`<path d="M0 0V-10q0-34 32-34t32 34v110h60q56 0 56 56v90q0 90-90 90H40q-60 0-90-60L-96 196q20-34 60-10l36 26Z" transform="translate(-32 0)" fill="${S}" stroke="${I}" stroke-width="14" stroke-linejoin="round"/>`):'')}
 else if(t<YES1)s=t<b(2)+.1?duz(KR)+yazi(X,800,165,'HAZIR OL!',Y,back(t,a(2)-.05)):bekle(t);
 else if(t<a(3)-.05)s=sayac(t,YES1);
 else if(t<a(4)-.1){const d=back(t,a(3));
  s=isin(t,Y,'#ffd95a')+g(X,620,d,['< 300|DEV','300 - 420|GÜÇLÜ','420 - 560|NORMAL','> 560|KAPLUMBAĞA'].map((x,i)=>{const [u,v]=x.split('|'),y=-330+i*190;return`<rect x="-430" y="${y}" width="860" height="160" rx="40" fill="${[YS,T,MV,KR][i]}" stroke="${I}" stroke-width="14"/><text x="-390" y="${y+108}" font-family="Baloo 2" font-weight="800" font-size="76" fill="${W}">${u.replace('<','&lt;')}</text><text x="390" y="${y+108}" text-anchor="end" font-family="Baloo 2" font-weight="800" font-size="76" fill="${W}">${v}</text>`}).join(''))}
 else if(t<b(4)+.1){const q=GR.find(q=>q.w[0][0]=='tuzak').a; // tuzak uyarısı
  s=t<q-.1?isin(t,T,'#2cc4b4')+man(X,1250,2.2,'flex'):isin(t,MOR,'#6d2f8d')+canavar(X,800,1.7*back(t,q-.1),Math.sin(t*12)*5)}
 else if(t<YES2)s=t>=MAVI&&t<MAVI+.6?duz(MV)+canavar(X,760,1.9,Math.sin(t*16)*4)+yazi(X,1290,130,'KANDIN MI?',W):bekle(t);
 else if(t<a(5)-.05)s=sayac(t,YES2);
 else if(t<a(6)-.1)s=isin(t,MV,'#4b90f5')+canavar(X,780+Math.abs(Math.sin(t*9))*-50,1.8,Math.sin(t*9)*6);
 else if(t<a(8)-.1){ // yol: göz, beyin, el
  const u=p(t,a(6),b(6)-.2),P3=[[240,420],[760,720],[260,1110]],yol='M240 420Q700 380 760 720T260 1110',sn=t>a(7);
  s=isin(t,T,'#2cc4b4')+`<path d="${yol}" fill="none" stroke="${I}" stroke-width="30" stroke-linecap="round" opacity=".35"/><path d="${yol}" pathLength="1" fill="none" stroke="${Y}" stroke-width="22" stroke-linecap="round" stroke-dasharray="${Math.max(.001,sn?((t-a(7))*2.2)%1:u)} 2"/>`
  +goz(P3[0][0],P3[0][1],false,1.25*back(t,a(6)-.05))+(u>.3||sn?beyin(P3[1][0]-10,P3[1][1],.95*back(t,a(6)+.7),t):'')+(u>.75||sn?g(P3[2][0],P3[2][1]-30,.62*back(t,b(6)-.9),`<path d="M0 0V-10q0-34 32-34t32 34v110h60q56 0 56 56v90q0 90-90 90H40q-60 0-90-60L-96 196q20-34 60-10l36 26Z" transform="translate(-60 -100) scale(1.3)" fill="${S}" stroke="${I}" stroke-width="14" stroke-linejoin="round"/>`):'')
  +(sn?yazi(650,1110,130,'0,25 sn',Y,back(t,a(7)+.5)):'')}
 else if(t<a(9)-.1){const w=a(8),n=Math.min(3,Math.max(0,Math.floor((t-w)/.5))),B4=[.9,1.3,1.7,2.1];
  s=isin(t,Y,'#ffd95a')+man(X,1270,n?mix(B4[n-1],B4[n],back(t,w+n*.5,.35)):.9,'flex')+yazi(X,300,150,'İçindeki Dev',W,back(t,w+.05))+g(X,455,back(t,w+.3)*(1+.05*Math.sin(t*9)),`<rect x="-210" y="-68" width="420" height="128" rx="64" fill="${P}" stroke="${I}" stroke-width="12"/><text text-anchor="middle" y="24" font-family="Baloo 2" font-weight="800" font-size="76" fill="${W}">Abone ol</text>`)}
 else{const w=a(9);
  s=isin(t,P,'#ff5a83')+man(X,1270,2.3,'flex')+g(X,350,back(t,w),`<path d="M-330-130h660q50 0 50 50v130q0 50-50 50H60L0 180l-20-80h-310q-50 0-50-50V-80q0-50 50-50Z" fill="${W}" stroke="${I}" stroke-width="14"/><text text-anchor="middle" y="22" font-family="Baloo 2" font-weight="800" font-size="112" fill="${I}">? ms</text>`)}
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${s}${caption(t)}</svg>`}
