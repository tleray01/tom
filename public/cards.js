// Dessin des cartes (SVG original) — figures double-tête, pips, index d'angle
const CARD_SPRITE=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8283f"/><stop offset="1" stop-color="#a80d22"/></linearGradient>
<linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a3a"/><stop offset="1" stop-color="#0d0d0d"/></linearGradient>
<linearGradient id="gCard" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f3efe4"/></linearGradient>
<linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d77a"/><stop offset="1" stop-color="#c8961f"/></linearGradient>
<pattern id="pDia" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#fbf1d6"/><rect width="5" height="5" fill="#f3e3b6"/></pattern>
<symbol id="sH" viewBox="0 0 100 100"><path d="M50 92C22 69 3 51 3 31 3 15 15 4 29 4c10 0 17 6 21 15 4-9 11-15 21-15 14 0 26 11 26 27 0 20-19 38-47 61z"/></symbol>
<symbol id="sD" viewBox="0 0 100 100"><path d="M50 2C60 20 74 36 90 50 74 64 60 80 50 98 40 80 26 64 10 50 26 36 40 20 50 2z"/></symbol>
<symbol id="sS" viewBox="0 0 100 100"><path d="M50 3C40 22 5 40 5 63c0 14 11 23 24 23 8 0 14-3 18-8-1 9-5 14-13 18h32c-8-4-12-9-13-18 4 5 10 8 18 8 13 0 24-9 24-23C95 40 60 22 50 3z"/></symbol>
<symbol id="sC" viewBox="0 0 100 100"><circle cx="50" cy="27" r="21"/><circle cx="25" cy="58" r="21"/><circle cx="75" cy="58" r="21"/><path d="M44 50h12c0 22 4 33 16 46H28c12-13 16-24 16-46z"/></symbol>
<clipPath id="cfr"><rect x="46" y="40" width="158" height="270" rx="10"/></clipPath>
</defs></svg>`;
const INK={S:'#111',C:'#111',H:'#c8102e',D:'#c8102e'};
const GRAD={S:'url(#gB)',C:'url(#gB)',H:'url(#gR)',D:'url(#gR)'};
function pip(x,y,sz,su,flip){return `<use href="#s${su}" x="${x-sz/2}" y="${y-sz/2}" width="${sz}" height="${sz}"${flip?` transform="rotate(180 ${x} ${y})"`:''}/>`}
const PIPS={
  '7':[[80,82],[170,82],[125,128],[80,175],[170,175],[80,268],[170,268]],
  '8':[[80,82],[170,82],[125,128],[80,175],[170,175],[125,222],[80,268],[170,268]],
  '9':[[80,80],[170,80],[80,143],[170,143],[125,175],[80,207],[170,207],[80,270],[170,270]],
  'T':[[80,80],[170,80],[125,112],[80,143],[170,143],[80,207],[170,207],[125,238],[80,270],[170,270]]
};
// palettes façon cartes françaises : rouge, bleu, or, vert
const C={red:'#c41e2e',blue:'#21508f',gold:'#e0a91f',green:'#2e7a4a',ink:'#2a1a10',skin:'#f6d6b3',hair:'#6e4422',white:'#fff'};
function courtHalf(R,S){
  const si='SHDC'.indexOf(S),ri='KQJ'.indexOf(R),P=[C.red,C.blue,C.gold,C.green];
  const a=P[(ri+si)%4],b=P[(ri+si+1)%4],L=C.ink;
  let h=`<rect x="46" y="40" width="158" height="136" fill="url(#pDia)"/>`;
  // cape arrière (dame : cheveux longs)
  if(R==='Q')h+=`<path d="M98 104c-10-34 8-50 27-50s37 16 27 50c4 22 10 36 20 46l-20-2c-6-12-8-24-8-34-12 8-26 8-38 0 0 10-2 22-8 34l-20 2c10-10 16-24 20-46z" fill="${C.hair}" stroke="${L}" stroke-width="2"/>`;
  // robe bicolore
  h+=`<path d="M50 178c0-30 18-48 46-54h29v54z" fill="${a}" stroke="${L}" stroke-width="2.5"/>`;
  h+=`<path d="M200 178c0-30-18-48-46-54h-29v54z" fill="${b}" stroke="${L}" stroke-width="2.5"/>`;
  // motifs de la robe
  h+=`<g fill="none" stroke="url(#gGold)" stroke-width="3"><path d="M60 170c10-8 20-8 30 0M160 170c10-8 20-8 30 0"/><path d="M68 152c8-6 16-6 24 0M158 152c8-6 16-6 24 0"/></g>`;
  h+=`<g fill="url(#gGold)" stroke="${L}" stroke-width="1"><circle cx="76" cy="162" r="4"/><circle cx="174" cy="162" r="4"/><circle cx="96" cy="144" r="3.5"/><circle cx="154" cy="144" r="3.5"/></g>`;
  // col d'hermine
  h+=`<path d="M92 126c10 16 56 16 66 0l-4 14c-12 14-46 14-58 0z" fill="#fff" stroke="${L}" stroke-width="2"/><g fill="${L}"><path d="M108 136l2 5 2-5zM124 139l2 5 2-5zM140 136l2 5 2-5z"/></g>`;
  // bande dorée centrale
  h+=`<path d="M117 150h16v28h-16z" fill="url(#gGold)" stroke="${L}" stroke-width="1.5"/>`;
  // visage
  h+=`<rect x="116" y="110" width="18" height="18" fill="${C.skin}" stroke="${L}" stroke-width="1.5"/>`;
  h+=`<ellipse cx="125" cy="96" rx="20" ry="23" fill="${C.skin}" stroke="${L}" stroke-width="2.5"/>`;
  h+=`<g fill="${L}"><ellipse cx="117.5" cy="94" rx="2.3" ry="2.8"/><ellipse cx="132.5" cy="94" rx="2.3" ry="2.8"/></g><path d="M114 88q4-3 7 0M129 88q4-3 7 0" stroke="${L}" stroke-width="1.6" fill="none"/>`;
  h+=`<path d="M125 96v7h-3" stroke="${L}" stroke-width="1.4" fill="none"/><path d="M119 109q6 4 12 0" stroke="#a33" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  h+=`<g fill="#f0a3a0" opacity=".55"><circle cx="112" cy="103" r="4"/><circle cx="138" cy="103" r="4"/></g>`;
  if(R==='K'){
    h+=`<path d="M104 100c0 30 42 30 42 0-2 8-8 12-12 12h-18c-4 0-10-4-12-12z" fill="${C.hair}" stroke="${L}" stroke-width="2"/><path d="M116 108q9-4 18 0" stroke="${L}" stroke-width="1.5" fill="none"/>`;
    h+=`<path d="M101 80l2-26 11 12 11-20 11 20 11-12 2 26z" fill="url(#gGold)" stroke="${L}" stroke-width="2.5"/><rect x="101" y="76" width="48" height="8" rx="2" fill="url(#gGold)" stroke="${L}" stroke-width="2"/>`;
    h+=`<g stroke="${L}" stroke-width="1.2"><circle cx="125" cy="66" r="4.5" fill="${b}"/><circle cx="111" cy="72" r="3" fill="${a}"/><circle cx="139" cy="72" r="3" fill="${a}"/></g>`;
    h+=`<path d="M170 178l8-92" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M170 178l8-92" stroke="url(#gGold)" stroke-width="4.5" stroke-linecap="round"/><path d="M178 70l8 10-8 10-8-10z" fill="${b}" stroke="${L}" stroke-width="2"/>`;
    h+=`<ellipse cx="166" cy="150" rx="9" ry="7" fill="${C.skin}" stroke="${L}" stroke-width="2"/>`;
  }else if(R==='Q'){
    h+=`<path d="M105 96c0-24 40-24 40 0-6-12-34-12-40 0z" fill="${C.hair}" stroke="${L}" stroke-width="1.5"/>`;
    h+=`<path d="M106 76l6-14 7 9 6-15 6 15 7-9 6 14z" fill="url(#gGold)" stroke="${L}" stroke-width="2"/><circle cx="125" cy="64" r="3.5" fill="${a}" stroke="${L}"/>`;
    h+=`<g fill="url(#gGold)" stroke="${L}" stroke-width="1"><circle cx="104" cy="106" r="3"/><circle cx="146" cy="106" r="3"/></g>`;
    h+=`<path d="M82 176c0-14 2-26 4-34" stroke="${C.green}" stroke-width="4" fill="none"/><path d="M86 150c-8-2-12 2-14 8 8 2 12-2 14-8z" fill="${C.green}"/>`;
    h+=`<g stroke="${L}" stroke-width="1.5"><circle cx="86" cy="132" r="8" fill="${b}"/><circle cx="77" cy="139" r="7" fill="${b}"/><circle cx="95" cy="139" r="7" fill="${b}"/><circle cx="86" cy="137" r="4.5" fill="url(#gGold)"/></g>`;
    h+=`<ellipse cx="92" cy="156" rx="9" ry="7" fill="${C.skin}" stroke="${L}" stroke-width="2"/>`;
  }else{
    h+=`<path d="M103 92c0-10 4-14 8-14v28c-6-2-8-6-8-14zM147 92c0-10-4-14-8-14v28c6-2 8-6 8-14z" fill="${C.hair}" stroke="${L}" stroke-width="1.5"/>`;
    h+=`<path d="M98 84c0-30 56-32 56-4l8 6-70 2z" fill="${b}" stroke="${L}" stroke-width="2.5"/><path d="M100 82h54" stroke="url(#gGold)" stroke-width="4"/>`;
    h+=`<path d="M150 74c16-20 28-28 40-32-8 16-18 28-36 40z" fill="#fff" stroke="${L}" stroke-width="2"/><path d="M156 74c10-10 20-18 30-26" stroke="${L}" stroke-width="1.2" fill="none"/>`;
    h+=`<path d="M70 178l10-124" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M70 178l10-124" stroke="#8a5a2b" stroke-width="4.5" stroke-linecap="round"/>`;
    h+=`<path d="M80 50l-18 12 18 8 14-8z" fill="#c9d1da" stroke="${L}" stroke-width="2"/><path d="M80 40v12" stroke="${L}" stroke-width="3"/>`;
    h+=`<ellipse cx="80" cy="150" rx="9" ry="7" fill="${C.skin}" stroke="${L}" stroke-width="2"/>`;
  }
  h+=`<g fill="${GRAD[S]}" stroke="${L}" stroke-width="0">${pip(64,60,26,S)}</g>`;
  return h;
}
const FACE_CACHE={};
function faceSVG(c){
  if(FACE_CACHE[c])return FACE_CACHE[c];
  const R=c[0],S=c[1],col=INK[S],g=GRAD[S],lab=RLAB[R];
  let b=`<svg viewBox="0 0 250 350" class="fsvg" aria-hidden="true"><rect x="1.5" y="1.5" width="247" height="347" rx="20" fill="url(#gCard)" stroke="#bfb6a2" stroke-width="3"/>`;
  const corner=`<text x="27" y="53" font-size="${lab.length>1?42:50}" font-family="'Bree Serif',Georgia,serif" text-anchor="middle" fill="${col}" ${lab.length>1?'textLength="44" lengthAdjust="spacingAndGlyphs"':''}>${lab}</text><g fill="${g}">${pip(27,80,30,S)}</g>`;
  b+=corner+`<g transform="rotate(180 125 175)">${corner}</g>`;
  if(R==='A'){
    b+=`<circle cx="125" cy="175" r="72" fill="none" stroke="${col}" stroke-width="2" opacity=".25"/><circle cx="125" cy="175" r="64" fill="none" stroke="${col}" stroke-width="1" stroke-dasharray="3 5" opacity=".35"/>`;
    b+=`<g fill="${g}">${pip(125,175,104,S)}</g>`;
  }else if(PIPS[R])b+=`<g fill="${g}">${PIPS[R].map(([x,y])=>pip(x,y,52,S,y>175)).join('')}</g>`;
  else{
    const half=courtHalf(R,S);
    b+=`<g clip-path="url(#cfr)">${half}<g transform="rotate(180 125 175)">${half}</g></g>`;
    b+=`<rect x="46" y="40" width="158" height="270" rx="10" fill="none" stroke="${C.ink}" stroke-width="3"/><rect x="50" y="44" width="150" height="262" rx="8" fill="none" stroke="${col}" stroke-width="1.5" opacity=".6"/>`;
    b+=`<path d="M46 175h158" stroke="${C.ink}" stroke-width="2"/>`;
  }
  return FACE_CACHE[c]=b+'</svg>';
}
