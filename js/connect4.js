(()=>{
const C4=(()=>{/*ENGINE*/
const low=(b,c)=>{for(let r=5;r>=0;r--)if(!b[r][c])return r;return -1};
const winAt=(b,r,c)=>{const p=b[r][c];if(!p)return null;for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const cells=[[r,c]];
 for(const s of[1,-1]){let rr=r+dr*s,cc=c+dc*s;while(rr>=0&&rr<6&&cc>=0&&cc<7&&b[rr][cc]==p){cells.push([rr,cc]);rr+=dr*s;cc+=dc*s}}if(cells.length>=4)return cells}return null};
const ORDER=[3,2,4,1,5,0,6];
function score(b,me){const op=me=='R'?'Y':'R';let s=0;for(let r=0;r<6;r++){if(b[r][3]==me)s+=3;else if(b[r][3]==op)s-=3}
 for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const er=r+3*dr,ec=c+3*dc;if(er<0||er>5||ec<0||ec>6)continue;
  let m=0,o=0;for(let i=0;i<4;i++){const v=b[r+i*dr][c+i*dc];if(v==me)m++;else if(v==op)o++}
  if(!o){if(m==3)s+=6;else if(m==2)s+=2}else if(!m){if(o==3)s-=8;else if(o==2)s-=2}}
 return s}
function nega(b,d,a,bt,me){const op=me=='R'?'Y':'R';if(!d)return score(b,me);let any=0;
 for(const c of ORDER){const r=low(b,c);if(r<0)continue;any=1;b[r][c]=me;const v=winAt(b,r,c)?100000+d:-nega(b,d-1,-bt,-a,op);b[r][c]='';if(v>a)a=v;if(a>=bt)break}
 return any?a:0}
function best(b,d,me){const op=me=='R'?'Y':'R';let bc=-1,bv=-Infinity;
 for(const c of ORDER){const r=low(b,c);if(r<0)continue;b[r][c]=me;const v=winAt(b,r,c)?1e7:-nega(b,d-1,-Infinity,-bv,op);b[r][c]='';if(v>bv){bv=v;bc=c}}return bc}
return{low,winAt,best};
/*END*/})();
PB.css(`.c4w{display:grid;gap:12px;justify-items:center}
.c4top,.c4{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:clamp(4px,1.2vw,9px);padding:0 clamp(6px,1.5vw,12px);width:min(520px,94vw)}
.c4top span{aspect-ratio:1;border-radius:50%;transform:scale(.8);transition:opacity .15s;opacity:0}
.c4top span.on{opacity:1}.c4top .R{background:#ff4f8b}.c4top .Y{background:#ffd23f}
.c4{padding:clamp(6px,1.5vw,12px);background:#2e5bff;border-radius:20px;box-shadow:0 10px 0 #1b3bd1;touch-action:manipulation}
.c4 button{aspect-ratio:1;border-radius:50%;border:0;padding:0;background:var(--bg);box-shadow:inset 0 5px 0 rgba(0,0,0,.28);position:relative}
.c4 .d{position:absolute;inset:5%;border-radius:50%;box-shadow:inset 0 -5px 0 rgba(0,0,0,.2),inset 0 4px 0 rgba(255,255,255,.4)}
.c4 .d::after{content:'';position:absolute;inset:28%;border-radius:50%;border:3px solid rgba(255,255,255,.25)}
.c4 .R .d{background:#ff4f8b}.c4 .Y .d{background:#ffd23f}
.c4 .win .d{animation:c4w .6s ease-in-out infinite alternate}@keyframes c4w{to{transform:scale(.82);box-shadow:0 0 0 4px #fff}}`);
PB.G.connect4={name:'Connect Four',cat:'Board',blurb:'Drop discs and line up four before the computer does.',help:'Click or tap a column to drop a disc. Four in a row in any direction wins. Starting player swaps each round. Score is your win streak against the computer.',
art:`<rect width="160" height="100" fill="#ff8fb8"/><rect x="30" y="10" width="100" height="84" rx="8" fill="#2e5bff"/>${[...Array(42)].map((_,i)=>{const c=i%7,r=i/7|0,v=['','','','','','','','','','','','','','','','','','','','','','','','','Y','','','','','','R','Y','','','','R','R','R','Y','Y','',''][i]||'';return `<circle cx="${38.5+c*14}" cy="${19+r*13.2}" r="5.4" fill="${v=='R'?'#ff4f8b':v=='Y'?'#ffd23f':'#ffeaf2'}"/>`}).join('')}<circle cx="94.5" cy="5" r="5.4" fill="#ff4f8b"/>`,
start(h){
 let mode=h.store.get('c4-mode','hard'),b,turn='R',first='R',dead=0,streak=0,tally={R:0,Y:0,D:0},token=0,hov=-1;
 const w=document.createElement('div');w.className='c4w';
 w.innerHTML=`<div class="row" style="margin:0">${[['easy','Easy computer'],['hard','Hard computer'],['2p','Two players']].map(([v,l])=>`<button class="chip" data-m="${v}" aria-pressed="${v==mode}">${l}</button>`).join('')}</div>
 <div class="tsb"><div>${mode=='2p'?'Pink':'You'}<b>0</b></div><div>Draws<b>0</b></div><div>${mode=='2p'?'Yellow':'Computer'}<b>0</b></div></div>
 <div class="c4top">${'<span></span>'.repeat(7)}</div><div class="c4">${'<button></button>'.repeat(42)}</div><p class="tmsg" aria-live="polite" style="font:600 24px Fredoka,sans-serif;margin:0;min-height:1.2em"></p><button class="play" hidden>Next round</button>`;
 h.stage.append(w);
 const cells=[...w.querySelectorAll('.c4 button')],tops=[...w.querySelectorAll('.c4top span')],msg=w.querySelector('.tmsg'),nx=w.querySelector('.play'),sb=w.querySelectorAll('.tsb div');
 cells.forEach((c,i)=>{c.dataset.c=i%7;c.setAttribute('aria-label',`Column ${i%7+1}`)});
 const cpuTurn=()=>mode!='2p'&&turn=='Y';
 const showHover=()=>tops.forEach((t,i)=>{t.className=(i==hov&&!dead&&!cpuTurn()&&C4.low(b,i)>=0?'on ':'')+turn});
 const status=()=>{if(!dead)msg.textContent=mode=='2p'?`${turn=='R'?'Pink':'Yellow'} to move`:turn=='R'?'Your move':'Computer is thinking…';sb[0].classList.toggle('on',!dead&&turn=='R');sb[2].classList.toggle('on',!dead&&turn=='Y');showHover()};
 const drop=c=>{const r=C4.low(b,c);if(r<0)return false;b[r][c]=turn;const el=cells[r*7+c];el.className=turn;el.innerHTML='<span class="d"></span>';
  if(!h.calm)el.firstChild.animate([{transform:`translateY(${-(r+1.3)*118}%)`,easing:'cubic-bezier(.55,0,1,.45)'},{transform:'none',offset:.78,easing:'ease-out'},{transform:'translateY(-14%)',offset:.88,easing:'ease-in'},{transform:'none'}],{duration:260+r*55});
  h.after(150+r*50,h.sfx.move);const win=C4.winAt(b,r,c);
  if(win)end(turn,win);else if(b[0].every(Boolean))end('D');else{turn=turn=='R'?'Y':'R';status();if(cpuTurn())cpu()}return true};
 const end=(p,cells_)=>{dead=1;tally[p]++;[tally.R,tally.D,tally.Y].forEach((v,i)=>sb[i].querySelector('b').textContent=v);
  if(cells_)h.after(450,()=>cells_.forEach(([r,c])=>cells[r*7+c].classList.add('win')));
  if(mode!='2p'){streak=p=='R'?streak+1:p=='Y'?0:streak;h.score(streak)}
  msg.textContent=p=='D'?'Board full: draw':mode=='2p'?`${p=='R'?'Pink':'Yellow'} wins!`:p=='R'?'You win!':'Computer wins';
  h.after(400,()=>(p=='D'?h.sfx.step:p=='Y'&&mode!='2p'?h.sfx.lose:h.sfx.win)());nx.hidden=false;status()};
 const cpu=()=>{const my=++token;h.after(450,()=>{if(my!=token)return;let c;const ok=[0,1,2,3,4,5,6].filter(i=>C4.low(b,i)>=0);
  if(mode=='easy'&&Math.random()<.35)c=ok[Math.random()*ok.length|0];else c=C4.best(b,mode=='hard'?7:2,'Y');drop(c)})};
 const round=()=>{token++;b=[...Array(6)].map(()=>Array(7).fill(''));cells.forEach(c=>{c.className='';c.innerHTML=''});dead=0;nx.hidden=true;turn=first;first=first=='R'?'Y':'R';status();if(cpuTurn())cpu()};
 const board=w.querySelector('.c4');
 h.on(board,'click',e=>{const c=e.target.closest('button');if(!c||dead||cpuTurn())return;if(!drop(+c.dataset.c))h.sfx.wrong()});
 h.on(board,'pointermove',e=>{const c=e.target.closest('button');const v=c?+c.dataset.c:-1;if(v!=hov){hov=v;showHover()}});
 h.on(board,'pointerleave',()=>{hov=-1;showHover()});
 h.keys(k=>{if(dead||cpuTurn())return;if(k=='left'||k=='right'){hov=hov<0?3:Math.max(0,Math.min(6,hov+(k=='left'?-1:1)));showHover()}else if((k=='down'||k=='space')&&hov>=0)drop(hov)});
 h.on(nx,'click',round);
 h.on(w,'click',e=>{const m=e.target.closest('[data-m]');if(m){h.store.set('c4-mode',m.dataset.m);PB.run('connect4')}});
 round();
}};
})();
