PB.G.snake={name:'Snake',cat:'Arcade',blurb:'Eat, grow, and never bite your own tail.',
help:'Arrow keys or WASD to steer, P to pause. On touch, swipe anywhere on the board. Golden apples are worth 5 but vanish fast.',
art:`<rect width="160" height="100" fill="#15803d"/><path d="M28 68H66V44H112" fill="none" stroke="#1d6b3a" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 68H66V44H112" fill="none" stroke="#7ee081" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="112" cy="44" r="8" fill="#c6ff8e" stroke="#1d6b3a" stroke-width="2"/><circle cx="114" cy="40.5" r="2" fill="#11152e"/><circle cx="114" cy="47.5" r="2" fill="#11152e"/><path d="M120 44h6l2-2m-2 2l2 2" stroke="#ff4f6b" stroke-width="1.5" fill="none"/><circle cx="140" cy="45" r="7" fill="#ff4f6b"/><path d="M140 38q2-5 6-5" stroke="#5b3a1a" stroke-width="2" fill="none"/><ellipse cx="137" cy="42" rx="2" ry="1.4" fill="#fff" opacity=".6"/>`,
start(h){
 const N=20,S=22,W=N*S,[,g]=h.cv(W,W),fx=h.fx();
 let s=[[9,10],[8,10],[7,10],[6,10]],prev=s.map(p=>[...p]),d=[1,0],q=[],f,gold=null,dead=0,deathT=0,n=0,step=.14,acc=0,go=0,time=0,eatT=0;
 const same=(a,b)=>a&&b&&a[0]==b[0]&&a[1]==b[1];
 const free=()=>{let p;do p=[Math.random()*N|0,Math.random()*N|0];while(s.some(o=>same(o,p))||same(f,p)||same(gold?.p,p));return p};
 f=free();
 const V={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
 const turn=k=>{const v=V[k];if(!v||dead)return;const l=q.length?q[q.length-1]:d;if((v[0]==-l[0]&&v[1]==-l[1])||same(v,l))return;if(q.length<3)q.push(v)};
 h.keys(turn);h.swipe(turn);h.pausable();
 h.ready('Snake','Press an arrow key or tap to start',()=>{go=1});
 const eat=(p,pts,col)=>{n+=pts;h.score(n);const cx=p[0]*S+S/2,cy=p[1]*S+S/2;fx.burst(cx,cy,col,pts>1?26:14,pts>1?220:150,.6,4);fx.text(cx,cy-8,'+'+pts,pts>1?'#ffd23f':'#fff',pts>1?26:20);eatT=.18};
 const tick=()=>{if(q.length)d=q.shift();prev=s.map(p=>[...p]);const hd=[s[0][0]+d[0],s[0][1]+d[1]];
  if(hd[0]<0||hd[1]<0||hd[0]>=N||hd[1]>=N||s.slice(0,-1).some(p=>same(p,hd))){dead=1;acc=0;h.sfx.hit();fx.shake(16);fx.flash(.35,'#ff4f6b');fx.burst(s[0][0]*S+S/2,s[0][1]*S+S/2,['#c6ff8e','#7ee081','#fff'],34,240,.9,5);return}
  s.unshift(hd);
  if(same(hd,f)){eat(f,1,['#ff4f6b','#ffb3c0']);h.sfx.eat();step=Math.max(.065,step-.0035);f=free();if(!gold&&n>=4&&Math.random()<.18)gold={p:free(),t:5}}
  else if(same(hd,gold?.p)){eat(gold.p,5,['#ffd23f','#fff3b0']);h.sfx.gold();gold=null}
  else s.pop();
  if(s.length>prev.length)prev.push(prev[prev.length-1])};
 const lerp=(a,b,t)=>a+(b-a)*t;
 function apple(x,y,r,c,hi){g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(x,y+r*.9,r*.8,r*.3,0,0,7);g.fill();
  g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle=hi;g.beginPath();g.ellipse(x-r*.35,y-r*.35,r*.3,r*.2,-.6,0,7);g.fill();
  g.strokeStyle='#5b3a1a';g.lineWidth=2;g.beginPath();g.moveTo(x,y-r*.8);g.quadraticCurveTo(x+1,y-r*1.4,x+r*.5,y-r*1.6);g.stroke();
  g.fillStyle='#4ade80';g.beginPath();g.ellipse(x+r*.6,y-r*1.2,r*.45,r*.22,-.5,0,7);g.fill()}
 function draw(){const t=dead?1:Math.min(1,acc/step);g.save();fx.pre(g);
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){g.fillStyle=(i+j)%2?'#12472f':'#0f3d2a';g.fillRect(i*S,j*S,S,S)}
  const bob=Math.sin(time*5)*1.5;apple(f[0]*S+S/2,f[1]*S+S/2+bob,S*.38,'#ff4f6b','rgba(255,255,255,.55)');
  if(gold){const gx=gold.p[0]*S+S/2,gy=gold.p[1]*S+S/2;if(gold.t>1.5||(time*8|0)%2){apple(gx,gy+bob,S*.4,'#ffd23f','#fff');
   g.strokeStyle='rgba(255,210,63,.8)';g.lineWidth=3;g.beginPath();g.arc(gx,gy,S*.75,-Math.PI/2,-Math.PI/2+6.283*gold.t/5);g.stroke()}}
  const L=(i)=>[(lerp(prev[i][0],s[i][0],t))*S+S/2,(lerp(prev[i][1],s[i][1],t))*S+S/2];
  const last=s.length-1,pts=[L(0),...s.slice(1).map(p=>[p[0]*S+S/2,p[1]*S+S/2]),L(last)];
  g.lineCap=g.lineJoin='round';const path=()=>{g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p)};
  const fat=S*.8*(1+eatT*.8);path();g.strokeStyle='#1d6b3a';g.lineWidth=fat+5;g.stroke();path();g.strokeStyle=dead&&(time*10|0)%2?'#ff8fa3':'#7ee081';g.lineWidth=fat;g.stroke();
  g.save();g.translate(-2,-2.5);path();g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=S*.22;g.stroke();g.restore();
  const[hx,hy]=pts[0],px=-d[1],py=d[0];g.fillStyle='#c6ff8e';g.strokeStyle='#1d6b3a';g.lineWidth=2.5;g.beginPath();g.arc(hx,hy,S*.5,0,7);g.fill();g.stroke();
  if(!dead&&(time%2.2)<.25){g.strokeStyle='#ff4f6b';g.lineWidth=2;g.beginPath();const tx=hx+d[0]*S*.5,ty=hy+d[1]*S*.5;g.moveTo(tx,ty);g.lineTo(tx+d[0]*8,ty+d[1]*8);g.lineTo(tx+d[0]*11+px*3,ty+d[1]*11+py*3);g.moveTo(tx+d[0]*8,ty+d[1]*8);g.lineTo(tx+d[0]*11-px*3,ty+d[1]*11-py*3);g.stroke()}
  for(const k of[1,-1]){const ex=hx+d[0]*4+px*5.5*k,ey=hy+d[1]*4+py*5.5*k;g.fillStyle='#fff';g.beginPath();g.arc(ex,ey,4,0,7);g.fill();g.fillStyle='#11152e';
   if(dead){g.strokeStyle='#11152e';g.lineWidth=2;g.beginPath();g.moveTo(ex-2.5,ey-2.5);g.lineTo(ex+2.5,ey+2.5);g.moveTo(ex+2.5,ey-2.5);g.lineTo(ex-2.5,ey+2.5);g.stroke()}
   else{g.beginPath();g.arc(ex+d[0]*1.6,ey+d[1]*1.6,2.1,0,7);g.fill()}}
  fx.draw(g,W,W);g.restore()}
 h.loop(dt=>{time+=dt;fx.step(dt,0);eatT=Math.max(0,eatT-dt);
  if(go&&!dead){acc+=dt;while(acc>=step&&!dead){acc-=step;tick()}if(gold&&(gold.t-=dt)<=0)gold=null}
  if(dead&&(deathT+=dt)>1)h.over('Game over',false,`Length ${s.length} · Score ${n}`);
  draw()});
}};
