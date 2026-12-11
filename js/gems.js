PB.G.gems={name:'Gems',cat:'Puzzle',blurb:'Swap gems to line up three or more. Chain combos against the clock.',help:'Swap two neighbouring gems by dragging one onto the other (or tap one, then the other) to line up three or more of a kind. Cascades multiply your points; matching four or more adds 2 seconds. You have 90 seconds.',
art:`<rect width="160" height="100" fill="#1b2470"/>${[...Array(28)].map((_,i)=>{const c=i%7,r=i/7|0,t=[0,1,2,0,3,4,5,2,2,4,1,3,0,1,5,3,0,2,4,4,4,1,5,0,1,2,3,0][i],x=17+c*21,y=13+r*21,col=['#ff3d6e','#2e7bff','#22c55e','#ffc400','#a855f7','#ff8a1f'][t];
 const sh=t==1?`<path d="M${x} ${y-8}l7 8-7 8-7-8z" fill="${col}"/>`:t==3?`<path d="M${x} ${y-8}l8 14h-16z" fill="${col}"/>`:t==2?`<rect x="${x-7}" y="${y-7}" width="14" height="14" rx="3" fill="${col}"/>`:t==0?`<path d="M${x-7} ${y-4}l7-4 7 4v8l-7 4-7-4z" fill="${col}"/>`:`<circle cx="${x}" cy="${y}" r="7.5" fill="${col}"/>`;return sh+`<circle cx="${x-2.5}" cy="${y-3}" r="2" fill="#fff" opacity=".6"/>`}).join('')}<rect x="7" y="65" width="64" height="18" rx="6" fill="none" stroke="#fff" stroke-width="2"/>`,
start(h){
 const N=8,S=56,OX=14,OY=64,W=OX*2+N*S,H=OY+N*S+14,[c,g]=h.cv(W,H),fx=h.fx(),TIME=90;
 const GC=['#ff3d6e','#2e7bff','#22c55e','#ffc400','#a855f7','#ff8a1f'],GD=['#b3123f','#1446b3','#15803d','#b38700','#6b21a8','#b85600'];
 let grid,phase='fall',sel=null,down=null,combo=0,n=0,time=TIME,clearT=0,dying=[],idleT=0,hint=null,started=0,ended=0,swapPair=null,t=0;
 const mk=(tp,r,cc)=>({t:tp,r,c:cc,x:cc,y:r,vy:0,sw:0,land:0});
 grid=[...Array(N)].map(()=>Array(N).fill(null));
 for(let r=0;r<N;r++)for(let cc=0;cc<N;cc++){let tp;do tp=Math.random()*6|0;while((cc>=2&&grid[r][cc-1].t==tp&&grid[r][cc-2].t==tp)||(r>=2&&grid[r-1][cc].t==tp&&grid[r-2][cc].t==tp));const gm=mk(tp,r,cc);gm.y=r-N-1-cc*.15;grid[r][cc]=gm}
 function matches(){const m=new Set(),groups=[];const scan=(get)=>{for(let a=0;a<N;a++){let run=1;for(let b=1;b<=N;b++){const cur=b<N?get(a,b):null,prev=get(a,b-1);if(cur&&prev&&cur.t==prev.t)run++;else{if(run>=3){const gp=[];for(let k=b-run;k<b;k++){m.add(get(a,k));gp.push(get(a,k))}groups.push(gp)}run=1}}}};
  scan((a,b)=>grid[a][b]);scan((a,b)=>grid[b][a]);return{m,groups}}
 function hasMove(){const T=grid.map(r=>r.map(x=>x.t)),at=(r,cc)=>r>=0&&r<N&&cc>=0&&cc<N?T[r][cc]:-1;
  const line=(r,cc)=>{const tp=T[r][cc];let a=1,b=1;for(let k=cc-1;at(r,k)==tp;k--)a++;for(let k=cc+1;at(r,k)==tp;k++)a++;for(let k=r-1;at(k,cc)==tp;k--)b++;for(let k=r+1;at(k,cc)==tp;k++)b++;return a>=3||b>=3};
  for(let r=0;r<N;r++)for(let cc=0;cc<N;cc++)for(const[dr,dc]of[[0,1],[1,0]]){const r2=r+dr,c2=cc+dc;if(r2>=N||c2>=N)continue;
   [T[r][cc],T[r2][c2]]=[T[r2][c2],T[r][cc]];const ok=line(r,cc)||line(r2,c2);[T[r][cc],T[r2][c2]]=[T[r2][c2],T[r][cc]];if(ok)return[[r,cc],[r2,c2]]}return null}
 function swap(a,b,ph){const A=grid[a[0]][a[1]],B=grid[b[0]][b[1]];grid[a[0]][a[1]]=B;grid[b[0]][b[1]]=A;[A.r,A.c,B.r,B.c]=[b[0],b[1],a[0],a[1]];A.sw=B.sw=1;swapPair=[a,b];phase=ph}
 function clear(){const{m,groups}=matches();dying=[...m];clearT=0;phase='clear';const mult=combo+1;
  for(const gp of groups){const pts=10*gp.length*mult+(gp.length>3?40*(gp.length-3):0);n+=pts;const cx=OX+(gp.reduce((s,x)=>s+x.c,0)/gp.length+.5)*S,cy=OY+(gp.reduce((s,x)=>s+x.r,0)/gp.length+.5)*S;
   fx.text(cx,cy,'+'+pts,'#fff',gp.length>3?26:20);if(gp.length>3&&started){time=Math.min(TIME,time+2);fx.text(cx,cy+26,'+2s','#7ee081',18)}}
  for(const x of dying)fx.burst(OX+(x.c+.5)*S,OY+(x.r+.5)*S,[GC[x.t],'#fff'],7,170,.55,4);
  if(combo>0)fx.text(W/2,OY+N*S/2,`Combo x${mult}`,'#ffd23f',34);h.score(n);h.sfx.clear(Math.min(4,mult+1));if(combo>1)fx.shake(4+combo*2)}
 function collapse(){for(const x of dying)grid[x.r][x.c]=null;for(let cc=0;cc<N;cc++){let wr=N-1;for(let r=N-1;r>=0;r--){const x=grid[r][cc];if(x){if(wr!=r){grid[wr][cc]=x;grid[r][cc]=null;x.r=wr}wr--}}
  for(let r=wr;r>=0;r--){const x=mk(Math.random()*6|0,r,cc);x.y=r-wr-1.2;grid[r][cc]=x}}phase='fall'}
 function shuffle(){const ts=grid.flat().map(x=>x.t);do{ts.sort(()=>Math.random()-.5);grid.forEach((row,r)=>row.forEach((x,cc)=>{x.t=ts[r*N+cc];x.y=r-N-1}))}while(matches().m.size||!hasMove());phase='fall';fx.text(W/2,OY+N*S/2,'Shuffle!','#fff',34);h.sfx.slide()}
 const adj=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])==1;
 const trySwap=(a,b)=>{if(phase!='idle'||ended||b[0]<0||b[0]>=N||b[1]<0||b[1]>=N)return;started=1;hint=null;idleT=0;swap(a,b,'swap');h.sfx.move()};
 const cell=e=>{const r=c.getBoundingClientRect(),k=W/r.width,x=(e.clientX-r.left)*k-OX,y=(e.clientY-r.top)*k-OY,cc=Math.floor(x/S),rr=Math.floor(y/S);return rr>=0&&rr<N&&cc>=0&&cc<N?[rr,cc]:null};
 c.style.touchAction='none';
 h.on(c,'pointerdown',e=>{if(phase!='idle'||ended)return;const p=cell(e);if(!p)return;if(sel&&adj(sel,p)){trySwap(sel,p);sel=null;return}sel=p;down={p,x:e.clientX,y:e.clientY};h.sfx.tap()});
 h.on(c,'pointermove',e=>{if(!down)return;const k=W/c.getBoundingClientRect().width,dx=(e.clientX-down.x)*k,dy=(e.clientY-down.y)*k;if(Math.max(Math.abs(dx),Math.abs(dy))<S*.35)return;
  const p=down.p,q=Math.abs(dx)>Math.abs(dy)?[p[0],p[1]+Math.sign(dx)]:[p[0]+Math.sign(dy),p[1]];down=null;sel=null;trySwap(p,q)});
 for(const ev of['pointerup','pointercancel'])h.on(c,ev,()=>down=null);
 h.pausable();
 function gem(tp,x,y,s,a=1){const r=S*.38*s;if(r<=0)return;g.save();g.translate(x,y);g.globalAlpha=a;const gr=g.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.1);gr.addColorStop(0,'#fff');gr.addColorStop(.25,GC[tp]);gr.addColorStop(1,GD[tp]);
  g.fillStyle=gr;g.strokeStyle=GD[tp];g.lineWidth=2;g.beginPath();
  const poly=(k,rot,rad=r)=>{for(let i=0;i<k;i++){const an=rot+i/k*6.283;g.lineTo(Math.cos(an)*rad,Math.sin(an)*rad)}g.closePath()};
  if(tp==0)poly(6,Math.PI/6);else if(tp==1)poly(4,-Math.PI/2,r*1.1);else if(tp==2)poly(8,Math.PI/8,r*1.02);else if(tp==3){g.moveTo(0,-r*1.05);g.lineTo(r*1.05,r*.8);g.lineTo(-r*1.05,r*.8);g.closePath()}
  else if(tp==4)g.arc(0,0,r,0,7);else{for(let i=0;i<10;i++){const an=-Math.PI/2+i/10*6.283,rad=i%2?r*.5:r*1.08;g.lineTo(Math.cos(an)*rad,Math.sin(an)*rad)}g.closePath()}
  g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(-r*.3,-r*.38,r*.28,r*.14,-.6,0,7);g.fill();g.restore()}
 function draw(){g.fillStyle='#10154a';g.fillRect(0,0,W,H);g.save();fx.pre(g);
  const frac=Math.max(0,time/TIME),bw=W-OX*2;g.fillStyle='#232b78';g.beginPath();g.roundRect(OX,18,bw,22,11);g.fill();
  g.fillStyle=frac>.5?'#7ee081':frac>.2?'#ffd23f':'#ff4f6b';g.beginPath();g.roundRect(OX,18,Math.max(22,bw*frac),22,11);g.fill();
  g.fillStyle='#fff';g.font='700 15px Fredoka,sans-serif';g.textAlign='center';g.fillText(started?`${Math.ceil(time)}s`:'Make a match to start the clock',W/2,34);
  for(let r=0;r<N;r++)for(let cc=0;cc<N;cc++){g.fillStyle=(r+cc)%2?'#1b2470':'#202a80';g.fillRect(OX+cc*S,OY+r*S,S,S)}
  if(sel){g.fillStyle='rgba(255,210,63,.35)';g.beginPath();g.roundRect(OX+sel[1]*S+2,OY+sel[0]*S+2,S-4,S-4,10);g.fill()}
  g.save();g.beginPath();g.rect(OX,OY,N*S,N*S);g.clip();
  for(const row of grid)for(const x of row){if(!x)continue;let s=1;if(dying.includes(x)&&phase=='clear')s=Math.max(0,1-clearT/.22)*(1+clearT);
   if(hint&&hint.some(([r,cc])=>r==x.r&&cc==x.c))s*=1+Math.sin(t*10)*.08;if(x.land)s*=1+x.land*.5;
   const sq=x.land?1-x.land*.8:1;gem(x.t,OX+(x.x+.5)*S,OY+(x.y+.5)*S+(1-sq)*6,s)}
  g.restore();fx.draw(g,W,H);g.restore()}
 h.loop(dt=>{t+=dt;fx.step(dt,250);if(started&&!ended)time=Math.max(0,time-dt);let moving=false;
  for(const row of grid)for(const x of row){if(!x)continue;x.land=Math.max(0,x.land-dt);
   if(x.sw){const d=7*dt;x.x+=Math.sign(x.c-x.x)*Math.min(d,Math.abs(x.c-x.x));x.y+=Math.sign(x.r-x.y)*Math.min(d,Math.abs(x.r-x.y));if(x.x==x.c&&x.y==x.r)x.sw=0;else moving=true}
   else{x.x=x.c;if(x.y<x.r){x.vy+=45*dt;x.y=Math.min(x.r,x.y+x.vy*dt);if(x.y==x.r){x.vy=0;x.land=.12}else moving=true}else x.y=x.r}}
  if(!moving){if(phase=='swap'){if(matches().m.size){combo=0;clear()}else{swap(swapPair[0],swapPair[1],'back');h.sfx.wrong()}}
   else if(phase=='back')phase='idle';
   else if(phase=='fall'){if(matches().m.size){if(started)combo++;clear()}else{phase='idle';combo=0;if(!hasMove())shuffle()}}}
  if(phase=='clear'&&(clearT+=dt)>.22){collapse();dying=[]}
  if(phase=='idle'){idleT+=dt;if(idleT>5&&!hint)hint=hasMove();if(started&&time<=0&&!ended){ended=1;h.after(300,()=>h.over('Time’s up!',n>=1000,`Score ${n}`))}}
  draw()});
}};
