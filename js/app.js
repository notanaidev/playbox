{
const $=s=>document.querySelector(s),G=PB.G,ids=['chess','solitaire','connect4','sudoku','memory','ttt'].filter(id=>G[id]);
const BOX={chess:['#3d55c9','1–2 players'],solitaire:['#155c39','1 player'],connect4:['#c23a73','1–2 players'],sudoku:['#5b628a','1 player'],memory:['#1b3bd1','1 player'],ttt:['#d1336f','1–2 players']};
let cat='All',cur=null;const cats=['All','Board','Cards','Puzzle'];
const best=id=>+PB.store.get(id,0)||0;
const esc=t=>t.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);

function draw(){const q=$('#q').value.trim().toLowerCase(),last=PB.store.get('last','');
 $('#cats').innerHTML=cats.map(c=>`<button class="chip" data-cat="${c}" aria-pressed="${c==cat}">${c}</button>`).join('');
 const list=ids.filter(id=>(cat=='All'||G[id].cat==cat)&&(G[id].name+' '+G[id].blurb+' '+G[id].cat).toLowerCase().includes(q));
 $('#grid').innerHTML=list.map(id=>{const[edge,pl]=BOX[id]||['#1b3bd1',''],b=best(id);
  return `<div class="slot"><button class="box" data-go="${id}" style="--edge:${edge}" aria-label="Play ${G[id].name}">${id==last?'<span class="last">Last played</span>':''}<svg viewBox="0 0 160 100" aria-hidden="true">${G[id].art}</svg><span class="band">${G[id].name}<span class="go">Play</span></span></button>
  <div class="ledge"></div><div class="info"><p>${G[id].blurb}</p><div class="meta"><span>${pl}</span><span>${G[id].cat}</span>${b?`<span class="bst">Best ${b}</span>`:''}</div></div></div>`}).join('')
  ||`<p class="empty">No game called “${esc(q)}” yet. Try chess, cards or puzzle.</p>`}

// Hero: replay Morphy's Opera Game on a live board, then start again.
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

document.addEventListener('click',e=>{const go=e.target.closest('[data-go]'),c=e.target.closest('[data-cat]');if(go)location.hash=go.dataset.go;if(c){cat=c.dataset.cat;draw()}});
$('#q').addEventListener('input',draw);
$('#rand').onclick=()=>{location.hash=ids[Math.random()*ids.length|0]};
$('#back').onclick=()=>{location.hash=''};
$('#re').onclick=()=>cur&&PB.run(cur);
addEventListener('keydown',e=>{if(e.key=='Escape'&&cur&&!document.querySelector('.prom'))location.hash=''});
const route=()=>{const id=decodeURIComponent(location.hash.slice(1));
 if(G[id]){cur=id;PB.store.set('last',id);$('#view').hidden=false;document.body.style.overflow='hidden';$('#vt').textContent=G[id].name;$('#help').textContent=G[id].help;$('.how').open=false;PB.run(id);$('#view').scrollTop=0}
 else{PB.stop();cur=null;$('#view').hidden=true;document.body.style.overflow='';draw()}};
addEventListener('hashchange',route);route();
}
