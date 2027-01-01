// kare(t): 1080x1920 SVG. Cümle zamanları zaman.js içindeki Z'den gelir, ses değişince sahneler kendiliğinden kayar.
const B='#59b8ff',B2='#74c5ff',cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)},back=(t,a,d=.4)=>{const x=cl((t-a)/d);return x<=0?0:1+2.7*(x-1)**3+1.7*(x-1)**2};
const mix=(a,b,k)=>a+(b-a)*k,g=(x,y,s,c,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${c}</g>`;
const yazi=(x,y,z,s,c,k=1,r=0)=>g(x,y,k,`<text text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="${z}" fill="${c}" stroke="${I}" stroke-width="26" paint-order="stroke" stroke-linejoin="round">${s}</text>`,r);
const caption=t=>{const q=GR.find(q=>t>=q.a&&t<q.b);if(!q)return'';const ws=q.w.map(x=>x[0]),n=ws.join(' ').length;let kes=ws.length;
 if(n>15&&ws.length>1){let en=99;for(let i=1;i<ws.length;i++){const m=Math.max(ws.slice(0,i).join(' ').length,ws.slice(i).join(' ').length);if(m<en){en=m;kes=i}}}
 const z=Math.min(112,1560/Math.max(ws.slice(0,kes).join(' ').length,ws.slice(kes).join(' ').length)),sat=(a,b,y)=>a<b?`<text y="${y}" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="${z}" stroke="${I}" stroke-width="28" paint-order="stroke" stroke-linejoin="round" xml:space="preserve">${q.w.slice(a,b).map((x,k)=>{const i=a+k,on=t>=x[1]&&(i==q.w.length-1||t<q.w[i+1][1]);return`<tspan fill="${on?Y:W}">${x[0]}${i<b-1?' ':''}</tspan>`}).join('')}</text>`:'';
 return g(500,1400,mix(.86,1,cl((t-q.a)/.12)),sat(0,kes,0)+sat(kes,ws.length,z*1.05))};
// Boss: gözlü kilit. 0,0 gövdenin ortası
const kilit=(t,ac=0)=>`<path d="M-62-70v-50q0-64 62-64t62 64v50" transform="translate(0 ${-ac*30})" fill="none" stroke="${W}" stroke-width="30"/><rect x="-105" y="-82" width="210" height="170" rx="28" fill="${Y}"/><path d="M50-82h27q28 0 28 28v114q0 28-28 28H50Z" fill="#d99a00"/>${eye(-40,-18,30)}${eye(40,-18,30)}<path d="M-78-62l50 16M78-62l-50 16" stroke="${I}" stroke-width="13" stroke-linecap="round"/><path d="M-34 42q34 ${26+Math.sin(t*16)*8} 68 0Z" fill="#7c2036"/>`;
// Masaya yatan sağ el, üstten. kalk: her parmağın kalkması 0-1 (baş, işaret, orta, yüzük, serçe); kiv: orta parmağın kıvrılması 0-1
const el=(kalk,kiv,tit=0,ten=0,t=0)=>{const F=[[-165,-300,S,0],[-56,-365,S,1],[56,-308,SD,2],[163,-205,SD,3]];
 const golge=(d,h,w)=>`<g transform="translate(${26+h*34} ${30+h*62})" opacity="${.34-h*.12}">${L(d,I,w)}</g>`;
 const pr=F.map(([x,u,c,i])=>{const h=kalk[i+1],son=i==1?mix(u,-38,kiv):u,d=`M${x} 50V${son}`,w=i==3?90:100,tx=i==2?tit:0;
  return[golge(d,h,w),`<g transform="translate(${tx} ${-h*44}) translate(${x} 50) scale(${1+h*.17}) translate(${-x} -50)">${L(d,c,w)}${i==1&&kiv>.5?`<path d="M${x-32}-34q32-26 64 0M${x-30} 4q30-20 60 0" fill="none" stroke="#b8694a" stroke-width="8" stroke-linecap="round"/>`:`<path d="M${x-24} ${son-4}q0-30 24-30t24 30v18q-24 12-48 0Z" fill="#ffd9bd"/><path d="M${x-26} ${mix(son,50,.47)}q26 12 52 0" fill="none" stroke="#b8694a" stroke-width="7" stroke-linecap="round" opacity=".7"/>`}</g>`]});
 const b=kalk[0],bd='M-160 300L-330 90';
 const pal='M-218 30q0-30 30-30H182q30 0 30 30V330q0 90-70 130V1500H-140V460q-78-40-78-130Z';
 return `<g transform="translate(26 30)" opacity=".34"><path d="${pal}" fill="${I}"/></g>${golge(bd,b,104)}${pr.map(x=>x[0]).join('')}<g transform="translate(${-b*10} ${-b*22}) rotate(${b*13} -160 300)">${L(bd,S,104)}<path d="M-356 84q-8-34 20-44 26-4 38 22l8 18q-20 24-44 20Z" fill="#ffd9bd"/></g>${pr.map(x=>x[1]).join('')}
 <path d="${pal}" fill="${S}"/><path d="M120 0h62q30 0 30 30V330q0 90-70 130V1500H60V520Q150 300 120 0Z" fill="${SD}"/><path d="M-165 640H167V1500H-165Z" fill="${T}"/><path d="M60 640H167V1500H60Z" fill="${TD}"/>
 ${ten?`<g opacity="${ten}">${F.map(([x,u,c,i])=>{const v=i==1||i==2;return L(`M${x} ${i==1?-20:u+70}V60Q${x} 300 ${x*.35} 600`,v?W:'#ffe6d3',v?24:13)}).join('')}</g>`:''}`};
const isin=(t,a,b)=>`<rect width="1080" height="1920" fill="${a}"/><g transform="translate(500 800) rotate(${t*5})">${rays(0,0,b,1700)}</g>`;
const masa=()=>`<rect width="1080" height="1920" fill="#b9683f"/>${[0,1,2,3].map(i=>`<rect x="${i*290-50}" width="282" height="1920" fill="${i%2?'#c87748':'#c27144'}"/>`).join('')}${[[120,300],[690,180],[930,760],[60,1250],[860,1500],[420,110]].map(([x,y])=>`<path d="M${x} ${y}v210M${x+34} ${y+60}v120" stroke="#a85a34" stroke-width="9" stroke-linecap="round"/>`).join('')}`;
const tik=(x,y,k)=>k<=0?'':g(x,y,k,`<circle r="62" fill="#2fc96b" stroke="${I}" stroke-width="12"/><path d="M-28 2l20 22 38-44" fill="none" stroke="${W}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>`);
const ok=(x,y,t)=>g(x,y+Math.sin(t*9)*16,1,`<path d="M-26-120h52v70h44L0 30-70-50h44Z" fill="${P}" stroke="${I}" stroke-width="14" stroke-linejoin="round" paint-order="stroke"/>`);
const X=490,YY=770; // elin ekrandaki yeri
function kare(t){const a=i=>Z[i][0],b=i=>Z[i][1];let s='';
 const tit=Math.sin(t*62)*5;
 if(t<a(1)-.1){ // kanca
  s=isin(t,B,B2)+g(X,810+Math.sin(t*3)*6,mix(1.06,1.16,t/a(1)),el([0,0,0,.12+.1*Math.abs(Math.sin(t*11)),0],1,tit)+g(56+tit,-150,.72,kilit(t)))+ok(X+62,330,t)}
 else if(t<a(8)-.1){ // dene
  const gel=p(t,a(1)-.1,a(1)+.4),kiv=p(t,a(2)+.25,a(2)+.95),zor=t>=a(6);
  const k=[3,4,5].map(i=>p(t,a(i)+.25,a(i)+.6)*(1-p(t,a(i+1)-.18,a(i+1)+.1)));
  const dene=t>b(6)&&t<a(7),guc=zor?.05+.09*Math.abs(Math.sin(t*9)):0,kd=back(t,a(6)+.3,.45),yakin=p(t,a(6),a(6)+.6);
  s=masa()+`<g transform="translate(${X} ${mix(1500,YY,gel)}) scale(${mix(1,1.12,yakin)})">${el([k[0],k[1],0,guc,k[2]],kiv,zor&&t<a(7)+.6?tit:0)}${kd>0?g(56+(dene?tit:0),mix(-620,-130,Math.min(1,kd)),.78,kilit(t),t>a(7)?Math.sin(t*14)*6:0):''}</g>`;
  s+=tik(X-330,YY-130,back(t,b(3)-.45)*(t<a(4)))+tik(X-180,YY-545,back(t,b(4)-.45)*(t<a(5)))+tik(X+200,YY-450,back(t,b(5)-.55)*(t<a(6)));
  if(t>a(2)&&t<a(2)+1.1)s+=ok(X-56,YY-480+kiv*330,t);
  if(dene){const u=(t-b(6))/(a(7)-b(6)),n=3-Math.floor(u*2.999);s+=yazi(X,290,230,n,Y,mix(1.25,1,cl((u*3%1)*4)))}
  if(t>=a(7))s+=yazi(X,290,140,'KİLİTLENDİ!',P,back(t,a(7)),-4)}
 else if(t<a(10)-.1){ // neden
  const u=p(t,a(8)-.1,a(8)+.5),bag=back(t,a(8)+1.9,.5),cek=p(t,a(9)+.2,a(9)+.8),kil=back(t,a(9)+1.3,.45),n=.5+.5*Math.sin(t*9);
  s=isin(t,B,B2)+g(X,YY+20,1.12,el([0,0,0,0,0],1,0,u,t)+`<g opacity="${cl(bag*2)}">${L(`M-56 150Q0 ${170+n*6} 56 150`,P,mix(0,34,Math.min(1,bag)))}<circle cy="160" r="${92+n*8}" fill="none" stroke="${P}" stroke-width="12"/></g>`+(cek>0?`<g opacity="${cek}" transform="translate(-56 ${-120+((t*1.6)%1)*50})"><path d="M-17-70h34v44h30L0 30-47-26h30Z" fill="${Y}" stroke="${I}" stroke-width="10" paint-order="stroke"/></g>`:'')+(kil>0?g(56,-165,.62*kil,kilit(t)):''));
  s+=g(X,265,back(t,a(8)+.3),yazi(0,0,112,'TENDONLAR',W)+`<rect x="-150" y="38" width="300" height="14" rx="7" fill="${I}"/>`)}
 else if(t<a(11)-.1){ // yorum
  const k=back(t,a(10)+.1);
  s=isin(t,P,'#ff5a83')+man(X,1270,2.35,'flex')+g(X,350,k,`<path d="M-330-130h660q50 0 50 50v130q0 50-50 50H60L0 180l-20-80h-310q-50 0-50-50V-80q0-50 50-50Z" fill="${W}" stroke="${I}" stroke-width="14"/><text text-anchor="middle" y="18" font-family="Baloo 2" font-weight="800" font-size="92" fill="${I}">KALDIRDIM 💪</text>`.replace(' 💪','!'))}
 else{ // kapanış
  const w=a(11),buy=mix(.7,2.12,back(t,w,.6)),ab=back(t,w+.75),bo=back(t,w+1.5);
  s=isin(t,Y,'#ffd95a')+man(X,1270,buy,'flex')+yazi(X,300,165,'İçindeki Dev',W,back(t,w+.1))+(ab>0?g(X,455,ab*(1+.04*Math.sin(t*8)),`<rect x="-210" y="-68" width="420" height="128" rx="64" fill="${P}" stroke="${I}" stroke-width="12"/><text text-anchor="middle" y="24" font-family="Baloo 2" font-weight="800" font-size="76" fill="${W}">Abone ol</text>`):'')}
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${s}${caption(t)}</svg>`}
