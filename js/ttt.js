PB.css(`.tw{display:grid;gap:12px;justify-items:center}
.tsb{display:flex;gap:10px}.tsb div{background:var(--card);border-radius:14px;padding:8px 16px;text-align:center;font-weight:800;color:var(--mut);min-width:84px;box-shadow:0 3px 0 var(--line)}
.tsb b{display:block;font:600 28px var(--font);color:var(--ink)}.tsb .on{outline:2px solid var(--blue);outline-offset:-1px}
.ttt{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;width:min(380px,88vw);padding:10px;background:var(--line);border-radius:14px}
.ttt button{aspect-ratio:1;border:0;border-radius:14px;background:var(--card);padding:14%;transition:background .15s}
.ttt button:not([disabled]):hover{background:var(--card2)}.ttt button[disabled]{cursor:default}
.ttt svg{width:100%;height:100%;overflow:visible}
.ttt .dr{stroke-dasharray:100;stroke-dashoffset:100;animation:tdraw .28s ease-out forwards}.ttt .dr2{animation-delay:.14s}
@keyframes tdraw{to{stroke-dashoffset:0}}
.ttt .win{background:var(--sel);animation:twin .6s ease .2s}@keyframes twin{50%{transform:scale(1.08)}}
.tline{position:absolute;inset:10px;pointer-events:none;width:calc(100% - 20px);height:calc(100% - 20px)}
#tmsg{font:600 24px var(--font);margin:0;min-height:1.2em}`);
PB.G.ttt={name:'Tic-tac-toe',cat:'Board',blurb:'Three in a row against a sharp computer, or a friend.',help:'Get three in a row. Starting player swaps each round. Against the computer, score is your win streak; a loss resets it.',
art:`<rect width="160" height="100" fill="#ff4f8b"/><path d="M68 12v76M92 12v76M44 37h72M44 63h72" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M48 16l14 14M62 16L48 30M98 68l14 14M112 68l-14 14" stroke="#11152e" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="50" r="8" fill="none" stroke="#ffd23f" stroke-width="5"/><circle cx="105" cy="24" r="8" fill="none" stroke="#ffd23f" stroke-width="5"/>`,
start(h){
 const W=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 let mode=h.store.get('ttt-mode','hard'),a=Array(9).fill(''),turn='X',first='X',dead=0,streak=0,tally={X:0,O:0,D:0},token=0;
 const w=document.createElement('div');w.className='tw';
 w.innerHTML=`<div class="row" style="margin:0">${[['easy','Easy computer'],['hard','Hard computer'],['2p','Two players']].map(([v,l])=>`<button class="chip" data-m="${v}" aria-pressed="${v==mode}">${l}</button>`).join('')}</div>
 <div class="tsb"><div>${mode=='2p'?'X':'You'}<b>0</b></div><div>Draws<b>0</b></div><div>${mode=='2p'?'O':'Computer'}<b>0</b></div></div>
 <div class="ttt">${'<button></button>'.repeat(9)}<svg class="tline" viewBox="0 0 300 300"></svg></div><p id="tmsg" aria-live="polite"></p><button class="play" hidden>Next round</button>`;
 h.stage.append(w);
 const cells=[...w.querySelectorAll('.ttt button')],line=w.querySelector('.tline'),msg=w.querySelector('#tmsg'),nx=w.querySelector('.play'),sb=w.querySelectorAll('.tsb div');
 cells.forEach((c,i)=>{c.dataset.i=i;c.setAttribute('aria-label','Empty square '+(i+1))});
 const winOf=s=>{for(const l of W)if(s[l[0]]&&s[l[0]]==s[l[1]]&&s[l[0]]==s[l[2]])return{p:s[l[0]],l};return s.includes('')?null:{p:'D'}};
 const mm=(s,me)=>{const w=winOf(s);if(w)return w.p=='O'?10:w.p=='X'?-10:0;let best=me?-99:99;for(let i=0;i<9;i++)if(!s[i]){s[i]=me?'O':'X';const v=mm(s,!me)*.9;s[i]='';best=me?Math.max(best,v):Math.min(best,v)}return best};
 const mark=(i,p)=>{a[i]=p;const c=cells[i];c.disabled=true;c.setAttribute('aria-label',`Square ${i+1}, ${p}`);
  c.innerHTML=p=='X'?'<svg viewBox="0 0 100 100"><path class="dr" pathLength="100" d="M18 18L82 82" stroke="#4493f8" stroke-width="14" stroke-linecap="round"/><path class="dr dr2" pathLength="100" d="M82 18L18 82" stroke="#4493f8" stroke-width="14" stroke-linecap="round"/></svg>'
  :'<svg viewBox="0 0 100 100"><circle class="dr" pathLength="100" cx="50" cy="50" r="33" fill="none" stroke="#e5484d" stroke-width="13" stroke-linecap="round" transform="rotate(-90 50 50)"/></svg>';h.sfx[p=='X'?'move':'tap']()};
 const status=()=>{msg.textContent=dead?msg.textContent:mode=='2p'?`${turn} to move`:turn=='X'?'Your move':'Computer is thinking…';sb[0].classList.toggle('on',!dead&&turn=='X');sb[2].classList.toggle('on',!dead&&turn=='O')};
 const end=r=>{dead=1;cells.forEach(c=>c.disabled=true);tally[r.p]++;sb[0].querySelector('b').textContent=tally.X;sb[1].querySelector('b').textContent=tally.D;sb[2].querySelector('b').textContent=tally.O;
  if(r.l){r.l.forEach(i=>cells[i].classList.add('win'));const P=i=>[(i%3)*100+50,(i/3|0)*100+50],[x1,y1]=P(r.l[0]),[x2,y2]=P(r.l[2]),dx=(x2-x1)*.18,dy=(y2-y1)*.18;
   line.innerHTML=`<path class="dr" pathLength="100" d="M${x1-dx} ${y1-dy}L${x2+dx} ${y2+dy}" stroke="var(--ink)" stroke-width="8" stroke-linecap="round" style="animation-delay:.25s"/>`}
  if(mode!='2p'){streak=r.p=='X'?streak+1:r.p=='O'?0:streak;h.score(streak)}
  msg.textContent=r.p=='D'?'Draw':mode=='2p'?`${r.p} wins!`:r.p=='X'?'You win!':'Computer wins';
  (r.p=='D'?h.sfx.step:r.p=='O'&&mode!='2p'?h.sfx.lose:h.sfx.win)();nx.hidden=false;nx.focus({preventScroll:true});status()};
 const after=()=>{const r=winOf(a);if(r)return end(r);turn=turn=='X'?'O':'X';status();if(mode!='2p'&&turn=='O')cpu()};
 const cpu=()=>{const my=++token;cells.forEach(c=>c.disabled=true);h.after(420,()=>{if(my!=token)return;const e=a.map((v,i)=>v?-1:i).filter(i=>i>=0);let mv=e[Math.random()*e.length|0];
  if(mode=='hard'||Math.random()<.45){let bs=-99;for(const i of e){a[i]='O';const v=mm(a,false);a[i]='';if(v>bs){bs=v;mv=i}}}
  cells.forEach((c,i)=>c.disabled=!!a[i]);mark(mv,'O');after()})};
 const round=()=>{token++;a.fill('');dead=0;cells.forEach(c=>{c.innerHTML='';c.className='';c.disabled=false;c.setAttribute('aria-label','Empty square '+(+c.dataset.i+1))});line.innerHTML='';nx.hidden=true;turn=first;first=first=='X'?'O':'X';status();if(mode!='2p'&&turn=='O')cpu()};
 h.on(w.querySelector('.ttt'),'click',e=>{const c=e.target.closest('button');if(!c||dead||a[c.dataset.i]||(mode!='2p'&&turn=='O'))return;mark(+c.dataset.i,turn);after()});
 h.on(nx,'click',round);
 h.on(w,'click',e=>{const m=e.target.closest('[data-m]');if(m){h.store.set('ttt-mode',m.dataset.m);PB.run('ttt')}});
 round();
}};
