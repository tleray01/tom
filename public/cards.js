// Dessin des cartes (SVG original) — figures double-tête, pips, index d'angle
const CARD_SPRITE=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="sH" viewBox="0 0 100 100"><path d="M50 92C22 69 3 51 3 31 3 15 15 4 29 4c10 0 17 6 21 15 4-9 11-15 21-15 14 0 26 11 26 27 0 20-19 38-47 61z"/></symbol>
<symbol id="sD" viewBox="0 0 100 100"><path d="M50 2 88 50 50 98 12 50z"/></symbol>
<symbol id="sS" viewBox="0 0 100 100"><path d="M50 3C40 22 5 40 5 63c0 14 11 23 24 23 8 0 14-3 18-8-1 9-5 14-13 18h32c-8-4-12-9-13-18 4 5 10 8 18 8 13 0 24-9 24-23C95 40 60 22 50 3z"/></symbol>
<symbol id="sC" viewBox="0 0 100 100"><circle cx="50" cy="27" r="21"/><circle cx="25" cy="58" r="21"/><circle cx="75" cy="58" r="21"/><path d="M44 50h12c0 22 4 33 16 46H28c12-13 16-24 16-46z"/></symbol>
<clipPath id="cfr"><rect x="50" y="42" width="150" height="266" rx="8"/></clipPath>
</defs></svg>`;
const INK={S:'#1d1a16',C:'#1d1a16',H:'#c8102e',D:'#c8102e'};
function pip(x,y,sz,su,flip){return `<use href="#s${su}" x="${x-sz/2}" y="${y-sz/2}" width="${sz}" height="${sz}"${flip?` transform="rotate(180 ${x} ${y})"`:''}/>`}
const PIPS={
  '7':[[78,80],[172,80],[125,128],[78,175],[172,175],[78,270],[172,270]],
  '8':[[78,80],[172,80],[125,128],[78,175],[172,175],[125,222],[78,270],[172,270]],
  '9':[[78,78],[172,78],[78,143],[172,143],[125,175],[78,207],[172,207],[78,272],[172,272]],
  'T':[[78,78],[172,78],[125,111],[78,143],[172,143],[78,207],[172,207],[125,239],[78,272],[172,272]]
};
const PAL=['#c8102e','#1f4e9c','#d9a21b','#2f7d4f'];
function courtHalf(R,S){
  const si='SHDC'.indexOf(S), ri='KQJ'.indexOf(R);
  const robe=PAL[(ri+si)%4], acc=PAL[(ri+si+1)%4], trim='#e3b23c', skin='#f3d2ad', line='#5a3a1e';
  let h=`<rect x="50" y="42" width="150" height="134" fill="#fff6e2"/>`;
  // décor de fond
  h+=`<path d="M50 42h150v40c-30-14-120-14-150 0z" fill="${acc}" opacity=".12"/>`;
  if(R==='Q')h+=`<path d="M100 104c-8-30 8-44 25-44s33 14 25 44c4 18 10 30 18 38l-16-2c-6-10-8-20-8-30-10 8-28 8-38 0 0 10-2 20-8 30l-16 2c8-8 14-20 18-38z" fill="#8a5a2b"/>`;
  // robe
  h+=`<path d="M54 178c2-26 20-42 46-48h50c26 6 44 22 46 48z" fill="${robe}" stroke="${line}" stroke-width="2"/>`;
  h+=`<path d="M100 130l25 30 25-30" fill="none" stroke="${trim}" stroke-width="8"/>`;
  h+=`<g fill="${trim}"><circle cx="78" cy="160" r="4"/><circle cx="172" cy="160" r="4"/><circle cx="92" cy="146" r="3"/><circle cx="158" cy="146" r="3"/></g>`;
  h+=`<rect x="116" y="112" width="18" height="20" fill="${skin}"/>`;
  h+=`<ellipse cx="125" cy="98" rx="19" ry="22" fill="${skin}" stroke="${line}" stroke-width="2"/>`;
  h+=`<g fill="${line}"><circle cx="118" cy="95" r="2.2"/><circle cx="132" cy="95" r="2.2"/></g><path d="M119 108q6 4 12 0" stroke="${line}" stroke-width="2" fill="none"/>`;
  if(R==='K'){
    h+=`<path d="M106 100c0 26 38 26 38 0-4 14-34 14-38 0z" fill="#6b4a2a"/>`;
    h+=`<path d="M103 80l3-24 9 12 10-18 10 18 9-12 3 24z" fill="${trim}" stroke="${line}" stroke-width="2"/><circle cx="125" cy="72" r="4" fill="${acc}"/>`;
    h+=`<line x1="168" y1="178" x2="178" y2="86" stroke="${trim}" stroke-width="6" stroke-linecap="round"/><circle cx="179" cy="80" r="8" fill="${acc}" stroke="${line}" stroke-width="2"/>`;
  }else if(R==='Q'){
    h+=`<path d="M106 92c2-18 36-18 38 0-8-8-30-8-38 0z" fill="#8a5a2b"/>`;
    h+=`<path d="M108 76l6-10 6 8 5-12 5 12 6-8 6 10z" fill="${trim}" stroke="${line}" stroke-width="1.5"/>`;
    h+=`<line x1="78" y1="178" x2="84" y2="140" stroke="#2f7d4f" stroke-width="4"/><g fill="${acc}"><circle cx="84" cy="132" r="7"/><circle cx="76" cy="138" r="6"/><circle cx="92" cy="138" r="6"/></g><circle cx="84" cy="136" r="4" fill="${trim}"/>`;
  }else{
    h+=`<path d="M104 92c0-8 2-10 6-10v24c-4-2-6-6-6-14zM146 92c0-8-2-10-6-10v24c4-2 6-6 6-14z" fill="#5a3a1e"/>`;
    h+=`<path d="M100 86c0-26 50-28 52-4l6 4-60 2z" fill="${acc}" stroke="${line}" stroke-width="2"/>`;
    h+=`<path d="M150 80c14-18 24-26 34-30-8 14-16 26-30 36z" fill="${trim}" stroke="${line}" stroke-width="1.5"/>`;
    h+=`<line x1="72" y1="178" x2="80" y2="58" stroke="#6b4426" stroke-width="4.5" stroke-linecap="round"/><path d="M80 56l-14 9 14 7 12-7z" fill="#a7b0ba" stroke="${line}" stroke-width="1.5"/>`;
  }
  h+=`<g fill="${INK[S]}">${pip(68,62,24,S)}</g>`;
  return h;
}
const FACE_CACHE={};
function faceSVG(c){
  if(FACE_CACHE[c])return FACE_CACHE[c];
  const R=c[0],S=c[1],col=INK[S],lab=RLAB[R];
  let b=`<svg viewBox="0 0 250 350" class="fsvg" aria-hidden="true"><rect x="2" y="2" width="246" height="346" rx="20" fill="#fdfbf5" stroke="#cfc6b4" stroke-width="3"/>`;
  const corner=`<text x="27" y="52" font-size="${lab.length>1?40:48}" font-family="Georgia,'Times New Roman',serif" font-weight="700" text-anchor="middle" fill="${col}">${lab}</text><g fill="${col}">${pip(27,78,28,S)}</g>`;
  b+=corner+`<g transform="rotate(180 125 175)">${corner}</g>`;
  if(R==='A')b+=`<g fill="${col}">${pip(125,175,120,S)}</g>`;
  else if(PIPS[R])b+=`<g fill="${col}">${PIPS[R].map(([x,y])=>pip(x,y,50,S,y>175)).join('')}</g>`;
  else{
    const half=courtHalf(R,S);
    b+=`<g clip-path="url(#cfr)">${half}<g transform="rotate(180 125 175)">${half}</g></g><rect x="50" y="42" width="150" height="266" rx="8" fill="none" stroke="${col}" stroke-width="3"/><line x1="50" y1="175" x2="200" y2="175" stroke="${col}" stroke-width="2"/>`;
  }
  return FACE_CACHE[c]=b+'</svg>';
}
