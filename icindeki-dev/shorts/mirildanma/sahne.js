// Mırıldanma. Yakın plan yüz + ses dalgası. Dalga burun kapanınca dümdüz olur.
const X=490,MOR='#5b2378',ZM=['#ffb02e','#ffc25c'],TR=['#ff7a3d','#ff9160'];
const yuz=(y,s,t,tut,sis=0,gul=0)=>{const agiz=gul?'<path d="M-20 22q20 18 40 0-4 20-20 20T-20 22Z" fill="#fffaf0" stroke="#7c2036" stroke-width="3"/>':`<path d="M-15 27q15 ${3+Math.sin(t*20)*(tut?0:1.5)} 30 0" fill="none" stroke="#7c2036" stroke-width="5" stroke-linecap="round"/>`;
 const b=head('wow').replace(/<ellipse cy="29"[^>]*>/,agiz);
 return g(X+(tut&&sis?Math.sin(t*50)*4:0),y,s,`<rect x="-20" y="38" width="40" height="40" fill="${SD}"/><path d="M-90 130q0-64 62-68h56q62 4 62 68V330H-90Z" fill="${T}"/>${b}<ellipse cx="-27" cy="22" rx="${9+sis*7}" ry="${7+sis*6}" fill="#ff5a5a" opacity="${.25+sis*.45}"/><ellipse cx="27" cy="22" rx="${9+sis*7}" ry="${7+sis*6}" fill="#ff5a5a" opacity="${.25+sis*.45}"/><path d="M-7 14q7 7 14 0" fill="none" stroke="#a85a34" stroke-width="4" stroke-linecap="round"/><path d="M0-4q-9 14-7 18" fill="none" stroke="#a85a34" stroke-width="3" stroke-linecap="round" opacity=".6"/>
 ${tut>0?`<g transform="translate(${mix(70,0,tut)} ${mix(60,0,tut)})">${L('M62 74L30 34L9 12',SD,15)}${L('M62 74L14 42L-7 15',S,15)}<path d="M40 62q20-16 40 6l30 50-34 20-40-40q-12-20 4-36Z" fill="${S}"/></g>`:''}`)};
const dalga=(t,k,y=1235)=>{let d='';for(let i=0;i<=80;i++){const x=90+i*10,e=Math.sin(i/80*Math.PI);d+=(i?'L':'M')+x+' '+(y+k*e*(46*Math.sin(i*.55+t*26)+22*Math.sin(i*1.3-t*18))).toFixed(1)}return L(d,I,34)+L(d,k>.05?Y:P,18)};
const nota=(t,k)=>k<=0?'':[0,1,2].map(i=>{const u=(t*.7+i/3)%1;return g(790+Math.sin(u*6+i)*40,820-u*480,1,`<g opacity="${k*Math.sin(u*Math.PI)}"><ellipse rx="30" ry="22" fill="${I}" transform="rotate(-20)"/><path d="M26-6V-110q40 6 44 44" fill="none" stroke="${I}" stroke-width="14" stroke-linecap="round"/></g>`)}).join('');
const hava=(t,x,y,a,c)=>[0,1,2].map(i=>{const u=(t*1.3+i/3)%1;return `<g transform="translate(${x} ${y}) rotate(${a}) translate(0 ${u*230})" opacity="${Math.sin(u*Math.PI)}"><path d="M-16-50h32v46h28L0 40-44-4h28Z" fill="${c}" stroke="${I}" stroke-width="9" stroke-linejoin="round" paint-order="stroke"/></g>`}).join('');
function kare(t){const a=i=>Z[i][0],b=i=>Z[i][1];let s='';
 if(t<a(1)-.1){const q=p(t,b(0)-.55,b(0)-.25);s=isin(t,P,'#ff5a83')+yuz(660,5,t,q,0)+dalga(t,1-q)}
 else if(t<a(2)-.05){const m=t>b(1)-.1;
  s=isin(t,...ZM)+nota(t,m?1:0)+yuz(660,5,t,0)+dalga(t,m?1:.15)+(t>b(1)+.13?yazi(X,1420,150,'MMMMM…',W,1+.03*Math.sin(t*20)):'')}
 else if(t<a(4)-.1){const q=p(t,a(2)+.5,a(2)+.9),sis=p(t,b(2),b(2)+1.6),k=(1-q)*1;
  s=isin(t,...(q<1?ZM:TR))+nota(t,1-q)+yuz(660,mix(5,5.35,sis),t,q,sis)+dalga(t,k)+(t>b(2)+.13&&t<a(3)?yazi(X,1420,150,'mırıldan!',W,1+.04*Math.sin(t*12)):'')+(t>a(3)?yazi(X,175,140,'SES YOK!',W,back(t,a(3)),-4):'')}
 else if(t<a(5)-.1)s=isin(t,B,B2)+yuz(660,5,t,0)+hava(t,X-45,750,28,W)+hava(t,X+45,750,-28,W)+dalga(t,1)+(t>a(4)+1.1?yazi(X,165,104,'HAVA BURUNDAN',W,back(t,a(4)+1.1)):'');
 else if(t<a(6)-.1){const sis=p(t,a(5)+.6,a(5)+1.6);
  s=isin(t,B,B2)+yuz(660,5,t,1,sis)+`<g transform="translate(${X} 945) scale(${1+.08*Math.sin(t*14)})"><path d="M-34 40Q-44 0-28-34M34 40Q44 0 28-34" stroke="${P}" stroke-width="16" fill="none" stroke-linecap="round"/></g>`+dalga(t,0)+(t>a(5)+1.1?yazi(X,175,140,'SIKIŞTI!',Y,back(t,a(5)+1.1),-4):'')}
 else if(t<a(7)-.1){const q=1-p(t,a(6)+.15,a(6)+.5);
  s=isin(t,MOR,'#6d2f8d')+nota(t,1-q)+yuz(660,5,t,q,q,q<.2)+konfeti(t-a(6)-.5,X,700)+dalga(t,1-q)+(q<.2?yazi(X,175,130,'GERİ GELDİ!',Y,back(t,a(6)+.5),-4):'')}
 else if(t<a(8)-.1){const k=back(t,a(7)+.5);
  s=isin(t,MOR,'#6d2f8d')+man(300,1260,1.75,'flex')+man(700,1260,1.75*Math.max(.6,k),'hip','wow')+yazi(700,620,190,'?!',Y,k,8)}
 else if(t<a(9)-.1){const w=a(8),n=Math.min(3,Math.max(0,Math.floor((t-w)/.5))),B4=[.9,1.3,1.7,2.1];
  s=isin(t,Y,'#ffd95a')+man(X,1270,n?mix(B4[n-1],B4[n],back(t,w+n*.5,.35)):.9,'flex')+yazi(X,300,150,'İçindeki Dev',W,back(t,w+.05))+g(X,455,back(t,w+.3)*(1+.05*Math.sin(t*9)),`<rect x="-210" y="-68" width="420" height="128" rx="64" fill="${P}" stroke="${I}" stroke-width="12"/><text text-anchor="middle" y="24" font-family="Baloo 2" font-weight="800" font-size="76" fill="${W}">Abone ol</text>`)}
 else{const w=a(9),d=(x,c,m,i)=>g(x,720,back(t,w+.1+i*.25)*(1+.05*Math.sin(t*8+i*3)),`<rect x="-210" y="-170" width="420" height="340" rx="60" fill="${c}" stroke="${I}" stroke-width="16"/><text text-anchor="middle" y="48" font-family="Baloo 2" font-weight="800" font-size="130" fill="${W}">${m}</text>`);
  s=isin(t,P,'#ff5a83')+yazi(X,390,130,'KESİLDİ Mİ?',W,.82*back(t,w))+d(265,'#1fae5b','EVET',0)+d(715,'#2f7df0','HAYIR',1)}
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${s}${caption(t)}</svg>`}
