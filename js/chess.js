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

// Piece shapes traced from the user's own piece images (512 x 512).
const PS={"r":"M427 487C429 485 429 484 429 458C428 429 427 424 421 412C413 395 397 383 374 377C368 375 365 374 365 373C365 371 343 172 343 167L342 163L348 161C365 155 378 142 384 124C388 112 389 100 389 61L388 26L386 24C384 22 382 22 352 22C334 22 320 22 319 23C316 25 315 30 315 52L315 73L306 73L296 73L296 50L296 28L294 25L291 23L256 23L221 23L218 25L216 28L216 50L216 73L206 73L197 73L197 52C197 30 196 25 193 23C192 22 178 22 160 22C130 22 128 22 126 24L124 26L123 61C123 100 124 112 128 124C134 142 147 155 164 161L170 163L169 167C169 172 147 371 147 373C147 374 145 375 140 376C110 384 93 399 86 424C84 431 84 435 83 458C83 484 83 485 85 487L87 490L256 490L425 490L427 487Z","b":"M415 486C418 483 418 481 418 455C417 437 417 430 416 426C409 403 392 388 366 381C361 380 357 379 357 378C357 378 360 374 363 368C375 348 384 327 388 305C391 290 392 262 390 246C383 201 361 154 334 127C314 107 302 107 292 127C282 146 274 192 270 248L269 266L253 266C245 265 237 265 237 264C234 261 233 238 235 217C239 179 248 153 265 127C304 67 301 23 257 20C235 19 219 27 212 41C206 52 206 69 211 84L213 90L196 107C177 125 170 134 157 154C111 223 109 299 152 370C154 373 156 377 156 377C156 378 152 379 147 381C128 385 113 395 104 408C96 421 94 431 94 460C94 482 95 486 98 487C99 488 170 488 256 488C412 488 413 488 415 486Z","n":"M436 484C438 484 439 482 440 481C441 475 439 428 438 422C433 407 424 394 412 387C408 384 404 382 403 382C401 382 402 381 406 372C425 330 430 262 418 201C410 160 397 138 370 114C340 90 303 72 266 65C257 63 249 58 234 43C220 29 217 27 209 27C198 27 190 37 184 62C183 65 182 66 179 67C160 73 146 90 138 116C135 124 132 139 132 144C132 147 130 150 126 154C104 183 84 213 76 233C73 240 73 242 73 250C73 259 73 260 76 266C84 283 111 298 133 298C144 298 149 296 166 279C175 270 182 264 183 264C199 261 204 259 211 257C227 251 246 237 254 225C257 220 258 220 260 220C268 222 270 227 267 237C261 254 246 271 214 295C193 311 176 328 170 338C164 348 163 354 163 366L162 376L158 377C151 379 136 386 130 391C123 397 115 408 112 418C109 428 108 436 108 459L108 480L111 483L114 486L273 486C414 486 433 486 436 484Z","k":"M296 492L418 492L421 490C423 487 423 487 423 466C423 443 422 435 416 426C412 419 403 411 395 407L388 403L398 395C441 357 470 314 477 278C479 267 478 250 475 239C456 168 376 132 312 166C308 168 305 170 305 170C304 169 297 145 297 145C297 144 304 144 313 144C327 144 329 144 331 142L334 140L334 117C334 104 334 93 333 92C331 89 326 88 312 88L299 88L299 56C299 24 298 24 296 22L294 20L256 20L218 20L216 22C214 24 213 24 213 56L213 88L200 88C186 88 181 89 179 92C178 93 178 104 178 117L178 140L181 142C183 144 185 144 199 144C208 144 215 144 215 145C215 146 208 169 207 170C207 170 204 168 200 166C145 136 74 159 46 216C29 249 30 278 48 314C61 340 88 372 116 397L127 405L122 408C115 412 106 422 103 428C98 438 97 444 97 467C97 487 97 488 99 490C103 493 103 493 139 493C158 492 228 492 296 492ZM159 302L135 272L135 266C137 252 144 246 159 247C175 247 190 253 196 260L200 264L200 298L200 332L191 332L182 332L159 302ZM312 331C312 330 312 315 312 297L312 264L316 260C322 253 337 247 353 247C368 246 375 252 377 266L377 272L353 302L330 332L321 332C315 332 313 332 312 331Z","p":"M398 491C404 489 404 486 404 450L404 417L390 403C347 360 326 315 322 263L322 252L329 252C346 252 360 244 367 230C374 217 371 201 359 191C349 182 342 180 318 180L301 180L307 176C333 156 346 123 340 91C330 37 275 7 224 27C214 30 203 38 195 46C158 83 163 144 205 176L211 180L194 180C176 180 169 181 161 185C147 192 139 208 142 222C145 239 160 250 180 252L190 252L189 263C188 302 171 346 142 382C138 387 129 396 122 404L108 417L108 450C108 486 108 489 113 491C116 492 395 492 398 491Z","q":"M411 467L414 464L413 439C413 416 413 414 411 408C407 396 400 387 388 381C385 379 382 378 382 378C382 377 397 344 415 303L448 229L454 226C475 219 489 198 489 176C489 169 486 157 482 151C459 110 400 116 385 160C381 170 382 185 385 194L388 201L385 204C369 219 356 231 356 231C355 231 355 216 354 198C353 179 353 160 352 154L352 144L356 142C364 137 372 128 376 120C399 74 349 25 304 49C300 51 295 55 291 59C271 79 270 111 289 132C292 135 294 138 294 139C294 139 287 158 277 181L261 222L256 222L251 222L235 181C225 158 218 139 218 139C218 138 220 135 223 132C242 111 241 79 221 59C200 38 167 38 146 59C123 83 126 121 153 140L160 144L160 154C159 160 159 179 158 198C157 216 157 231 156 231C156 231 150 225 142 218C134 211 127 204 126 203C124 202 124 201 127 194C130 185 131 170 127 160C114 121 64 111 37 141C12 169 22 212 58 226L64 229L97 303C115 344 130 377 130 378C130 378 127 379 124 380C113 386 105 396 101 408C99 414 99 416 99 439L98 464L101 467L104 469L256 469L408 469L411 467Z"};
const inner=p=>{const w=p<'a';return `<path d="${PS[p.toLowerCase()]}" fill-rule="evenodd" fill="${w?'#f6f8ff':'#1f2333'}" stroke="${w?'#1b1f3b':'#c3ccff'}" stroke-width="22" stroke-linejoin="round" paint-order="stroke"/>`};
const pc=p=>`<svg viewBox="-24 -24 560 560" aria-hidden="true">${inner(p)}</svg>`;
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
.cpan h4{margin:0 0 6px;font:600 15px var(--font);color:var(--mut)}
.cst{font:600 22px var(--font);margin-bottom:6px}
.copts{display:flex;flex-wrap:wrap;gap:6px}.copts .chip{min-height:40px;padding:5px 13px;font-size:14px}
.ccap{display:flex;flex-wrap:wrap;align-items:center;min-height:28px;font-size:14px;font-weight:800;color:var(--mut);gap:0}
.ccap svg{width:24px;height:24px;margin-right:-7px}.ccap b{margin-left:12px;color:var(--ink)}
.cmv{max-height:190px;overflow:auto;display:grid;grid-template-columns:2.4em 1fr 1fr;gap:2px 6px;font-weight:700;font-size:15px}
.cmv span:nth-child(3n+1){color:var(--mut)}.cmv .cur{background:var(--sun);color:#11152e;border-radius:5px;padding:0 5px;justify-self:start}
.prom,.cban{position:absolute;z-index:30;color:#fff;text-align:center;display:grid;gap:12px;animation:ovin .25s ease-out}
.prom{inset:0;background:rgba(10,14,40,.72);place-content:center;font:600 22px var(--font)}
.prom div{display:flex;gap:8px}.prom button{width:clamp(56px,14vw,80px);aspect-ratio:1;border-radius:14px;border:0;background:#e6ebff;padding:4px}.prom svg{width:100%;height:100%}
.cban{left:7%;right:7%;top:32%;background:rgba(10,14,40,.9);border-radius:18px;padding:20px}.cban h3{font-size:clamp(22px,4vw,30px)}.cban div{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}.cban .chip{background:transparent;color:#fff;border-color:rgba(255,255,255,.5)}
.celo{display:flex;align-items:center;gap:8px}.celo label{font-weight:800;color:var(--mut)}.celo input{width:5.2em;font:600 20px var(--font);padding:6px 8px;border-radius:10px;border:2px solid var(--line);background:var(--bg);color:var(--ink);text-align:center}
.erng{width:100%;margin:10px 0 2px;accent-color:#2e5bff;height:28px}.enote{margin:0;font-size:14px;color:var(--mut)}
.think::after{content:'…';animation:blink 1s infinite}@keyframes blink{50%{opacity:.2}}`);

PB.G.chess={name:'Chess',cat:'Board',blurb:'Take on the computer at any Elo from 100 to 3000, or a friend.',
help:'Click a piece, or drag it, to see where it can go. Undo takes back your last move. Set the computer anywhere from 100 to 3000 Elo, in steps of 10. Beating it scores its Elo divided by 100, so a win at 1350 is worth 14 points.',
art:`<rect width="160" height="100" fill="#1b2470"/>${[...Array(40)].map((_,i)=>`<rect x="${(i%8)*20}" y="${(i/8|0)*20}" width="20" height="20" fill="${((i%8)+(i/8|0))%2?'#7b90ea':'#e6ebff'}"/>`).join('')}<rect y="66" width="160" height="34" fill="#1b2470" opacity=".25"/><g transform="translate(20,10) scale(.16)">${inner('N')}</g><g transform="translate(78,6) scale(.165)">${inner('k')}</g>`,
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
