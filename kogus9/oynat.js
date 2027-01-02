// Resimli sahne katmanları (emanet/ortak oynatıcısına ek)
const RES=(n,o={})=>({d:1,ciz:g=>{const i=document.getElementById('r'+n),k=Math.max((W+2*M)/i.naturalWidth,(H+2*M)/i.naturalHeight),w=i.naturalWidth*k,h=i.naturalHeight*k;g.imageSmoothingQuality='high';g.drawImage(i,(W-w)/2,(H-h)/2,w,h)},...o});
const yagmur=(g,f,a=.5,n=90)=>{const r=rng(12);g.save();g.strokeStyle='#cfe6ef';g.lineWidth=3;for(let i=0;i<n;i++){const x=r()*W*1.2-60,y=(r()*H+f*(38+r()*22))%(H+200)-100,l=50+r()*70;g.globalAlpha=a*(.3+.7*r());g.beginPath();g.moveTo(x,y);g.lineTo(x-l*.16,y+l);g.stroke()}g.restore()};
const DOVME=g=>{g.save();g.translate(560,900);g.globalAlpha=.85;yaz(g,'CİHAN',0,0,170,'#23424d',{kon:0});g.restore()};
