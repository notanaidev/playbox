(()=>{
const SU=['♠︎','♥︎','♦︎','♣︎'],SN=['spades','hearts','diamonds','clubs'],RK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'],RN=['','ace','2','3','4','5','6','7','8','9','10','jack','queen','king'];
const red=s=>s==1||s==2;
PB.css(`.solw{display:grid;gap:10px;width:min(800px,96vw)}
.solbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.solbar span{font-weight:800;color:var(--mut);margin-right:6px}.solbar b{font:600 20px Fredoka,sans-serif;color:var(--ink)}
.solb{position:relative;width:100%;background:#1f7a4d radial-gradient(ellipse at 50% 0,#2a9a62,#1a6a42 70%);border-radius:18px;box-shadow:inset 0 0 0 3px rgba(0,0,0,.12),0 8px 0 #134e30;touch-action:none;overflow:hidden}
.solb .slot{position:absolute;border-radius:calc(var(--cw)*.09);border:2px dashed rgba(255,255,255,.3);display:grid;place-items:center;color:rgba(255,255,255,.35);font:600 calc(var(--cw)*.34) Fredoka,sans-serif}
.solb .card{position:absolute;left:0;top:0;width:var(--cw);height:calc(var(--cw)*1.4);border-radius:calc(var(--cw)*.09);transition:transform .22s cubic-bezier(.25,.8,.3,1);cursor:pointer;will-change:transform}
.solb .card.drag{transition:none;filter:drop-shadow(0 10px 8px rgba(0,0,0,.35))}
.solb .card .fa,.solb .card .ba{position:absolute;inset:0;border-radius:inherit;box-shadow:0 1px 2px rgba(0,0,0,.35)}
.solb .card .fa{background:#fff;color:#11152e;display:none;overflow:hidden}.solb .card.up .fa{display:block}.solb .card.up .ba{display:none}
.solb .card.red .fa{color:#e11d48}
.solb .card .ba{background:repeating-linear-gradient(45deg,#2e5bff 0 5px,#3d68ff 5px 10px);border:3px solid #fff}
.solb .card .tl{position:absolute;left:7%;top:4%;font:700 calc(var(--cw)*.24) Fredoka,sans-serif;line-height:.95;text-align:center}
.solb .card .tl i{display:block;font-style:normal;font-size:.8em}
.solb .card .md{position:absolute;right:8%;bottom:6%;font:600 calc(var(--cw)*.5) Fredoka,sans-serif;line-height:1}
.solb .card .fc{position:absolute;right:8%;bottom:5%;width:52%;height:58%;border-radius:8%;background:currentColor;opacity:.12}
.solb .card .fc+.md{right:15%;bottom:12%;font-size:calc(var(--cw)*.42)}
.solb .card.shake{animation:sshk .3s}@keyframes sshk{25%{margin-left:-5px}75%{margin-left:5px}}
.solb .card.hl .fa{box-shadow:0 0 0 3px #ffd23f}`);
PB.G.solitaire={name:'Solitaire',cat:'Cards',blurb:'Classic Klondike: build the four suits from ace to king.',
help:'Drag cards, or tap one to send it to the best spot. Build down in alternating colours on the table and up by suit on the four piles at the top. Tap the deck to draw. When every card is face up the game finishes itself.',
art:`<rect width="160" height="100" fill="#1f7a4d"/>${[[18,22,-12,'A',0],[44,14,-4,'K',1],[72,12,4,'Q',3],[100,16,12,'J',2]].map(([x,y,r,k,s])=>`<g transform="rotate(${r} ${x+20} ${y+28})"><rect x="${x}" y="${y+2}" width="40" height="56" rx="4" fill="#0f4d2f"/><rect x="${x}" y="${y}" width="40" height="56" rx="4" fill="#fff"/><text x="${x+7}" y="${y+14}" font-family="Fredoka" font-weight="700" font-size="11" fill="${red(s)?'#e11d48':'#11152e'}">${k}</text><text x="${x+28}" y="${y+48}" font-family="Fredoka" font-size="20" text-anchor="middle" fill="${red(s)?'#e11d48':'#11152e'}">${SU[s]}</text></g>`).join('')}<rect x="122" y="56" width="30" height="40" rx="3" fill="#fff"/><rect x="124" y="58" width="26" height="36" rx="2" fill="#2e5bff"/>`,
start(h){
 const draw3=+h.store.get('sol-draw',1)==3;
 const w=document.createElement('div');w.className='solw';
 w.innerHTML=`<div class="solbar"><span>Moves <b>0</b></span><span>Time <b>0:00</b></span><span style="margin-left:auto"></span>
 <button class="chip" data-d="1" aria-pressed="${!draw3}">Draw 1</button><button class="chip" data-d="3" aria-pressed="${draw3}">Draw 3</button><button class="chip" data-a="undo">Undo</button></div><div class="solb"></div>`;
 h.stage.append(w);h.stage.style.width='min(800px,96vw)';
 const B=w.querySelector('.solb'),[mvEl,tEl]=w.querySelectorAll('.solbar b');
 const cards=[];for(let s=0;s<4;s++)for(let r=1;r<=13;r++){const el=document.createElement('div');el.className='card'+(red(s)?' red':'');
  const face=r>10?`<span class="fc"></span><span class="md">${RK[r]}</span>`:`<span class="md">${SU[s]}</span>`;
  el.innerHTML=`<span class="ba"></span><span class="fa"><span class="tl">${RK[r]}<i>${SU[s]}</i></span>${face}</span>`;el.setAttribute('aria-label',`${RN[r]} of ${SN[s]}`);
  const c={s,r,up:0,el,id:cards.length};el.dataset.id=c.id;cards.push(c)}
 for(let i=51;i>0;i--){const j=Math.random()*(i+1)|0;[cards[i],cards[j]]=[cards[j],cards[i]]}
 const P={stock:[],waste:[],f:[[],[],[],[]],t:[[],[],[],[],[],[],[]]};
 let k=0;for(let j=0;j<7;j++)for(let i=0;i<=j;i++){const c=cards[k++];c.up=i==j?1:0;P.t[j].push(c)}
 while(k<52)P.stock.push(cards[k++]);
 const slots=[];const mkSlot=t=>{const s=document.createElement('div');s.className='slot';s.textContent=t;B.append(s);slots.push(s);return s};
 const stockSlot=mkSlot('↻');for(let i=0;i<4;i++)mkSlot('A');for(let i=0;i<7;i++)mkSlot('');
 cards.forEach(c=>B.append(c.el));
 let L,moves=0,t0=0,secs=0,undo=[],drag=null,auto=0,won=0;
 const snap=()=>JSON.stringify({s:P.stock.map(c=>c.id),w:P.waste.map(c=>c.id),f:P.f.map(p=>p.map(c=>c.id)),t:P.t.map(p=>p.map(c=>[c.id,c.up])),moves,sc:h.value});
 const byId=id=>cards.find(c=>c.id==id);
 const restore=j=>{const o=JSON.parse(j);P.stock=o.s.map(byId);P.stock.forEach(c=>c.up=0);P.waste=o.w.map(byId);P.waste.forEach(c=>c.up=1);P.f=o.f.map(p=>p.map(byId));P.f.flat().forEach(c=>c.up=1);
  P.t=o.t.map(p=>p.map(([id,u])=>{const c=byId(id);c.up=u;return c}));moves=o.moves;h.score(o.sc);render()};
 const layout=()=>{const W=B.clientWidth,gap=Math.max(5,W*.014),cw=(W-gap*8)/7,ch=cw*1.4;return{W,gap,cw,ch,x:i=>gap+i*(cw+gap),ty:ch+gap*3}};
 function render(){L=layout();B.style.setProperty('--cw',L.cw+'px');const H=L.ty+L.ch*3.6;B.style.height=H+'px';
  const put=(el,x,y,z)=>{el.style.transform=`translate(${x}px,${y}px)`;el.style.zIndex=z};
  slots.forEach((s,i)=>{const x=i==0?L.x(0):i<5?L.x(i+2):L.x(i-5),y=i<5?L.gap:L.ty;Object.assign(s.style,{left:x+'px',top:y+'px',width:L.cw+'px',height:L.ch+'px'})});
  P.stock.forEach((c,i)=>{c.loc=['stock',0,i];put(c.el,L.x(0)-Math.min(i,6)*0,L.gap,10+i)});
  const nw=P.waste.length,show=draw3?3:1;P.waste.forEach((c,i)=>{c.loc=['waste',0,i];const fan=Math.max(0,i-(nw-show));put(c.el,L.x(1)+fan*L.cw*.24,L.gap,10+i)});
  P.f.forEach((p,k)=>p.forEach((c,i)=>{c.loc=['f',k,i];put(c.el,L.x(k+3),L.gap,10+i)}));
  P.t.forEach((p,j)=>{let dn=L.ch*.11,upo=L.ch*.27;const need=p.reduce((s,c,i)=>i==p.length-1?s:s+(c.up?upo:dn),0),room=H-L.ty-L.ch-L.gap;
   if(need>room){const nUp=p.filter((c,i)=>c.up&&i<p.length-1).length;if(nUp)upo=Math.max(L.ch*.14,(room-(p.length-1-nUp)*dn)/nUp)}
   let y=L.ty;p.forEach((c,i)=>{c.loc=['t',j,i];put(c.el,L.x(j),y,10+i);y+=c.up?upo:dn})});
  cards.forEach(c=>{c.el.classList.toggle('up',!!c.up);c.el.classList.remove('drag','hl')});mvEl.textContent=moves}
 const pile=(t,k)=>t=='stock'?P.stock:t=='waste'?P.waste:P[t][k];
 const top=p=>p[p.length-1];
 const canF=(c,k)=>{const t=top(P.f[k]);return t?t.s==c.s&&t.r==c.r-1:c.r==1};
 const canT=(c,j)=>{const t=top(P.t[j]);return t?t.up&&red(t.s)!=red(c.s)&&t.r==c.r+1:c.r==13};
 const start=()=>{if(!t0)t0=performance.now()};
 function move(cs,to,k){undo.push(snap());const src=pile(cs[0].loc[0],cs[0].loc[1]),from=cs[0].loc[0];src.splice(cs[0].loc[2]);pile(to,k).push(...cs);moves++;start();
  if(to=='f'){h.add(10);h.sfx.eat()}else{h.sfx.move();if(from=='waste')h.add(5);if(from=='f')h.add(-15)}
  if(from=='t'&&src.length&&!top(src).up){top(src).up=1;h.add(5);h.after(120,h.sfx.flip)}
  render();checkEnd()}
 function draw(){start();undo.push(snap());if(!P.stock.length){if(!P.waste.length){undo.pop();return}P.stock=P.waste.reverse();P.waste=[];P.stock.forEach(c=>c.up=0);h.sfx.slide()}
  else{for(let i=0;i<(draw3?3:1)&&P.stock.length;i++){const c=P.stock.pop();c.up=1;P.waste.push(c)}h.sfx.flip()}moves++;render()}
 function tapCard(c){const[t,k,i]=c.loc,p=pile(t,k),run=p.slice(i);
  if(run.length==1&&t!='f')for(let f=0;f<4;f++)if(canF(c,f))return move(run,'f',f);
  const order=[...Array(7).keys()].sort((a,b)=>(P.t[b].length?1:0)-(P.t[a].length?1:0));
  for(const j of order)if(!(t=='t'&&j==k)&&canT(c,j)&&!(c.r==13&&t=='t'&&i==0))return move(run,'t',j);
  c.el.classList.remove('shake');void c.el.offsetWidth;c.el.classList.add('shake');h.sfx.wrong()}
 function checkEnd(){if(P.f.every(p=>p.length==13)){if(won)return;won=1;const sc=h.value+Math.max(0,700-secs*2);h.score(sc);
   cards.forEach((c,i)=>h.after(i*40,()=>{if(h.calm)return;const dx=(Math.random()-.5)*900,dy=500+Math.random()*300;c.el.animate([{transform:c.el.style.transform},{transform:`translate(${dx}px,${dy}px) rotate(${(Math.random()-.5)*720}deg)`}],{duration:1400,easing:'cubic-bezier(.3,-.4,.7,1)',fill:'forwards'})}));
   h.after(2400,()=>h.over('You won!',true,`${moves} moves in ${tEl.textContent} · Score ${sc}`));return}
  if(!auto&&!P.stock.length&&!P.waste.length&&P.t.every(p=>p.every(c=>c.up))){auto=1;const step=()=>{let best=null;for(let j=0;j<7;j++){const c=top(P.t[j]);if(c)for(let f=0;f<4;f++)if(canF(c,f)&&(!best||c.r<best[0].r))best=[c,f]}
   if(best){move([best[0]],'f',best[1]);if(!won)h.after(110,step)}};h.after(300,step)}}
 const hit=(cx,cy)=>{for(let k=0;k<4;k++){const x=L.x(3+k);if(cx>x-L.gap&&cx<x+L.cw+L.gap&&cy<L.ty-L.gap)return['f',k]}
  for(let j=0;j<7;j++){const x=L.x(j);if(cx>x-L.gap/2&&cx<x+L.cw+L.gap/2&&cy>=L.ty-L.gap*2)return['t',j]}return null};
 h.on(B,'pointerdown',e=>{if(won||auto)return;const el=e.target.closest('.card'),r=B.getBoundingClientRect();
  if(!el){if(e.target==stockSlot)draw();return}const c=cards[cards.findIndex(x=>x.el==el)],[t,k,i]=c.loc;
  if(t=='stock'){draw();return}if(!c.up)return;const p=pile(t,k);if(t!='t'&&i!=p.length-1)return;
  const run=p.slice(i);drag={run,x:e.clientX,y:e.clientY,on:0,base:run.map(x=>{const m=/translate\(([-\d.]+)px, ?([-\d.]+)px\)/.exec(x.el.style.transform);return[+m[1],+m[2]]})};B.setPointerCapture(e.pointerId)});
 h.on(B,'pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.on&&Math.hypot(dx,dy)<6)return;drag.on=1;
  drag.run.forEach((c,i)=>{c.el.classList.add('drag');c.el.style.zIndex=1000+i;c.el.style.transform=`translate(${drag.base[i][0]+dx}px,${drag.base[i][1]+dy}px)`});
  const tg=hit(drag.base[0][0]+dx+L.cw/2,drag.base[0][1]+dy+L.ch*.3);cards.forEach(c=>c.el.classList.remove('hl'));if(tg){const tp=top(pile(...tg));if(tp)tp.el.classList.add('hl')}});
 const up=e=>{if(!drag)return;const d=drag;drag=null;if(!d.on)return tapCard(d.run[0]);const dx=e.clientX-d.x,dy=e.clientY-d.y,tg=hit(d.base[0][0]+dx+L.cw/2,d.base[0][1]+dy+L.ch*.3);
  if(tg){const[t,k]=tg,c=d.run[0];if(t=='f'&&d.run.length==1&&canF(c,k))return move(d.run,'f',k);if(t=='t'&&k!=c.loc[1]||t=='t'&&c.loc[0]!='t')if(canT(c,k))return move(d.run,'t',k)}
  render()};
 h.on(B,'pointerup',up);h.on(B,'pointercancel',up);
 h.on(w,'click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.d){h.store.set('sol-draw',+b.dataset.d);PB.run('solitaire')}
  else if(b.dataset.a=='undo'&&undo.length&&!won&&!auto){restore(undo.pop());h.sfx.tap()}});
 h.on(window,'resize',render);
 h.loop(()=>{if(t0&&!won){secs=(performance.now()-t0)/1000|0;tEl.textContent=`${secs/60|0}:${String(secs%60).padStart(2,'0')}`}});
 requestAnimationFrame(render);render();
}};
})();
