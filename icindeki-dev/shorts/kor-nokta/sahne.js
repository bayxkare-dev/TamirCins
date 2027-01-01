// Kör Nokta. Artı ile canavar arası 760 px: 6,5 cm genişlikte ekranda 4,6 cm, yani kör noktaya yaklaşık 17 cm'de denk gelir.
// Deneme sırasında zemin düz ve canavar hareketsiz kalmalı, yoksa etki bozulur.
const AX=150,CX=910,TY=760,MOR='#5b2378',X=490;
const canavar=(x,y,s,r=0)=>g(x,y,s,`<g transform="translate(-200 -145)">${ghost(0,0,1)}</g>`,r);
const arti=(x,y,s=1)=>g(x,y,s,`<path d="M-38 0H38M0-38V38" stroke="${I}" stroke-width="22" stroke-linecap="round"/>`);
const beyin=(x,y,s,t,sinsi)=>g(x,y+Math.sin(t*4)*8,s,`<path d="M-150 20c-50-40-20-120 40-110 10-60 90-70 110-30 40-40 120-10 110 40 60 0 80 80 30 110 0 60-70 80-110 50-40 40-110 20-120-10-50 10-90-20-60-50Z" fill="#ff8fb0" stroke="${I}" stroke-width="14" stroke-linejoin="round"/><path d="M0-115q-26 46 0 84M-96-40q40 6 46 40M104-40q-40 6-46 40" fill="none" stroke="#d9567f" stroke-width="12" stroke-linecap="round"/>${eye(-44,18,30)}${eye(44,18,30)}${sinsi?`<path d="M-76-26l56 10M76-26l-56 10" stroke="${I}" stroke-width="12" stroke-linecap="round"/><path d="M-30 74q34 24 62-10" fill="none" stroke="${I}" stroke-width="12" stroke-linecap="round"/>`:`<path d="M-28 66q28 30 56 0Z" fill="#7c2036"/>`}`);
const konfeti=(t,x,y)=>t<0||t>1.4?'':Array.from({length:26},(_,i)=>{const a=i*2.4,v=420+(i*97)%380,r=t*v;return`<rect x="-14" y="-9" width="28" height="18" rx="4" fill="${[Y,W,T,B][i%4]}" transform="translate(${x+Math.cos(a)*r} ${y+Math.sin(a)*r+t*t*520}) rotate(${t*500+i*40})" opacity="${cl(1.4-t)}"/>`}).join('');
const goz=(x,y,kapali,k)=>k<=0?'':g(x,y,k,kapali?`<path d="M-90 0q90 70 180 0" fill="none" stroke="${I}" stroke-width="20" stroke-linecap="round"/><path d="M-62 30l-18 30M0 46v36M62 30l18 30" stroke="${I}" stroke-width="16" stroke-linecap="round"/>`:`<path d="M-100 0q100-100 200 0-100 100-200 0Z" fill="${W}" stroke="${I}" stroke-width="16" stroke-linejoin="round"/><circle cx="-34" r="34" fill="${T}"/><circle cx="-34" r="17" fill="${I}"/>`);
function kare(t){const a=i=>Z[i][0],b=i=>Z[i][1];let s='';
 if(t<a(1)-.1){const y=p(t,a(1)-.45,a(1)-.1); // kanca: canavar sahnede, göz ışını üstünde
  s=isin(t,MOR,'#6d2f8d')+canavar(X,680+Math.sin(t*5)*14,mix(1.75,.42,y),Math.sin(t*7)*4)+(y<.05?g(X,680,1+.05*Math.sin(t*10),`<circle r="390" fill="none" stroke="${Y}" stroke-width="22" stroke-dasharray="120 84" transform="rotate(${t*60})"/>`):'')}
 else if(t<a(5)-.05){ // deneme ekranı
  const k=back(t,a(1)-.1),top=cl((a(3)-t)/.2);
  s=`<rect width="1080" height="1920" fill="${Y}"/>`+canavar(CX,TY,.42)+arti(AX,TY,k*(t>a(2)&&t<a(3)?1+.14*Math.sin(t*9):1))
  +`<g opacity="${top}">${goz(330,360,true,back(t,a(1)))}${goz(650,360,false,back(t,a(2)))}${t>a(2)+.6?ok(AX,620,t):''}</g>`
  +(t>b(4)+.15?`<text x="500" y="1400" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="92" fill="${I}">Yavaşça yaklaştır…</text>`:'')}
 else if(t<a(6)-.1){const q=t-b(5)+.75; // zafer
  s=isin(t,T,'#2cc4b4')+(q<0?canavar(X,760,1.5,Math.sin(t*20)*5):'')+konfeti(q,X,760)+(q>=0?man(X,1270,mix(1.6,2.3,back(t,b(5)-.75,.5)),'flex')+yazi(X,330,190,'YENDİN!',Y,back(t,b(5)-.7),-4):'')}
 else if(t<a(8)-.1){ // göz kesiti: sağ göz, üstten; burun tarafı solda
  const n=p(t,a(6)+.9,a(6)+1.5),h=.5+.5*Math.sin(t*9),yok=t>a(7),G=[490,800],kx=291,ky=967;
  s=isin(t,B,B2)+`<path d="M${kx} ${ky}Q215 1060 190 1230" stroke="#ffd9bd" stroke-width="84" fill="none" stroke-linecap="round"/><circle cx="490" cy="800" r="262" fill="${W}" stroke="${I}" stroke-width="18"/><path d="M${Array.from({length:61},(_,i)=>{const q=(25+i*(130/60))*Math.PI/180;return`${490+246*Math.cos(q)} ${800+246*Math.sin(q)}`}).join('L')}" fill="none" stroke="${P}" stroke-width="26"/><path d="M400 556q90-70 180 0-90 54-180 0Z" fill="${T}" stroke="${I}" stroke-width="14"/><circle cx="490" cy="556" r="28" fill="${I}"/>
  <path d="M490 330V1046" stroke="${I}" stroke-width="9" stroke-dasharray="26 18"/><path d="M641 250L${mix(641,kx,n)} ${mix(250,ky,n)}" stroke="${PD}" stroke-width="12" stroke-dasharray="26 18"/>`+arti(490,270,.9)+canavar(690,235,.4)
  +(n>.95?`<circle cx="${kx}" cy="${ky}" r="44" fill="${I}"/><circle cx="${kx}" cy="${ky}" r="${66+h*14}" fill="none" stroke="${Y}" stroke-width="14"/>`+(yok?yazi(610,1215,130,'BOŞ!',Y,back(t,a(7))):yazi(610,1215,112,'KÖR NOKTA',W,back(t,a(6)+1.5))):'')}
 else if(t<a(10)-.1){ // beyin boşluğu boyar
  const f=p(t,a(8)+.9,a(8)+1.9),sin=t>a(9)-.1,bx=mix(330,760,f);
  s=`<rect width="1080" height="1920" fill="${Y}"/>`+arti(AX,500)+`<clipPath id="c"><circle cx="760" cy="500" r="150"/></clipPath><g clip-path="url(#c)"><rect x="600" y="340" width="330" height="330" fill="${V}"/>${yazi(760,560,170,'?',W)}<rect x="600" y="340" width="${330*f}" height="330" fill="${Y}"/></g>`+(f<1?`<circle cx="760" cy="500" r="150" fill="none" stroke="${I}" stroke-width="12" stroke-dasharray="30 22" opacity="${1-f}"/>`:'')
  +(!sin?g(mix(610,925,f),500+Math.sin(t*22)*60*(f>0&&f<1),1,`<rect x="-34" y="-90" width="68" height="180" rx="20" fill="${W}" stroke="${I}" stroke-width="12"/><path d="M34 0h40v170" fill="none" stroke="${I}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`):'')+beyin(X,1000,1.35,t,sin)}
 else if(t<a(11)-.1){ // büyüme ve abone
  const w=a(10),n=Math.min(3,Math.floor((t-w)/.5)),bo=mix([.9,1.3,1.7,2.1][Math.max(0,n-1)],[.9,1.3,1.7,2.1][n],back(t,w+n*.5,.35));
  s=isin(t,Y,'#ffd95a')+man(X,1270,n?bo:.9,'flex')+yazi(X,300,150,'İçindeki Dev',W,back(t,w+.05))+g(X,455,back(t,w+.3)*(1+.05*Math.sin(t*9)),`<rect x="-210" y="-68" width="420" height="128" rx="64" fill="${P}" stroke="${I}" stroke-width="12"/><text text-anchor="middle" y="24" font-family="Baloo 2" font-weight="800" font-size="76" fill="${W}">Abone ol</text>`)}
 else{const w=a(11); // yorum
  s=isin(t,P,'#ff5a83')+man(X,1270,2.3,'flex','wow')+g(X,350,back(t,w),`<path d="M-330-130h660q50 0 50 50v130q0 50-50 50H60L0 180l-20-80h-310q-50 0-50-50V-80q0-50 50-50Z" fill="${W}" stroke="${I}" stroke-width="14"/><text text-anchor="middle" y="22" font-family="Baloo 2" font-weight="800" font-size="112" fill="${I}">${t<b(11)-.9?'? cm':'17 cm!'}</text>`)}
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${s}${caption(t)}</svg>`}
