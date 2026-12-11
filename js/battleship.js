// Battleship: 10x10, five ships, you against the computer. Hard computer hunts on a checkerboard and
// follows up hits along a line; Easy fires at random. shortcut: ships are placed randomly (Shuffle), not by hand.
(()=>{
const N=10,FLEET=[['Carrier',5],['Battleship',4],['Cruiser',3],['Submarine',3],['Destroyer',2]],COLS='ABCDEFGHIJ';
const rnd=n=>Math.random()*n|0,name=q=>COLS[q%N]+(1+(q/N|0));
function fleet(){const g=Array(N*N).fill(-1),ships=[];
 FLEET.forEach(([nm,l],i)=>{for(;;){const v=Math.random()<.5,r=rnd(v?N-l+1:N),c=rnd(v?N:N-l+1),cells=[...Array(l)].map((_,k)=>(r+(v?k:0))*N+c+(v?0:k));
  if(cells.every(q=>g[q]<0)){cells.forEach(q=>g[q]=i);ships.push({nm,cells,hits:0});break}}});
 return{g,ships,shot:Array(N*N).fill(0)}} // shot: 0 open, 1 miss, 2 hit
const fire=(B,q)=>{if(B.shot[q])return null;const i=B.g[q];if(i<0){B.shot[q]=1;return{hit:false}}
 B.shot[q]=2;const s=B.ships[i];s.hits++;return{hit:true,sunk:s.hits==s.cells.length?s:null}};
const sunkAt=(B,q)=>{const i=B.g[q];return i>=0&&B.ships[i].hits==B.ships[i].cells.length};
const alive=B=>B.ships.some(s=>s.hits<s.cells.length);
function aiPick(B,hard){const open=[];for(let q=0;q<N*N;q++)if(!B.shot[q])open.push(q);
 if(!hard)return open[rnd(open.length)];
 const live=[];for(let q=0;q<N*N;q++)if(B.shot[q]==2&&!sunkAt(B,q))live.push(q);
 const nb=q=>[[q-N,0],[q+N,0],[q-1,1],[q+1,1]].filter(([t,horiz])=>t>=0&&t<N*N&&(!horiz||(t/N|0)==(q/N|0))&&!B.shot[t]);
 if(live.length){const ln=new Set(live),line=[],any=[];
  for(const q of live)for(const[t,horiz]of nb(q)){any.push(t);const back=2*q-t;if(ln.has(back)&&(!horiz||(back/N|0)==(q/N|0)))line.push(t)}
  const pool=line.length?line:any;if(pool.length)return pool[rnd(pool.length)]}
 const par=open.filter(q=>((q%N)+(q/N|0))%2==0);return(par.length?par:open)[rnd((par.length?par:open).length)]}
PB.css(`.bsw{display:grid;gap:12px;justify-items:center;width:min(820px,calc(100vw - 60px))}
.bsbar{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.bsmsg{font:600 17px var(--font);margin:0;min-height:1.3em;text-align:center}
.bsgs{display:flex;flex-wrap:wrap;gap:24px;justify-content:center;align-items:flex-start;width:100%}
.bss{display:grid;gap:8px;justify-items:center}.bss h4{margin:0;font:500 14px var(--font);color:var(--mut)}
.bsg{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));width:min(380px,calc(100vw - 60px));background:#0e2a47;border-radius:10px;padding:4px;gap:2px}
.bsg.mine{width:min(300px,calc(100vw - 90px))}.bsw.place .bsg.mine{width:min(380px,calc(100vw - 60px))}
.bsg span{display:grid;place-items:center;font:500 11px var(--font);color:#8fb4d9;aspect-ratio:1}
.bsg .c{all:unset;aspect-ratio:1;border-radius:3px;background:#174273;display:grid;place-items:center;position:relative}
.bsg button.c{cursor:crosshair}.bsg button.c:hover{background:#21558f}.bsg button.c:focus-visible{outline:2px solid #ffd23f;outline-offset:-2px}
.bsg .s{background:#93a4b8}.bsg .sk{background:#5b6573}
.bsg .m::after{content:'';width:26%;height:26%;border-radius:50%;background:#cfe0f2;opacity:.8}
.bsg .x::after{content:'';width:48%;height:48%;border-radius:50%;background:#ff5a5f;box-shadow:0 0 0 3px rgba(255,90,95,.35)}
.bsg .new{animation:bspop .35s ease-out}@keyframes bspop{from{transform:scale(1.6);filter:brightness(1.8)}}
.bsf{display:flex;flex-wrap:wrap;gap:4px 12px;justify-content:center;margin:0;padding:0;list-style:none;font-size:13px;color:var(--mut);max-width:380px}
.bsf .gone{text-decoration:line-through;opacity:.55}`);
PB.G.battleship={name:'Battleship',cat:'Board',blurb:'Hunt down the enemy fleet before it finds yours.',
help:'Shuffle until you like where your ships are, then start. Tap a square in enemy waters to fire: a red dot is a hit, a pale dot is a miss. Sink all five enemy ships first to win. The fewer shots you need, the higher your score.',
art:`<rect width="160" height="100" fill="#0e2a47"/>${[...Array(40)].map((_,i)=>`<rect x="${4+(i%8)*20}" y="${4+(i/8|0)*20}" width="17" height="17" rx="2" fill="#174273"/>`).join('')}<rect x="44" y="44" width="77" height="17" rx="8" fill="#93a4b8"/><circle cx="72" cy="52" r="5" fill="#ff5a5f"/><circle cx="32" cy="72" r="3" fill="#cfe0f2"/><circle cx="132" cy="12" r="3" fill="#cfe0f2"/>`,
start(h){
 const st=h.store;let hard=st.get('bs-mode','hard')=='hard',reveal=false,me,foe,phase='place',busy=false,shots=0,last=null,msg='';
 const w=document.createElement('div');w.className='bsw place';
 w.innerHTML=`<div class="bsbar"><button class="chip" data-m="easy">Easy computer</button><button class="chip" data-m="hard">Hard computer</button></div>
 <p class="bsmsg" aria-live="polite"></p><div class="bsgs">
 <section class="bss foe"><h4>Enemy waters</h4><div class="bsg" role="grid" aria-label="Enemy waters"></div><ul class="bsf"></ul></section>
 <section class="bss"><h4>Your fleet</h4><div class="bsg mine" aria-label="Your fleet"></div><ul class="bsf"></ul></section></div>
 <div class="bsbar act"><button class="chip" data-a="shuffle">Shuffle ships</button><button class="play" data-a="start">Start battle</button></div>`;
 h.stage.append(w);
 const [gF,gM]=w.querySelectorAll('.bsg'),[fF,fM]=w.querySelectorAll('.bsf'),mEl=w.querySelector('.bsmsg'),foeSec=w.querySelector('.foe'),actBar=w.querySelector('.act');
 const sync=()=>w.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.m=='hard')==hard)));
 function grid(el,B,own){let html='<span></span>'+[...COLS].map(c=>`<span>${c}</span>`).join('');
  for(let r=0;r<N;r++){html+=`<span>${r+1}</span>`;for(let c=0;c<N;c++){const q=r*N+c,sh=B.shot[q],ship=B.g[q]>=0,sk=sunkAt(B,q);
   const cls=['c',((own||reveal)&&ship)||sk?(sk?'sk':'s'):'',sh==1?'m':sh==2?'x':'',q===last?.[own?1:0]?'new':''].filter(Boolean).join(' ');
   html+=!own&&!sh&&phase=='play'?`<button class="${cls}" data-q="${q}" aria-label="${name(q)}, not fired"></button>`
    :`<div class="${cls}" role="img" aria-label="${name(q)}, ${sh==2?(sk?'sunk':'hit'):sh==1?'miss':own&&ship?'your ship':'water'}"></div>`}}
  el.innerHTML=html}
 const list=(el,B)=>el.innerHTML=B.ships.map(s=>`<li class="${s.hits==s.cells.length?'gone':''}">${s.nm} (${s.cells.length})</li>`).join('');
 function render(){grid(gM,me,true);grid(gF,foe,false);list(fM,me);list(fF,foe);mEl.textContent=msg;
  foeSec.hidden=phase=='place';actBar.hidden=phase!='place';w.classList.toggle('place',phase=='place')}
 function setup(){me=fleet();foe=fleet();phase='place';reveal=false;busy=false;shots=0;last=null;msg='Shuffle your fleet, then start the battle';h.score(0);render()}
 function shoot(q){if(phase!='play'||busy)return;const r=fire(foe,q);if(!r)return;shots++;last=[q,null];
  msg=r.sunk?`You sank their ${r.sunk.nm.toLowerCase()}!`:r.hit?`Hit at ${name(q)}!`:`Miss at ${name(q)}.`;
  (r.sunk?h.sfx.boom:r.hit?h.sfx.hit:h.sfx.drop)();
  if(!alive(foe)){phase='over';render();h.score(Math.max(1,101-shots));return h.after(500,()=>h.over('You sank the fleet',true,`${shots} shots`))}
  busy=true;render();
  h.after(650,()=>{const t=aiPick(me,hard),e=fire(me,t);last=[null,t];
   msg=e.sunk?`They sank your ${e.sunk.nm.toLowerCase()}.`:e.hit?`They hit you at ${name(t)}.`:`They missed at ${name(t)}. Your turn.`;
   if(e.hit)(e.sunk?h.sfx.boom:h.sfx.hit)();
   if(!alive(me)){phase='over';busy=false;render();reveal=true;render();return h.after(600,()=>{h.over('Your fleet was sunk',false,`After ${shots} shots`)})}
   busy=false;render();const bs=[...gF.querySelectorAll('[data-q]')];bs.sort((a,b)=>Math.abs(a.dataset.q-q)-Math.abs(b.dataset.q-q))[0]?.focus({preventScroll:true})})}
 h.on(w,'click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.q)return shoot(+b.dataset.q);
  if(b.dataset.m){hard=b.dataset.m=='hard';st.set('bs-mode',b.dataset.m);sync();if(phase!='place')setup();return}
  if(b.dataset.a=='shuffle'){me=fleet();h.sfx.slide();render()}
  if(b.dataset.a=='start'){phase='play';msg='Your turn. Pick a square in enemy waters.';h.sfx.tap();render();gF.querySelector('button')?.focus({preventScroll:true})}});
 sync();setup();
}};
})();
