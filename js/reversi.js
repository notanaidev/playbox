(()=>{
const RV=(()=>{/*ENGINE*/
const D=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const flips=(b,i,p)=>{if(b[i])return[];const o=p=='B'?'W':'B',r=i>>3,c=i&7,out=[];
 for(const[dr,dc]of D){const run=[];let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]==o){run.push(rr*8+cc);rr+=dr;cc+=dc}
  if(run.length&&rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]==p)out.push(...run)}return out};
const moves=(b,p)=>{const m=[];for(let i=0;i<64;i++){const f=flips(b,i,p);if(f.length)m.push({i,f})}return m};
const play=(b,m,p)=>{const n=b.slice();n[m.i]=p;for(const j of m.f)n[j]=p;return n};
const WT=[100,-20,10,5,5,10,-20,100,-20,-50,-2,-2,-2,-2,-50,-20,10,-2,1,1,1,1,-2,10,5,-2,1,0,0,1,-2,5,5,-2,1,0,0,1,-2,5,10,-2,1,1,1,1,-2,10,-20,-50,-2,-2,-2,-2,-50,-20,100,-20,10,5,5,10,-20,100];
const count=(b,p)=>b.reduce((s,v)=>s+(v==p),0);
function evalB(b,p){const o=p=='B'?'W':'B';const e=b.filter(v=>!v).length;if(e<10)return(count(b,p)-count(b,o))*10;let s=0;for(let i=0;i<64;i++)if(b[i]==p)s+=WT[i];else if(b[i]==o)s-=WT[i];return s+(moves(b,p).length-moves(b,o).length)*6}
function nega(b,d,a,bt,p){const o=p=='B'?'W':'B',ms=moves(b,p);
 if(!ms.length){if(!moves(b,o).length){const df=count(b,p)-count(b,o);return df*1000}return d?-nega(b,d-1,-bt,-a,o):evalB(b,p)}
 if(!d)return evalB(b,p);for(const m of ms){const v=-nega(play(b,m,p),d-1,-bt,-a,o);if(v>a)a=v;if(a>=bt)break}return a}
function best(b,p,d){const o=p=='B'?'W':'B';let bm=null,bv=-Infinity;for(const m of moves(b,p).sort((x,y)=>WT[y.i]-WT[x.i])){const v=-nega(play(b,m,p),d-1,-Infinity,-bv,o);if(v>bv){bv=v;bm=m}}return bm}
return{flips,moves,play,count,best};
/*END*/})();
PB.css(`.rvw{display:grid;gap:12px;justify-items:center}
.rv{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px;padding:8px;background:#121856;border-radius:16px;width:min(520px,94vw);box-shadow:0 8px 0 #0b0f3a;perspective:600px}
.rv button{aspect-ratio:1;border:0;padding:0;border-radius:6px;background:#2a3a9e;position:relative;display:grid;place-items:center}
.rv button:nth-child(odd){background:#2d3fa8}
.rv .k{width:84%;height:84%;border-radius:50%;box-shadow:inset 0 -4px 0 rgba(0,0,0,.25),0 3px 0 rgba(0,0,0,.35)}
.rv .B .k{background:#151935}.rv .W .k{background:#f4f6ff}
.rv .flip .k{animation:rvf .38s ease both}@keyframes rvf{0%{transform:rotateY(0)}50%{transform:rotateY(90deg)}100%{transform:rotateY(0)}}
.rv .new .k{animation:rvn .25s ease-out}@keyframes rvn{from{transform:scale(.3)}}
.rv .mv::after{content:'';width:26%;height:26%;border-radius:50%;background:rgba(255,255,255,.28)}.rv .mv:hover::after{width:70%;height:70%;background:rgba(255,255,255,.18)}
.rv .last::before{content:'';position:absolute;width:12%;height:12%;border-radius:50%;background:#ff4f8b;z-index:2}
.rvs{display:flex;gap:10px}.rvs div{display:flex;align-items:center;gap:8px;background:var(--card);border-radius:14px;padding:8px 16px;font:600 26px Fredoka,sans-serif;box-shadow:0 3px 0 var(--line)}
.rvs i{width:22px;height:22px;border-radius:50%;display:block;border:2px solid #11152e}.rvs .on{outline:3px solid var(--pink)}`);
PB.G.reversi={name:'Reversi',cat:'Board',blurb:'Flip your opponent’s discs and own the board.',help:'Place a disc so it traps a line of the other colour between two of yours; every trapped disc flips. Dots show legal moves. No move means you pass. Most discs at the end wins.',
art:`<rect width="160" height="100" fill="#2d3fa8"/>${[...Array(40)].map((_,i)=>{const c=i%8,r=i/8|0,v='......B..BWW....BWBW...WBBW.....W.......'[i];return `<rect x="${1+c*20}" y="${1+r*20}" width="18" height="18" rx="3" fill="${(c+r)%2?'#2a3a9e':'#33459f'}"/>`+(v!='.'?`<circle cx="${10+c*20}" cy="${11+r*20}" r="7.5" fill="${v=='B'?'#151935':'#f4f6ff'}"/>`:'')}).join('')}`,
start(h){
 const mode=h.store.get('rv-mode','hard');let b=Array(64).fill(''),turn='B',dead=0,token=0,last=-1;b[27]=b[36]='W';b[28]=b[35]='B';
 const w=document.createElement('div');w.className='rvw';
 w.innerHTML=`<div class="row" style="margin:0">${[['easy','Easy computer'],['hard','Hard computer'],['2p','Two players']].map(([v,l])=>`<button class="chip" data-m="${v}" aria-pressed="${v==mode}">${l}</button>`).join('')}</div>
 <div class="rvs"><div><i style="background:#151935"></i><span>2</span></div><div><i style="background:#f4f6ff"></i><span>2</span></div></div>
 <div class="rv">${'<button></button>'.repeat(64)}</div><p class="tmsg" aria-live="polite" style="font:600 22px Fredoka,sans-serif;margin:0;min-height:1.2em"></p>`;
 h.stage.append(w);const cells=[...w.querySelectorAll('.rv button')],msg=w.querySelector('.tmsg'),sc=w.querySelectorAll('.rvs div');
 const cpuTurn=()=>mode!='2p'&&turn=='W',name=p=>mode=='2p'?(p=='B'?'Black':'White'):p=='B'?'You':'Computer';
 function render(flipped=[],placed=-1){const ms=dead||cpuTurn()?[]:RV.moves(b,turn).map(m=>m.i);
  cells.forEach((c,i)=>{if(flipped.includes(i)){c.className='';void c.offsetWidth}c.className=(b[i]||'')+(ms.includes(i)?' mv':'')+(flipped.includes(i)?' flip':'')+(i==placed?' new':'')+(i==last?' last':'');
   if(flipped.includes(i))c.firstChild&&(c.firstChild.style.animationDelay=(Math.abs((i>>3)-(placed>>3))+Math.abs((i&7)-(placed&7)))*45+'ms');
   if(b[i]&&!c.firstChild)c.innerHTML='<span class="k"></span>';if(!b[i])c.innerHTML='';
   c.setAttribute('aria-label',`${'abcdefgh'[i&7]}${(i>>3)+1}${b[i]?', '+(b[i]=='B'?'black':'white'):ms.includes(i)?', legal move':''}`)});
  sc[0].lastChild.textContent=RV.count(b,'B');sc[1].lastChild.textContent=RV.count(b,'W');sc[0].classList.toggle('on',!dead&&turn=='B');sc[1].classList.toggle('on',!dead&&turn=='W');
  if(!dead)msg.textContent=cpuTurn()?'Computer is thinking…':mode=='2p'?`${name(turn)} to move`:'Your move'}
 function place(m){b=RV.play(b,m,turn);last=m.i;h.sfx.move();h.after(120,()=>m.f.length>3?h.sfx.merge(64):h.sfx.flip());const o=turn=='B'?'W':'B';let pass='';
  if(RV.moves(b,o).length)turn=o;else if(!RV.moves(b,turn).length){render(m.f,m.i);return finish()}else pass=mode!='2p'&&o=='B'?'You have no move, so you pass':`${name(o)} has no move and passes`;
  render(m.f,m.i);if(pass)msg.textContent=pass;if(cpuTurn())cpu()}
 function finish(){dead=1;const nb=RV.count(b,'B'),nw=RV.count(b,'W');render();
  const t=nb==nw?'Draw':mode=='2p'?`${nb>nw?'Black':'White'} wins!`:nb>nw?'You win!':'Computer wins';msg.textContent=`${t} ${nb} to ${nw}`;
  if(mode!='2p'&&nb>nw)h.score(nb);h.after(700,()=>h.over(t,mode=='2p'||nb>=nw,`${nb} to ${nw}`))}
 function cpu(){const my=++token;h.after(550,()=>{if(my!=token||dead)return;const ms=RV.moves(b,'W');const m=mode=='easy'?(Math.random()<.5?ms[Math.random()*ms.length|0]:RV.best(b,'W',1)):RV.best(b,'W',5);place(m)})}
 h.on(w.querySelector('.rv'),'click',e=>{const c=e.target.closest('button');if(!c||dead||cpuTurn())return;const i=cells.indexOf(c),f=RV.flips(b,i,turn);if(!f.length)return h.sfx.wrong();place({i,f})});
 h.on(w,'click',e=>{const m=e.target.closest('[data-m]');if(m){h.store.set('rv-mode',m.dataset.m);PB.run('reversi')}});
 render();
}};
})();
