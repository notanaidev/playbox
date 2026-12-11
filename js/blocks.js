PB.G.blocks={name:'Blocks',cat:'Arcade',blurb:'Stack falling pieces and clear full lines.',
help:'Left and Right move (hold to slide), Up or X rotates, Z rotates back, Down drops faster, Space drops at once, C or Shift holds a piece, P pauses. On touch: drag to move, tap to rotate, flick down to drop.',
art:`<rect width="160" height="100" fill="#10154a"/>${[[66,8,'#a78bfa'],[76,8,'#a78bfa'],[86,8,'#a78bfa'],[76,18,'#a78bfa'],[36,80,'#ff4f6b'],[46,80,'#ff4f6b'],[46,70,'#ff4f6b'],[56,70,'#ff4f6b'],[56,80,'#4fc3ff'],[66,80,'#4fc3ff'],[76,80,'#4fc3ff'],[86,80,'#4fc3ff'],[96,80,'#ffd23f'],[106,80,'#ffd23f'],[96,70,'#ffd23f'],[106,70,'#ffd23f'],[116,80,'#2e5bff'],[116,70,'#2e5bff'],[116,60,'#2e5bff'],[106,60,'#2e5bff'],[36,70,'#4ade80'],[36,60,'#4ade80'],[26,70,'#4ade80'],[26,80,'#ff8f5a']].map(([x,y,c])=>`<rect x="${x}" y="${y}" width="9.4" height="9.4" rx="2" fill="${c}"/><rect x="${x+1}" y="${y+1}" width="7.4" height="2" rx="1" fill="#fff" opacity=".4"/>`).join('')}<rect x="66" y="40" width="9.4" height="9.4" rx="2" fill="none" stroke="#a78bfa" opacity=".5"/>`,
start(h){
 const C=10,R=20,S=28,PX=104,BW=C*S,W=BW+PX*2,H=R*S,[c,g]=h.cv(W,H),fx=h.fx();
 const P={I:[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],O:[[1,1],[1,1]],T:[[0,1,0],[1,1,1],[0,0,0]],J:[[1,0,0],[1,1,1],[0,0,0]],L:[[0,0,1],[1,1,1],[0,0,0]],S:[[0,1,1],[1,1,0],[0,0,0]],Z:[[1,1,0],[0,1,1],[0,0,0]]};
 const K={I:'#4fc3ff',O:'#ffd23f',T:'#a78bfa',J:'#2e5bff',L:'#ff8f5a',S:'#4ade80',Z:'#ff4f6b'};
 let bd=[...Array(R)].map(()=>Array(C).fill(0)),bag=[],queue=[],cur=null,hold=null,canHold=1,n=0,lines=0,lvl=1,combo=-1,acc=0,lockT=0,lockN=0,soft=0,das=null,clearing=null,state='ready',deadT=0,time=0;
 const next=()=>{if(!bag.length)bag=Object.keys(P).sort(()=>Math.random()-.5);return bag.pop()};
 while(queue.length<3)queue.push(next());
 const rot=(m,d)=>d>0?m[0].map((_,i)=>m.map(r=>r[i]).reverse()):m[0].map((_,i)=>m.map(r=>r[r.length-1-i]));
 const fits=(m,px,py)=>m.every((r,y)=>r.every((v,x)=>!v||(px+x>=0&&px+x<C&&py+y<R&&(py+y<0||!bd[py+y][px+x]))));
 const spawn=t=>{t=t||queue.shift();queue.push(next());cur={t,m:P[t],x:t=='O'?4:3,y:t=='I'?-1:0};lockT=0;lockN=0;acc=0;if(!fits(cur.m,cur.x,cur.y))die()};
 const die=()=>{state='dead';deadT=0;h.sfx.hit();fx.shake(10)};
 const grounded=()=>!fits(cur.m,cur.x,cur.y+1);
 const mv=(dx,dy)=>{if(!fits(cur.m,cur.x+dx,cur.y+dy))return 0;cur.x+=dx;cur.y+=dy;if(dx&&grounded()&&lockN<15){lockT=0;lockN++}return 1};
 const turn=d=>{const m=rot(cur.m,d);for(const[ox,oy]of[[0,0],[-1,0],[1,0],[0,-1],[-2,0],[2,0],[-1,-1],[1,-1]])if(fits(m,cur.x+ox,cur.y+oy)){cur.m=m;cur.x+=ox;cur.y+=oy;if(lockN<15){lockT=0;lockN++}h.sfx.rotate();return}};
 const ghostY=()=>{let y=cur.y;while(fits(cur.m,cur.x,y+1))y++;return y};
 function lock(){let top=0;cur.m.forEach((r,y)=>r.forEach((v,x)=>{if(v){if(cur.y+y<0)top=1;else bd[cur.y+y][cur.x+x]=cur.t}}));
  if(top)return die();canHold=1;const full=[];bd.forEach((r,y)=>r.every(Boolean)&&full.push(y));
  if(full.length){const k=full.length;combo++;let pts=[0,100,300,500,800][k]*lvl+(combo>0?50*combo*lvl:0);n+=pts;h.score(n);h.sfx.clear(k);
   const word=['','','Double!','Triple!','Tetris!'][k];if(word)fx.text(PX+BW/2,full[0]*S,word,k==4?'#ffd23f':'#fff',k==4?38:30);if(combo>0)fx.text(PX+BW/2,full[0]*S+34,`Combo ${combo}`,'#ff8fa3',20);
   fx.text(PX+BW/2,full[full.length-1]*S+60,'+'+pts,'#c9d3ff',18);if(k==4){fx.shake(12);fx.flash(.35,'#ffd23f')}
   for(const y of full)for(let x=0;x<C;x++)fx.burst(PX+x*S+S/2,y*S+S/2,K[bd[y][x]],3,200,.7,5,120);
   clearing={rows:full,t:0};cur=null}
  else{combo=-1;h.sfx.drop();spawn()}}
 const finishClear=()=>{const k=clearing.rows.length;bd=bd.filter((_,y)=>!clearing.rows.includes(y));while(bd.length<R)bd.unshift(Array(C).fill(0));clearing=null;
  const ol=lvl;lines+=k;lvl=1+(lines/10|0);if(lvl>ol){h.sfx.level();fx.text(PX+BW/2,H/2,`Level ${lvl}`,'#7ee081',40)}spawn()};
 const hard=()=>{const y0=cur.y,gy=ghostY();n+=2*(gy-y0);h.score(n);cur.y=gy;
  cur.m.forEach((r,y)=>r.forEach((v,x)=>{if(v)fx.burst(PX+(cur.x+x)*S+S/2,(gy+y)*S+S,K[cur.t],2,90,.35,3,60)}));fx.shake(5);lock()};
 const doHold=()=>{if(!canHold)return;canHold=0;const t=cur.t;if(hold){spawn(hold)}else spawn();hold=t;h.sfx.flip()};
 const playing=()=>state=='play'&&cur&&!clearing;
 function act(a,down){if(a=='D')soft=down&&playing()?1:0;
  if((a=='L'||a=='R')&&!down){if(das?.d==(a=='L'?-1:1))das=null;return}if(!down||!playing())return;
  if(a=='L'||a=='R'){const d=a=='L'?-1:1;if(mv(d,0))h.sfx.step();das={d,t:0,r:0}}
  else if(a=='CW'||a=='CCW')turn(a=='CW'?1:-1);else if(a=='HD')hard();else if(a=='HOLD')doHold()}
 const KM={ArrowLeft:'L',a:'L',A:'L',ArrowRight:'R',d:'R',D:'R',ArrowDown:'D',s:'D',S:'D',ArrowUp:'CW',w:'CW',W:'CW',x:'CW',X:'CW',z:'CCW',Z:'CCW',' ':'HD',c:'HOLD',C:'HOLD',Shift:'HOLD'};
 h.on(window,'keydown',e=>{const a=KM[e.key];if(!a||e.target.closest('input'))return;e.preventDefault();if(!e.repeat)act(a,true)});
 h.on(window,'keyup',e=>{const a=KM[e.key];if(a)act(a,false)});
 h.pad(['hold','left','rot','right','down','space'],(k,d)=>act({hold:'HOLD',left:'L',rot:'CW',right:'R',down:'D',space:'HD'}[k],d));
 let tp=null;c.style.touchAction='none';
 h.on(c,'pointerdown',e=>{if(e.pointerType=='mouse')return;tp={x:e.clientX,y:e.clientY,t:performance.now(),sx:0,sy:0,m:0};c.setPointerCapture(e.pointerId)});
 h.on(c,'pointermove',e=>{if(!tp||!playing())return;const k=W/c.getBoundingClientRect().width,dx=(e.clientX-tp.x)*k,dy=(e.clientY-tp.y)*k,cx=Math.trunc(dx/(S*.85)),cy=Math.trunc(dy/S);
  while(tp.sx<cx){mv(1,0);tp.sx++;tp.m=1}while(tp.sx>cx){mv(-1,0);tp.sx--;tp.m=1}while(tp.sy<cy){if(mv(0,1))n++;tp.sy++;tp.m=1}});
 h.on(c,'pointerup',e=>{if(!tp)return;const k=W/c.getBoundingClientRect().width,dx=(e.clientX-tp.x)*k,dy=(e.clientY-tp.y)*k,dt=performance.now()-tp.t;
  if(playing()){if(dy>S*2&&dt<280&&Math.abs(dx)<S*1.5)hard();else if(!tp.m&&Math.hypot(dx,dy)<14)turn(1)}tp=null});
 h.pausable();
 h.ready('Blocks','Press any arrow key or tap to start',()=>{state='play';spawn()});

 function cell(x,y,col,a=1){g.globalAlpha=a;g.fillStyle=col;g.beginPath();g.roundRect(x+1,y+1,S-2,S-2,5);g.fill();
  g.fillStyle='rgba(255,255,255,.38)';g.beginPath();g.roundRect(x+3,y+3,S-6,5,2.5);g.fill();g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x+4,y+S-6,S-8,3);g.globalAlpha=1}
 function mini(t,cx,cy,sz){if(!t)return;const m=P[t],cs=[];m.forEach((r,y)=>r.forEach((v,x)=>v&&cs.push([x,y])));const x0=Math.min(...cs.map(p=>p[0])),x1=Math.max(...cs.map(p=>p[0])),y0=Math.min(...cs.map(p=>p[1])),y1=Math.max(...cs.map(p=>p[1]));
  g.save();g.translate(cx-(x1-x0+1)*sz/2,cy-(y1-y0+1)*sz/2);g.scale(sz/S,sz/S);for(const[x,y]of cs)cell((x-x0)*S,(y-y0)*S,K[t]);g.restore()}
 function panel(x,y,w,ht,label){g.fillStyle='#141a5c';g.beginPath();g.roundRect(x,y,w,ht,12);g.fill();g.fillStyle='#8f9bd6';g.font='600 15px Fredoka,sans-serif';g.textAlign='center';g.fillText(label,x+w/2,y+22)}
 function draw(){g.fillStyle='#0b0f2a';g.fillRect(0,0,W,H);g.save();fx.pre(g);
  g.fillStyle='#10154a';g.fillRect(PX,0,BW,H);g.strokeStyle='rgba(255,255,255,.045)';g.lineWidth=1;
  for(let i=1;i<C;i++){g.beginPath();g.moveTo(PX+i*S+.5,0);g.lineTo(PX+i*S+.5,H);g.stroke()}for(let j=1;j<R;j++){g.beginPath();g.moveTo(PX,j*S+.5);g.lineTo(PX+BW,j*S+.5);g.stroke()}
  const greyRows=state=='dead'?Math.min(R,deadT/.8*R|0):0;
  bd.forEach((r,y)=>r.forEach((v,x)=>v&&cell(PX+x*S,y*S,y>=R-greyRows?'#5a6190':K[v])));
  if(clearing){const a=1-clearing.t/.32;g.fillStyle=`rgba(255,255,255,${.85*a})`;for(const y of clearing.rows)g.fillRect(PX,y*S,BW,S)}
  if(cur&&state!='ready'){const gy=ghostY();g.lineWidth=2;cur.m.forEach((r,y)=>r.forEach((v,x)=>{if(!v)return;g.strokeStyle=K[cur.t];g.globalAlpha=.45;g.beginPath();g.roundRect(PX+(cur.x+x)*S+3,(gy+y)*S+3,S-6,S-6,5);g.stroke();g.globalAlpha=1;
   if(cur.y+y>=0)cell(PX+(cur.x+x)*S,(cur.y+y)*S,state=='dead'?'#5a6190':K[cur.t])}))}
  g.strokeStyle='#2a3490';g.lineWidth=3;g.strokeRect(PX-1.5,-2,BW+3,H+4);
  panel(10,10,PX-20,96,'Hold');mini(hold,PX/2,66,18);if(hold&&!canHold){g.fillStyle='rgba(11,15,42,.55)';g.fillRect(10,30,PX-20,72)}
  panel(10,120,PX-20,150,'');g.textAlign='center';[['Level',lvl,150],['Lines',lines,214]].forEach(([l,v,y])=>{g.fillStyle='#8f9bd6';g.font='600 15px Fredoka,sans-serif';g.fillText(l,PX/2,y);g.fillStyle='#fff';g.font='700 30px Fredoka,sans-serif';g.fillText(v,PX/2,y+34)});
  panel(PX+BW+10,10,PX-20,250,'Next');queue.forEach((t,i)=>mini(t,PX+BW+PX/2,(i?110+i*62:66),i?15:19));
  fx.draw(g,W,H);g.restore()}
 h.loop(dt=>{time+=dt;fx.step(dt,300);
  if(state=='play'){if(clearing){if((clearing.t+=dt)>.32)finishClear()}
   else if(cur){if(das){das.t+=dt;if(das.t>.17){das.r+=dt;while(das.r>.045){das.r-=.045;mv(das.d,0)}}}
    const iv=soft?.035:Math.max(.04,.8*Math.pow(.83,lvl-1));
    if(grounded()){lockT+=dt;if(lockT>.5)lock()}else{acc+=dt;while(acc>iv&&cur&&!grounded()){acc-=iv;cur.y++;if(soft){n++;h.score(n)}}}}}
  else if(state=='dead'&&(deadT+=dt)>1.2)h.over('Game over',false,`Level ${lvl} · ${lines} lines · Score ${n}`);
  draw()});
}};
