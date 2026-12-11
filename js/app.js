{
const $=s=>document.querySelector(s),G=PB.G,ids=['chess','checkers','connect4','battleship','ttt','solitaire','blackjack','word','sudoku','memory','wordsearch','crossword'].filter(id=>G[id]);
const INFO={chess:'1–2 players',checkers:'1–2 players',connect4:'1–2 players',ttt:'1–2 players',solitaire:'1 player',sudoku:'1 player',memory:'1 player',wordsearch:'1 player',crossword:'1 player',blackjack:'1 player',battleship:'1 player',word:'1 player, new word daily'};
const NEW=new Set(['blackjack','battleship','word']);
// Flat, consistent icons: one colour field per game, one white glyph.
const T=(x,y,t,sz=17,f='#fff')=>`<text x="${x}" y="${y}" fill="${f}" font-family="Geist,sans-serif" font-weight="600" font-size="${sz}" text-anchor="middle">${t}</text>`;
const ICON={
 chess:['#3b5bdb',()=>`<g transform="translate(55.8 24.7) scale(1.1)"><path d="${PB.chessKit.path()}" fill="#fff"/></g>`],
 checkers:['#c2410c',`<circle cx="88" cy="56" r="21" fill="#fff" opacity=".35"/><circle cx="76" cy="47" r="21" fill="#fff"/><circle cx="76" cy="47" r="13" fill="none" stroke="#c2410c" stroke-width="2.5"/>`],
 connect4:['#be185d',[...Array(12)].map((_,i)=>{const x=50+(i%4)*20,y=30+(i/4|0)*20,on=[5,6,8,9,10,11,3].includes(i);return on?`<circle cx="${x}" cy="${y}" r="7.5" fill="#fff"/>`:`<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>`}).join('')],
 ttt:['#7c3aed',`<path d="M70 26v48M90 26v48M56 42h48M56 58h48" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/><path d="M57 29l9 9m0-9l-9 9M75 47l10 10m0-10L75 57" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><circle cx="98" cy="66" r="5.5" fill="none" stroke="#fff" stroke-width="3.2"/>`],
 solitaire:['#15803d',`<rect x="58" y="26" width="32" height="46" rx="4" fill="#fff" opacity=".45" transform="rotate(-9 74 49)"/><rect x="70" y="27" width="32" height="46" rx="4" fill="#fff" transform="rotate(6 86 50)"/><path d="M86 41l7.5 9-7.5 9-7.5-9z" fill="#15803d" transform="rotate(6 86 50)"/>`],
 sudoku:['#475569',`<rect x="56" y="26" width="48" height="48" rx="3" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M72 26v48M88 26v48M56 42h48M56 58h48" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>${T(64,40,'5',12)}${T(96,56,'3',12)}${T(80,72,'9',12)}${T(80,40,'1',12,'#ffffff80')}`],
 memory:['#0e7490',`<rect x="54" y="28" width="24" height="34" rx="4" fill="#fff"/><circle cx="66" cy="45" r="5" fill="#0e7490"/><rect x="83" y="38" width="24" height="34" rx="4" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M95 49l5 6-5 6-5-6z" fill="#fff" opacity=".6"/>`],
 wordsearch:['#a16207',`<rect x="44" y="37" width="72" height="26" rx="13" fill="none" stroke="#fff" stroke-width="2.5"/>${[...'WORD'].map((c,i)=>T(58+i*15,56,c,15)).join('')}${[...'XKQP'].map((c,i)=>T(58+i*15,30,c,11,'#ffffff70')).join('')}${[...'NTBS'].map((c,i)=>T(58+i*15,82,c,11,'#ffffff70')).join('')}`],
 blackjack:['#b91c1c',`<g transform="rotate(-9 70 50)"><rect x="52" y="24" width="34" height="48" rx="4" fill="#fff" opacity=".55"/></g><g transform="rotate(7 92 50)"><rect x="74" y="25" width="34" height="48" rx="4" fill="#fff"/></g>${T(91,57,'21',17,'#b91c1c')}`],
 battleship:['#1e3a8a',`${[...Array(16)].map((_,i)=>`<rect x="${51+(i%4)*15}" y="${21+(i/4|0)*15}" width="13" height="13" rx="2" fill="#fff" fill-opacity=".18"/>`).join('')}<rect x="51" y="51" width="43" height="13" rx="6.5" fill="#fff"/><circle cx="102" cy="27.5" r="4.5" fill="#ff5a5f"/><circle cx="72.5" cy="27.5" r="2.5" fill="#fff" opacity=".8"/>`],
 word:['#3a9a5b',`${[0,1,2,3,4].map(i=>`<rect x="${45+i*14.5}" y="43" width="12.5" height="12.5" rx="2" fill="${i==1?'#f2c14e':i==3?'#ffffff55':'#fff'}"/>`).join('')}${[0,1,2,3,4].map(i=>`<rect x="${45+i*14.5}" y="28" width="12.5" height="12.5" rx="2" fill="#ffffff40"/><rect x="${45+i*14.5}" y="58" width="12.5" height="12.5" rx="2" fill="none" stroke="#ffffff70"/>`).join('')}`],
 crossword:['#e6eaee',[...Array(16)].map((_,i)=>{const x=50+(i%4)*15,y=20+(i/4|0)*15,bl=[2,7,8,13].includes(i);return `<rect x="${x}" y="${y}" width="14" height="14" fill="${bl?'#0f1419':'#fff'}" stroke="#0f1419" stroke-width="1.2"/>`}).join('')+T(57,32,'C',10,'#0f1419')+T(72,32,'A',10,'#0f1419')+T(57,47,'U',10,'#0f1419')]};
let cat='All',cur=null;const cats=['All','Board','Cards','Puzzle','Words'];
const best=id=>+PB.store.get(id,0)||0;
const esc=t=>t.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const recent=()=>{const r=PB.store.get('recent',[]);return Array.isArray(r)?r.filter(id=>G[id]):[]};
const art=id=>{const[c,g]=ICON[id]||['#475569',''];return `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="100" fill="${c}"/><g transform="translate(80 50) scale(1.25) translate(-80 -50)">${typeof g=='function'?g():g}</g></svg>`};
const sq=id=>{const[c,g]=ICON[id]||['#475569',''];return `<svg viewBox="30 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="30" width="100" height="100" fill="${c}"/>${typeof g=='function'?g():g}</svg>`};

function draw(){const q=$('#q').value.trim().toLowerCase(),rc=recent();
 $('#cats').innerHTML=cats.map(c=>`<button data-cat="${c}" aria-pressed="${c==cat}">${c=='All'?'All games':c}</button>`).join('');
 const list=ids.filter(id=>(cat=='All'||G[id].cat==cat)&&(G[id].name+' '+G[id].blurb+' '+G[id].cat).toLowerCase().includes(q));
 $('#secT').textContent=q?'Search results':cat=='All'?'All games':cat+' games';$('#count').textContent=`${list.length} game${list.length==1?'':'s'}`;
 $('#grid').innerHTML=list.map(id=>{const b=best(id);
  return `<button class="tile" data-go="${id}" aria-label="Play ${G[id].name}"><span class="art">${art(id)}</span>
  <h3>${G[id].name}${NEW.has(id)?'<span class="new">New</span>':''}</h3><p>${G[id].blurb}</p>
  <span class="meta">${G[id].cat}, ${INFO[id]}${b?`, best <b>${b}</b>`:''}</span></button>`}).join('')
  ||`<p class="empty">No games match “${esc(q)}”. Try chess, cards or words.</p>`;
 $('#recentWrap').hidden=!rc.length||!!q||cat!='All';
 $('#recent').innerHTML=rc.map(id=>`<button class="rc" data-go="${id}">${art(id)}${G[id].name}</button>`).join('')}

// Featured board: replay Morphy's Opera Game, then start again.
{const K=PB.chessKit,el=$('.dboard');
 const OPERA='e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6 c1g5 b7b5 c3b5 c6b5 c4b5 b8d7 e1c1 a8d8 d1d7 d8d7 h1d1 e7e6 b5d7 f6d7 b3b8 d7b8 d1d8'.split(' ');
 const sq=a=>(8-+a[1])*8+'abcdefgh'.indexOf(a[0]);
 let s,i,last=null;
 const paint=m=>{el.innerHTML=s.b.map((p,q)=>`<span class="${((q>>3)+(q&7))%2?'d':'l'}${last&&(q==last.f||q==last.t)?' lm':''}">${p?K.pc(p):''}</span>`).join('');
  if(m){const go=(f,t)=>{const e=el.children[t].firstChild;if(e)e.animate([{transform:`translate(${((f&7)-(t&7))*113.6}%,${((f>>3)-(t>>3))*113.6}%)`},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.3,1)'})};
   go(m.f,m.t);if(m.cs)go(m.t>m.f?m.f+3:m.f-4,m.t>m.f?m.f+1:m.f-1)}};
 const find=u=>K.E.legal(s).find(x=>x.f==sq(u.slice(0,2))&&x.t==sq(u.slice(2,4)));
 const reset=()=>{s=K.E.start();i=0;last=null;paint()};
 const step=()=>{if(document.hidden||!$('#view').hidden)return setTimeout(step,1000);
  if(i>=OPERA.length)return setTimeout(()=>{reset();setTimeout(step,1400)},3200);
  const m=find(OPERA[i++]);if(!m){reset();return setTimeout(step,1400)}
  s=K.E.make(s,m);last=m;paint(m);setTimeout(step,i==OPERA.length?600:1250)};
 reset();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){for(const u of OPERA){const m=find(u);if(!m)break;s=K.E.make(s,m);last=m}paint()}
 else setTimeout(step,1200)}

document.addEventListener('click',e=>{const go=e.target.closest('[data-go]'),c=e.target.closest('[data-cat]');if(go)location.hash=go.dataset.go;if(c){cat=c.dataset.cat;if(cur)location.hash='';draw()}});
$('#q').addEventListener('input',()=>{if(cur)location.hash='';draw()});
$('#rand').onclick=()=>{location.hash=ids[Math.random()*ids.length|0]};
$('#back').onclick=()=>{location.hash=''};
$('#re').onclick=()=>cur&&PB.run(cur);
addEventListener('keydown',e=>{if(e.key=='Escape'&&cur&&!document.querySelector('.prom'))location.hash='';
 if(e.key=='/'&&!e.target.closest('input,textarea')){e.preventDefault();if(cur)location.hash='';setTimeout(()=>$('#q').focus(),0)}});
const route=()=>{const id=decodeURIComponent(location.hash.slice(1));
 if(G[id]){cur=id;PB.store.set('recent',[id,...recent().filter(x=>x!=id)].slice(0,6));$('#home').hidden=true;$('#view').hidden=false;
  $('#vt').textContent=G[id].name;$('#vcat').textContent=G[id].cat;$('#vthumb').innerHTML=sq(id);
  $('#help').textContent=G[id].help;document.title=G[id].name+' · Playbox';PB.run(id);scrollTo(0,0)}
 else{PB.stop();cur=null;$('#view').hidden=true;$('#home').hidden=false;document.title='Playbox';draw()}};
addEventListener('hashchange',route);route();
}
