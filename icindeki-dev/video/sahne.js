// kare(t): t saniyesindeki görüntüyü SVG olarak döndürür
const D=33,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)},back=(t,a,d=.45)=>{const x=cl((t-a)/d);return x<=0?0:1+2.7*(x-1)**3+1.7*(x-1)**2};
const mix=(a,b,k)=>a+(b-a)*k,g=(x,y,s,c,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${c}</g>`;
const caption=t=>{const q=GR.find(q=>t>=q.a&&t<q.b);if(!q||!q.w[0][0])return'';const s=mix(.86,1,cl((t-q.a)/.12));
 return `<g transform="translate(960 1015) scale(${s})"><text text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="82" stroke="${I}" stroke-width="22" paint-order="stroke" stroke-linejoin="round" xml:space="preserve">${q.w.map((x,i)=>{const on=t>=x[1]&&(i==q.w.length-1||t<q.w[i+1][1]);return`<tspan fill="${on?Y:W}">${x[0]}${i<q.w.length-1?' ':''}</tspan>`}).join('')}</text></g>`};
// Kolu açıyla hareket eden karakter (0 = aşağı, 90 = yana)
const adam=(x,y,s,a,m,t,r=0)=>{const br=Math.sin(t*3.2)*1.6,q=a*Math.PI/180,dx=104*Math.sin(q),dy=104*Math.cos(q),bl=(t%2.7)<.12;
 return g(x,y,s,`${L('M-20-90V-14',I,32)}${L('M22-90V-14',I,32)}<path d="M-46 0q0-18 40-16v16ZM8 0v-16q40-2 40 16Z" fill="${W}"/><g transform="translate(0 ${br})">${L(`M-34-172L${-34-dx} ${-172+dy}`,S,25)}${L(`M34-172L${34+dx} ${-172+dy}`,SD,25)}${L(`M-34-172L${-34-dx*.33} ${-172+dy*.33}`,T,32)}${L(`M34-172L${34+dx*.33} ${-172+dy*.33}`,TD,32)}
 <path d="M-46-174q0-18 20-18h52q20 0 20 18l-8 98h-76Z" fill="${T}"/><path d="M12-192h14q20 0 20 18l-8 98H14Z" fill="${TD}"/><rect x="-14" y="-206" width="28" height="22" fill="${SD}"/><g transform="translate(0 -246) rotate(${r})">${head(m)}${bl&&m!='wow'?`<path d="M-25-12h18v16h-18ZM8-12h18v16H8Z" fill="${S}"/>`:''}</g></g>`)};
const oda=()=>`<rect width="1920" height="1080" fill="${V}"/><rect y="850" width="1920" height="230" fill="#381049"/>`;
const kapi=(op=1)=>`<g opacity="${op}"><path d="M650 60h620v800h-76V130H726v730h-76Z" fill="${Y}"/><path d="M726 130h468v18H744v712h-18Z" fill="#c98a00"/></g>`;
const golge=(x,r)=>`<ellipse cx="${x}" cy="866" rx="${r}" ry="20" fill="#220730"/>`;
const hayalet=(y,s,t,op=1)=>`<g opacity="${op}">${g(960-200*s,y+Math.sin(t*2.4)*10,s,ghost(0,0,1))}</g>`;
const buyuk=(x,y,z,s,c,k=1,r=0)=>g(x,y,k,`<text text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="${z}" fill="${c}" stroke="${I}" stroke-width="30" paint-order="stroke" stroke-linejoin="round">${s}</text>`,r);
function kare(t){let s='';
 if(t<3.78){const a=mix(6,96,p(t,.75,2.9)),z=mix(1,1.07,t/3.78);
  s=`<rect width="1920" height="1080" fill="${Y}"/><g transform="translate(960 560) rotate(${t*4})">${rays(0,0,'#ffd95a',1500)}</g><g transform="translate(960 540) scale(${z}) translate(-960 -540)">${adam(960,1180,3.3,a,t>1.1?'wow':'grin',t,Math.sin(t*5)*2)}</g>`}
 else if(t<17.45){const geri=t>=10.76&&t<13.16,k=cl((t-10.76)/2.4),bas=t>=9.0&&t<13.16,sh=bas?Math.sin(t*70)*mix(2,7,k):0,adim=p(t,13.3,15.1),n=Math.round(30*(1-k));
  const peek=mix(0,1,p(t,7.4,13));
  s=oda()+hayalet(mix(430,40,peek),mix(1.2,2.15,peek),t,mix(0,.95,p(t,7.2,8.4))*(1-.55*adim))+golge(960,240)+kapi(1-adim*.8)+
   adam(960+sh,mix(860,905,adim),mix(2.42,2.62,adim),t<5.4?mix(8,8,1):t<13.3?mix(8,37,p(t,5.5,6.9)):mix(37,7,p(t,15.7,16.7)),bas||adim>.9?(adim>.9?'wow':'grin'):'grin',t,bas?sh*.5:0);
  if(t>6.9&&t<13.16){const u=(t*3)%1;s+=[-1,1].map(d=>`<g transform="translate(${960+d*(400+u*34)} 640) scale(${d*1.2} 1.2)" opacity="${1-u*.6}"><path d="M0-22h52v-28l56 50-56 50v-28H0Z" fill="${P}" stroke="${I}" stroke-width="8" stroke-linejoin="round"/></g>`).join('')}
  if(geri)s+=buyuk(960,1030,190,n,n<=5?P:W,1+.16*(1-((k*30)%1)));
  if(t>7.68&&t<10.76)s+=buyuk(1590,330,230,'30',Y,back(t,7.68),6)+buyuk(1590,420,80,'saniye',W,back(t,7.9),6)}
 else if(t<19.35){const a=mix(7,98,p(t,18.1,19.25));s=oda()+hayalet(40,2.15,t,mix(.45,1,p(t,18.1,18.8)))+golge(960,260)+adam(960,905,2.62,a,'wow',t,Math.sin(t*9)*2)}
 else if(t<22.85){const k=back(t,19.35,.55),pu=.5+.5*Math.sin(t*9),on=p(t,20.9,21.4);
  s=`<rect width="1920" height="1080" fill="${T}"/><g transform="translate(700 480)">${rays(0,0,'#2cc4b4',1700)}</g>`+
  g(700,mix(1500,478,k),.93,`<rect x="-372" y="-452" width="760" height="920" rx="20" fill="#0b6f65" opacity=".6"/><rect x="-385" y="-465" width="770" height="920" rx="20" fill="${W}"/><image href="omuz-gray410.jpg" x="-355" y="-440" width="710" height="840" preserveAspectRatio="xMidYMid meet"/>
   <g transform="translate(140 -240)" opacity="${on}"><ellipse rx="${100+pu*16}" ry="${120+pu*16}" fill="${P}" opacity="${.18+pu*.22}"/><ellipse rx="${100+pu*16}" ry="${120+pu*16}" fill="none" stroke="${P}" stroke-width="12"/></g><text y="436" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="24" fill="${I}">Çizim: Gray’s Anatomy, 1918</text>`,mix(8,-2,k))+
  (on?`<path d="M950 245C1040 200 1110 200 1180 235" fill="none" stroke="${I}" stroke-width="12" stroke-linecap="round" stroke-dasharray="260" stroke-dashoffset="${260*(1-on)}"/>`+g(1440,280,back(t,21),`<text text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="112" fill="${W}" stroke="${I}" stroke-width="26" paint-order="stroke" stroke-linejoin="round">OMUZ KASI</text><text y="72" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="52" fill="${I}">hâlâ çalışıyor</text>`):'')+adam(1440,900,1.45,mix(70,98,pu),'wow',t)}
 else if(t<25.28){const k=back(t,22.95,.6),h=cl((t-23.4)/1);s=`<rect width="1920" height="1080" fill="${I}"/><g transform="translate(960 480) rotate(${t*6})">${rays(0,0,V,1500)}</g>`+g(960,mix(1300,250,k),1,ghost(-400,0,2))+
   `<rect x="560" y="70" width="800" height="54" rx="27" fill="${W}"/><rect x="570" y="80" width="${780*h}" height="34" rx="17" fill="${P}"/>`+(t>24.1?buyuk(960,930,190,'HAYALET KOL',Y,back(t,24.1),-3):'')}
 else if(t<28.22){const N=[.5,.85,1.3,1.8,2.45],i=cl(Math.floor((t-25.5)/.5),0,4),k=back(t,25.5+i*.5,.38),sc=i?mix(N[i-1],N[i],k):N[0]*back(t,25.3,.3);
  s=`<rect width="1920" height="1080" fill="${Y}"/><g transform="translate(960 860)">${rays(0,0,'#ffd95a',1900)}</g><rect y="850" width="1920" height="230" fill="${V}"/><rect x="430" y="70" width="110" height="780" fill="${W}"/><path d="M516 70h24v780h-24Z" fill="#e4dccb"/>${Array.from({length:20},(_,j)=>`<rect x="430" y="${105+j*38}" width="${j%5?34:66}" height="7" fill="${I}"/>`).join('')}<path d="M560 ${850-318*sc}l54-34v68Z" fill="${P}" stroke="${I}" stroke-width="7" stroke-linejoin="round"/>`+golge(960,95*sc)+adam(960,862,sc,sc>2.2?128:18,'grin',t)}
 else{const k=back(t,28.24,.5),b=t>29.5?back(t,29.55,.4):0;s=`<rect width="1920" height="1080" fill="${Y}"/><g transform="translate(1420 560) rotate(${t*4})">${rays(0,0,'#ffd95a',2200)}</g>`+g(1420,560,3.5*k,`<rect x="-20" y="40" width="40" height="40" rx="10" fill="${SD}"/><path d="M-86 160q0-88 66-92h40q66 4 66 92Z" fill="${T}"/><path d="M20 68q66 4 66 92H36Z" fill="${TD}"/>`+g(0,0,1,head(),Math.sin(t*3)*3))+
   g(560,430,k,`<text text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="200" fill="${I}">İçindeki</text><text y="180" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="200" fill="${I}">Dev</text>`)+
   (b?g(560,745,b*(1+.03*Math.sin(t*7)),`<rect x="-210" y="-62" width="420" height="124" rx="62" fill="${P}"/><text y="25" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="74" fill="${W}">Abone ol</text>`):'')+(t>30.5?g(560,905,back(t,30.52),`<text text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="78" fill="${I}">Boss sensin.</text>`):'')}
 // geçişte kısa beyaz parlama
 for(const c of [3.78,19.35,22.85,25.28,28.22])if(t>=c&&t<c+.12)s+=`<rect width="1920" height="1080" fill="${W}" opacity="${.7*(1-(t-c)/.12)}"/>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" style="display:block" width="1920" height="1080" viewBox="0 0 1920 1080">${s}${caption(t)}</svg>`}
