(()=>{
const FLAG='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3v14" stroke="#11152e" stroke-width="2" stroke-linecap="round"/><path d="M7 3.5l8 3.2-8 3.3z" fill="#ff3d6e"/><path d="M3.5 17h6" stroke="#11152e" stroke-width="2" stroke-linecap="round"/></svg>';
const MINE='<svg viewBox="0 0 20 20" aria-hidden="true"><g stroke="#11152e" stroke-width="2" stroke-linecap="round"><path d="M10 2v16M2 10h16M4.3 4.3l11.4 11.4M15.7 4.3L4.3 15.7"/></g><circle cx="10" cy="10" r="5.2" fill="#11152e"/><circle cx="8.2" cy="8.2" r="1.5" fill="#fff"/></svg>';
PB.css(`.msw{display:grid;gap:10px;justify-items:center;max-width:94vw}
.mbar{display:flex;gap:14px;align-items:center;flex-wrap:wrap;justify-content:center;font-weight:800;color:var(--mut)}.mbar b{font:600 22px Fredoka,sans-serif;color:var(--ink)}
.mscroll{max-width:94vw;overflow:auto;padding:4px}
.mines{display:grid;gap:3px;background:#1b2470;padding:8px;border-radius:14px;box-shadow:0 6px 0 #121856}
.mines.shake{animation:mshake .45s}@keyframes mshake{20%{transform:translate(-8px,3px)}40%{transform:translate(7px,-4px)}60%{transform:translate(-5px,2px)}80%{transform:translate(3px,-1px)}}
.mines button{width:var(--s);height:var(--s);border:0;border-radius:5px;padding:0;background:#5b77ff;box-shadow:inset 0 3px 0 rgba(255,255,255,.3),inset 0 -3px 0 rgba(0,0,0,.25);display:grid;place-items:center;font:700 calc(var(--s)*.55) Fredoka,sans-serif;touch-action:manipulation}
.mines button:hover{background:#6f88ff}
.mines .r{background:#e9edff;box-shadow:inset 0 0 0 1px #d3daf7;animation:mrev .22s ease-out backwards}.mines .r:hover{background:#e9edff}
@keyframes mrev{from{transform:scale(.6);opacity:.3}}
.mines .x{background:#ff3d6e;box-shadow:none;animation:mrev .3s ease-out backwards}.mines .bad{background:#ffd23f}
.mines svg{width:72%;height:72%;pointer-events:none}
.n1{color:#2e5bff}.n2{color:#169650}.n3{color:#e11d48}.n4{color:#6d28d9}.n5{color:#b45309}.n6{color:#0e7490}.n7{color:#111}.n8{color:#666}`);
const LV=[['Easy',9,9,10,40],['Medium',16,16,40,30],['Hard',30,16,99,28]];
PB.G.mines={name:'Mines',cat:'Puzzle',blurb:'Clear the field without setting off a mine.',
help:'Click to dig, right-click (or long-press) to flag. Click a number whose mines are all flagged to clear around it. The first click is always safe.',
art:`<rect width="160" height="100" fill="#1b2470"/>${[...Array(24)].map((_,i)=>{const x=26+(i%6)*18.5,y=8+(i/6|0)*21.5,r=[0,1,2,6,7,8,12,13,18].includes(i),nm={2:1,8:2,13:1,18:1}[i];return `<rect x="${x}" y="${y}" width="16" height="19" rx="3" fill="${r?'#e9edff':'#5b77ff'}"/>`+(r?'':`<rect x="${x}" y="${y}" width="16" height="3" rx="1.5" fill="#fff" opacity=".3"/>`)+(nm?`<text x="${x+8}" y="${y+14}" fill="${nm==2?'#169650':'#2e5bff'}" font-family="Fredoka,sans-serif" font-weight="700" font-size="11" text-anchor="middle">${nm}</text>`:'')+(i==15?`<g transform="translate(${x+1},${y+2}) scale(.7)">${FLAG.replace(/<\/?svg[^>]*>/g,'')}</g>`:'')}).join('')}`,
start(h){
 const li=+h.store.get('mines-lv',0),[,C,R,M,sz]=LV[li],NN=C*R;
 let m=[],r=new Uint8Array(NN),f=new Uint8Array(NN),first=1,dead=0,left=NN-M,fm=0,t0=0,secs=0,lp=null,skip=0;
 const w=document.createElement('div');w.className='msw';
 w.innerHTML=`<div class="row" style="margin:0">${LV.map((l,i)=>`<button class="chip" data-l="${i}" aria-pressed="${i==li}">${l[0]}</button>`).join('')}</div>
 <div class="mbar"><span>Mines <b>${M}</b></span><span>Time <b>0</b></span><button class="chip" aria-pressed="false">Flag mode</button></div>
 <div class="mscroll"><div class="mines" style="grid-template-columns:repeat(${C},auto);--s:min(${sz}px,${(86/Math.min(C,16)).toFixed(2)}vw)">${'<button></button>'.repeat(NN)}</div></div>`;
 h.stage.append(w);
 const b=w.querySelector('.mines'),cells=[...b.children],[mEl,tEl]=w.querySelectorAll('.mbar b'),tg=w.querySelector('.mbar .chip');
 cells.forEach((c,i)=>{c.dataset.i=i;c.setAttribute('aria-label',`Row ${(i/C|0)+1} column ${i%C+1}, hidden`)});
 const nb=i=>{const o=[],y=i/C|0,x=i%C;for(let a=-1;a<2;a++)for(let e=-1;e<2;e++){const yy=y+a,xx=x+e;if((a||e)&&yy>=0&&xx>=0&&yy<R&&xx<C)o.push(yy*C+xx)}return o};
 const cnt=i=>nb(i).filter(j=>m[j]).length;
 const lay=s=>{const safe=new Set([s,...nb(s)]);m=new Uint8Array(NN);for(let k=0;k<M;){const i=Math.random()*NN|0;if(!m[i]&&!safe.has(i)){m[i]=1;k++}}};
 const paint=(i,delay=0)=>{const c=cells[i];if(r[i]){const n=m[i]?0:cnt(i);c.className=m[i]?'x':'r n'+n;c.style.animationDelay=delay+'ms';c.innerHTML=m[i]?MINE:n||'';c.setAttribute('aria-label',m[i]?'mine':n?n+' mines around':'empty')}
  else{c.className='';c.innerHTML=f[i]?FLAG:'';c.setAttribute('aria-label',f[i]?'flagged':'hidden')}};
 const flagsLeft=()=>{mEl.textContent=M-f.reduce((s,v)=>s+v,0)};
 const dig=i=>{const q=[[i,0]];let k=0;while(q.length){const[j,dd]=q.shift();if(r[j]||f[j])continue;r[j]=1;left--;paint(j,Math.min(dd*28,500));k++;if(!cnt(j))for(const x of nb(j))if(!r[x])q.push([x,dd+1])}return k};
 const flag=i=>{if(r[i]||dead)return;f[i]^=1;paint(i);flagsLeft();h.sfx.tap();navigator.vibrate?.(12)};
 const lose=i=>{dead=1;h.sfx.boom();b.classList.add('shake');r[i]=1;paint(i);let k=0;
  m.forEach((v,j)=>{if(v&&!f[j]&&j!=i){r[j]=1;paint(j,80+k++*35)}else if(!v&&f[j])cells[j].classList.add('bad')});
  h.after(1300,()=>h.over('Boom!',false,`You cleared ${NN-M-left} of ${NN-M} safe squares`))};
 const win=()=>{dead=1;m.forEach((v,j)=>{if(v&&!f[j]){f[j]=1;paint(j)}});flagsLeft();const sc=Math.max(10,M*20-secs);h.score(sc);
  h.after(500,()=>h.over('Field cleared!',true,`${LV[li][0]} in ${secs} seconds · Score ${sc}`))};
 const open=i=>{if(dead)return;if(fm&&!r[i])return flag(i);
  if(r[i]){const n=cnt(i),around=nb(i);if(n&&around.filter(j=>f[j]).length==n){const hit=around.find(j=>!f[j]&&!r[j]&&m[j]);if(hit!=null)return lose(hit);let k=0;for(const j of around)if(!r[j]&&!f[j])k+=dig(j);if(k)h.sfx.step()}}
  else{if(f[i])return;if(first){lay(i);first=0;t0=performance.now()}if(m[i])return lose(i);const k=dig(i);k>8?h.sfx.slide():h.sfx.step()}
  if(!left)win()};
 h.on(b,'click',e=>{const c=e.target.closest('[data-i]');if(!c)return;if(skip){skip=0;return}open(+c.dataset.i)});
 h.on(b,'contextmenu',e=>{const c=e.target.closest('[data-i]');if(c){e.preventDefault();flag(+c.dataset.i)}});
 h.on(b,'pointerdown',e=>{if(e.pointerType=='mouse')return;const c=e.target.closest('[data-i]');if(!c)return;lp=setTimeout(()=>{skip=1;flag(+c.dataset.i)},380)});
 for(const ev of['pointerup','pointerleave','pointercancel'])h.on(b,ev,()=>clearTimeout(lp));
 h.on(tg,'click',()=>{fm^=1;tg.setAttribute('aria-pressed',!!fm)});
 h.on(w,'click',e=>{const l=e.target.closest('[data-l]');if(l){h.store.set('mines-lv',+l.dataset.l);PB.run('mines')}});
 h.loop(()=>{if(t0&&!dead){secs=(performance.now()-t0)/1000|0;tEl.textContent=secs}});
 h.on(window,'hashchange',()=>clearTimeout(lp));
}};
})();
