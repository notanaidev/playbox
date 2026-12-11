{
const $=s=>document.querySelector(s),G=PB.G,ids=['chess','checkers','connect4','ttt','solitaire','sudoku','memory','wordsearch','crossword'].filter(id=>G[id]);
const INFO={chess:['#4493f8','1–2 players'],checkers:['#f85149','1–2 players'],connect4:['#f778ba','1–2 players'],ttt:['#a371f7','1–2 players'],solitaire:['#3fb950','1 player'],
 sudoku:['#e3b341','1 player'],memory:['#39c5cf','1 player'],wordsearch:['#f0883e','1 player'],crossword:['#d2a8ff','1 player']};
const NEW=new Set(['checkers','wordsearch','crossword']);
let cat='All',cur=null;const cats=['All','Board','Cards','Puzzle','Words'];
const best=id=>+PB.store.get(id,0)||0,col=id=>(INFO[id]||['#4493f8'])[0];
const esc=t=>t.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const recent=()=>{const r=PB.store.get('recent',[]);return Array.isArray(r)?r.filter(id=>G[id]):[]};
const art=id=>`<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${G[id].art}</svg>`;

function draw(){const q=$('#q').value.trim().toLowerCase(),rc=recent();
 $('#cats').innerHTML=cats.map(c=>`<button class="chip" data-cat="${c}" aria-pressed="${c==cat}">${c}</button>`).join('');
 const list=ids.filter(id=>(cat=='All'||G[id].cat==cat)&&(G[id].name+' '+G[id].blurb+' '+G[id].cat).toLowerCase().includes(q));
 $('#secT').textContent=q?'Search results':cat=='All'?'All games':cat+' games';$('#count').textContent=`${list.length} game${list.length==1?'':'s'}`;
 $('#grid').innerHTML=list.map(id=>{const b=best(id);
  return `<button class="tile" data-go="${id}" style="--c:${col(id)}" aria-label="Play ${G[id].name}"><span class="art">${art(id)}<span class="pl"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.5l9 5.5-9 5.5z" fill="currentColor"/></svg></span></span>
  <h3>${G[id].name}${NEW.has(id)?'<span class="new">NEW</span>':''}</h3><p>${G[id].blurb}</p>
  <span class="meta"><span class="cat">${G[id].cat}</span><span>${INFO[id][1]}</span>${b?`<span class="bst">Best ${b}</span>`:''}</span></button>`}).join('')
  ||`<p class="empty">No game called “${esc(q)}” yet. Try chess, cards or words.</p>`;
 $('#recentWrap').hidden=!rc.length||!!q||cat!='All';
 $('#recent').innerHTML=rc.map(id=>`<button class="rc" data-go="${id}" style="--c:${col(id)}">${art(id)}${G[id].name}</button>`).join('')}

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
  $('#view').style.setProperty('--c',col(id));$('#vt').textContent=G[id].name;$('#vcat').textContent=G[id].cat;$('#vthumb').innerHTML=art(id);
  $('#help').textContent=G[id].help;document.title=G[id].name+' · Playbox';PB.run(id);scrollTo(0,0)}
 else{PB.stop();cur=null;$('#view').hidden=true;$('#home').hidden=false;document.title='Playbox';draw()}};
addEventListener('hashchange',route);route();
}
