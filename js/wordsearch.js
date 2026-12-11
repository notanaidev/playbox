(()=>{
const TH={Animals:'TIGER ZEBRA OTTER EAGLE PANDA KOALA SHARK RABBIT TURTLE PARROT GIRAFFE DOLPHIN PENGUIN FALCON LIZARD MONKEY CAMEL HIPPO',
 Fruit:'APPLE MANGO LEMON PEACH GRAPE CHERRY BANANA ORANGE PAPAYA KIWI MELON PLUM LIME GUAVA APRICOT COCONUT PEAR FIG',
 Space:'COMET ORBIT PLANET GALAXY NEBULA ROCKET METEOR SATURN JUPITER MARS VENUS LUNAR ASTEROID COSMOS STAR SOLAR PLUTO ECLIPSE',
 Sports:'TENNIS SOCCER HOCKEY GOLF RUGBY BOXING KARATE CYCLING ROWING SKIING SURFING CRICKET POLO JUDO DIVING ARCHERY FENCING'};
const LV=[['Easy',10,8,[[0,1],[1,0]]],['Medium',12,10,[[0,1],[1,0],[1,1],[-1,1]]],['Hard',14,13,[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]]]];
const COLS=['#f0883e','#3fb950','#4493f8','#f778ba','#a371f7','#e3b341','#39c5cf','#ff7b72'];
PB.css(`.wsw{display:flex;gap:22px;flex-wrap:wrap;justify-content:center;align-items:flex-start;width:min(900px,94vw)}
.wsl{display:grid;gap:10px;justify-items:center}
.wsg{position:relative;display:grid;width:min(540px,94vw);aspect-ratio:1;background:#fff8ea;border-radius:14px;padding:8px;box-shadow:0 0 0 1px var(--line),0 10px 30px -12px rgba(0,0,0,.6);touch-action:none;user-select:none}
.wsg span{display:grid;place-items:center;font:600 clamp(14px,3.6vw,24px) var(--disp);color:#2b2118;position:relative;z-index:2;cursor:pointer}
.wsg svg{position:absolute;inset:8px;width:calc(100% - 16px);height:calc(100% - 16px);z-index:1;pointer-events:none}
.wsside{flex:1 1 220px;max-width:300px;display:grid;gap:12px}
.wsp{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px}
.wsp h4{margin:0 0 8px;font:600 13px var(--font);color:var(--mut)}
.wslist{list-style:none;margin:0;padding:0;columns:2;gap:12px}.wslist li{font:600 16px var(--disp);padding:2px 0;letter-spacing:.04em}
.wslist .got{text-decoration:line-through;text-decoration-thickness:3px;opacity:.45}
.wsstat{display:flex;gap:16px;font-weight:600;color:var(--mut)}.wsstat b{color:var(--ink);font:600 20px var(--disp)}
.wsopts{display:flex;gap:6px;flex-wrap:wrap}.wsopts .chip{min-height:32px;padding:3px 11px}`);
PB.G.wordsearch={name:'Word Search',cat:'Words',blurb:'Hunt down every hidden word in the letter grid.',
help:'Drag across letters to circle a word, or tap its first letter and then its last. Words run across and down on Easy, diagonally too on Medium, and in every direction, even backwards, on Hard. Pick a theme to change the word list.',
art:`<rect width="160" height="100" fill="#fff8ea"/>${[...'PLANETXKOMORBITQZCOMETAYGALAXYWSTARNEBULAUVENUS'].slice(0,48).map((ch,i)=>`<text x="${12+(i%8)*19}" y="${18+(i/8|0)*15}" font-family="Fredoka,sans-serif" font-weight="600" font-size="11" text-anchor="middle" fill="#2b2118">${ch}</text>`).join('')}<path d="M12 14H107" stroke="#f0883e" stroke-width="12" stroke-linecap="round" opacity=".45"/><path d="M12 59L69 74" stroke="#4493f8" stroke-width="12" stroke-linecap="round" opacity=".4"/><path d="M50 29H126" stroke="#3fb950" stroke-width="12" stroke-linecap="round" opacity=".45"/>`,
start(h){
 const li=+h.store.get('ws-lv',0),th=TH[h.store.get('ws-th','Animals')]?h.store.get('ws-th','Animals'):'Animals',[,N,count,dirs]=LV[li];
 const g=Array(N*N).fill(''),words=[];
 for(const w of TH[th].split(' ').filter(w=>w.length<=N).sort(()=>Math.random()-.5)){if(words.length>=count)break;
  for(let t=0;t<300;t++){const[dr,dc]=dirs[Math.random()*dirs.length|0],r=Math.random()*N|0,c=Math.random()*N|0,er=r+dr*(w.length-1),ec=c+dc*(w.length-1);
   if(er<0||er>=N||ec<0||ec>=N)continue;const cells=[...w].map((_,k)=>(r+dr*k)*N+c+dc*k);if(cells.some((q,k)=>g[q]&&g[q]!=w[k]))continue;
   cells.forEach((q,k)=>g[q]=w[k]);words.push({w,cells,found:0});break}}
 for(let i=0;i<g.length;i++)if(!g[i])g[i]='ABCDEFGHIJKLMNOPRSTUWY'[Math.random()*22|0];
 const w=document.createElement('div');w.className='wsw';
 w.innerHTML=`<div class="wsl"><div class="wsg" style="grid-template-columns:repeat(${N},1fr);grid-template-rows:repeat(${N},1fr)">${g.map((ch,i)=>`<span data-i="${i}">${ch}</span>`).join('')}<svg viewBox="0 0 ${N} ${N}" aria-hidden="true"><g class="hits"></g><line class="tmp" stroke="#4493f8" stroke-opacity=".35" stroke-width=".78" stroke-linecap="round" visibility="hidden"/></svg></div></div>
 <div class="wsside"><div class="wsp"><div class="wsstat"><span>Found <b>0/${words.length}</b></span><span>Time <b>0:00</b></span></div></div>
 <div class="wsp"><h4>Words to find</h4><ul class="wslist">${words.map((o,k)=>`<li data-k="${k}">${o.w}</li>`).join('')}</ul></div>
 <div class="wsp"><h4>Theme</h4><div class="wsopts">${Object.keys(TH).map(t=>`<button class="chip" data-t="${t}" aria-pressed="${t==th}">${t}</button>`).join('')}</div>
 <h4 style="margin-top:12px">Difficulty</h4><div class="wsopts">${LV.map((l,i)=>`<button class="chip" data-l="${i}" aria-pressed="${i==li}">${l[0]}</button>`).join('')}</div></div></div>`;
 h.stage.append(w);
 const G=w.querySelector('.wsg'),tmp=w.querySelector('.tmp'),hits=w.querySelector('.hits'),[fEl,tEl]=w.querySelectorAll('.wsstat b');
 let a=-1,bEnd=-1,pend=-1,t0=0,secs=0,found=0,moved=0;
 const rc=i=>[i/N|0,i%N],cellAt=e=>{const r=G.getBoundingClientRect(),x=(e.clientX-r.left-8)/(r.width-16)*N,y=(e.clientY-r.top-8)/(r.height-16)*N;return x<0||y<0||x>=N||y>=N?-1:(y|0)*N+(x|0)};
 const line=(i,j)=>{const[r1,c1]=rc(i),[r2,c2]=rc(j),dr=r2-r1,dc=c2-c1;if(dr&&dc&&Math.abs(dr)!=Math.abs(dc))return null;const n=Math.max(Math.abs(dr),Math.abs(dc));
  return[...Array(n+1)].map((_,k)=>(r1+Math.sign(dr)*k)*N+c1+Math.sign(dc)*k)};
 const draw=(el,i,j)=>{const[r1,c1]=rc(i),[r2,c2]=rc(j);el.setAttribute('x1',c1+.5);el.setAttribute('y1',r1+.5);el.setAttribute('x2',c2+.5);el.setAttribute('y2',r2+.5)};
 const show=(i,j)=>{if(i<0||!line(i,j)){tmp.setAttribute('visibility','hidden');return}draw(tmp,i,j);tmp.setAttribute('visibility','visible')};
 function check(i,j){const cells=line(i,j);show(-1);if(!cells||cells.length<2)return;const s=cells.join(),r=[...cells].reverse().join();
  const k=words.findIndex(o=>!o.found&&(o.cells.join()==s||o.cells.join()==r));
  if(k<0){h.sfx.wrong();return}const o=words[k];o.found=1;found++;if(!t0)t0=performance.now();
  const ln=document.createElementNS('http://www.w3.org/2000/svg','line');draw(ln,o.cells[0],o.cells[o.cells.length-1]);
  Object.entries({stroke:COLS[k%COLS.length],'stroke-opacity':'.5','stroke-width':'.8','stroke-linecap':'round'}).forEach(([x,v])=>ln.setAttribute(x,v));hits.append(ln);
  if(!h.calm)ln.animate([{strokeWidth:.3,opacity:0},{strokeWidth:.8,opacity:1}],{duration:220,easing:'ease-out'});
  w.querySelector(`[data-k="${k}"]`).classList.add('got');fEl.textContent=`${found}/${words.length}`;h.sfx.eat();h.score(found*10);
  if(found==words.length){const sc=Math.max(50,words.length*100-secs*2);h.score(sc);h.after(700,()=>h.over('All found!',true,`${words.length} words in ${tEl.textContent} · Score ${sc}`))}}
 h.on(G,'pointerdown',e=>{const i=cellAt(e);if(i<0)return;e.preventDefault();G.setPointerCapture(e.pointerId);a=i;bEnd=i;moved=0;if(!t0)t0=performance.now();show(i,i)});
 h.on(G,'pointermove',e=>{if(a<0)return;const i=cellAt(e);if(i<0||i==bEnd)return;if(line(a,i)){bEnd=i;moved=1;show(a,i)}});
 const up=()=>{if(a<0)return;const s=a,en=bEnd;a=-1;
  if(moved){pend=-1;check(s,en);return}
  if(pend>=0&&pend!=s){const p=pend;pend=-1;check(p,s)}else{pend=s;show(s,s);h.sfx.tap()}};
 h.on(G,'pointerup',up);h.on(G,'pointercancel',()=>{a=-1;show(-1)});
 h.on(w,'click',e=>{const t=e.target.closest('[data-t],[data-l]');if(!t)return;if(t.dataset.t)h.store.set('ws-th',t.dataset.t);else h.store.set('ws-lv',+t.dataset.l);PB.run('wordsearch')});
 h.loop(()=>{if(t0&&found<words.length){secs=(performance.now()-t0)/1000|0;tEl.textContent=`${secs/60|0}:${String(secs%60).padStart(2,'0')}`}});
}};
})();
