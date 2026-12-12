// ===== Moteur de règles =====
const SUITS=['S','H','D','C'];
const SYM={S:'♠',H:'♥',D:'♦',C:'♣'};
const SNAME={S:'Pique',H:'Cœur',D:'Carreau',C:'Trèfle',TA:'Tout-atout',SA:'Sans-atout'};
const RANKS=['7','8','9','T','J','Q','K','A'];
const RLAB={'7':'7','8':'8','9':'9',T:'10',J:'V',Q:'D',K:'R',A:'A'};
const RNAME={'7':'sept','8':'huit','9':'neuf',T:'dix',J:'valet',Q:'dame',K:'roi',A:'as'};
const TR_ORD='78QKTA9J', NT_ORD='789JQKTA';
const TR_PTS={J:20,'9':14,A:11,T:10,K:4,Q:3,'8':0,'7':0};
const NT_PTS={A:11,T:10,K:4,Q:3,J:2,'9':0,'8':0,'7':0};
const TA_PTS={J:14,'9':9,A:6,T:5,K:3,Q:1,'8':0,'7':0};
const SA_PTS={A:19,T:10,K:4,Q:3,J:2,'9':0,'8':0,'7':0};
const MODES={
  classic:{label:'Belote sans annonce',annonces:false,contree:false},
  annonces:{label:'Belote avec annonces',annonces:true,contree:false},
  contree:{label:'Contrée',annonces:false,contree:true},
  coinche:{label:'Coinche',annonces:true,contree:true}
};
const DECK=[];for(const su of SUITS)for(const rk of RANKS)DECK.push(rk+su);
const r=c=>c[0], s=c=>c[1];
const isRed=c=>s(c)==='H'||s(c)==='D';
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function strength(c,t){
  if(!t||t==='SA')return NT_ORD.indexOf(r(c));
  if(t==='TA'||s(c)===t)return TR_ORD.indexOf(r(c));
  return NT_ORD.indexOf(r(c));
}
function pts(c,t){if(t==='TA')return TA_PTS[r(c)];if(t==='SA')return SA_PTS[r(c)];return s(c)===t?TR_PTS[r(c)]:NT_PTS[r(c)]}
function beats(b,a,led,t){
  const one=t.length===1, tb=one&&s(b)===t, ta=one&&s(a)===t;
  if(tb&&!ta)return true; if(ta&&!tb)return false;
  if(tb&&ta)return strength(b,t)>strength(a,t);
  if(s(b)!==led)return false; if(s(a)!==led)return true;
  return strength(b,t)>strength(a,t);
}
function winnerIdx(trick,t){const led=s(trick[0].card);let b=0;for(let i=1;i<trick.length;i++)if(beats(trick[i].card,trick[b].card,led,t))b=i;return b}
function legal(hand,trick,t,seat,monter){
  if(!trick.length)return hand.slice();
  const led=s(trick[0].card), follow=hand.filter(c=>s(c)===led);
  if(t==='SA')return follow.length?follow:hand.slice();
  if(t==='TA'){
    if(!follow.length)return hand.slice(); if(!monter)return follow;
    const best=Math.max(...trick.filter(x=>s(x.card)===led).map(x=>strength(x.card,t)));
    const hi=follow.filter(c=>strength(c,t)>best);return hi.length?hi:follow;
  }
  const trumps=hand.filter(c=>s(c)===t);
  const tt=trick.filter(x=>s(x.card)===t).map(x=>strength(x.card,t));
  const bestT=tt.length?Math.max(...tt):-1;
  if(led===t){
    if(!trumps.length)return hand.slice(); if(!monter)return trumps;
    const hi=trumps.filter(c=>strength(c,t)>bestT);return hi.length?hi:trumps;
  }
  if(follow.length)return follow;
  if(!trumps.length)return hand.slice();
  const wi=winnerIdx(trick,t);
  if(trick[wi].seat===(seat+2)%4)return hand.slice(); // partenaire maître : pas d'obligation de couper
  const hi=trumps.filter(c=>strength(c,t)>bestT);
  if(hi.length)return hi;           // couper / surcouper
  return hand.slice();              // impossible de surcouper : libre
}
// ---- annonces ----
function findAnnonces(hand){
  const res=[];
  for(const su of SUITS){
    const idx=hand.filter(c=>s(c)===su).map(c=>RANKS.indexOf(r(c))).sort((a,b)=>a-b);
    if(!idx.length)continue;
    let run=[idx[0]];
    for(let i=1;i<=idx.length;i++){
      if(i<idx.length&&idx[i]===run[run.length-1]+1)run.push(idx[i]);
      else{
        if(run.length>=3)res.push({k:'seq',len:run.length,hi:run[run.length-1],suit:su,v:run.length>=5?100:run.length===4?50:20});
        if(i<idx.length)run=[idx[i]];
      }
    }
  }
  for(const rk of ['J','9','A','T','K','Q'])if(hand.filter(c=>r(c)===rk).length===4)res.push({k:'carre',rank:rk,v:rk==='J'?200:rk==='9'?150:100});
  return res;
}
function annLabel(a){
  if(a.k==='carre')return'carré de '+({J:'valets','9':'neufs',A:'as',T:'dix',K:'rois',Q:'dames'}[a.rank]);
  const n=a.len>=5?'cent':a.len===4?'cinquante':'tierce';
  return n+' '+({A:"à l'as",K:'au roi',Q:'à la dame',J:'au valet',T:'au dix','9':'au neuf','8':'au huit'}[RANKS[a.hi]])+' '+SYM[a.suit];
}
function annScore(a,t){return a.v*1000+(a.k==='carre'?500+'QKTA9J'.indexOf(a.rank)*10:a.hi*10+(a.suit===t?5:0))}
function annResult(st){
  const p=[0,0];if(!st.ann)return{team:-1,pts:p};
  const t=st.contract.suit, best=[-1,-1];
  st.ann.forEach((L,i)=>L.forEach(a=>{best[i%2]=Math.max(best[i%2],annScore(a,t))}));
  if(best[0]===best[1])return{team:-1,pts:p};
  const team=best[0]>best[1]?0:1;
  st.ann.forEach((L,i)=>{if(i%2===team)L.forEach(a=>p[team]+=a.v)});
  return{team,pts:p};
}
// ---- état ----
const seatName=(st,i)=>(st.seats[i]&&st.seats[i].name)||'Place libre';
const teamName=(st,tm)=>seatName(st,tm)+' & '+seatName(st,tm+2);
function bidLabel(b){return(b.value===250?'Capot':b.value)+' '+(b.suit.length===1?SYM[b.suit]:SNAME[b.suit])}
function log(st,m){st.log=(st.log||[]).concat([m]).slice(-16)}
function deal(st){
  const d=shuffle(DECK);
  st.dealer=((st.dealer??3)+1)%4; st.handNo=(st.handNo||0)+1; st.dealSeq=(st.dealSeq||0)+1;
  Object.assign(st,{hands:[[],[],[],[]],trick:[],lastTrick:null,tricks:[0,0],cpts:[0,0],contract:null,bids:[],belote:null,ann:null,annShown:false,played:[],trickNo:0,high:null,mult:1,passes:0,summary:null,turned:null,deck:[],bidRound:1});
  const first=(st.dealer+1)%4, n=MODES[st.mode].contree?8:5;
  for(let i=0;i<4;i++)st.hands[(first+i)%4]=d.splice(0,n);
  if(!MODES[st.mode].contree){st.turned=d.shift();st.deck=d}
  st.turn=first; st.phase='bid';
  log(st,'Donne n°'+st.handNo+' : '+seatName(st,st.dealer)+' distribue.');
}
function startGame(st){st.scores=[0,0];st.reserve=0;st.handNo=0;st.history=[];st.status='playing';st.winner=null;st.log=[];st.dealer=Math.floor(Math.random()*4);deal(st)}
function act(st,seat,a){
  if(st.status!=='playing'||seat!==st.turn)return false;
  if(st.phase==='bid')return MODES[st.mode].contree?bidContree(st,seat,a):bidClassic(st,seat,a);
  if(st.phase==='play'&&a.k==='play'){
    if(!legal(st.hands[seat],st.trick,st.contract.suit,seat,st.opts.monter).includes(a.card))return false;
    playCard(st,seat,a.card);return true;
  }
  return false;
}
function bidClassic(st,seat,a){
  const ts=s(st.turned);
  if(a.k==='take'){
    if(st.bidRound===1?a.suit!==ts:(a.suit===ts||!SUITS.includes(a.suit)))return false;
    st.bids.push({seat,k:'take',suit:a.suit});
    log(st,seatName(st,seat)+' prend à '+SNAME[a.suit]+' '+SYM[a.suit]+'.');
    st.hands[seat].push(st.turned,...st.deck.splice(0,2));
    for(let i=1;i<4;i++)st.hands[(seat+i)%4].push(...st.deck.splice(0,3));
    st.turned=null; st.contract={seat,team:seat%2,suit:a.suit,value:0,mult:1};
    beginPlay(st);return true;
  }
  if(a.k!=='pass')return false;
  st.bids.push({seat,k:'pass'});
  const n=st.bids.length;
  if(n===4)st.bidRound=2;
  if(n===8){log(st,'Personne ne prend : on redistribue.');deal(st);return true}
  st.turn=(seat+1)%4;return true;
}
function bidContree(st,seat,a){
  const hi=st.high;
  if(a.k==='bid'){
    const okV=(a.value>=80&&a.value<=160&&a.value%10===0)||a.value===250;
    const okS=SUITS.includes(a.suit)||(st.opts.tasa&&(a.suit==='TA'||a.suit==='SA'));
    if(!okV||!okS||st.mult>1||(hi&&a.value<=hi.value))return false;
    st.high={seat,value:a.value,suit:a.suit};st.passes=0;
    log(st,seatName(st,seat)+' : '+bidLabel(a)+'.');
  }else if(a.k==='contre'){
    if(!hi||st.mult!==1||hi.seat%2===seat%2)return false;
    st.mult=2;st.passes=0;log(st,seatName(st,seat)+' contre !');
  }else if(a.k==='surcontre'){
    if(!hi||st.mult!==2||hi.seat%2!==seat%2)return false;
    st.mult=4;st.bids.push({seat,k:'surcontre'});log(st,seatName(st,seat)+' surcontre !');
    endAuction(st);return true;
  }else if(a.k==='pass')st.passes++;
  else return false;
  st.bids.push(Object.assign({seat},a));
  if(!st.high&&st.passes>=4){log(st,'Tout le monde passe : on redistribue.');deal(st);return true}
  if(st.high&&st.passes>=3){endAuction(st);return true}
  st.turn=(seat+1)%4;return true;
}
function endAuction(st){
  const h=st.high;
  st.contract={seat:h.seat,team:h.seat%2,suit:h.suit,value:h.value,mult:st.mult};
  log(st,'Contrat : '+bidLabel(h)+' pour '+seatName(st,h.seat)+(st.mult===2?', contré':st.mult===4?', surcontré':'')+'.');
  beginPlay(st);
}
function beginPlay(st){
  const t=st.contract.suit;
  st.phase='play';st.turn=(st.dealer+1)%4;st.trick=[];st.trickNo=0;st.played=[];st.belote=null;
  if(t.length===1)for(let i=0;i<4;i++)if(st.hands[i].includes('K'+t)&&st.hands[i].includes('Q'+t))st.belote={seat:i,team:i%2,n:0};
  st.ann=MODES[st.mode].annonces?st.hands.map(findAnnonces):null;
}
function playCard(st,seat,c){
  const h=st.hands[seat];h.splice(h.indexOf(c),1);
  st.trick.push({seat,card:c});st.played.push(c);
  const t=st.contract.suit;
  if(st.belote&&st.belote.seat===seat&&s(c)===t&&(r(c)==='K'||r(c)==='Q')){st.belote.n++;log(st,seatName(st,seat)+' : '+(st.belote.n===1?'Belote !':'Rebelote !'))}
  if(st.trick.length===4){st.phase='collect';st.turn=-1}else st.turn=(seat+1)%4;
}
function collect(st){
  const t=st.contract.suit, w=st.trick[winnerIdx(st.trick,t)].seat, tm=w%2;
  st.cpts[tm]+=st.trick.reduce((a,x)=>a+pts(x.card,t),0);st.tricks[tm]++;st.trickNo++;
  st.lastTrick={cards:st.trick,winner:w};st.trick=[];
  if(st.trickNo===1&&st.ann){st.annShown=true;st.ann.forEach((L,i)=>{if(L.length)log(st,seatName(st,i)+' annonce '+L.map(annLabel).join(', ')+'.')})}
  if(st.trickNo===8){st.cpts[tm]+=10;endHand(st)}else{st.phase='play';st.turn=w}
}
function endHand(st){
  const c=st.contract, M=MODES[st.mode], att=c.team, def=1-att;
  const card=st.cpts.slice();let capot=-1;
  for(const tm of [0,1])if(st.tricks[tm]===8){capot=tm;card[tm]=250;card[1-tm]=0}
  const bel=[0,0];if(st.belote)bel[st.belote.team]=20;
  const A=annResult(st), annAll=A.pts[0]+A.pts[1], d=[0,0];let verdict;
  if(!M.contree){
    const tot=[card[0]+bel[0]+A.pts[0],card[1]+bel[1]+A.pts[1]];
    if(tot[att]>tot[def]){d[0]=tot[0];d[1]=tot[1];d[att]+=st.reserve||0;st.reserve=0;verdict='Contrat rempli'}
    else if(tot[att]<tot[def]){d[def]=card[0]+card[1]+annAll+bel[def]+(st.reserve||0);d[att]=bel[att];st.reserve=0;verdict='Dedans !'}
    else{d[def]=tot[def];st.reserve=(st.reserve||0)+tot[att];verdict='Litige : points du preneur en réserve'}
  }else{
    const V=c.value, m=c.mult, attP=card[att]+bel[att]+A.pts[att];
    const made=V===250?st.tricks[att]===8:attP>=Math.max(V,82);
    if(made){
      if(m===1){const ra=capot===att?250:Math.round(card[att]/10)*10;d[att]=ra+V+bel[att]+A.pts[att];d[def]=(capot===att?0:Math.max(0,160-ra))+bel[def]+A.pts[def]}
      else{d[att]=160+V*m+bel[att]+A.pts[att];d[def]=bel[def]}
      verdict='Contrat réussi';
    }else{d[def]=160+V*m+bel[def]+annAll;d[att]=bel[att];verdict='Contrat chuté'}
  }
  st.scores=[st.scores[0]+d[0],st.scores[1]+d[1]];
  st.summary={verdict,d,card,bel,ann:A.pts,annTeam:A.team,tricks:st.tricks.slice(),contract:c,capot};
  st.history=(st.history||[]).concat([{n:st.handNo,d}]).slice(-40);
  log(st,verdict+' : '+teamName(st,0)+' +'+d[0]+', '+teamName(st,1)+' +'+d[1]+'.');
  st.turn=-1;
  if((st.scores[0]>=st.target||st.scores[1]>=st.target)&&st.scores[0]!==st.scores[1]){
    st.phase='over';st.winner=st.scores[0]>st.scores[1]?0:1;log(st,'Partie gagnée par '+teamName(st,st.winner)+' !');
  }else st.phase='end';
}
// ---- robots ----
function evalSuit(h,su){
  let sc=0;const tr=h.filter(c=>s(c)===su);
  for(const c of tr)sc+={J:24,'9':17,A:11,T:9,K:6,Q:6,'8':5,'7':5}[r(c)];
  if(tr.some(c=>r(c)==='K')&&tr.some(c=>r(c)==='Q'))sc+=8;
  for(const c of h)if(s(c)!==su){if(r(c)==='A')sc+=11;else if(r(c)==='T'&&h.includes('A'+s(c)))sc+=5}
  return sc;
}
function botBid(st,seat){
  const h=st.hands[seat];
  if(!MODES[st.mode].contree){
    const tc=st.turned, cand=st.bidRound===1?[s(tc)]:SUITS.filter(x=>x!==s(tc));
    let best=null,bs=0;for(const su of cand){const sc=evalSuit(h.concat([tc]),su);if(sc>bs){bs=sc;best=su}}
    return bs>=(st.bidRound===1?50:56)?{k:'take',suit:best}:{k:'pass'};
  }
  const hi=st.high;if(st.mult>1)return{k:'pass'};
  const mine=st.bids.filter(b=>b.seat===seat&&b.k==='bid').length;
  if(hi&&hi.seat===(seat+2)%4){
    if(mine||hi.suit.length>1||hi.value>=150)return{k:'pass'};
    const sup=h.filter(c=>r(c)==='A'&&s(c)!==hi.suit).length*10+(h.includes('J'+hi.suit)?20:0)+(h.includes('9'+hi.suit)?10:0);
    return sup>=20?{k:'bid',value:Math.min(160,hi.value+Math.floor(sup/20)*10),suit:hi.suit}:{k:'pass'};
  }
  if(mine>=2)return{k:'pass'};
  let best=null,bs=0;for(const su of SUITS){const sc=evalSuit(h,su);if(sc>bs){bs=sc;best=su}}
  const val=bs>=100?120:bs>=90?110:bs>=80?100:bs>=70?90:bs>=60?80:0;
  if(!val||(hi&&val<=hi.value))return{k:'pass'};
  return{k:'bid',value:hi?hi.value+10:val,suit:best};
}
function botPlay(st,seat){
  const t=st.contract.suit,h=st.hands[seat],L=legal(h,st.trick,t,seat,st.opts.monter);
  if(L.length===1)return L[0];
  const trS=t.length===1?t:null, isT=c=>!!trS&&s(c)===trS;
  const unknown=DECK.filter(c=>!st.played.includes(c)&&!h.includes(c));
  const master=c=>!unknown.some(u=>s(u)===s(c)&&strength(u,t)>strength(c,t));
  const cost=c=>pts(c,t)+(isT(c)?25:0)+strength(c,t)*.1;
  const cheap=a=>a.slice().sort((x,y)=>cost(x)-cost(y))[0];
  const att=st.contract.team===seat%2;
  if(!st.trick.length){
    if(trS){const my=L.filter(isT), out=unknown.filter(isT).length;
      if(att&&my.length&&out>0){const top=my.slice().sort((a,b)=>strength(b,t)-strength(a,t))[0];if(master(top))return top;if(seat===st.contract.seat&&my.length>=3)return cheap(my)}}
    const ms=L.filter(c=>!isT(c)&&master(c)&&pts(c,t)>=10);if(ms.length)return ms[0];
    const nt=L.filter(c=>!isT(c));return cheap(nt.length?nt:L);
  }
  const wi=winnerIdx(st.trick,t), wc=st.trick[wi].card, pWin=st.trick[wi].seat===(seat+2)%4, last=st.trick.length===3;
  if(pWin){
    if(last||(master(wc)&&(isT(wc)||!trS||s(st.trick[0].card)===trS||unknown.filter(isT).length===0))){
      const pool=L.filter(c=>!isT(c)&&!master(c));
      if(pool.length){const g=pool.slice().sort((a,b)=>pts(b,t)-pts(a,t))[0];if(pts(g,t)>0)return g}
    }
    return cheap(L);
  }
  const win=L.filter(c=>{const tt=st.trick.concat([{seat,card:c}]);return winnerIdx(tt,t)===tt.length-1});
  if(win.length){
    if(last)return cheap(win);
    const m2=win.filter(master);if(m2.length)return cheap(m2);
    const tp=st.trick.reduce((a,x)=>a+pts(x.card,t),0);
    if(tp>=10||win.some(isT))return cheap(win);
  }
  return cheap(L);
}
function botAct(st){const seat=st.turn;if(st.phase==='bid')return act(st,seat,botBid(st,seat));if(st.phase==='play')return act(st,seat,{k:'play',card:botPlay(st,seat)});return false}
if(typeof module!=='undefined')module.exports={MODES,DECK,startGame,deal,act,collect,botAct,botBid,botPlay,legal,winnerIdx,pts,findAnnonces,annLabel};
