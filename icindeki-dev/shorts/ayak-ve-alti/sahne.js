// Ayak ve 6. Yukarıdan, izleyicinin kendi bakışından: saat yönü ekranda da saat yönüdür.
const X=490,MOR='#5b2378',ZE='#3f7bd8',ZE2='#5a90e6',AY=[700,800],AL=[300,640];
const ayakkabi=(t,aci,r=70)=>{const q=aci*Math.PI/180,dx=Math.cos(q)*r,dy=Math.sin(q)*r;
 return `<g transform="translate(${AY[0]+40+dx*.5} ${AY[1]+70+dy*.5})" opacity=".28"><ellipse rx="130" ry="250" fill="${I}"/></g><path d="M${AY[0]-80} 1940L${AY[0]-70+dx*.3} ${AY[1]+230+dy*.3}h140L${AY[0]+80} 1940Z" fill="${I}"/><g transform="translate(${AY[0]+dx} ${AY[1]+dy}) rotate(${dx*.16})"><path d="M-96 190Q-118 20-104-90-90-236 10-240 112-236 112-80 110 40 92 190 80 262 0 264-84 262-96 190Z" fill="${W}" stroke="${I}" stroke-width="14"/><path d="M-76 180Q-96 20-82-84-66-206 10-210 90-204 90-78 88 40 72 180 60 236 0 238-64 236-76 180Z" fill="${P}"/><path d="M-82-84Q-66-206 10-210 90-204 90-78 20-130-82-84Z" fill="${W}"/><path d="M-46-20h94M-50 36h98M-50 92h98" stroke="${W}" stroke-width="18" stroke-linecap="round"/><ellipse cy="176" rx="58" ry="46" fill="${I}"/></g>`};
// yön: +1 saat yönü. Ok uçlu halka
const halka=(t,yon,c,k=1)=>{const o=t*150*yon;return k<=0?'':`<g transform="translate(${AY[0]} ${AY[1]}) scale(${k*yon} ${k}) rotate(${o*yon})">${[0,180].map(r=>`<g transform="rotate(${r})"><path d="M-330 0A330 330 0 0 1 120-307" fill="none" stroke="${I}" stroke-width="44" stroke-linecap="round"/><path d="M-330 0A330 330 0 0 1 120-307" fill="none" stroke="${c}" stroke-width="24" stroke-linecap="round"/><path d="M110-372L224-262 76-236Z" fill="${c}" stroke="${I}" stroke-width="12" stroke-linejoin="round"/></g>`).join('')}</g>`};
// 6'nın çizimi: u 0-1. Önce eğik gövde, sonra saat yönünün TERSİNE halka
const altiN=u=>{if(u<.38){const v=u/.38,m=1-v;return[m*m*110+2*m*v*-110+v*v*-110,m*m*-230+2*m*v*-110+v*v*80]}const q=Math.PI-(u-.38)/.62*2*Math.PI;return[110*Math.cos(q),80+110*Math.sin(q)]};
const alti=(u,c=Y)=>{let d='';const n=Math.max(2,Math.round(u*60));for(let i=0;i<=n;i++){const k=altiN(u*i/n);d+=(i?'L':'M')+k[0].toFixed(1)+' '+k[1].toFixed(1)}return L(d,I,58)+L(d,c,34)};
const parmak=(x,y,s=1)=>g(x,y,s,`<path d="M0 0V-10q0-34 32-34t32 34v110h60q56 0 56 56v90q0 90-90 90H40q-60 0-90-60L-96 196q20-34 60-10l36 26Z" transform="translate(-32 30)" fill="${S}" stroke="${I}" stroke-width="14" stroke-linejoin="round"/>`);
const yer=(c,d)=>`<rect width="1080" height="1920" fill="${c}"/>${Array.from({length:7},(_,i)=>Array.from({length:4},(_,j)=>(i+j)%2?`<rect x="${j*270}" y="${i*275}" width="270" height="275" fill="${d}"/>`:'').join('')).join('')}`;
const ciz=(t,t0)=>{const u=((t-t0)%1.25)/1.05,k=altiN(Math.min(1,u));return g(...AL,1,alti(Math.min(1,u)))+parmak(AL[0]+k[0],AL[1]+k[1],.95)};
function kare(t){const a=i=>Z[i][0],b=i=>Z[i][1];let s='';const W0=150; // derece/sn
 if(t<a(1)-.1){const r=t>1?-1:1;s=isin(t,P,'#ff5a83')+`<g transform="translate(-210 20)">${halka(t,r,r>0?Y:W)}${ayakkabi(t,t*260*r)}</g>`+yazi(X,210,170,r>0?'':'HAYIR!',Y,back(t,1),-5)}
 else if(t<a(2)-.1){const k=p(t,a(1)+.5,a(1)+1);s=yer(ZE,ZE2)+`<g transform="translate(-210 ${mix(330,0,k)})">${ayakkabi(t,0,70*k)}</g>`}
 else if(t<a(3)-.1)s=yer(ZE,ZE2)+`<g transform="translate(-210 0)">${halka(t,1,Y,back(t,a(2)))}${ayakkabi(t,t*220)}</g>`+(t>b(2)+.13?yazi(X,1420,150,'Çevir, çevir…',W):'');
 else if(t<a(4)-.1){const k=p(t,a(3)-.1,a(3)+.4),tt=b(3)+1.5,y=t<tt?1:-1; // elin başlamasıyla ayak ters döner
  s=yer(ZE,ZE2)+`<g transform="translate(${mix(-210,40,k)} ${mix(0,110,k)})">${halka(t,y,y>0?Y:P)}${ayakkabi(t,(t-tt)*220*y+tt*220)}</g>`+(t>a(3)+.5?ciz(t,a(3)+.5):'')+(y<0?yazi(X,240,138,'TERS DÖNDÜ!',P,back(t,tt),-4):'')+(t>b(3)+.13?yazi(X,1440,98,'Ayağını durdurma!',W):'')}
 else if(t<a(5)-.1)s=isin(t,T,'#2cc4b4')+man(X,1270,2.35,'flex','wow')+konfeti(t-a(4)-.1,X,600)+yazi(X,340,190,'KANDIN!',Y,back(t,a(4)),-4);
 else if(t<a(6)-.1){const n=.5+.5*Math.sin(t*8),k=back(t,a(5)+.8); // aynı taraf: sağ el ve sağ ayak
  s=isin(t,B,B2)+beyin(X,330,.95,t)+man(X,1290,2.1,'flex')+`<g opacity="${cl(k)}">${L('M550 410Q770 540 675 740',Y,20)}${L('M570 400Q940 860 610 1230',Y,20)}<circle cx="654" cy="812" r="${78+n*12}" fill="none" stroke="${Y}" stroke-width="18"/><circle cx="540" cy="1268" r="${78+n*12}" fill="none" stroke="${Y}" stroke-width="18"/></g>`}
 else if(t<a(7)-.1){const d=t>a(6)+1.35;
  s=isin(t,B,B2)+`<g transform="translate(40 110)">${d?halka(t,-1,P,back(t,a(6)+1.35)):''}${ayakkabi(t,d?-t*220:0,d?70:0)}</g>`+ciz(t,a(6))+yazi(X,230,130,d?'AYAK DA SOLA':'EL SOLA',d?P:Y,back(t,d?a(6)+1.35:a(6)+.1))}
 else if(t<a(8)-.1){const u=((t-a(7))%1.25)/1.05,k=altiN(Math.min(1,u));
  s=yer('#1fae5b','#2abf69')+`<g transform="translate(40 110)">${halka(t,1,Y)}${ayakkabi(t,t*220)}</g>`+g(...AL,1,alti(Math.min(1,u)))+`<g transform="translate(${AL[0]+k[0]} ${AL[1]+k[1]}) scale(-1 1)">${parmak(0,0,.95)}</g>`+yazi(X,230,150,'SOL EL',W,back(t,a(7)+.3))}
 else if(t<a(9)-.1){const w=a(8),n=Math.min(3,Math.max(0,Math.floor((t-w)/.45))),B4=[.9,1.3,1.7,2.1];
  s=isin(t,Y,'#ffd95a')+man(X,1270,n?mix(B4[n-1],B4[n],back(t,w+n*.45,.35)):.9,'flex')+yazi(X,300,150,'İçindeki Dev',W,back(t,w+.05))+g(X,455,back(t,w+.3)*(1+.05*Math.sin(t*9)),`<rect x="-210" y="-68" width="420" height="128" rx="64" fill="${P}" stroke="${I}" stroke-width="12"/><text text-anchor="middle" y="24" font-family="Baloo 2" font-weight="800" font-size="76" fill="${W}">Abone ol</text>`)}
 else{const w=a(9),n=1+Math.floor((t-w)*3)%9;s=isin(t,MOR,'#6d2f8d')+man(X,1270,2.2,'hip')+g(X,360,back(t,w),yazi(0,0,230,n+'.',Y)+yazi(0,110,90,'denemede',W))}
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${s}${caption(t)}</svg>`}
