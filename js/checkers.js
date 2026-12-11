// Checkers (American rules): forced captures, multi-jumps, kings, crowning ends a jump.
(()=>{
const CK=(()=>{/*ENGINE*/
const side=p=>p?(p=='r'||p=='R'?'r':'b'):'',king=p=>p=='R'||p=='B';
const DIRS={r:[[-1,-1],[-1,1]],b:[[1,-1],[1,1]],K:[[-1,-1],[-1,1],[1,-1],[1,1]]};
const on=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
function start(){const b=Array(64).fill('');for(let i=0;i<64;i++){const r=i>>3,c=i&7;if((r+c)%2){if(r<3)b[i]='b';else if(r>4)b[i]='r'}}return b}
// Captured pieces stay on the board until the move ends, so they can't be jumped twice or landed on.
function jumps(b,i,p,path,caps,out){const r=i>>3,c=i&7;let any=false;
 for(const[dr,dc]of king(p)?DIRS.K:DIRS[side(p)]){const tr=r+2*dr,tc=c+2*dc;if(!on(tr,tc))continue;const m=(r+dr)*8+c+dc,t=tr*8+tc;
  if(b[m]&&side(b[m])!=side(p)&&!caps.includes(m)&&!b[t]){any=true;const nb=b.slice();nb[i]='';nb[t]=p;
   if(!king(p)&&(side(p)=='r'?tr==0:tr==7))out.push({path:[...path,t],caps:[...caps,m]});else jumps(nb,t,p,[...path,t],[...caps,m],out)}}
 if(!any&&caps.length)out.push({path,caps})}
function moves(b,s){const caps=[],simple=[];
 for(let i=0;i<64;i++){const p=b[i];if(!p||side(p)!=s)continue;jumps(b,i,p,[i],[],caps);
  const r=i>>3,c=i&7;for(const[dr,dc]of king(p)?DIRS.K:DIRS[s]){const tr=r+dr,tc=c+dc;if(on(tr,tc)&&!b[tr*8+tc])simple.push({path:[i,tr*8+tc],caps:[]})}}
 return caps.length?caps:simple}
function play(b,m){const nb=b.slice(),f=m.path[0],t=m.path[m.path.length-1];let p=nb[f];nb[f]='';for(const x of m.caps)nb[x]='';
 if(p=='r'&&t>>3==0)p='R';if(p=='b'&&t>>3==7)p='B';nb[t]=p;return nb}
function evalB(b,s){let sc=0;for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const r=i>>3,c=i&7;let v=king(p)?170:100;
 if(!king(p))v+=(side(p)=='r'?7-r:r)*4;if(c>1&&c<6&&r>1&&r<6)v+=5;if(!king(p)&&(side(p)=='r'?r==7:r==0))v+=8;sc+=side(p)=='r'?v:-v}return s=='r'?sc:-sc}
function nega(b,s,d,a,bt){const ms=moves(b,s),o=s=='r'?'b':'r';if(!ms.length)return -10000-d;
 if(d<=0&&(!ms[0].caps.length||d<=-4))return evalB(b,s);
 for(const m of ms){const v=-nega(play(b,m),o,d-1,-bt,-a);if(v>a)a=v;if(a>=bt)break}return a}
function best(b,s,d,noise=0){const o=s=='r'?'b':'r';let bm=null,bv=-Infinity;
 for(const m of moves(b,s).sort(()=>Math.random()-.5)){const v=noise?-nega(play(b,m),o,d-1,-Infinity,Infinity)+(Math.random()-.5)*noise:-nega(play(b,m),o,d-1,-Infinity,-bv);if(v>bv){bv=v;bm=m}}return bm}
return{start,moves,play,best,side,king};
/*END*/})();
const CROWN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5z" fill="#ffd23f" stroke="#8a5a00" stroke-width="1.3" stroke-linejoin="round"/></svg>';
PB.css(`.ckw{display:flex;gap:22px;flex-wrap:wrap;justify-content:center;align-items:flex-start;width:min(880px,94vw)}
.ckb{position:relative;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr));width:min(520px,94vw,calc(100vh - 220px));min-width:280px;aspect-ratio:1;border-radius:10px;overflow:hidden;box-shadow:0 0 0 8px #4a2e1a,0 12px 0 8px #2e1c0f;margin:8px 8px 22px}
.ckb button{border:0;padding:0;margin:0;position:relative;display:grid;place-items:center;cursor:pointer}
.ckb .l{background:#f3dcb8;cursor:default}.ckb .d{background:#a0704a}
.ckb .last{box-shadow:inset 0 0 0 100px rgba(255,210,63,.25)}.ckb .sel{box-shadow:inset 0 0 0 4px #ffd23f}
.ckb .to::after{content:'';position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(255,255,255,.5)}
.ckpc{width:80%;height:80%;border-radius:50%;display:grid;place-items:center;pointer-events:none;box-shadow:inset 0 -5px 0 rgba(0,0,0,.25),inset 0 3px 0 rgba(255,255,255,.28),0 4px 0 rgba(0,0,0,.35)}
.ckpc.r{background:radial-gradient(circle,#ff6b6b 0 40%,#d93636 41% 52%,#ff6b6b 53%)}.ckpc.b{background:radial-gradient(circle,#3a4158 0 40%,#1f2333 41% 52%,#3a4158 53%)}
.ckpc svg{width:56%;height:56%}.ckb .must .ckpc{box-shadow:0 0 0 3px #ffd23f,0 4px 0 rgba(0,0,0,.35)}
.ckside{flex:1 1 240px;max-width:320px;display:grid;gap:12px}
.ckp{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px}.ckp h4{margin:0 0 8px;font:600 13px var(--font);color:var(--mut)}
.ckst{font:600 22px var(--disp);margin-bottom:8px}.ckcnt{display:flex;gap:14px;font-weight:600}.ckcnt i{display:inline-block;width:14px;height:14px;border-radius:50%;margin-right:6px;vertical-align:-2px}
.ckbtns{display:flex;gap:6px;flex-wrap:wrap}`);
PB.G.checkers={name:'Checkers',cat:'Board',blurb:'Jump, capture and crown your way across the board.',
help:'Move diagonally forward one square. If you can jump an opposing piece you must, and you keep jumping while you can. Reach the far row to crown a king, which moves both ways. Take every piece, or leave your opponent with no moves, to win. Wins against the computer score 1 on Easy and 3 on Hard.',
art:`<rect width="160" height="100" fill="#4a2e1a"/>${[...Array(40)].map((_,i)=>{const c=i%8,r=i/8|0;return `<rect x="${c*20}" y="${r*20}" width="20" height="20" fill="${(c+r)%2?'#a0704a':'#f3dcb8'}"/>`}).join('')}${[[1,0,'b'],[3,0,'b'],[5,0,'b'],[0,1,'b'],[4,1,'b'],[3,2,'r'],[5,2,'b'],[2,3,'r'],[6,3,'r'],[1,4,'r'],[5,4,'r'],[7,4,'R']].map(([c,r,p])=>`<circle cx="${c*20+10}" cy="${r*20+11}" r="7.5" fill="${p=='b'?'#1f2333':'#d93636'}"/><circle cx="${c*20+10}" cy="${r*20+10}" r="7.5" fill="${p=='b'?'#3a4158':'#ff6b6b'}"/>`+(p=='R'?`<path d="M${c*20+5} ${r*20+8}l2.5 2 2.5-4 2.5 4 2.5-2-1 6h-8z" fill="#ffd23f"/>`:'')).join('')}`,
start(h){
 const mode=h.store.get('ck-mode','easy');let b=CK.start(),turn='r',hist=[],sel=-1,last=null,busy=0,done=0,quiet=0,token=0,ms=[];
 const w=document.createElement('div');w.className='ckw';
 w.innerHTML=`<div class="ckb" role="grid" aria-label="Checkers board"></div><div class="ckside">
 <div class="ckp"><div class="ckst" aria-live="polite"></div><div class="ckcnt"><span><i style="background:#ff6b6b"></i><b>12</b></span><span><i style="background:#3a4158;border:1px solid #888"></i><b>12</b></span></div></div>
 <div class="ckp"><h4>Opponent</h4><div class="ckbtns">${[['easy','Easy computer'],['hard','Hard computer'],['2p','Two players']].map(([v,l])=>`<button class="chip" data-m="${v}" aria-pressed="${v==mode}">${l}</button>`).join('')}</div></div>
 <div class="ckbtns"><button class="chip" data-a="undo">Undo</button><button class="chip" data-a="new">New game</button></div></div>`;
 h.stage.append(w);
 const B=w.querySelector('.ckb'),st=w.querySelector('.ckst'),[nR,nB]=w.querySelectorAll('.ckcnt b');
 const cpu=()=>mode!='2p'&&turn=='b',who=s=>mode=='2p'?(s=='r'?'Red':'Black'):s=='r'?'You':'Computer';
 function render(anim){ms=done?[]:CK.moves(b,turn);const must=ms.length&&ms[0].caps.length&&!cpu()?new Set(ms.map(m=>m.path[0])):new Set();
  const tg=new Set(ms.filter(m=>m.path[0]==sel).map(m=>m.path[m.path.length-1]));
  B.innerHTML=b.map((p,i)=>{const dark=((i>>3)+(i&7))%2,cls=[dark?'d':'l'];if(last&&last.path.includes(i))cls.push('last');if(i==sel)cls.push('sel');if(tg.has(i))cls.push('to');if(must.has(i))cls.push('must');
   return `<button class="${cls.join(' ')}" data-i="${i}" ${dark?'':'tabindex="-1"'} aria-label="${'abcdefgh'[i&7]}${8-(i>>3)}${p?', '+(CK.side(p)=='r'?'red':'black')+(CK.king(p)?' king':''):tg.has(i)?', move here':''}">${p?`<span class="ckpc ${CK.side(p)}">${CK.king(p)?CROWN:''}</span>`:''}</button>`}).join('');
  if(anim&&!h.calm){const t=anim.path[anim.path.length-1],el=B.children[t].firstChild;if(el){const tr=t>>3,tc=t&7;el.animate(anim.path.map(q=>({transform:`translate(${((q&7)-tc)*125}%,${((q>>3)-tr)*125}%)`})),{duration:180*anim.path.length,easing:'ease-in-out'})}}
  nR.textContent=b.filter(p=>CK.side(p)=='r').length;nB.textContent=b.filter(p=>CK.side(p)=='b').length;
  st.textContent=done||(busy?'Computer is thinking…':mode=='2p'?`${who(turn)} to move`:'Your move')+(!done&&must.size&&!busy?' (you must capture)':'')}
 function move(m){hist.push({b,turn,last});b=CK.play(b,m);last=m;sel=-1;quiet=m.caps.length?0:quiet+1;(m.caps.length?h.sfx.capture:h.sfx.move)();
  if(m.caps.length>1)h.after(140,()=>h.sfx.merge(64));turn=turn=='r'?'b':'r';
  if(!CK.moves(b,turn).length){const winner=turn=='r'?'b':'r';done=mode=='2p'?`${winner=='r'?'Red':'Black'} wins!`:winner=='r'?'You win!':'The computer wins';render(m);
   if(mode!='2p'&&winner=='r')h.score(mode=='hard'?3:1);return h.after(700,()=>h.over(done,mode=='2p'||winner=='r',winner=='r'?`${12-b.filter(p=>CK.side(p)=='r').length} of your pieces lost`:'Try again?'))}
  if(quiet>=80){done='Draw: 40 moves each with no capture';render(m);return h.after(700,()=>h.over('Draw',false,'40 moves each with no capture'))}
  render(m);if(cpu())think()}
 function think(){busy=1;render();const my=++token;h.after(450,()=>{if(my!=token)return;const m=mode=='hard'?CK.best(b,'b',8):CK.best(b,'b',2,120);busy=0;if(my==token)move(m)})}
 h.on(B,'click',e=>{const t=e.target.closest('[data-i]');if(!t||done||busy||cpu())return;const i=+t.dataset.i;
  const ends=ms.filter(m=>m.path[0]==sel&&m.path[m.path.length-1]==i).sort((x,y)=>y.caps.length-x.caps.length);
  if(sel>=0&&ends.length)return move(ends[0]);
  if(ms.some(m=>m.path[0]==i)){sel=i;h.sfx.tap();render()}else if(b[i]&&CK.side(b[i])==turn){h.sfx.wrong();sel=-1;render()}else{sel=-1;render()}});
 h.on(w,'click',e=>{const t=e.target.closest('[data-m],[data-a]');if(!t)return;
  if(t.dataset.m){h.store.set('ck-mode',t.dataset.m);PB.run('checkers')}else if(t.dataset.a=='new')PB.run('checkers');
  else if(t.dataset.a=='undo'&&hist.length&&!done){token++;busy=0;const n=mode!='2p'&&turn=='r'?2:1;for(let k=0;k<n&&hist.length;k++)({b,turn,last}=hist.pop());sel=-1;render();if(cpu())think()}});
 render();
}};
})();
