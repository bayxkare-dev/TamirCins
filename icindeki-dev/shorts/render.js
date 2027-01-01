// node render.js KLASOR [t1,t2,...] : 1080x1920 kareler. KARE=çıktı klasörü
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const d=path.resolve(process.argv[2]),K=process.env.KARE||'/tmp/icindekidev_short',FPS=+process.env.FPS||30,D=JSON.parse(fs.readFileSync(d+'/zaman.json')).D;fs.rmSync(K,{recursive:true,force:true});fs.mkdirSync(K,{recursive:true});
fs.writeFileSync(d+'/oynat.html',`<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="../../video/font.css"><style>text{font-family:'Baloo 2'}</style><body style="margin:0"><p style="font:800 9px 'Baloo 2';position:absolute;z-index:-1">ğşİçö</p><div id="s"></div><script src="../../cizim.js"></script><script src="zaman.js"></script><script src="../ortak.js"></script><script src="sahne.js"></script>`);
(async()=>{const b=await chromium.launch(),L=process.argv[3]?process.argv[3].split(',').map(Number):Array.from({length:Math.round(FPS*D)},(_,i)=>i/FPS);let i=0;
await Promise.all([0,1,2,3].map(async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e.message);process.exit(1)});await p.goto('file://'+d+'/oynat.html',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.load('800 40px "Baloo 2"','ağşİ').then(f=>{if(!f.length)throw Error('yazı tipi yok')}));
 while(i<L.length){const j=i++;await p.evaluate(t=>{document.getElementById('s').innerHTML=kare(t)},L[j]);await p.screenshot({path:`${K}/${String(j).padStart(5,'0')}.jpg`,type:'jpeg',quality:93})}}));
await b.close()})();
