// Chess: full rules (castling, en passant, promotion, check, mate, stalemate, 50-move, repetition,
// insufficient material) and an alpha-beta computer opponent with piece-square tables.
(()=>{
const E=(()=>{/*ENGINE*/
const N8=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],D8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const on=(r,c)=>r>=0&&r<8&&c>=0&&c<8,side=p=>p?(p<'a'?'w':'b'):'';
function start(fen='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'){const[pl,t,c,ep,hm]=fen.split(' '),b=[];
 for(const ch of pl.replace(/\//g,''))if(/\d/.test(ch))for(let i=0;i<+ch;i++)b.push('');else b.push(ch);
 return{b,t,c:c=='-'?'':c,ep:ep=='-'?-1:(8-ep[1])*8+'abcdefgh'.indexOf(ep[0]),h:+hm||0}}
function attacked(b,sq,by){const r=sq>>3,c=sq&7,w=by=='w',pr=w?r+1:r-1;
 for(const dc of[-1,1])if(on(pr,c+dc)&&b[pr*8+c+dc]===(w?'P':'p'))return true;
 const n=w?'N':'n',k=w?'K':'k',R=w?'R':'r',B=w?'B':'b',Q=w?'Q':'q';
 for(const[a,d]of N8)if(on(r+a,c+d)&&b[(r+a)*8+c+d]===n)return true;
 for(const[a,d]of D8){if(on(r+a,c+d)&&b[(r+a)*8+c+d]===k)return true;let rr=r+a,cc=c+d;
  while(on(rr,cc)){const p=b[rr*8+cc];if(p){if(p===Q||p===(a&&d?B:R))return true;break}rr+=a;cc+=d}}
 return false}
const inCheck=(s,t=s.t)=>attacked(s.b,s.b.indexOf(t=='w'?'K':'k'),t=='w'?'b':'w');
function pseudo(s,capsOnly){const{b,t}=s,ms=[],w=t=='w',en=w?'b':'w';
 for(let i=0;i<64;i++){const p=b[i];if(!p||side(p)!=t)continue;const r=i>>3,c=i&7,u=p.toLowerCase();
  const add=(to,o)=>{const m={f:i,t:to,p,x:b[to]};if(o)Object.assign(m,o);ms.push(m)};
  if(u=='p'){const dir=w?-1:1,last=w?0:7;
   const push=(to,o)=>{if((to>>3)==last)for(const q of'qrbn')add(to,{...o,pr:w?q.toUpperCase():q});else add(to,o)};
   if(!capsOnly&&on(r+dir,c)&&!b[(r+dir)*8+c]){push((r+dir)*8+c);if(r==(w?6:1)&&!b[(r+2*dir)*8+c])add((r+2*dir)*8+c,{dbl:1})}
   for(const dc of[-1,1])if(on(r+dir,c+dc)){const to=(r+dir)*8+c+dc;if(b[to]&&side(b[to])==en)push(to);else if(to===s.ep)add(to,{ep:1,x:w?'p':'P'})}}
  else if(u=='n'||u=='k'){for(const[a,d]of u=='n'?N8:D8)if(on(r+a,c+d)){const to=(r+a)*8+c+d;if(side(b[to])!=t&&(!capsOnly||b[to]))add(to)}
   if(u=='k'&&!capsOnly){const home=w?60:4,R=w?'R':'r';if(i===home&&!attacked(b,home,en)){
    if(s.c.includes(w?'K':'k')&&!b[home+1]&&!b[home+2]&&b[home+3]===R&&!attacked(b,home+1,en))add(home+2,{cs:1});
    if(s.c.includes(w?'Q':'q')&&!b[home-1]&&!b[home-2]&&!b[home-3]&&b[home-4]===R&&!attacked(b,home-1,en))add(home-2,{cs:1})}}}
  else for(const[a,d]of u=='r'?D8.slice(0,4):u=='b'?D8.slice(4):D8){let rr=r+a,cc=c+d;
   while(on(rr,cc)){const to=rr*8+cc;if(b[to]){if(side(b[to])!=t)add(to);break}if(!capsOnly)add(to);rr+=a;cc+=d}}}
 return ms}
function make(s,m){const b=s.b.slice();b[m.t]=m.pr||m.p;b[m.f]='';
 if(m.ep)b[m.t+(s.t=='w'?8:-8)]='';
 if(m.cs){if(m.t>m.f){b[m.f+1]=b[m.f+3];b[m.f+3]=''}else{b[m.f-1]=b[m.f-4];b[m.f-4]=''}}
 let c=s.c;if(c)for(const q of[m.f,m.t]){if(q===60)c=c.replace('K','').replace('Q','');else if(q===4)c=c.replace('k','').replace('q','');
  else if(q===63)c=c.replace('K','');else if(q===56)c=c.replace('Q','');else if(q===7)c=c.replace('k','');else if(q===0)c=c.replace('q','')}
 return{b,t:s.t=='w'?'b':'w',c,ep:m.dbl?(m.f+m.t)/2:-1,h:(m.p=='p'||m.p=='P'||m.x)?0:s.h+1}}
const legal=s=>pseudo(s).filter(m=>!inCheck(make(s,m),s.t));
const key=s=>s.b.join(',')+s.t+s.c+s.ep;
function insufficient(s){const o=s.b.filter(p=>p&&p!='k'&&p!='K');return!o.length||(o.length==1&&/[nbNB]/.test(o[0]))}

const V={p:100,n:320,b:330,r:500,q:900,k:0},T=x=>x.split(',').map(Number);
const PST={
p:T('0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0'),
n:T('-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50'),
b:T('-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20'),
r:T('0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0'),
q:T('-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20'),
k:T('-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20'),
e:T('-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50')};
function evaluate(s){const b=s.b;let sc=0,np=0;for(const p of b)if(p&&p!='p'&&p!='P')np+=V[p.toLowerCase()];
 const end=np<=2600;for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const u=p.toLowerCase(),w=p!==u,idx=w?i:(7-(i>>3))*8+(i&7);
  const v=V[u]+(u=='k'&&end?PST.e:PST[u])[idx];sc+=w?v:-v}
 return s.t=='w'?sc:-sc}
const order=ms=>{for(const m of ms)m.o=(m.x?10*V[m.x.toLowerCase()]-V[m.p.toLowerCase()]/10+1000:0)+(m.pr?800:0);return ms.sort((a,b)=>b.o-a.o)};
function quiesce(s,a,bt,d){if(DL&&(++NC&1023)==0&&Date.now()>DL)throw TO;const sp=evaluate(s);if(sp>=bt)return bt;if(sp>a)a=sp;if(d<=0)return a;
 for(const m of order(pseudo(s,true))){const n=make(s,m);if(inCheck(n,s.t))continue;const v=-quiesce(n,-bt,-a,d-1);if(v>=bt)return bt;if(v>a)a=v}return a}
function search(s,d,a,bt,ply){if(DL&&(++NC&1023)==0&&Date.now()>DL)throw TO;if(d<=0)return quiesce(s,a,bt,QD);let any=0;
 for(const m of order(pseudo(s))){const n=make(s,m);if(inCheck(n,s.t))continue;any=1;const v=-search(n,d-1,-bt,-a,ply+1);if(v>=bt)return bt;if(v>a)a=v}
 return any?a:inCheck(s)?-30000+ply:0}
let QD=4,DL=0,NC=0;const TO={};
// Iterative deepening: each finished depth refines the move; a time limit (ms) stops early and keeps the last finished answer.
function best(s,depth,noise=0,qd=4,ms_=0){QD=qd;const ms=order(legal(s));let bm=ms[0];DL=ms_?Date.now()+ms_:0;
 try{for(let d=1;d<=depth;d++){let bv=-1e9,cur=ms[0];
  for(const m of ms){const v=noise?-search(make(s,m),d-1,-1e9,1e9,1)+(Math.random()*2-1)*noise:-search(make(s,m),d-1,-1e9,-bv,1);if(v>bv){bv=v;cur=m}}
  bm=cur;ms.splice(ms.indexOf(cur),1);ms.unshift(cur)}}catch(e){if(e!==TO)throw e}
 DL=0;return bm}
function san(s,m,lm){if(m.cs)return m.t>m.f?'O-O':'O-O-O';const F=i=>'abcdefgh'[i&7],R=i=>8-(i>>3),Q=i=>F(i)+R(i),u=m.p.toUpperCase();let o='';
 if(u=='P'){if(m.x)o=F(m.f)+'x';o+=Q(m.t);if(m.pr)o+='='+m.pr.toUpperCase()}
 else{o=u;const amb=lm.filter(x=>x.p===m.p&&x.t===m.t&&x.f!==m.f);if(amb.length){const sf=amb.some(x=>(x.f&7)==(m.f&7)),sr=amb.some(x=>(x.f>>3)==(m.f>>3));o+=!sf?F(m.f):!sr?R(m.f):Q(m.f)}if(m.x)o+='x';o+=Q(m.t)}
 const n=make(s,m);if(inCheck(n))o+=legal(n).length?'+':'#';return o}
return{start,legal,make,inCheck,best,san,key,insufficient,pseudo,V};
/*END*/})();

const PS={p:'<circle cx="22.5" cy="13" r="5.5"/><path d="M17.5 19.5h10l-1.5 3h-7z"/><path d="M18.5 22.5c-1 6-3 10.5-5 15.5h18c-2-5-4-9.5-5-15.5z"/>',
r:'<path d="M12 9h4.5v3h4V9h4v3h4V9H33v6.5H12z"/><path d="M14 15.5h17l-2 3H16z"/><path d="M16 18.5h13l1 16H15z"/><path d="M13 34.5h19l1.5 4h-22z"/>',
b:'<circle cx="22.5" cy="7.5" r="2.5"/><path d="M22.5 10c-5 4-7.5 8-7.5 12 0 3.5 2.5 6 7.5 6s7.5-2.5 7.5-6c0-4-2.5-8-7.5-12z"/><path d="M16.5 28h12l-1 3h-10z"/><path d="M17.5 31h10c1 3 2.5 5 4 7.5h-18c1.5-2.5 3-4.5 4-7.5z"/><path class="dl" d="M24.8 15.5l-4 5M19.5 25h6"/>',
n:'<path d="M24 8l-1.5 3.5c-5 1-9 5-10.5 10l-1.5 5.5c-.3 1.4.8 2.5 2.2 2.2l3.8-1.2c1.5-.5 3-1.6 4-3l1-1.5c.5 3-1.5 6.5-5 9.5l-1.5 5h18c1-5 1.5-9 1-13-.5-7-3.5-13-8.5-15.5z"/><circle class="df" cx="18.5" cy="16.5" r="1.4"/><path class="dl" d="M27.5 13c2 3 3 7 3 12"/>',
q:'<path d="M9 14l4 14h19l4-14-5 7.5-1.5-9.5-4 8.5-3-10-3 10-4-8.5-1.5 9.5z"/><circle cx="9" cy="13" r="2.2"/><circle cx="15.5" cy="11" r="2.2"/><circle cx="22.5" cy="9.5" r="2.2"/><circle cx="29.5" cy="11" r="2.2"/><circle cx="36" cy="13" r="2.2"/><path d="M13 28h19l-1 3.5H14z"/><path d="M14 31.5h17l1.5 7h-20z"/>',
k:'<path d="M21 3.5h3v3h3v3h-3V14h-3V9.5h-3v-3h3z"/><path d="M11 20.5c0-3 2.5-5 5.5-5 2.5 0 4.5 1.5 6 3.5 1.5-2 3.5-3.5 6-3.5 3 0 5.5 2 5.5 5 0 4-3 7-5 9.5H16c-2-2.5-5-5.5-5-9.5z"/><path d="M15.5 30h14l-1 3.5h-12z"/><path d="M16.5 33.5h12l1.5 5h-15z"/>'};
const BASE='<path d="M11 38.5h23a2 2 0 0 1 2 2v1.5H9v-1.5a2 2 0 0 1 2-2z"/>';
const inner=p=>{const w=p<'a',ln=w?'#1b1f3b':'#c3ccff';return `<g fill="${w?'#fbfbff':'#262b52'}" stroke="${w?'#1b1f3b':'#0b0e24'}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${(PS[p.toLowerCase()]+BASE).replace(/class="dl"/g,`fill="none" stroke="${ln}"`).replace(/class="df"/g,`fill="${ln}" stroke="none"`)}</g>`};
const pc=p=>`<svg viewBox="0 0 45 45" aria-hidden="true">${inner(p)}</svg>`;
PB.chessKit={E,pc};
const NAME={};['pawn','knight','bishop','rook','queen','king'].forEach((n,i)=>{const c='pnbrqk'[i];NAME[c]='black '+n;NAME[c.toUpperCase()]='white '+n});

PB.css(`.chs{display:flex;gap:22px;align-items:flex-start;flex-wrap:wrap;justify-content:center;width:min(920px,94vw)}
.cb{position:relative;width:min(560px,94vw,calc(100vh - 150px));min-width:280px;aspect-ratio:1;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr));border-radius:10px;overflow:hidden;box-shadow:0 0 0 7px #1b2470,0 12px 0 7px #121856;touch-action:none;margin:7px 7px 19px}
.cb .q{position:relative;display:grid;place-items:center;border:0;padding:0;margin:0;cursor:pointer}
.cb .l{background:#e6ebff}.cb .d{background:#7b90ea}
.cb .last::before,.cb .sel::before{content:'';position:absolute;inset:0;background:rgba(255,210,63,.5)}.cb .sel::before{background:rgba(255,200,40,.8)}
.cb .chk{background-image:radial-gradient(circle,#ff2e55 0,rgba(255,46,85,.65) 38%,transparent 72%)}
.cb svg{position:relative;width:88%;height:88%;z-index:1;pointer-events:none;filter:drop-shadow(0 2px 0 rgba(11,14,36,.25))}
.cb .dot::after{content:'';position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(17,21,46,.3);z-index:2}
.cb .ring::after{content:'';position:absolute;inset:5%;border-radius:50%;border:clamp(3px,.9vw,6px) solid rgba(17,21,46,.3);z-index:2}
.cb .co{position:absolute;font:800 clamp(9px,1.6vw,12px) Nunito,sans-serif;z-index:1;pointer-events:none}.cb .cf{right:4px;bottom:1px}.cb .cr{left:4px;top:1px}
.cb .l .co{color:#5d73d4}.cb .d .co{color:#eef1ff}.cb .lift svg{opacity:.3}
.chs .ghost{position:fixed;pointer-events:none;z-index:60;transform:translate(-50%,-55%) scale(1.15);filter:drop-shadow(0 10px 8px rgba(0,0,0,.35))}.chs .ghost svg{width:100%;height:100%}
.cside{flex:1 1 260px;max-width:340px;display:grid;gap:12px}
.cpan{background:var(--card);border-radius:16px;padding:14px 16px;box-shadow:0 3px 0 var(--line)}
.cpan h4{margin:0 0 6px;font:600 15px Fredoka,sans-serif;color:var(--mut)}
.cst{font:600 22px Fredoka,sans-serif;margin-bottom:6px}
.copts{display:flex;flex-wrap:wrap;gap:6px}.copts .chip{min-height:40px;padding:5px 13px;font-size:14px}
.ccap{display:flex;flex-wrap:wrap;align-items:center;min-height:28px;font-size:14px;font-weight:800;color:var(--mut);gap:0}
.ccap svg{width:24px;height:24px;margin-right:-7px}.ccap b{margin-left:12px;color:var(--ink)}
.cmv{max-height:190px;overflow:auto;display:grid;grid-template-columns:2.4em 1fr 1fr;gap:2px 6px;font-weight:700;font-size:15px}
.cmv span:nth-child(3n+1){color:var(--mut)}.cmv .cur{background:var(--sun);color:#11152e;border-radius:5px;padding:0 5px;justify-self:start}
.prom,.cban{position:absolute;z-index:30;color:#fff;text-align:center;display:grid;gap:12px;animation:ovin .25s ease-out}
.prom{inset:0;background:rgba(10,14,40,.72);place-content:center;font:600 22px Fredoka,sans-serif}
.prom div{display:flex;gap:8px}.prom button{width:clamp(56px,14vw,80px);aspect-ratio:1;border-radius:14px;border:0;background:#e6ebff;padding:4px}.prom svg{width:100%;height:100%}
.cban{left:7%;right:7%;top:32%;background:rgba(10,14,40,.9);border-radius:18px;padding:20px}.cban h3{font-size:clamp(22px,4vw,30px)}.cban div{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}.cban .chip{background:transparent;color:#fff;border-color:rgba(255,255,255,.5)}
.celo{display:flex;align-items:center;gap:8px}.celo label{font-weight:800;color:var(--mut)}.celo input{width:5.2em;font:600 20px Fredoka,sans-serif;padding:6px 8px;border-radius:10px;border:2px solid var(--line);background:var(--bg);color:var(--ink);text-align:center}
.erng{width:100%;margin:10px 0 2px;accent-color:#2e5bff;height:28px}.enote{margin:0;font-size:14px;color:var(--mut)}
.think::after{content:'…';animation:blink 1s infinite}@keyframes blink{50%{opacity:.2}}`);

PB.G.chess={name:'Chess',cat:'Board',blurb:'Take on the computer at any Elo from 100 to 3000, or a friend.',
help:'Click a piece, or drag it, to see where it can go. Undo takes back your last move. Set the computer anywhere from 100 to 3000 Elo, in steps of 10. Beating it scores its Elo divided by 100, so a win at 1350 is worth 14 points.',
art:`<rect width="160" height="100" fill="#1b2470"/>${[...Array(40)].map((_,i)=>`<rect x="${(i%8)*20}" y="${(i/8|0)*20}" width="20" height="20" fill="${((i%8)+(i/8|0))%2?'#7b90ea':'#e6ebff'}"/>`).join('')}<rect y="66" width="160" height="34" fill="#1b2470" opacity=".25"/><g transform="translate(20,10) scale(1.85)">${inner('N')}</g><g transform="translate(74,6) scale(1.95)">${inner('k')}</g>`,
start(h){
 const st=h.store,opt={mode:st.get('chess-mode','cpu'),elo:+st.get('chess-elo',1200),me:st.get('chess-me','w')};
 let s,hist,keys,sel=-1,flip=false,lastM=null,busy=0,token=0,over='',legalNow=[],drag=null,ghost=null,pts=0;
 const root=document.createElement('div');root.className='chs';
 root.innerHTML=`<div class="cb" role="grid" aria-label="Chess board"></div><div class="cside">
 <div class="cpan"><div class="cst" aria-live="polite"></div><div class="ccap"></div><div class="ccap"></div></div>
 <div class="cpan"><h4>Opponent</h4><div class="copts" data-g="mode"><button class="chip" data-v="cpu">Computer</button><button class="chip" data-v="2p">Two players</button></div>
  <div class="cpu"><h4 style="margin-top:12px">Computer strength</h4><div class="celo"><button class="chip" data-e="-10" aria-label="10 Elo lower">−</button><label><input type="number" min="100" max="3000" step="10" aria-label="Computer Elo"> Elo</label><button class="chip" data-e="10" aria-label="10 Elo higher">+</button></div><input class="erng" type="range" min="100" max="3000" step="10" aria-label="Computer Elo slider"><p class="enote"></p>
  <h4 style="margin-top:12px">You play</h4><div class="copts" data-g="me"><button class="chip" data-v="w">White</button><button class="chip" data-v="b">Black</button></div></div></div>
 <div class="cpan"><h4>Moves</h4><div class="cmv"></div></div>
 <div class="copts"><button class="chip" data-a="undo">Undo</button><button class="chip" data-a="flip">Flip board</button><button class="chip" data-a="new">New game</button></div></div>`;
 h.stage.append(root);
 const board=root.querySelector('.cb'),stEl=root.querySelector('.cst'),[capW,capB]=root.querySelectorAll('.ccap'),mvEl=root.querySelector('.cmv'),cpuBox=root.querySelector('.cpu');
 const human=()=>opt.mode=='2p'||s.t==opt.me;
 const syncOpts=()=>{root.querySelectorAll('[data-g]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(opt[g.dataset.g])==b.dataset.v)));cpuBox.hidden=opt.mode!='cpu'};

 function newGame(){token++;busy=0;s=E.start();hist=[];keys=[E.key(s)];sel=-1;lastM=null;over='';flip=opt.mode=='cpu'&&opt.me=='b';syncOpts();render();if(!human())think()}
 function render(anim){legalNow=over?[]:E.legal(s);const tg=new Map();if(sel>=0)for(const m of legalNow)if(m.f==sel)tg.set(m.t,m);
  const chk=E.inCheck(s)?s.b.indexOf(s.t=='w'?'K':'k'):-1,foc=document.activeElement?.closest?.('.cb [data-q]')?.dataset.q;let html='';
  for(let di=0;di<64;di++){const q=flip?63-di:di,r=q>>3,c=q&7,p=s.b[q],cls=['q',(r+c)%2?'d':'l'];
   if(lastM&&(q==lastM.f||q==lastM.t))cls.push('last');if(q==sel)cls.push('sel');if(q==chk)cls.push('chk');
   if(tg.has(q))cls.push(p||tg.get(q).ep?'ring':'dot');if(drag?.on&&q==drag.sq)cls.push('lift');
   html+=`<button class="${cls.join(' ')}" data-q="${q}" aria-label="${'abcdefgh'[c]}${8-r}${p?', '+NAME[p]:''}${tg.has(q)?', can move here':''}">${p?pc(p):''}${(di&7)==0?`<span class="co cr">${8-r}</span>`:''}${di>>3==7?`<span class="co cf">${'abcdefgh'[c]}</span>`:''}</button>`}
  board.innerHTML=html;if(foc!=null)board.querySelector(`[data-q="${foc}"]`)?.focus({preventScroll:true});
  if(anim&&!h.calm)animate(anim);status();caps();moves();if(over)banner()}
 function animate(m){const pos=q=>{const di=flip?63-q:q;return[di&7,di>>3]};
  const go=(f,t)=>{const el=board.querySelector(`[data-q="${t}"] svg`);if(!el)return;const[a,b]=pos(f),[c,d]=pos(t);
   el.animate([{transform:`translate(${(a-c)*113.6}%,${(b-d)*113.6}%)`},{transform:'none'}],{duration:210,easing:'cubic-bezier(.2,.8,.3,1)'})};
  go(m.f,m.t);if(m.cs)go(m.t>m.f?m.f+3:m.f-4,m.t>m.f?m.f+1:m.f-1)}
 function status(){let t;if(over)t=over;else if(busy)t='Computer is thinking';else{t=opt.mode=='cpu'?(s.t==opt.me?'Your move':'Computer to move'):(s.t=='w'?'White':'Black')+' to move';if(E.inCheck(s))t+=', check!'}
  stEl.textContent=t;stEl.classList.toggle('think',!!busy&&!over)}
 function caps(){const cnt={};s.b.forEach(p=>{if(p)cnt[p]=(cnt[p]||0)+1});const full={q:1,r:2,b:2,n:2,p:8};let mat=0;
  s.b.forEach(p=>{if(p)mat+=(p<'a'?1:-1)*E.V[p.toLowerCase()]});
  const lost=col=>'qrbnp'.split('').map(u=>{const p=col=='w'?u.toUpperCase():u;return pc(p).repeat(Math.max(0,full[u]-(cnt[p]||0)))}).join('');
  capW.innerHTML=`White has taken&nbsp;${lost('b')||'nothing'}${mat>0?`<b>+${mat/100|0}</b>`:''}`;
  capB.innerHTML=`Black has taken&nbsp;${lost('w')||'nothing'}${mat<0?`<b>+${-mat/100|0}</b>`:''}`}
 function moves(){mvEl.innerHTML=hist.map((e,i)=>(i%2?'':`<span>${i/2+1}.</span>`)+`<span class="${i==hist.length-1?'cur':''}">${e.san}</span>`).join('')||'<span></span><span>No moves yet</span>';mvEl.scrollTop=1e9}
 function banner(){const el=document.createElement('div');el.className='cban';el.innerHTML='<h3></h3><div><button class="play">New game</button><button class="chip">See board</button></div>';
  el.querySelector('h3').textContent=over;board.append(el);const[a,b]=el.querySelectorAll('button');a.onclick=newGame;b.onclick=()=>el.remove()}
 function finish(w,why){if(w=='d'){over=why;h.sfx.step()}
  else if(opt.mode=='cpu'){const won=w==opt.me;over=won?`Checkmate. You win!`:'Checkmate. The computer wins.';if(won){pts+=Math.round(opt.elo/100);h.score(pts);h.sfx.win()}else h.sfx.lose()}
  else{over=`Checkmate. ${w=='w'?'White':'Black'} wins!`;h.sfx.win()}}
 function doMove(m,anim=true){const sn=E.san(s,m,legalNow.length?legalNow:E.legal(s));hist.push({s,m,san:sn});s=E.make(s,m);keys.push(E.key(s));lastM=m;sel=-1;
  const chk=E.inCheck(s),next=E.legal(s);
  if(!next.length)finish(chk?(s.t=='w'?'b':'w'):'d',chk?'':'Stalemate. It is a draw.');
  else if(s.h>=100)finish('d','Draw by the fifty-move rule');
  else if(keys.filter(k=>k==keys[keys.length-1]).length>=3)finish('d','Draw by repetition');
  else if(E.insufficient(s))finish('d','Draw: not enough pieces left to mate');
  if(!over)(chk?h.sfx.check:m.x?h.sfx.capture:h.sfx.move)();else if(m.x)h.sfx.capture();
  render(anim?m:null);if(!over&&!human())think()}
 // Elo -> search settings. Estimates, not a measured rating: blunders and noise fall and depth rises as Elo goes up.
 const eloCfg=e=>{const t=(a,b,lo,hi)=>lo+(hi-lo)*Math.max(0,Math.min(1,(e-a)/(b-a)));
  if(e<400)return{d:1,q:0,noise:t(100,400,420,260),blunder:t(100,400,.75,.45)};
  if(e<800)return{d:1,q:0,noise:t(400,800,260,120),blunder:t(400,800,.45,.15)};
  if(e<1200)return{d:1,q:4,noise:t(800,1200,120,60),blunder:t(800,1200,.15,.05)};
  if(e<1500)return{d:2,q:4,noise:t(1200,1500,60,20),blunder:t(1200,1500,.05,.01)};
  if(e<1700)return{d:3,q:4,noise:t(1500,1700,20,6),blunder:0};
  if(e<2000)return{d:4,q:4,noise:t(1700,2000,6,0),blunder:0,ms:2500};
  if(e<2500)return{d:5,q:6,noise:0,blunder:0,ms:3500};
  return{d:7,q:6,noise:0,blunder:0,ms:t(2500,3000,4500,7000)}};
 function think(){busy=1;status();const my=++token,cf=eloCfg(opt.elo);
  h.after(380,()=>{if(my!=token)return;const ms=E.legal(s);
   const m=Math.random()<cf.blunder?ms[Math.random()*ms.length|0]:E.best(s,cf.d,cf.noise,cf.q,cf.ms||0);
   if(my!=token)return;busy=0;legalNow=ms;doMove(m)})}
 function undo(){if(!hist.length)return;token++;busy=0;over='';let n=opt.mode=='cpu'&&human()?2:1;n=Math.min(n,hist.length);
  for(let i=0;i<n;i++){s=hist.pop().s;keys.pop()}lastM=hist.length?hist[hist.length-1].m:null;sel=-1;h.sfx.tap();render();if(!human())think()}
 function promote(ms,anim){const w=s.t=='w',el=document.createElement('div');el.className='prom';
  el.innerHTML='<span>Promote to</span><div>'+'qrnb'.split('').map(u=>`<button data-u="${u}" aria-label="${NAME[u].replace('black ','')}">${pc(w?u.toUpperCase():u)}</button>`).join('')+'</div>';
  board.append(el);el.querySelector('button').focus();el.onclick=e=>{const b=e.target.closest('button');if(!b)return;doMove(ms.find(m=>m.pr.toLowerCase()==b.dataset.u),anim)}}
 const sqAt=e=>{const r=board.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*8),y=Math.floor((e.clientY-r.top)/r.height*8);if(x<0||y<0||x>7||y>7)return -1;const di=y*8+x;return flip?63-di:di};
 const mine=q=>s.b[q]&&(s.b[q]<'a'?'w':'b')==s.t;
 const canAct=()=>!over&&!busy&&human();
 const tryMove=(f,t,anim)=>{const ms=legalNow.filter(m=>m.f==f&&m.t==t);if(!ms.length)return false;if(ms.length>1)promote(ms,anim);else doMove(ms[0],anim);return true};
 const pick=(q,e)=>{if(sel>=0&&q!=sel&&!mine(q)){if(!tryMove(sel,q,true)){sel=-1;h.sfx.wrong();render()}return}
  if(mine(q)){const was=sel==q;sel=q;if(!was)h.sfx.tap();if(e){drag={sq:q,x:e.clientX,y:e.clientY,on:false,was};board.setPointerCapture(e.pointerId)}else if(was)sel=-1;render()}
  else if(sel>=0){sel=-1;render()}};
 h.on(board,'pointerdown',e=>{if(e.button>0||e.target.closest('.prom,.cban')||!canAct())return;const q=sqAt(e);if(q<0)return;e.preventDefault();pick(q,e)});
 h.on(board,'click',e=>{if(e.detail!==0||e.target.closest('.prom,.cban')||!canAct())return;const t=e.target.closest('[data-q]');if(t)pick(+t.dataset.q)});
 h.on(board,'pointermove',e=>{if(!drag)return;if(!drag.on){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;drag.on=true;
   ghost=document.createElement('div');ghost.className='ghost';ghost.innerHTML=pc(s.b[drag.sq]);const z=board.getBoundingClientRect().width/8;ghost.style.width=ghost.style.height=z+'px';root.append(ghost);render()}
  ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'});
 const endDrag=e=>{if(!drag)return;const d=drag;drag=null;ghost?.remove();ghost=null;
  if(d.on){const q=sqAt(e);if(q>=0&&q!=d.sq&&tryMove(d.sq,q,false))return;render()}else if(d.was){sel=-1;render()}};
 h.on(board,'pointerup',endDrag);h.on(board,'pointercancel',endDrag);
 h.on(root,'click',e=>{const b=e.target.closest('[data-g] button,[data-a]');if(!b)return;
  if(b.dataset.a){({undo,flip:()=>{flip=!flip;render()},new:newGame})[b.dataset.a]();return}
  const g=b.closest('[data-g]').dataset.g,v=b.dataset.v;if(opt[g]===v)return;opt[g]=v;st.set('chess-'+g,v);
  newGame()});
 const eNum=root.querySelector('.celo input'),eRng=root.querySelector('.erng'),eNote=root.querySelector('.enote');
 const setElo=v=>{v=Math.round(Math.max(100,Math.min(3000,+v||1200))/10)*10;opt.elo=v;st.set('chess-elo',v);eNum.value=eRng.value=v;
  eNote.textContent=v<400?'Brand new: mostly random moves':v<800?'Beginner: still learning how the pieces move':v<1200?'Casual: hangs pieces now and then':v<1500?'Club player: rarely blunders':v<1700?'Strong club player':v<2000?'Expert: thinks for up to 2–3 seconds':'Thinks longer and deeper. The engine tops out around 2000 real Elo, so settings above that are its best effort, not true master strength'};
 setElo(opt.elo);
 h.on(eRng,'input',()=>setElo(eRng.value));h.on(eNum,'change',()=>setElo(eNum.value));
 h.on(root,'click',e=>{const b=e.target.closest('[data-e]');if(b)setElo(opt.elo+ +b.dataset.e)});
 newGame();
}};
})();
