// Chess: full rules (castling, en passant, promotion, check, mate, stalemate, 50-move, repetition,
// insufficient material). The computer is Stockfish (js/sf); the built-in alpha-beta engine is the fallback.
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

// Piece set supplied by the user: Uray M. János, after Wikimedia Commons (CC BY-SA). 45 x 45 units, white = uppercase.
const PS={"P":"<g fill=\"#FFF\" stroke=\"#000\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"miter\"><path d=\"M 22.5,9 C 20.29,9 18.5,10.79 18.5,13 C 18.5,13.89 18.79,14.71 19.28,15.38 C 17.33,16.5 16,18.59 16,21 C 16,23.03 16.94,24.84 18.41,26.03 C 15.41,27.09 11,31.58 11,39.5 L 34,39.5 C 34,31.58 29.59,27.09 26.59,26.03 C 28.06,24.84 29,23.03 29,21 C 29,18.59 27.67,16.5 25.72,15.38 C 26.21,14.71 26.5,13.89 26.5,13 C 26.5,10.79 24.71,9 22.5,9 Z\"/></g>","b":"<g fill=\"#000\" stroke=\"#000\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><circle cx=\"22.5\" cy=\"8\" r=\"2.5\"/><path d=\"M 15,32 C 17.5,34.5 27.5,34.5 30,32 C 30.5,30.5 30,30 30,30 C 30,27.5 27.5,26 27.5,26 C 33,24.5 33.5,14.5 22.5,10.5 C 11.5,14.5 12,24.5 17.5,26 C 17.5,26 15,27.5 15,30 C 15,30 14.5,30.5 15,32 Z\"/><path d=\"M 9,36 C 12.39,35.03 19.11,36.43 22.5,34 C 25.89,36.43 32.61,35.03 36,36 C 36,36 37.65,36.54 39,38 C 38.32,38.97 37.35,38.99 36,38.5 C 32.61,37.53 25.89,38.96 22.5,37.5 C 19.11,38.96 12.39,37.53 9,38.5 C 7.646,38.99 6.677,38.97 6,38 C 7.354,36.06 9,36 9,36 Z\"/></g><g fill=\"none\" stroke=\"#FFF\" stroke-width=\"1.5\" stroke-linecap=\"round\"><path d=\"M 17.5,26 L 27.5,26\"/><path d=\"M 15.0,30 L 30.0,30\"/><path d=\"M 22.5,15 L 22.5,22 M 20,17.5 L 25,17.5\"/></g>","q":"<g fill=\"#000\" stroke=\"#000\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><path d=\"M 9,26 C 17.5,24.5 30,24.5 36,26 L 38.5,13.5 L 31,25 L 30.7,10.9 L 25.5,24.5 L 22.5,10 L 19.5,24.5 L 14.3,10.9 L 14,25 L 6.5,13.5 L 9,26 Z\"/><circle cx=\"6\" cy=\"12\" r=\"2\"/><circle cx=\"14\" cy=\"9\" r=\"2\"/><circle cx=\"22.5\" cy=\"8\" r=\"2\"/><circle cx=\"31\" cy=\"9\" r=\"2\"/><circle cx=\"39\" cy=\"12\" r=\"2\"/><path d=\"M 9,26 C 9,28 10.5,28 11.5,30 C 12.5,31.5 12.5,31 12,33.5 C 10.5,34.5 10.5,36 10.5,36 C 9,37.5 11,38.5 11,38.5 C 17.5,39.5 27.5,39.5 34,38.5 C 34,38.5 36,37.5 34.5,36 C 34.5,36 34.5,34.5 33,33.5 C 32.5,31 32.5,31.5 33.5,30 C 34.5,28 36,28 36,26 C 27.5,24.5 17.5,24.5 9,26 Z\"/></g><g fill=\"none\" stroke=\"#FFF\" stroke-width=\"1.5\" stroke-linecap=\"round\"><path d=\"M 9,26 C 17.5,24.5 30,24.5 36,26\"/><path d=\"M 11.5,30 C 15,29 30,29 33.5,30\"/><path d=\"M 12,33.5 C 18,32.5 27,32.5 33,33.5\"/></g>","p":"<g fill=\"#000\" stroke=\"#000\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"miter\"><path d=\"M 22.5,9 C 20.29,9 18.5,10.79 18.5,13 C 18.5,13.89 18.79,14.71 19.28,15.38 C 17.33,16.5 16,18.59 16,21 C 16,23.03 16.94,24.84 18.41,26.03 C 15.41,27.09 11,31.58 11,39.5 L 34,39.5 C 34,31.58 29.59,27.09 26.59,26.03 C 28.06,24.84 29,23.03 29,21 C 29,18.59 27.67,16.5 25.72,15.38 C 26.21,14.71 26.5,13.89 26.5,13 C 26.5,10.79 24.71,9 22.5,9 Z\"/></g>","r":"<g fill=\"#000\" stroke=\"#000\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><path d=\" M 11,14 L 11,9 L 15,9 L 15,11 L 20,11 L 20,9 L 25,9 L 25,11 L 30,11 L 30,9 L 34,9 L 34,14 L 31,17 L 31,29.5 L 33,32 L 33,36 L 12,36 L 12,32 L 14,29.5 L 14,17 Z \"/><path d=\"M 9,39 L 36,39 L 36,36 L 9,36 L 9,39 z\"/></g><g fill=\"none\" stroke=\"#FFF\" stroke-linecap=\"round\"><line stroke-width=\"1.2\" x1=\"11\" y1=\"14.0\" x2=\"34\" y2=\"14.0\"/><line stroke-width=\"0.8\" x1=\"14\" y1=\"17.0\" x2=\"31\" y2=\"17.0\"/><line stroke-width=\"0.8\" x1=\"14\" y1=\"29.5\" x2=\"31\" y2=\"29.5\"/><line stroke-width=\"1.2\" x1=\"12\" y1=\"32.0\" x2=\"33\" y2=\"32.0\"/><line stroke-width=\"1.2\" x1=\"12\" y1=\"35.5\" x2=\"33\" y2=\"35.5\"/></g>","k":"<g fill=\"#000\" stroke=\"#000\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><path fill=\"none\" stroke-linecap=\"round\" d=\"M 22.5,11.63 L 22.5,6 M 20,8 L 25,8\"/><path d=\"M 22.5,25 C 22.5,25 27,17.5 25.5,14.5 C 25.5,14.5 24.5,12 22.5,12 C 20.5,12 19.5,14.5 19.5,14.5 C 18,17.5 22.5,25 22.5,25\"/><path d=\"M 11.5,37 C 17,40.5 27,40.5 32.5,37 L 32.5,30 C 32.5,30 41.5,25.5 38.5,19.5 C 34.5,13 25,16 22.5,23.5 L 22.5,27 L 22.5,23.5 C 19,16 9.5,13 6.5,19.5 C 3.5,25.5 11.5,29.5 11.5,29.5 L 11.5,37\"/></g><g fill=\"none\" stroke=\"#FFF\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path stroke-linecap=\"square\" d=\"M 22.5,20 C 22.5,20 25.75,17 24.5,14.5 C 24.5,14.5 24,13 22.5,13 C 21,13 20.5,14.5 20.5,14.5 C 19.25,17 22.5,20 22.5,20\"/><path d=\"M 32,29.5 C 32,29.5 40.5,25.5 38.03,19.85 C 34.15,14 25,18 22.5,24.5 L 22.51,26.6 L 22.5,24.5 C 20,18 9.906,14 6.997,19.85 C 4.5,25.5 11.85,28.85 11.85,28.85\"/><path d=\"M 11.5,30 C 17,27 27,27 32.5,30\"/><path d=\"M 11.5,33.5 C 17,30.5 27,30.5 32.5,33.5\"/><path d=\"M 11.5,37 C 17,34 27,34 32.5,37\"/></g>","n":"<g fill=\"#000\" stroke=\"#000\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M 22,10 C 32.5,11 38.5,18 38,39 L 15,39 C 15,30 25,32.5 23,18\"/><path d=\"M 24,18 C 24.38,20.91 18.45,25.37 16,27 C 13,29 13.18,31.34 11,31 C 9.958,30.06 12.41,27.96 11,28 C 10,28 11.19,29.23 10,30 C 9,30 5.997,31 6,26 C 6,24 12,14 12,14 C 12,14 13.89,12.1 14,10.5 C 13.27,9.506 13.5,8.5 13.5,7.5 C 14.5,6.5 16.5,10 16.5,10 L 18.5,10 C 18.5,10 19.28,8.008 21,7 C 22,7 22,10 22,10\"/></g><g fill=\"#FFF\" stroke=\"#FFF\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><path stroke=\"none\" d=\"M 24.55,10.4 L 24.1,11.85 L 24.6,12 C 27.75,13 30.25,14.49 32.5,18.75 C 34.75,23.01 35.75,29.06 35.25,39 L 35.2,39.5 L 37.45,39.5 L 37.5,39 C 38,28.94 36.62,22.15 34.25,17.66 C 31.88,13.17 28.46,11.02 25.06,10.5 L 24.55,10.4 Z\"/><path d=\"M 9.5,25.5 A 0.5,0.5,0 1,1 8.5,25.5 A 0.5,0.5,0 1,1 9.5,25.5 Z\"/><path d=\"M 15.25,14.2 A 0.5,1.5,30 1,1 13.75,16.8 A 0.5,1.5,30 1,1 15.25,14.2 Z\"/></g>","R":"<g fill=\"#FFF\" stroke=\"#000\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><path d=\" M 11,14 L 11,9 L 15,9 L 15,11 L 20,11 L 20,9 L 25,9 L 25,11 L 30,11 L 30,9 L 34,9 L 34,14 L 31,17 L 31,29.5 L 33,32 L 33,36 L 12,36 L 12,32 L 14,29.5 L 14,17 Z \"/><path d=\"M 9,39 L 36,39 L 36,36 L 9,36 L 9,39 z\"/></g><g fill=\"none\" stroke=\"#000\" stroke-linecap=\"round\"><line stroke-width=\"1.2\" x1=\"11\" y1=\"14.0\" x2=\"34\" y2=\"14.0\"/><line stroke-width=\"0.8\" x1=\"14\" y1=\"17.0\" x2=\"31\" y2=\"17.0\"/><line stroke-width=\"0.8\" x1=\"14\" y1=\"29.5\" x2=\"31\" y2=\"29.5\"/><line stroke-width=\"1.2\" x1=\"12\" y1=\"32.0\" x2=\"33\" y2=\"32.0\"/></g>","B":"<g fill=\"#FFF\" stroke=\"#000\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><circle cx=\"22.5\" cy=\"8\" r=\"2.5\"/><path d=\"M 15,32 C 17.5,34.5 27.5,34.5 30,32 C 30.5,30.5 30,30 30,30 C 30,27.5 27.5,26 27.5,26 C 33,24.5 33.5,14.5 22.5,10.5 C 11.5,14.5 12,24.5 17.5,26 C 17.5,26 15,27.5 15,30 C 15,30 14.5,30.5 15,32 Z\"/><path d=\"M 9,36 C 12.39,35.03 19.11,36.43 22.5,34 C 25.89,36.43 32.61,35.03 36,36 C 36,36 37.65,36.54 39,38 C 38.32,38.97 37.35,38.99 36,38.5 C 32.61,37.53 25.89,38.96 22.5,37.5 C 19.11,38.96 12.39,37.53 9,38.5 C 7.646,38.99 6.677,38.97 6,38 C 7.354,36.06 9,36 9,36 Z\"/></g><g fill=\"none\" stroke=\"#000\" stroke-width=\"1.5\" stroke-linecap=\"round\"><path d=\"M 17.5,26 L 27.5,26\"/><path d=\"M 15.0,30 L 30.0,30\"/><path d=\"M 22.5,15 L 22.5,22 M 20,17.5 L 25,17.5\"/></g>","Q":"<g fill=\"#FFF\" stroke=\"#000\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><path d=\"M 9,26 C 17.5,24.5 30,24.5 36,26 L 38.5,13.5 L 31,25 L 30.7,10.9 L 25.5,24.5 L 22.5,10 L 19.5,24.5 L 14.3,10.9 L 14,25 L 6.5,13.5 L 9,26 Z\"/><circle cx=\"6\" cy=\"12\" r=\"2\"/><circle cx=\"14\" cy=\"9\" r=\"2\"/><circle cx=\"22.5\" cy=\"8\" r=\"2\"/><circle cx=\"31\" cy=\"9\" r=\"2\"/><circle cx=\"39\" cy=\"12\" r=\"2\"/><path d=\"M 9,26 C 9,28 10.5,28 11.5,30 C 12.5,31.5 12.5,31 12,33.5 C 10.5,34.5 10.5,36 10.5,36 C 9,37.5 11,38.5 11,38.5 C 17.5,39.5 27.5,39.5 34,38.5 C 34,38.5 36,37.5 34.5,36 C 34.5,36 34.5,34.5 33,33.5 C 32.5,31 32.5,31.5 33.5,30 C 34.5,28 36,28 36,26 C 27.5,24.5 17.5,24.5 9,26 Z\"/></g><g fill=\"none\" stroke=\"#000\" stroke-width=\"1.5\" stroke-linecap=\"round\"><path d=\"M 11.5,30 C 15,29 30,29 33.5,30\"/><path d=\"M 12,33.5 C 18,32.5 27,32.5 33,33.5\"/></g>","K":"<g fill=\"#FFF\" stroke=\"#000\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><path fill=\"none\" stroke-linecap=\"round\" d=\"M 22.5,11.63 L 22.5,6 M 20,8 L 25,8\"/><path d=\"M 22.5,25 C 22.5,25 27,17.5 25.5,14.5 C 25.5,14.5 24.5,12 22.5,12 C 20.5,12 19.5,14.5 19.5,14.5 C 18,17.5 22.5,25 22.5,25\"/><path d=\"M 11.5,37 C 17,40.5 27,40.5 32.5,37 L 32.5,30 C 32.5,30 41.5,25.5 38.5,19.5 C 34.5,13 25,16 22.5,23.5 L 22.5,27 L 22.5,23.5 C 19,16 9.5,13 6.5,19.5 C 3.5,25.5 11.5,29.5 11.5,29.5 L 11.5,37\"/></g><g fill=\"none\" stroke=\"#000\" stroke-width=\"1.5\" stroke-linecap=\"round\"><path d=\"M 11.5,30 C 17,27 27,27 32.5,30\"/><path d=\"M 11.5,33.5 C 17,30.5 27,30.5 32.5,33.5\"/><path d=\"M 11.5,37 C 17,34 27,34 32.5,37\"/></g>","N":"<g fill=\"#FFF\" stroke=\"#000\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M 22,10 C 32.5,11 38.5,18 38,39 L 15,39 C 15,30 25,32.5 23,18\"/><path d=\"M 24,18 C 24.38,20.91 18.45,25.37 16,27 C 13,29 13.18,31.34 11,31 C 9.958,30.06 12.41,27.96 11,28 C 10,28 11.19,29.23 10,30 C 9,30 5.997,31 6,26 C 6,24 12,14 12,14 C 12,14 13.89,12.1 14,10.5 C 13.27,9.506 13.5,8.5 13.5,7.5 C 14.5,6.5 16.5,10 16.5,10 L 18.5,10 C 18.5,10 19.28,8.008 21,7 C 22,7 22,10 22,10\"/></g><g fill=\"#000\" stroke=\"#000\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><path d=\"M 9.5,25.5 A 0.5,0.5,0 1,1 8.5,25.5 A 0.5,0.5,0 1,1 9.5,25.5 Z\"/><path d=\"M 15.25,14.2 A 0.5,1.5,30 1,1 13.75,16.8 A 0.5,1.5,30 1,1 15.25,14.2 Z\"/></g>"};
const ICON="M 22,10 C 32.5,11 38.5,18 38,39 L 15,39 C 15,30 25,32.5 23,18 M 24,18 C 24.38,20.91 18.45,25.37 16,27 C 13,29 13.18,31.34 11,31 C 9.958,30.06 12.41,27.96 11,28 C 10,28 11.19,29.23 10,30 C 9,30 5.997,31 6,26 C 6,24 12,14 12,14 C 12,14 13.89,12.1 14,10.5 C 13.27,9.506 13.5,8.5 13.5,7.5 C 14.5,6.5 16.5,10 16.5,10 L 18.5,10 C 18.5,10 19.28,8.008 21,7 C 22,7 22,10 22,10";
const inner=p=>PS[p];
const pc=p=>`<svg viewBox="0 0 45 45" aria-hidden="true">${PS[p]}</svg>`;
PB.chessKit={E,pc,path:()=>ICON};

// Stockfish 19 lite (GPL v3, js/sf/) in a worker, loaded on first use. One search at a time:
// a new request stops the running one and waits for its bestmove before starting.
const SF=(()=>{let w,ready,cur=null,next=null;
 const start=j=>{cur=j;j.cmds.forEach(c=>w.postMessage(c))};
 const line=l=>{if(!cur)return;
  if(l.startsWith('info')&&l.includes(' pv ')){const k=+(l.match(/ multipv (\d+)/)||[0,1])[1],cp=l.match(/ score (cp|mate) (-?\d+)/);
   if(cp)cur.lines[k-1]={mv:l.split(' pv ')[1].split(' ')[0],v:cp[1]=='cp'?+cp[2]:(+cp[2]>0?1e5-+cp[2]:-1e5-+cp[2])}}
  else if(l.startsWith('bestmove')){const j=cur;cur=null;j.res(j.stale?null:{best:l.split(' ')[1],lines:j.lines.filter(Boolean)});if(next){const n=next;next=null;start(n)}}};
 return{
  init(){return ready||=new Promise(res=>{try{w=new Worker(new URL('js/sf/stockfish-19-lite-single.js',document.baseURI))}catch{return res(false)}
   const t=setTimeout(()=>res(false),10000);w.onerror=()=>{clearTimeout(t);res(false)};
   w.onmessage=e=>{const l=String(e.data);if(l=='uciok'){clearTimeout(t);res(true)}else line(l)};w.postMessage('uci')})},
  go(cmds){return new Promise(res=>{const j={cmds,res,lines:[],stale:false};
   if(cur){cur.stale=true;w.postMessage('stop');next?.res(null);next=j}else start(j)})}}})();
const NAME={};['pawn','knight','bishop','rook','queen','king'].forEach((n,i)=>{const c='pnbrqk'[i];NAME[c]='black '+n;NAME[c.toUpperCase()]='white '+n});

PB.css(`.chs{display:grid;grid-template-columns:auto 320px;gap:20px;align-items:stretch;justify-content:center;width:min(940px,94vw)}
@media(max-width:860px){.chs{grid-template-columns:minmax(0,auto);justify-items:center}.cside{width:min(560px,94vw)}.cmv{max-height:200px}}
.ccol{display:grid;gap:8px;align-content:start}
.cpl{display:flex;align-items:center;gap:10px;min-height:34px;padding:0 2px}
.cpl i{width:30px;height:30px;border-radius:6px;display:grid;place-items:center;flex:none}.cpl i svg{width:26px;height:26px}
.cpl .pw{background:#eaedd0}.cpl .pb{background:#3a3f47}
.cpl strong{font:600 15px var(--font)}.cpl small{color:var(--mut);font-size:13px;margin-left:6px;font-weight:500}
.cpl .turn{width:8px;height:8px;border-radius:50%;background:var(--acc);margin-left:auto;flex:none}
.ccap{display:flex;align-items:center;min-width:0;font-size:13px;font-weight:600;color:var(--mut)}
.ccap svg{width:20px;height:20px;margin-right:-6px;flex:none}.ccap b{margin-left:10px;font-weight:600}
.cb{position:relative;width:min(560px,94vw,calc(100vh - 230px));min-width:280px;aspect-ratio:1;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr));border-radius:4px;overflow:hidden;touch-action:none;margin:0}
.cb.past{box-shadow:0 0 0 3px var(--acc)}.cb .q{position:relative;display:grid;place-items:center;border:0;padding:0;margin:0;cursor:pointer}
.cb .l{background:#eaedd0}.cb .d{background:#749c53}
.cb .last::before,.cb .sel::before{content:'';position:absolute;inset:0;background:rgba(255,210,63,.5)}.cb .sel::before{background:rgba(255,200,40,.8)}
.cb .chk{background-image:radial-gradient(circle,#ff2e55 0,rgba(255,46,85,.65) 38%,transparent 72%)}
.cb svg{position:relative;width:88%;height:88%;z-index:1;pointer-events:none;filter:drop-shadow(0 2px 0 rgba(11,14,36,.25))}
.cb .dot::after{content:'';position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(17,21,46,.3);z-index:2}
.cb .ring::after{content:'';position:absolute;inset:5%;border-radius:50%;border:clamp(3px,.9vw,6px) solid rgba(17,21,46,.3);z-index:2}
.cb .co{position:absolute;font:800 clamp(9px,1.6vw,12px) Nunito,sans-serif;z-index:1;pointer-events:none}.cb .cf{right:4px;bottom:1px}.cb .cr{left:4px;top:1px}
.cb .l .co{color:#749c53}.cb .d .co{color:#eaedd0}.cb .lift svg{opacity:.3}
.chs .ghost{position:fixed;pointer-events:none;z-index:60;transform:translate(-50%,-55%) scale(1.15);filter:drop-shadow(0 10px 8px rgba(0,0,0,.35))}.chs .ghost svg{width:100%;height:100%}
.cside{display:flex;flex-direction:column;gap:12px;min-width:0}
.cpan{background:var(--card);border-radius:10px;padding:14px 16px}
.cpan h4{margin:0 0 8px;font:500 13px var(--font);color:var(--mut)}
.cgame{flex:1;display:flex;flex-direction:column;padding:0!important;overflow:hidden}
.cst{font:600 16px var(--font);padding:14px 16px 4px;min-height:1.4em}.cview{padding:0 16px;font-size:13px;color:var(--mut);min-height:18px}
.cmv{position:relative;flex:1 1 0;min-height:150px;overflow:auto;display:grid;grid-template-columns:2.6em 1fr 1fr;align-content:start;gap:2px 4px;margin:8px 0 0;padding:4px 10px 8px;border-top:1px solid var(--line);font-size:15px}
.cmv span{color:var(--mut);padding:5px 0 5px 6px;font-variant-numeric:tabular-nums}
.cmv button{all:unset;cursor:pointer;padding:5px 8px;border-radius:6px;font-weight:600;justify-self:start}.cmv button:hover{background:var(--btnh)}
.cmv button:focus-visible{outline:2px solid var(--acc)}.cmv .cur{background:var(--acc);color:#fff}.cmv .none{grid-column:1/-1;padding:8px 6px;color:var(--mut)}
.cnav{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line)}
.cnav button{all:unset;cursor:pointer;display:grid;place-items:center;height:44px;color:var(--ink)}.cnav button+button{border-left:1px solid var(--line)}
.cnav button:hover:not(:disabled){background:var(--btnh)}.cnav button:disabled{opacity:.3;cursor:default}.cnav button:focus-visible{outline:2px solid var(--acc);outline-offset:-2px}
.cact{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:10px;border-top:1px solid var(--line)}.cact .chip{justify-content:center;min-height:38px;font-size:14px;padding:0 6px;white-space:nowrap}
.copts{display:flex;flex-wrap:wrap;gap:6px}.copts .chip{min-height:36px;padding:4px 12px;font-size:14px}

.prom,.cban{position:absolute;z-index:30;color:#fff;text-align:center;display:grid;gap:12px;animation:ovin .25s ease-out}
.prom{inset:0;background:rgba(10,14,40,.72);place-content:center;font:600 22px var(--font)}
.prom div{display:flex;gap:8px}.prom button{width:clamp(56px,14vw,80px);aspect-ratio:1;border-radius:14px;border:0;background:#e6ebff;padding:4px}.prom svg{width:100%;height:100%}
.cban{left:7%;right:7%;top:32%;background:rgba(10,14,40,.9);border-radius:18px;padding:20px}.cban h3{font-size:clamp(22px,4vw,30px)}.cban div{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}.cban .chip{background:transparent;color:#fff;border-color:rgba(255,255,255,.5)}
.celo{display:flex;align-items:center;gap:8px}.celo .chip{min-height:36px;width:36px;justify-content:center;padding:0}.celo label{font-weight:500;color:var(--mut)}.celo input{width:4.6em;font:600 17px var(--font);padding:5px 8px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink);text-align:center}
.erng{width:100%;margin:8px 0 2px;accent-color:var(--acc);height:24px}.enote{margin:0 0 4px;font-size:13px;color:var(--mut)}.cset h4+.copts{margin-bottom:12px}
.think::after{content:'…';animation:blink 1s infinite}@keyframes blink{50%{opacity:.2}}`);

PB.G.chess={name:'Chess',cat:'Board',blurb:'Take on the computer at any Elo from 100 to 3000, or a friend.',
help:'Click a piece, or drag it, to see where it can go. Missed a move? Tap any move in the list, or use the arrows (or ← → keys), to replay earlier positions. Undo takes back your last move. Set the computer anywhere from 100 to 3000 Elo, in steps of 10. Beating it scores its Elo divided by 100, so a win at 1350 is worth 14 points.',
art:`<rect width="160" height="100" fill="#1b2470"/>${[...Array(40)].map((_,i)=>`<rect x="${(i%8)*20}" y="${(i/8|0)*20}" width="20" height="20" fill="${((i%8)+(i/8|0))%2?'#7b90ea':'#e6ebff'}"/>`).join('')}<rect y="66" width="160" height="34" fill="#1b2470" opacity=".25"/><g transform="translate(18,8) scale(1.85)">${inner('N')}</g><g transform="translate(76,4) scale(1.95)">${inner('k')}</g>`,
start(h){
 const st=h.store,opt={mode:st.get('chess-mode','cpu'),elo:+st.get('chess-elo',1200),me:st.get('chess-me','w')};
 let s,hist,keys,sel=-1,flip=false,lastM=null,busy=0,token=0,over='',legalNow=[],drag=null,ghost=null,pts=0,view=null,seen=false;
 const root=document.createElement('div');root.className='chs';
 root.innerHTML=`<div class="ccol"><div class="cpl"></div><div class="cb" role="grid" aria-label="Chess board"></div><div class="cpl"></div></div><div class="cside">
 <div class="cpan cgame"><div class="cst" aria-live="polite"></div><div class="cview"></div><div class="cmv" aria-label="Moves. Pick one to see that position"></div>
  <div class="cnav"><button data-n="first" aria-label="First position"><svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 3h1.6v10H3zM13 3.6v8.8L6.4 8z"/></svg></button><button data-n="prev" aria-label="Previous move"><svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M11 3.6v8.8L4.4 8z"/></svg></button><button data-n="next" aria-label="Next move"><svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 3.6v8.8L11.6 8z"/></svg></button><button data-n="last" aria-label="Latest position"><svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M11.4 3H13v10h-1.6zM3 3.6v8.8L9.6 8z"/></svg></button></div>
  <div class="cact"><button class="chip" data-a="undo">Undo</button><button class="chip" data-a="flip">Flip</button><button class="chip" data-a="new">New game</button></div></div>
 <div class="cpan cset"><div class="row"><div><h4>Opponent</h4><div class="copts" data-g="mode"><button class="chip" data-v="cpu">Computer</button><button class="chip" data-v="2p">Two players</button></div></div>
  <div class="cpu"><h4>You play</h4><div class="copts" data-g="me"><button class="chip" data-v="w">White</button><button class="chip" data-v="b">Black</button></div></div></div>
  <div class="cpu"><h4>Computer strength</h4><div class="celo"><button class="chip" data-e="-10" aria-label="10 Elo lower">−</button><label><input type="number" min="100" max="3000" step="10" aria-label="Computer Elo"> Elo</label><button class="chip" data-e="10" aria-label="10 Elo higher">+</button></div><input class="erng" type="range" min="100" max="3000" step="10" aria-label="Computer Elo slider"><p class="enote"></p></div></div></div>`;
 h.stage.append(root);
 const board=root.querySelector('.cb'),stEl=root.querySelector('.cst'),vwEl=root.querySelector('.cview'),[plTop,plBot]=root.querySelectorAll('.cpl'),mvEl=root.querySelector('.cmv'),cpuBox=root.querySelectorAll('.cpu'),navB=root.querySelectorAll('.cnav button');
 const human=()=>opt.mode=='2p'||s.t==opt.me;
 const syncOpts=()=>{root.querySelectorAll('[data-g]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(opt[g.dataset.g])==b.dataset.v)));cpuBox.forEach(b=>b.hidden=opt.mode!='cpu')};

 function newGame(){token++;busy=0;view=null;seen=false;s=E.start();hist=[];keys=[E.key(s)];sel=-1;lastM=null;over='';flip=opt.mode=='cpu'&&opt.me=='b';syncOpts();render();if(!human())think()}
 // view: null = live game, k = position after k plies (read-only replay of earlier moves).
 const shown=()=>view==null?s:hist[view].s,shownLast=()=>view==null?lastM:view?hist[view-1].m:null;
 function setView(k,anim){k=Math.max(0,Math.min(hist.length,k));const prev=view??hist.length;if(k==prev)return;
  view=k>=hist.length?null:k;sel=-1;h.sfx.tap();render(anim&&k==prev+1?hist[k-1].m:null)}
 function render(anim){legalNow=over?[]:E.legal(s);const tg=new Map(),S=shown(),lm=shownLast();board.classList.toggle('past',view!=null);
  if(sel>=0&&view==null)for(const m of legalNow)if(m.f==sel)tg.set(m.t,m);
  const chk=E.inCheck(S)?S.b.indexOf(S.t=='w'?'K':'k'):-1,foc=document.activeElement?.closest?.('.cb [data-q]')?.dataset.q;let html='';
  for(let di=0;di<64;di++){const q=flip?63-di:di,r=q>>3,c=q&7,p=S.b[q],cls=['q',(r+c)%2?'d':'l'];
   if(lm&&(q==lm.f||q==lm.t))cls.push('last');if(q==sel)cls.push('sel');if(q==chk)cls.push('chk');
   if(tg.has(q))cls.push(p||tg.get(q).ep?'ring':'dot');if(drag?.on&&q==drag.sq)cls.push('lift');
   html+=`<button class="${cls.join(' ')}" data-q="${q}" aria-label="${'abcdefgh'[c]}${8-r}${p?', '+NAME[p]:''}${tg.has(q)?', can move here':''}">${p?pc(p):''}${(di&7)==0?`<span class="co cr">${8-r}</span>`:''}${di>>3==7?`<span class="co cf">${'abcdefgh'[c]}</span>`:''}</button>`}
  board.innerHTML=html;if(foc!=null)board.querySelector(`[data-q="${foc}"]`)?.focus({preventScroll:true});
  if(anim&&!h.calm)animate(anim);status();players(S);moves();if(over&&view==null&&!seen)banner()}
 function animate(m){const pos=q=>{const di=flip?63-q:q;return[di&7,di>>3]};
  const go=(f,t)=>{const el=board.querySelector(`[data-q="${t}"] svg`);if(!el)return;const[a,b]=pos(f),[c,d]=pos(t);
   el.animate([{transform:`translate(${(a-c)*113.6}%,${(b-d)*113.6}%)`},{transform:'none'}],{duration:210,easing:'cubic-bezier(.2,.8,.3,1)'})};
  go(m.f,m.t);if(m.cs)go(m.t>m.f?m.f+3:m.f-4,m.t>m.f?m.f+1:m.f-1)}
 function status(){let t;if(over)t=over;else if(busy)t='Computer is thinking';else{t=opt.mode=='cpu'?(s.t==opt.me?'Your move':'Computer to move'):(s.t=='w'?'White':'Black')+' to move';if(E.inCheck(s))t+=', check!'}
  stEl.textContent=t;stEl.classList.toggle('think',!!busy&&!over);
  vwEl.textContent=view==null?'':`Viewing ${view?Math.ceil(view/2)+(view%2?'. ':'... ')+hist[view-1].san:'the starting position'}. Tap the board to go back to the game.`;
  const at=view??hist.length;navB[0].disabled=navB[1].disabled=!at;navB[2].disabled=navB[3].disabled=at>=hist.length}
 // Player bars above and below the board: who, what they have captured, and their material lead.
 function players(S){const cnt={};S.b.forEach(p=>{if(p)cnt[p]=(cnt[p]||0)+1});const full={q:1,r:2,b:2,n:2,p:8};let mat=0;
  S.b.forEach(p=>{if(p)mat+=(p<'a'?1:-1)*E.V[p.toLowerCase()]});
  const lost=col=>'qrbnp'.split('').map(u=>{const p=col=='w'?u.toUpperCase():u;return pc(p).repeat(Math.max(0,full[u]-(cnt[p]||0)))}).join('');
  const bar=(el,col)=>{const cpu=opt.mode=='cpu',name=cpu?(col==opt.me?'You':'Computer'):col=='w'?'White':'Black',lead=(col=='w'?1:-1)*mat/100|0;
   el.innerHTML=`<i class="p${col}">${pc(col=='w'?'K':'k')}</i><strong>${name}${cpu&&col!=opt.me?`<small>${opt.elo} Elo</small>`:''}</strong><span class="ccap">${lost(col=='w'?'b':'w')}${lead>0?`<b>+${lead}</b>`:''}</span>${!over&&view==null&&s.t==col?'<span class="turn" title="To move"></span>':''}`};
  bar(plTop,flip?'w':'b');bar(plBot,flip?'b':'w')}
 function moves(){const at=view??hist.length;
  mvEl.innerHTML=hist.map((e,i)=>(i%2?'':`<span>${i/2+1}.</span>`)+`<button data-k="${i+1}"${i+1==at?' class="cur" aria-current="step"':''}>${e.san}</button>`).join('')||'<p class="none">No moves yet</p>';
  const c=mvEl.querySelector('.cur');if(c)mvEl.scrollTop=c.offsetTop-mvEl.clientHeight/2;else if(!at)mvEl.scrollTop=0}
 function banner(){const el=document.createElement('div');el.className='cban';el.innerHTML='<h3></h3><div><button class="play">New game</button><button class="chip">See board</button></div>';
  el.querySelector('h3').textContent=over;board.append(el);const[a,b]=el.querySelectorAll('button');a.onclick=newGame;b.onclick=()=>{seen=true;el.remove()}}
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
  render(anim&&view==null?m:null);if(!over&&!human())think()}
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
 const SQ=i=>'abcdefgh'[i&7]+(8-(i>>3)),uci=m=>SQ(m.f)+SQ(m.t)+(m.pr?m.pr.toLowerCase():'');
 // 1320+ uses Stockfish's own calibrated limiter (its floor is 1320). Below that, Stockfish lists its top 10 moves
 // and we pick worse ones on purpose: a random move with chance `blunder`, else a softmax over centipawn loss.
 async function sfPick(ms){const e=opt.elo,pos='position startpos'+(hist.length?' moves '+hist.map(x=>uci(x.m)).join(' '):'');
  if(e>=1320){const r=await SF.go(['setoption name MultiPV value 1','setoption name UCI_LimitStrength value true','setoption name UCI_Elo value '+e,pos,'go movetime '+(e<2000?800:e<2600?1600:2600)]);return r&&r.best}
  const x=(e-100)/1220;if(Math.random()<.6*(1-x)**1.5)return uci(ms[Math.random()*ms.length|0]);
  const r=await SF.go(['setoption name UCI_LimitStrength value false','setoption name MultiPV value 10',pos,'go depth '+(x<.5?6:10)]);
  if(!r||!r.lines.length)return r&&r.best;const T=25+300*(1-x),top=r.lines[0].v,wt=r.lines.map(l=>Math.exp(-Math.min(3000,top-l.v)/T));
  let p=Math.random()*wt.reduce((a,b)=>a+b);for(let i=0;i<wt.length;i++)if((p-=wt[i])<=0)return r.lines[i].mv;return r.best}
 const timeout=ms=>new Promise(r=>setTimeout(()=>r(null),ms));
 function think(){busy=1;status();const my=++token,t0=Date.now();
  h.after(80,async()=>{if(my!=token)return;const ms=E.legal(s);let m=null;
   if(await SF.init()&&my==token){const u=await Promise.race([sfPick(ms),timeout(12000)]);m=ms.find(x=>uci(x)==u)}
   if(my!=token||!root.isConnected)return;
   if(!m){const cf=eloCfg(opt.elo);m=Math.random()<cf.blunder?ms[Math.random()*ms.length|0]:E.best(s,cf.d,cf.noise,cf.q,cf.ms||0)}
   const wait=380-(Date.now()-t0);if(wait>0)await timeout(wait);if(my!=token||!root.isConnected)return;
   busy=0;legalNow=ms;doMove(m)})}
 function undo(){if(!hist.length)return;token++;busy=0;over='';view=null;seen=false;let n=opt.mode=='cpu'&&human()?2:1;n=Math.min(n,hist.length);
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
 h.on(board,'pointerdown',e=>{if(view!=null&&!e.target.closest('.cban')){e.preventDefault();setView(hist.length);return}if(e.button>0||e.target.closest('.prom,.cban')||!canAct())return;const q=sqAt(e);if(q<0)return;e.preventDefault();pick(q,e)});
 h.on(board,'click',e=>{if(e.detail!==0||e.target.closest('.prom,.cban'))return;if(view!=null){setView(hist.length);return}if(!canAct())return;const t=e.target.closest('[data-q]');if(t)pick(+t.dataset.q)});
 h.on(board,'pointermove',e=>{if(!drag)return;if(!drag.on){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;drag.on=true;
   ghost=document.createElement('div');ghost.className='ghost';ghost.innerHTML=pc(s.b[drag.sq]);const z=board.getBoundingClientRect().width/8;ghost.style.width=ghost.style.height=z+'px';root.append(ghost);render()}
  ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'});
 const endDrag=e=>{if(!drag)return;const d=drag;drag=null;ghost?.remove();ghost=null;
  if(d.on){const q=sqAt(e);if(q>=0&&q!=d.sq&&tryMove(d.sq,q,false))return;render()}else if(d.was){sel=-1;render()}};
 h.on(board,'pointerup',endDrag);h.on(board,'pointercancel',endDrag);
 const NAV={first:()=>0,prev:()=>(view??hist.length)-1,next:()=>(view??hist.length)+1,last:()=>hist.length};
 h.on(root,'click',e=>{const k=e.target.closest('.cmv [data-k]'),n=e.target.closest('[data-n]');
  if(k)setView(+k.dataset.k);if(n)setView(NAV[n.dataset.n](),n.dataset.n=='next')});
 h.on(window,'keydown',e=>{if(e.target.closest?.('input,textarea')||e.altKey||e.ctrlKey||e.metaKey)return;
  const n={ArrowLeft:'prev',ArrowRight:'next',Home:'first',End:'last'}[e.key];if(!n||!hist.length)return;e.preventDefault();setView(NAV[n](),n=='next')});
 h.on(root,'click',e=>{const b=e.target.closest('[data-g] button,[data-a]');if(!b)return;
  if(b.dataset.a){({undo,flip:()=>{flip=!flip;render()},new:newGame})[b.dataset.a]();return}
  const g=b.closest('[data-g]').dataset.g,v=b.dataset.v;if(opt[g]===v)return;opt[g]=v;st.set('chess-'+g,v);
  newGame()});
 const eNum=root.querySelector('.celo input'),eRng=root.querySelector('.erng'),eNote=root.querySelector('.enote');
 const setElo=v=>{v=Math.round(Math.max(100,Math.min(3000,+v||1200))/10)*10;opt.elo=v;st.set('chess-elo',v);eNum.value=eRng.value=v;
  eNote.textContent=v<400?'Brand new: mostly random moves':v<800?'Beginner: still learning how the pieces move':v<1200?'Casual: hangs pieces now and then':v<1500?'Club player: rarely blunders':v<1700?'Strong club player':v<2000?'Expert':v<2500?'Master: Stockfish thinks for about 2 seconds':'Grandmaster and beyond: full-strength Stockfish thinking'};
 setElo(opt.elo);
 h.on(eRng,'input',()=>setElo(eRng.value));h.on(eNum,'change',()=>setElo(eNum.value));
 h.on(root,'click',e=>{const b=e.target.closest('[data-e]');if(b)setElo(opt.elo+ +b.dataset.e)});
 newGame();
}};
})();
