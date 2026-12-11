PB.css(`.g48{position:relative;width:min(440px,92vw);aspect-ratio:1;background:#1b2470;border-radius:18px;box-shadow:0 8px 0 #121856}
.g48 .cell,.g48 .tile{position:absolute;left:3%;top:3%;width:21.25%;height:21.25%;border-radius:10px;transform:translate(calc(var(--x)*114.12%),calc(var(--y)*114.12%))}
.g48 .cell{background:rgba(255,255,255,.07)}
.g48 .tile{transition:transform .11s ease-out;z-index:2}.g48 .gone{z-index:1}
.g48 .tile b{display:grid;place-items:center;width:100%;height:100%;border-radius:10px;font:700 clamp(24px,8vw,44px) Fredoka,sans-serif;color:#fff;box-shadow:inset 0 -4px 0 rgba(0,0,0,.18)}
.g48 .new b{animation:t48in .2s ease-out .09s backwards}.g48 .pop b{animation:t48pop .22s ease-out}
@keyframes t48in{from{transform:scale(0)}}@keyframes t48pop{45%{transform:scale(1.2)}}
.g48 .d3 b{font-size:clamp(20px,6.5vw,36px)}.g48 .d4 b{font-size:clamp(16px,5.2vw,29px)}.g48 .d5 b{font-size:clamp(13px,4.2vw,23px)}
.v2 b{background:#e9edff;color:#11152e!important}.v4 b{background:#c9d3ff;color:#11152e!important}.v8 b{background:#ffb36b}.v16 b{background:#ff8f5a}.v32 b{background:#ff6b6b}.v64 b{background:#ff4f8b}
.v128 b,.v256 b,.v512 b{background:#ffd23f;color:#11152e!important;box-shadow:inset 0 -4px 0 rgba(0,0,0,.15),0 0 18px rgba(255,210,63,.45)}.v1024 b,.v2048 b{background:#2e5bff;box-shadow:inset 0 -4px 0 rgba(0,0,0,.2),0 0 24px rgba(46,91,255,.8)}.vbig b{background:#11152e}
.plus{position:absolute;right:8px;top:-6px;font:700 24px Fredoka,sans-serif;color:var(--pink);pointer-events:none;animation:plus .8s ease-out forwards;z-index:5}
@keyframes plus{to{transform:translateY(-40px);opacity:0}}
.toast{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);background:#ffd23f;color:#11152e;font:700 26px Fredoka,sans-serif;padding:10px 22px;border-radius:99px;z-index:6;animation:toast 2s ease forwards;white-space:nowrap}
@keyframes toast{0%{opacity:0;transform:translate(-50%,-30%) scale(.8)}12%,80%{opacity:1;transform:translate(-50%,-50%)}100%{opacity:0}}`);
PB.G['2048']={name:'2048',cat:'Puzzle',blurb:'Slide and merge tiles all the way to 2048.',help:'Arrow keys or WASD slide every tile at once; equal tiles merge. On touch, swipe. Undo takes back one move.',
art:`<rect width="160" height="100" fill="#1b2470"/>${[2,0,4,8,0,16,32,0,64,128,256,2,512,1024,2048,4].map((v,i)=>{const x=39.5+(i%4)*21,y=9.5+(i/4|0)*21,c={0:'#2a3490',2:'#e9edff',4:'#c9d3ff',8:'#ffb36b',16:'#ff8f5a',32:'#ff6b6b',64:'#ff4f8b',128:'#ffd23f',256:'#ffd23f',512:'#ffd23f'}[v]||'#2e5bff';return `<rect x="${x}" y="${y}" width="18" height="18" rx="3" fill="${c}"/>`+(v?`<text x="${x+9}" y="${y+12.5}" fill="${v<8||v>=128&&v<=512?'#11152e':'#fff'}" font-family="Fredoka,sans-serif" font-weight="700" font-size="${v>999?5.5:v>99?6.5:8}" text-anchor="middle">${v}</text>`:'')}).join('')}`,
start(h){
 const b=document.createElement('div');b.className='g48';b.innerHTML=[...Array(16)].map((_,i)=>`<div class="cell" style="--x:${i%4};--y:${i/4|0}"></div>`).join('');
 const row=document.createElement('div');row.className='row';row.innerHTML='<button class="chip">Undo</button>';h.stage.append(b,row);const undoBtn=row.firstChild;
 let grid=Array(16).fill(null),n=0,dead=0,won=0,busy=0,pend=null,saved=null;
 const pos=t=>{t.el.style.setProperty('--x',t.c);t.el.style.setProperty('--y',t.r)};
 const paint=t=>{t.el.className=`tile v${t.v>2048?'big':t.v} d${String(t.v).length}`;t.el.firstChild.textContent=t.v};
 const mk=(i,v,cls)=>{const t={v,r:i/4|0,c:i%4,el:document.createElement('div')};t.el.innerHTML='<b></b>';paint(t);if(cls)t.el.classList.add(cls);pos(t);b.append(t.el);grid[i]=t};
 const spawn=()=>{const e=[];grid.forEach((t,i)=>!t&&e.push(i));if(e.length)mk(e[Math.random()*e.length|0],Math.random()<.9?2:4,'new')};
 const L={left:[0,1,2,3].map(r=>[0,1,2,3].map(c=>r*4+c)),up:[0,1,2,3].map(c=>[0,1,2,3].map(r=>r*4+c))};
 L.right=L.left.map(l=>[...l].reverse());L.down=L.up.map(l=>[...l].reverse());
 const can=()=>grid.some((t,i)=>!t||(i%4<3&&grid[i+1]?.v==t.v)||(i<12&&grid[i+4]?.v==t.v));
 const snap=()=>({vals:grid.map(t=>t&&t.v),n});
 const restore=sv=>{b.querySelectorAll('.tile').forEach(e=>e.remove());grid=Array(16).fill(null);sv.vals.forEach((v,i)=>v&&mk(i,v));n=sv.n;h.score(n);dead=0};
 const move=k=>{if(dead||!L[k])return;if(busy){pend=k;return}
  const before=snap(),ng=Array(16).fill(null),gone=[],pop=[];let moved=0,gain=0,top=0;
  for(const l of L[k]){let slot=0,last=null;for(const i of l){const t=grid[i];if(!t)continue;
   if(last&&last.v==t.v&&!last.m){last.m=1;last.v*=2;gain+=last.v;top=Math.max(top,last.v);t.r=last.r;t.c=last.c;gone.push(t);pop.push(last);moved=1}
   else{const dst=l[slot++];if(dst!==i)moved=1;t.r=dst/4|0;t.c=dst%4;ng[dst]=t;last=t}}}
  if(!moved){h.sfx.wrong();return}
  saved=before;grid=ng;for(const t of[...grid.filter(Boolean),...gone]){t.el.classList.remove('new','pop');pos(t)}gone.forEach(t=>t.el.classList.add('gone'));
  busy=1;gain?h.sfx.merge(top):h.sfx.slide();
  h.after(115,()=>{gone.forEach(t=>t.el.remove());pop.forEach(t=>{t.m=0;paint(t);void t.el.offsetWidth;t.el.classList.add('pop')});spawn();busy=0;
   if(gain){n+=gain;h.score(n);const p=document.createElement('div');p.className='plus';p.textContent='+'+gain;b.append(p);h.after(800,()=>p.remove())}
   if(!won&&top>=2048){won=1;h.sfx.win();toast('2048! Keep going')}
   if(!can()){dead=1;h.after(500,()=>h.over('No more moves',false,`Biggest tile ${Math.max(...grid.map(t=>t.v))} · Score ${n}`))}
   else if(pend){const p=pend;pend=null;move(p)}})};
 const toast=t=>{const e=document.createElement('div');e.className='toast';e.textContent=t;b.append(e);h.after(2000,()=>e.remove())};
 h.on(undoBtn,'click',()=>{if(!saved||busy||h.ended)return;restore(saved);saved=null;h.sfx.tap()});
 spawn();spawn();h.keys(move);h.swipe(move,b);
}};
