// Ortak çizim parçaları: kapaklar ve video aynı karakteri kullanır
const I='#2a0d38',W='#fffaf0',P='#ff3b6b',PD='#d61f50',Y='#ffc81a',S='#f2a877',SD='#d98a5c',T='#19b5a5',TD='#0f9284',V='#4a1a63';
const txt=(x,y,z,t,c=I,a='start',st='')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${c}" text-anchor="${a}" font-family="Baloo 2" font-weight="800" ${st}>${t}</text>`;
const eye=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${W}"/><circle cx="${x+r*.15}" cy="${y+r*.15}" r="${r*.5}" fill="${I}"/><circle cx="${x+r*.32}" cy="${y-r*.05}" r="${r*.15}" fill="${W}"/>`;
// Baş: genç yetişkin, kirli sakal, kalın kaş. Merkez 0,0
const head=(m='grin')=>`<ellipse cx="-44" cy="6" rx="10" ry="13" fill="${S}"/><ellipse cx="44" cy="6" rx="10" ry="13" fill="${SD}"/><path d="M-42-12c0-50 84-50 84 0v18c0 30-20 48-42 48s-42-18-42-48Z" fill="${S}"/>
<path d="M-42 6c4 8 10 10 18 10 14 0 34 0 48 0 8 0 14-2 18-10 0 30-20 48-42 48S-42 36-42 6Z" fill="#b8694a" opacity=".55"/>
<path d="M-47 2c-12-62 26-76 52-70 40-6 54 34 42 70-10-10-10-20-14-30-22 10-52 10-66 0-2 12-6 22-14 30Z" fill="${I}"/><path d="M-30-60l-8-22 24 12 8-22 18 20 22-16-2 26Z" fill="${I}"/>
${m=='wow'?`${eye(-17,-8,12)}${eye(17,-8,12)}<path d="M-30-27q12-8 22 0M8-27q12-8 22 0" stroke="${I}" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cy="29" rx="11" ry="14" fill="#7c2036"/>`:`<circle cx="-16" cy="-4" r="6.5" fill="${I}"/><circle cx="17" cy="-4" r="6.5" fill="${I}"/><path d="M-30-19l22 6M31-19l-22 6" stroke="${I}" stroke-width="7" stroke-linecap="round"/><path d="M-20 20q22 10 42-4-2 24-20 24T-20 20Z" fill="${W}" stroke="#7c2036" stroke-width="3"/>`}`;
// Vücut: ayak tabanı 0,0 ; boy ~300
const L=(d,c,w)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const man=(x,y,s,pose='flex',m)=>{const a={flex:[`M-34-172L-84-168L-78-222`,`M34-172L84-168L78-222`],up:[`M-34-172L-112-196`,`M34-172L112-196`],hip:[`M-34-172L-70-132L-34-100`,`M34-172L70-132L34-100`],pull:[`M-30-168L-96-178`,`M30-168L-70-150`]}[pose];
return `<g transform="translate(${x} ${y}) scale(${s})">${L('M-20-90V-14',I,32)}${L('M22-90V-14',I,32)}<path d="M-46 0q0-18 40-16v16ZM8 0v-16q40-2 40 16Z" fill="${W}"/>${L(a[0],S,25)}${L(a[1],SD,25)}
<path d="M-46-174q0-18 20-18h52q20 0 20 18l-8 98h-76Z" fill="${T}"/><path d="M12-192h14q20 0 20 18l-8 98H14Z" fill="${TD}"/><rect x="-14" y="-206" width="28" height="22" fill="${SD}"/><g transform="translate(0 -246)">${head(m)}</g></g>`};
const ghost=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 290C-40 140 50 0 200 0s240 140 200 290c-20-24-44-24-62 0-22-26-46-26-68 0-22-26-46-26-70 0-22-26-46-26-68 0-24-26-46-26-68 0-18-24-44-24-64 0Z" fill="${P}"/><path d="M200 0c150 0 240 140 200 290-20-24-44-24-62 0 34-130-20-250-138-290Z" fill="${PD}"/>${eye(120,70,31)}${eye(280,70,31)}</g>`;
const rays=(cx,cy,c,R)=>Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,b=a+.24;return`<path d="M${cx} ${cy}L${cx+R*Math.cos(a)} ${cy+R*Math.sin(a)}L${cx+R*Math.cos(b)} ${cy+R*Math.sin(b)}Z" fill="${c}"/>`}).join('');
const o='stroke="#2a0d38" stroke-width="26" paint-order="stroke" stroke-linejoin="round"';
if(typeof module!=='undefined')module.exports={I,W,P,PD,Y,S,SD,T,TD,V,txt,eye,head,L,man,ghost,rays,o};
