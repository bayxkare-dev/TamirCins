// Shorts için ortak yardımcılar (zaman.js ve cizim.js'ten sonra yüklenir)
const B='#59b8ff',B2='#74c5ff',cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)},back=(t,a,d=.4)=>{const x=cl((t-a)/d);return x<=0?0:1+2.7*(x-1)**3+1.7*(x-1)**2};
const mix=(a,b,k)=>a+(b-a)*k,g=(x,y,s,c,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${c}</g>`;
const yazi=(x,y,z,s,c,k=1,r=0)=>g(x,y,k,`<text text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="${z}" fill="${c}" stroke="${I}" stroke-width="26" paint-order="stroke" stroke-linejoin="round">${s}</text>`,r);
const caption=t=>{const q=GR.find(q=>t>=q.a&&t<q.b);if(!q)return'';const ws=q.w.map(x=>x[0]),n=ws.join(' ').length;let kes=ws.length;
 if(n>15&&ws.length>1){let en=99;for(let i=1;i<ws.length;i++){const m=Math.max(ws.slice(0,i).join(' ').length,ws.slice(i).join(' ').length);if(m<en){en=m;kes=i}}}
 const z=Math.min(112,1560/Math.max(ws.slice(0,kes).join(' ').length,ws.slice(kes).join(' ').length)),sat=(a,b,y)=>a<b?`<text y="${y}" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="${z}" stroke="${I}" stroke-width="28" paint-order="stroke" stroke-linejoin="round" xml:space="preserve">${q.w.slice(a,b).map((x,k)=>{const i=a+k,on=t>=x[1]&&(i==q.w.length-1||t<q.w[i+1][1]);return`<tspan fill="${on?Y:W}">${x[0]}${i<b-1?' ':''}</tspan>`}).join('')}</text>`:'';
 return g(500,1400,mix(.86,1,cl((t-q.a)/.12)),sat(0,kes,0)+sat(kes,ws.length,z*1.05))};
const isin=(t,a,b)=>`<rect width="1080" height="1920" fill="${a}"/><g transform="translate(500 800) rotate(${t*5})">${rays(0,0,b,1700)}</g>`;
const ok=(x,y,t)=>g(x,y+Math.sin(t*9)*16,1,`<path d="M-26-120h52v70h44L0 30-70-50h44Z" fill="${P}" stroke="${I}" stroke-width="14" stroke-linejoin="round" paint-order="stroke"/>`);
