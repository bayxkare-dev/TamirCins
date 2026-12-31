// EMANET çizim kütüphanesi: mürekkep konturlu, taramalı, karanlık 2B illüstrasyon
const W=1080,H=1920,M=110,SS=1.12; // M: kenar payı, SS: katman çözünürlüğü
const C={ink:'#080b12',fil:'#f4ead4',fgol:'#8fa0ad',gece:'#0c1c28',duv:'#17384a',duv2:'#0f2735',amber:'#ffb03b',kor:'#ff5533',tahta:'#6b4128',tahta2:'#3f2517'};
const rng=s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0),((s^s>>>13)>>>0)/4294967296);
const P=(f)=>{const p=new Path2D();f(p);return p};
const el=(x,y,a,b=a,r=0)=>P(p=>p.ellipse(x,y,a,b,r,0,7));
const kut=(x,y,w,h,r=6)=>P(p=>p.roundRect(x,y,w,h,r));
const pol=(...n)=>P(p=>{n.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath()});
const yum=(n,kapa=true)=>P(p=>{const L=n.length,o=(i)=>n[(i+L)%L],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];const s=mid(o(-1),o(0));p.moveTo(...s);for(let i=0;i<L;i++)p.quadraticCurveTo(...o(i),...mid(o(i),o(i+1)));if(kapa)p.closePath()});
const buyuk=P(p=>p.rect(-3000,-3000,7000,8000));
const kay=(p,x,y)=>{const q=new Path2D();q.addPath(p,new DOMMatrix([1,0,0,1,x,y]));return q};
const hilal=(g,p,x,y,col,a=1)=>{const q=new Path2D(buyuk);q.addPath(kay(p,x,y));g.save();g.clip(p);g.globalAlpha=a;g.fillStyle=col;g.fill(q,'evenodd');g.restore()};
function tara(g,p,{ang=.8,gap=13,a=.5,w=2.6,col=C.ink,box=[-200,-200,1500,2400],seed=1,sinir}={}){const r=rng(seed*77+3);g.save();g.clip(p);if(sinir){const q=new Path2D(buyuk);q.addPath(sinir);g.clip(q,'evenodd')}
 g.globalAlpha=a;g.strokeStyle=col;g.lineCap='round';const cx=box[0]+box[2]/2,cy=box[1]+box[3]/2,L=Math.hypot(box[2],box[3])/2;g.translate(cx,cy);g.rotate(ang);
 for(let y=-L;y<L;y+=gap){let x=-L+r()*60;while(x<L){const n=70+r()*190;g.lineWidth=w*(.5+r()*.8);g.beginPath();g.moveTo(x,y+r()*4);g.quadraticCurveTo(x+n/2,y+r()*7-3,x+n,y+r()*4);g.stroke();x+=n+14+r()*40}}g.restore()}
/** şekil: dolgu + gölge hilali + tarama + kenar ışığı + kontur */
function sek(g,p,col,o={}){g.save();g.fillStyle=col;g.fill(p);const d=o.d||26;
 if(o.gol!==0)hilal(g,p,o.gx??-d,o.gy??-d*.7,o.gcol||'#04101a',o.gol??.42);
 if(o.isik)hilal(g,p,o.ix??d*.35,o.iy??d*.12,o.isik,o.ia??.95);
 if(o.tar!==0)tara(g,p,{a:.34,...o.tar,sinir:o.tsin===0?null:kay(p,-(d*2.1),-(d*1.2))});
 g.strokeStyle=C.ink;g.lineJoin=g.lineCap='round';g.lineWidth=o.lw??8;g.stroke(p);g.globalAlpha=.55;g.lineWidth=(o.lw??8)*.35;g.translate(2.4,-1.8);g.stroke(p);g.restore()}
const ciz=(g,n,w=5,col=C.ink,a=1)=>{g.save();g.globalAlpha=a;g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(...n[0]);if(n.length===3)g.quadraticCurveTo(...n[1],...n[2]);else n.slice(1).forEach(q=>g.lineTo(...q));g.stroke();g.restore()};
const yaz=(g,t,x,y,s,col,o={})=>{g.save();g.translate(x,y);g.rotate(o.r||0);g.font=`${o.w||900} ${s}px ${o.font||'Baslik'}`;g.textAlign=o.al||'center';g.textBaseline='middle';if(o.kon){g.lineJoin='round';g.lineWidth=o.kon;g.strokeStyle=o.kcol||C.ink;g.strokeText(t,0,0)}g.fillStyle=col;g.fillText(t,0,0);g.restore()};
const grad=(g,x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach(([t,c])=>q.addColorStop(t,c));return q};
const hale=(g,x,y,r,col,a=1)=>{g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()};
// ---------- yüz ----------
/** o: {R, goz:[bx,by], goz2:'acik|kisik|buyuk|kapali', kas:[iç,dış], agiz, tip:'cemal|riza|kadin', yon} merkez (0,0) */
function kafa(g,o){const R=o.R||200,t=o.tip,k=el(0,0,R,R*1.05);const ten=o.ten||C.fil,yon=o.yon||0;
 if(t==='kadin'){const s=yum([[-R*1.1,-R*.5],[-R*.7,-R*1.35],[R*.5,-R*1.4],[R*1.15,-R*.6],[R*1.22,R*.5],[R*1.12,R*1.35],[R*.5,R*1.15],[-R*.5,R*1.15],[-R*1.12,R*1.4],[-R*1.24,R*.5]]);sek(g,s,o.sac||'#2a1a1e',{d:R*.16,isik:o.isik,tar:{gap:11,a:.5,ang:1.5,col:'#0a0508'}})}
 sek(g,k,ten,{d:R*.2,gol:.5,gcol:'#27475c',isik:o.isik||C.amber,ix:R*.07,iy:R*.03,ia:.9,lw:R*.045,tar:{ang:.9,gap:R*.055,a:.42,w:R*.013,seed:R|0}});
 // çok hafif yanak taraması
 g.save();g.clip(k);tara(g,el(R*.55,R*.5,R*.4,R*.34),{ang:-.7,gap:R*.07,a:.16,w:R*.01,box:[-R,-R,2*R,2*R]});g.restore();
 const ex=R*.33,ey=R*.02+(o.gy||0)*R*.1,lx=(o.gx||0)*R*.13+yon*R*.2,gz=o.goz||'acik';
 for(const s of[-1,1]){const x=s*ex+lx,b=gz==='buyuk'?1.32:gz==='kisik'?.62:1;
  if(gz==='kapali'){ciz(g,[[x-R*.1,ey],[x,ey+R*.06],[x+R*.1,ey]],R*.045);continue}
  if(gz==='buyuk'){g.fillStyle='#fff';g.strokeStyle=C.ink;g.lineWidth=R*.026;const q=el(x,ey,R*.155,R*.2);g.fill(q);g.stroke(q);g.fillStyle=C.ink;g.fill(el(x+(o.gx||0)*R*.05,ey,R*.066,R*.088))}
  else{g.fillStyle=C.ink;g.fill(el(x,ey,R*.082,R*.15*b))}
  g.fillStyle='#fff';g.fill(el(x+R*.024,ey-R*.06*b,R*.024,R*.036));
  if((t==='riza'&&!o.sak)||o.yasli){ciz(g,[[x-R*.14,ey+R*.21],[x,ey+R*.27],[x+R*.14,ey+R*.21]],R*.02,C.ink,.6);ciz(g,[[x-R*.1,ey+R*.27],[x,ey+R*.32],[x+R*.1,ey+R*.27]],R*.014,C.ink,.45)}
  if(o.kas){const[i,d]=o.kas;ciz(g,[[x-s*R*.15,ey-R*(.27+i)],[x,ey-R*(.31+(i+d)/2)],[x+s*R*.17,ey-R*(.27+d)]],R*(t==='kadin'?.03:.05),t==='riza'&&!o.sak?'#5e6b75':o.yasli?'#7b828a':C.ink)}
  if(t==='kadin')ciz(g,[[x+s*R*.05,ey-R*.13],[x+s*R*.13,ey-R*.17]],R*.026)}
 const my=R*.45,mx=lx*.8,A=o.agiz||'duz';
 if(t==='riza'){// tel tel sakal + bıyık
  const pr=(q)=>{const n=[],N=26;for(let i=0;i<=N;i++){const a=Math.PI*(1-i/N),u=i%2?1.0:1.13;n.push([Math.cos(a)*R*(.98+.05*(i%2)),R*.12+Math.sin(a)*R*1.12*u+Math.sin(a*1)*R*.12])}return n};
  const L=pr(),b=P(p=>{p.moveTo(-R*1.0,-R*.18);L.forEach(([x,y],i)=>{const o=L[i-1]||[-R*1.03,R*.0];p.quadraticCurveTo((o[0]+x)/2*1.05,(o[1]+y)/2+R*.03,x,y)});p.lineTo(R*1.0,-R*.18);p.bezierCurveTo(R*.86,R*.2,R*.62,R*.36,mx+R*.34,R*.36);p.quadraticCurveTo(mx,R*.3,mx-R*.34,R*.36);p.bezierCurveTo(-R*.62,R*.36,-R*.86,R*.2,-R*1.0,-R*.18);p.closePath()});
  sek(g,b,o.sak||'#c9cfd0',{d:R*.14,gcol:'#2c4252',isik:o.isik,ix:R*.05,iy:R*.02,lw:R*.036,tar:{ang:1.45,gap:R*.05,a:.45,w:R*.013}});
  const r=rng(11);g.save();g.clip(b);for(let i=0;i<34;i++){const a=.12+i/33*(Math.PI-.24),c=Math.cos(a),q=Math.sin(a),k=.62+r()*.12;ciz(g,[[-c*R*k,R*.2+q*R*k],[-c*R*(k+.2)+R*.03*(r()-.5),R*.2+q*R*(k+.22)],[-c*R*(k+.42),R*.2+q*R*(k+.5)]],R*(.01+.008*r()),r()>.35?C.ink:(o.sak?'#6d6058':'#f3f5f2'),.6)}g.restore();
  g.fillStyle='#2a0d10';const ag=el(mx,R*.56,R*.12,R*.045);g.fill(ag);g.strokeStyle=C.ink;g.lineWidth=R*.024;g.stroke(ag);
  for(const s of[-1,1]){const y=P(p=>{p.moveTo(mx,R*.3);p.bezierCurveTo(mx+s*R*.16,R*.22,mx+s*R*.4,R*.3,mx+s*R*.56,R*.58);p.bezierCurveTo(mx+s*R*.38,R*.55,mx+s*R*.2,R*.56,mx,R*.45);p.closePath()});sek(g,y,o.biy||'#dfe3e0',{d:R*.05,gcol:'#2c4252',lw:R*.03,isik:0,tar:{ang:s*.7,gap:R*.045,a:.45,w:R*.012}})}}
 g.save();g.translate(mx,my);
 if(A==='duz')ciz(g,[[-R*.13,0],[0,R*.015],[R*.13,0]],R*.04);
 if(A==='uzgun')ciz(g,[[-R*.14,R*.05],[0,-R*.06],[R*.14,R*.05]],R*.04);
 if(A==='egri')ciz(g,[[-R*.13,R*.03],[R*.02,-R*.04],[R*.15,-R*.03]],R*.04);
 if(A==='gul')ciz(g,[[-R*.17,-R*.03],[0,R*.1],[R*.17,-R*.03]],R*.04);
 if(A==='o'||A==='acik'){const q=A==='o'?el(0,R*.05,R*.085,R*.12):el(0,R*.05,R*.13,R*.085);g.fillStyle='#2a0d10';g.fill(q);g.strokeStyle=C.ink;g.lineWidth=R*.03;g.stroke(q)}g.restore();
 if(t==='cemal'){const r=rng(9);g.fillStyle=C.ink;for(let i=0;i<120;i++){const a=.35+r()*2.45,d=R*(.66+r()*.3);const x=Math.cos(a)*d,y=Math.sin(a)*d*1.02;if(Math.abs(x-mx)<R*.17&&Math.abs(y-my)<R*.1)continue;g.globalAlpha=.25+.35*r();g.fill(el(x,y,R*.009,R*.015,r()*3))}g.globalAlpha=1;
  if(!o.beresiz){// örgü bere
  const b=P(p=>{p.moveTo(-R*1.0,-R*.36);p.bezierCurveTo(-R*1.06,-R*1.05,-R*.5,-R*1.36,R*.05,-R*1.34);p.bezierCurveTo(R*.62,-R*1.33,R*1.07,-R*.98,R*1.0,-R*.36);p.quadraticCurveTo(0,-R*.62,-R*1.0,-R*.36)});sek(g,b,'#7d3328',{d:R*.16,isik:o.isik||C.amber,tar:{ang:.4,gap:R*.06,a:.4}});
  g.save();g.clip(b);for(let i=-9;i<10;i++)ciz(g,[[i*R*.12,-R*.4],[i*R*.115,-R*.9],[i*R*.05,-R*1.4]],R*.017,C.ink,.5);g.restore();
  const m=P(p=>{p.moveTo(-R*1.05,-R*.3);p.quadraticCurveTo(0,-R*.6,R*1.05,-R*.3);p.lineTo(R*1.03,-R*.55);p.quadraticCurveTo(0,-R*.86,-R*1.03,-R*.55);p.closePath()});sek(g,m,'#964234',{d:R*.08,isik:o.isik||C.amber,lw:R*.035,tar:0});g.save();g.clip(m);for(let i=-12;i<13;i++)ciz(g,[[i*R*.088,-R*.3],[i*R*.088,-R*.8]],R*.02,C.ink,.55);g.restore()}}
 if(t==='riza'){const u=P(p=>{p.moveTo(-R*.78,-R*.5);p.bezierCurveTo(-R*.8,-R*1.1,-R*.62,-R*1.5,-R*.3,-R*1.42);p.quadraticCurveTo(0,-R*1.26,R*.3,-R*1.42);p.bezierCurveTo(R*.62,-R*1.5,R*.8,-R*1.1,R*.78,-R*.5);p.closePath()});sek(g,u,'#26303a',{d:R*.16,isik:o.isik,tar:{ang:1.2,gap:R*.06,a:.6}});
  g.save();g.clip(u);g.fillStyle='#0f151c';g.fillRect(-R,-R*.8,2*R,R*.24);g.restore();
  const v=yum([[-R*1.5,-R*.42],[-R*.8,-R*.72],[0,-R*.66],[R*.8,-R*.72],[R*1.5,-R*.42],[R*.8,-R*.3],[0,-R*.26],[-R*.8,-R*.3]]);sek(g,v,'#2d3944',{d:R*.08,isik:o.isik,tar:{gap:R*.05,a:.5}});
  g.save();g.globalAlpha=.42;g.clip(k);g.fillStyle='#06121c';g.fill(yum([[-R*1.1,-R*.4],[0,-R*.3],[R*1.1,-R*.4],[R*1,-R*.1],[0,-R*.02],[-R*1,-R*.1]]));g.restore()}
 if(t==='kadin'){const p=P(p=>{p.moveTo(-R*1.04,R*.1);p.bezierCurveTo(-R*1.15,-R*.9,-R*.5,-R*1.2,R*.1,-R*1.16);p.bezierCurveTo(R*.75,-R*1.15,R*1.1,-R*.7,R*1.04,R*.1);p.bezierCurveTo(R*.9,-R*.4,R*.5,-R*.62,R*.05,-R*.66);p.bezierCurveTo(-R*.4,-R*.5,-R*.85,-R*.35,-R*1.04,R*.1)});sek(g,p,o.sac2||'#33202a',{d:R*.1,isik:o.isik,tar:{ang:.3,gap:R*.05,a:.5}})}}
/** el: yumruk/parmak */
function elc(g,x,y,s,r=0,col=C.fil,ic=0){g.save();g.translate(x,y);g.rotate(r);const q=yum([[-s*.7,-s*.5],[0,-s*.72],[s*.68,-s*.5],[s*.74,s*.35],[0,s*.62],[-s*.74,s*.35]]);sek(g,q,col,{d:s*.25,gcol:'#27475c',lw:s*.11,isik:C.amber,ix:s*.1,iy:s*.05,tar:{gap:s*.13,a:.4,w:2}});if(!ic)for(let i=-1;i<2;i++)ciz(g,[[i*s*.33,-s*.55],[i*s*.34,-s*.1],[i*s*.32,s*.12]],s*.07);g.restore()}
/** gövde: omuzlar + kıyafet, boyun (0,0) */
function govde(g,o){const R=o.R||200,t=o.tip,w=R*(t==='kadin'?1.05:1.32),h=R*5;
 const col=o.pal||{cemal:'#2f5a4a',riza:'#2b3440',kadin:'#5a2f45'}[t];
 const b=P(p=>{p.moveTo(-R*.35,-R*.15);p.bezierCurveTo(-w*.8,R*.02,-w*1.02,R*.25,-w*1.06,R*.8);p.lineTo(-w*1.12,h);p.lineTo(w*1.12,h);p.lineTo(w*1.06,R*.8);p.bezierCurveTo(w*1.02,R*.25,w*.8,R*.02,R*.35,-R*.15);p.closePath()});
 sek(g,b,col,{d:R*.22,isik:o.isik||C.kor,ix:R*.06,iy:0,tar:{ang:1.1,gap:R*.065,a:.5,w:R*.013}});
 const r=rng(5);for(let i=0;i<9;i++){const x=(-.8+i*.2)*w,y=R*(.9+r()*1.4);ciz(g,[[x,y],[x+R*.06*(r()-.5)*4,y+R*.25],[x+R*.1*(r()-.5),y+R*(.4+r()*.3)]],R*.02,C.ink,.6)}
 if(t==='cemal'){// yelek + gömlek yakası
  const s=pol([-R*.32,-R*.16],[R*.32,-R*.16],[R*.16,R*.95],[0,R*1.15],[-R*.16,R*.95]);sek(g,s,'#d8cdb4',{d:R*.1,lw:R*.03,isik:0});sek(g,pol([-R*.4,-R*.2],[-R*.05,R*.12],[-R*.34,R*.42],[-R*.56,R*.02]),'#e6dcc4',{d:R*.08,lw:R*.032,tar:0});sek(g,pol([R*.4,-R*.2],[R*.05,R*.12],[R*.34,R*.42],[R*.56,R*.02]),'#e6dcc4',{d:R*.08,lw:R*.032,tar:0});
  for(let i=0;i<4;i++){g.fillStyle=C.ink;g.fill(el(0,R*(1.42+i*.5),R*.04))}ciz(g,[[0,R*1.15],[0,h]],R*.026);for(const s of[-1,1]){ciz(g,[[s*w*.62,R*.34],[s*w*.7,R*1.2],[s*w*.66,h]],R*.024,C.ink,.75)}}
 if(t==='riza'){for(const s of[-1,1])sek(g,pol([s*R*.3,-R*.25],[s*R*.02,R*.75],[s*R*.05,R*1.6],[s*R*.72,R*.7],[s*R*.86,R*.1]),'#37434f',{d:R*.1,lw:R*.036,tar:{gap:R*.06,a:.5}});ciz(g,[[0,R*1.5],[0,h]],R*.03);for(let i=0;i<3;i++){sek(g,el(R*.2,R*(1.95+i*.6),R*.07),'#111820',{d:4,lw:5,tar:0})}}
 if(t==='kadin'){sek(g,yum([[-R*.62,-R*.12],[0,-R*.3],[R*.62,-R*.12],[R*.7,R*.3],[0,R*.55],[-R*.7,R*.3]]),o.fular||'#c98f3f',{d:R*.1,lw:R*.035,isik:o.isik,tar:{gap:R*.05,a:.4}});ciz(g,[[-R*.5,R*.08],[0,R*.3],[R*.5,R*.05]],R*.022,C.ink,.7)}}
function kol(g,R,n,col,isik){ // omuz->dirsek->bilek kalın kol
 const kalin=(w,c)=>{g.save();g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(...n[0]);g.quadraticCurveTo(...n[1],...n[2]);g.stroke();g.restore()};kalin(R*.6,C.ink);kalin(R*.52,col);g.save();g.translate(R*.13,R*.02);kalin(R*.2,'rgba(4,16,26,.4)');g.restore();if(isik){g.save();g.translate(-R*.2,-R*.03);kalin(R*.05,isik);g.restore()}}
const kisi=(g,o)=>{g.save();g.translate(o.x,o.y);const R=o.R||200;g.save();g.translate(0,R*.98);govde(g,o);g.restore();g.save();g.rotate(o.egik||0);kafa(g,o);g.restore();g.restore()};
// ---------- eşyalar ----------
function kutu(g,x,y,s,o={}){g.save();g.translate(x,y);g.rotate(o.r||0);const w=s,h=s*.62,d=s*.24;
 sek(g,pol([-w/2,-h],[-w/2+d,-h-d],[w/2+d*.8,-h-d],[w/2,-h]),'#9a6238',{d:s*.05,tar:{ang:.05,gap:9,a:.5},isik:o.isik});sek(g,pol([w/2,-h],[w/2+d*.8,-h-d],[w/2+d*.8,-d],[w/2,0]),'#4a2b1a',{d:s*.05,tar:{gap:9,a:.6}});
 sek(g,kut(-w/2,-h,w,h,4),'#83502d',{d:s*.09,isik:o.isik??C.amber,ix:s*.018,iy:s*.012,tar:{ang:.03,gap:12,a:.45}});ciz(g,[[-w/2,-h*.7],[w/2,-h*.7]],s*.016);ciz(g,[[-w/2,-h*.36],[w/2,-h*.36]],s*.012,C.ink,.7);
 for(const q of[-1,1])for(const v of[0,1])sek(g,pol([q*w/2,v?-0:-h],[q*(w/2-s*.13),v?0:-h],[q*w/2,v?-s*.13:-h+s*.13]),'#b08a4a',{d:4,lw:5,tar:0});
 sek(g,kut(-s*.06,-h*.86,s*.12,s*.15,6),'#c9a050',{d:6,lw:6,tar:0});g.fillStyle=C.ink;g.fill(el(0,-h*.77,s*.017,s*.024));g.fillRect(-s*.007,-h*.77,s*.014,s*.045);
 if(o.etiket){g.save();g.translate(w*.27,-h*.62);ciz(g,[[-w*.24,-h*.1],[-w*.1,h*.06],[0,-h*.02]],s*.012,'#d9c79b');g.rotate(.1);sek(g,pol([0,-s*.05],[s*.05,-s*.1],[s*.25,-s*.1],[s*.25,s*.07],[s*.05,s*.07],[0,s*.02]),'#ecdcb0',{d:6,lw:5,tar:0});if(o.etiket!==true)yaz(g,o.etiket,s*.15,-s*.012,s*.05,'#8a1d16',{font:'Baslik'});g.restore()}g.restore()}
function kapi(g,x,y,w,h,ic){// camlı dükkân kapısı; ic(g): cam arkası
 sek(g,kut(x-34,y-34,w+68,h+60,4),'#2a1a14',{d:14,tar:{ang:1.5,gap:12,a:.5}});sek(g,kut(x,y,w,h,2),'#4b2a1d',{d:20,isik:C.amber,ia:.5,ix:6,iy:4,tar:{ang:1.55,gap:14,a:.5}});const cam=kut(x+58,y+60,w-116,h*.62,4);g.save();g.clip(cam);ic(g);g.globalAlpha=.1;g.fillStyle='#bfe4ff';g.fill(pol([x+80,y],[x+240,y],[x-40+w*.3,y+h*.7],[x-200+w*.3,y+h*.7]));g.restore();g.strokeStyle=C.ink;g.lineWidth=11;g.stroke(cam);
 sek(g,kut(x+w*.12,y+h*.73,w*.76,h*.2,4),'#3d2116',{d:16,tar:{ang:.8,gap:12,a:.5}});sek(g,el(x+w-30,y+h*.62,17,17),'#d8a544',{d:6,lw:6,tar:0})}
function duvar(g,o={}){g.fillStyle=grad(g,0,-M,0,H+M,[0,o.a||'#0b1d29'],[.45,o.b||'#1b4256'],[1,o.c||'#0a1822']);g.fillRect(-M,-M,W+2*M,H+2*M);const p=P(p=>p.rect(-M,-M,W+2*M,H+2*M));tara(g,p,{ang:.75,gap:26,a:.22,w:2.4,seed:o.seed||4,sinir:o.isikli||el(o.lx??540,o.ly??700,o.lr??480)});tara(g,p,{ang:-.6,gap:34,a:.18,w:2.2,seed:7,sinir:el(o.lx??540,o.ly??700,(o.lr??480)*1.5)});const r=rng(o.seed||2);for(let i=0;i<9;i++){const x=r()*W,y=r()*H*.8;ciz(g,[[x,y],[x+30*r(),y+50],[x-20+60*r(),y+80+60*r()]],2.6,C.ink,.5)}}
function lamba(g,x,y){ciz(g,[[x,-M],[x,y-70]],8);sek(g,pol([x-34,y-70],[x+34,y-70],[x+125,y+18],[x-125,y+18]),'#20414a',{d:16,isik:C.amber,ia:.5,tar:{gap:10,a:.5}});g.fillStyle='#fff3c4';g.fill(el(x,y+26,42,26));g.strokeStyle=C.ink;g.lineWidth=6;g.stroke(el(x,y+26,42,26))}
function isikKoni(g,x,y,a=.25,w=560,h=1500){g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;g.fillStyle=grad(g,0,y,0,y+h,[0,'#ffcf7a'],[1,'rgba(255,170,60,0)']);g.fill(pol([x-110,y],[x+110,y],[x+w,y+h],[x-w,y+h]));g.restore()}
function anahtar(g,x,y,s,r){g.save();g.translate(x,y);g.rotate(r);g.strokeStyle=C.ink;g.lineWidth=s*.26;g.stroke(el(0,0,s*.3,s*.3));ciz(g,[[0,s*.3],[0,s*1.25]],s*.24);ciz(g,[[0,s*1.15],[s*.26,s*1.15]],s*.2);ciz(g,[[0,s*.92],[s*.2,s*.92]],s*.18);g.strokeStyle='#d8a544';g.lineWidth=s*.14;g.stroke(el(0,0,s*.3,s*.3));ciz(g,[[0,s*.3],[0,s*1.25]],s*.12,'#d8a544');ciz(g,[[0,s*1.15],[s*.24,s*1.15]],s*.09,'#d8a544');ciz(g,[[0,s*.92],[s*.18,s*.92]],s*.08,'#d8a544');g.restore()}
function etk(g,x,y,s,t,r=0){g.save();g.translate(x,y);g.rotate(r);ciz(g,[[-s*.2,-s*.9],[-s*.05,-s*.5],[0,-s*.32]],4,'#cdbb8c');sek(g,pol([-s*.45,-s*.3],[s*.45,-s*.3],[s*.45,s*.35],[-s*.45,s*.35]),'#e8d8ab',{d:8,lw:5,tar:0});yaz(g,t,0,s*.03,s*.4,'#3a2417');g.restore()}
const bereCiz=(g,x,y,R,r=0)=>{g.save();g.translate(x,y);g.rotate(r);const b=P(p=>{p.moveTo(-R,-R*.36);p.bezierCurveTo(-R*1.06,-R*1.05,-R*.5,-R*1.36,R*.05,-R*1.34);p.bezierCurveTo(R*.62,-R*1.33,R*1.07,-R*.98,R,-R*.36);p.quadraticCurveTo(0,-R*.2,-R,-R*.36)});sek(g,b,'#7d3328',{d:R*.16,isik:C.amber,tar:{ang:.4,gap:R*.06,a:.4}});g.save();g.clip(b);for(let i=-9;i<10;i++)ciz(g,[[i*R*.12,-R*.2],[i*R*.115,-R*.9],[i*R*.05,-R*1.4]],R*.017,C.ink,.5);g.restore();const m=P(p=>{p.moveTo(-R*1.05,-R*.24);p.quadraticCurveTo(0,-R*.06,R*1.05,-R*.24);p.lineTo(R*1.03,-R*.5);p.quadraticCurveTo(0,-R*.34,-R*1.03,-R*.5);p.closePath()});sek(g,m,'#964234',{d:R*.08,isik:C.amber,lw:R*.035,tar:0});g.restore()};
function saat(g,x,y,r,dk=0){sek(g,el(x,y,r,r),'#3c2418',{d:r*.12});sek(g,el(x,y,r*.84,r*.84),'#eadfc2',{d:r*.18,gcol:'#27475c',lw:6});for(let i=0;i<12;i++){const a=i*Math.PI/6;ciz(g,[[x+Math.sin(a)*r*.7,y-Math.cos(a)*r*.7],[x+Math.sin(a)*r*(i%3?.62:.55),y-Math.cos(a)*r*(i%3?.62:.55)]],i%3?5:9)}ciz(g,[[x,y],[x+Math.sin(dk/12)*r*.4,y-Math.cos(dk/12)*r*.4]],15);ciz(g,[[x,y],[x+Math.sin(dk)*r*.6,y-Math.cos(dk)*r*.6]],9);g.fillStyle=C.kor;g.fill(el(x,y,12))}
