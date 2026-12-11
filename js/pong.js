PB.G.pong={name:'Pong',cat:'Arcade',blurb:'The original bat-and-ball duel. First to seven.',help:'Move your paddle (left) with the mouse, a finger, W and S, or the Up and Down keys. Hitting the ball near the paddle’s edge sends it at a steeper angle. First to 7 wins. P pauses.',
art:`<rect width="160" height="100" fill="#11152e"/><path d="M80 6v88" stroke="#3a4380" stroke-width="2" stroke-dasharray="6 5"/><rect x="12" y="30" width="6" height="26" rx="3" fill="#ff4f8b"/><rect x="142" y="50" width="6" height="26" rx="3" fill="#4fc3ff"/><circle cx="106" cy="40" r="4" fill="#ffd23f"/><circle cx="98" cy="44" r="3" fill="#ffd23f" opacity=".4"/><circle cx="91" cy="48" r="2" fill="#ffd23f" opacity=".2"/><text x="58" y="26" font-family="Fredoka" font-weight="700" font-size="18" fill="#c9d3ff" text-anchor="middle">3</text><text x="102" y="26" font-family="Fredoka" font-weight="700" font-size="18" fill="#c9d3ff" text-anchor="middle">2</text>`,
start(h){
 const W=680,H=420,PH=74,PW=12,R=7,[c,g]=h.cv(W,H),fx=h.fx(),lvl=+h.store.get('pong-lv',1);
 const row=document.createElement('div');row.className='row';row.innerHTML=['Easy','Normal','Hard'].map((l,i)=>`<button class="chip" data-l="${i}" aria-pressed="${i==lvl}">${l}</button>`).join('');h.stage.prepend(row);
 h.on(row,'click',e=>{const b=e.target.closest('[data-l]');if(b){h.store.set('pong-lv',+b.dataset.l);PB.run('pong')}});
 let p={y:H/2},q={y:H/2,v:0},ball,sp=0,me=0,cpu=0,serveT=1.2,serveDir=1,k={},ptr=null,trail=[],rally=0,state='play',endT=0,aimErr=0,time=0;
 const reset=d=>{ball={x:W/2,y:H/2,vx:0,vy:0};serveDir=d;serveT=1.1;trail=[];rally=0};reset(Math.random()<.5?1:-1);
 h.on(window,'keydown',e=>{if(/^(ArrowUp|ArrowDown|w|s|W|S)$/.test(e.key)){e.preventDefault();k[e.key.toLowerCase()]=1}});h.on(window,'keyup',e=>k[e.key.toLowerCase()]=0);
 c.style.touchAction='none';h.on(c,'pointermove',e=>{const r=c.getBoundingClientRect();ptr=(e.clientY-r.top)*H/r.height});h.on(c,'pointerdown',e=>{const r=c.getBoundingClientRect();ptr=(e.clientY-r.top)*H/r.height});
 h.pausable();
 const serve=()=>{sp=[330,370,410][lvl];const a=(Math.random()-.5)*.8;ball.vx=Math.cos(a)*sp*serveDir;ball.vy=Math.sin(a)*sp};
 function paddleHit(py,side){const off=Math.max(-1,Math.min(1,(ball.y-py)/(PH/2))),a=off*1.0;sp=Math.min(sp*1.05,980);ball.vx=Math.cos(a)*sp*side;ball.vy=Math.sin(a)*sp;rally++;
  h.sfx.bounce();fx.burst(ball.x,ball.y,side>0?'#ff4f8b':'#4fc3ff',10,180,.4,3);fx.shake(3+rally*.3);aimErr=(Math.random()-.5)*[110,60,24][lvl]}
 function point(toMe){toMe?me++:cpu++;h.score(me);fx.shake(14);fx.flash(.25,toMe?'#ff4f8b':'#4fc3ff');fx.burst(toMe?W:0,ball.y,toMe?'#ff4f8b':'#4fc3ff',30,260,.8,4);
  (toMe?h.sfx.point:h.sfx.wrong)();if(me>=7||cpu>=7){state='end';endT=0;return}reset(toMe?-1:1)}
 function update(dt){time+=dt;
  if(ptr!=null)p.y+=(ptr-p.y)*Math.min(1,dt*18);if(k.arrowup||k.w)p.y-=520*dt;if(k.arrowdown||k.s)p.y+=520*dt;p.y=Math.max(PH/2,Math.min(H-PH/2,p.y));
  const target=ball.vx>0?ball.y+aimErr:H/2,maxV=[260,380,520][lvl]+me*8;q.v=Math.max(-maxV,Math.min(maxV,(target-q.y)*7));q.y+=q.v*dt;q.y=Math.max(PH/2,Math.min(H-PH/2,q.y));
  if(serveT>0){serveT-=dt;if(serveT<=0)serve();return}
  const steps=Math.ceil(Math.hypot(ball.vx,ball.vy)*dt/5);for(let i=0;i<steps;i++){ball.x+=ball.vx*dt/steps;ball.y+=ball.vy*dt/steps;
   if(ball.y<R){ball.y=R;ball.vy*=-1;h.sfx.step()}if(ball.y>H-R){ball.y=H-R;ball.vy*=-1;h.sfx.step()}
   if(ball.vx<0&&ball.x-R<34+PW&&ball.x>26&&Math.abs(ball.y-p.y)<PH/2+R){ball.x=34+PW+R;paddleHit(p.y,1)}
   if(ball.vx>0&&ball.x+R>W-34-PW&&ball.x<W-26&&Math.abs(ball.y-q.y)<PH/2+R){ball.x=W-34-PW-R;paddleHit(q.y,-1)}
   if(ball.x<-20){point(false);break}if(ball.x>W+20){point(true);break}}
  trail.push([ball.x,ball.y]);if(trail.length>12)trail.shift()}
 function draw(){g.save();fx.pre(g);g.fillStyle='#0d1133';g.fillRect(0,0,W,H);
  g.fillStyle='#232a66';for(let y=8;y<H;y+=26)g.fillRect(W/2-2,y,4,14);
  g.font='700 72px Fredoka,sans-serif';g.textAlign='center';g.fillStyle='#2c3478';g.fillText(me,W/2-90,90);g.fillText(cpu,W/2+90,90);
  g.font='600 14px Fredoka,sans-serif';g.fillStyle='#5a64a8';g.fillText('You',W/2-90,112);g.fillText('Computer',W/2+90,112);
  trail.forEach(([x,y],i)=>{g.globalAlpha=i/trail.length*.4;g.fillStyle='#ffd23f';g.beginPath();g.arc(x,y,R*i/trail.length,0,7);g.fill()});g.globalAlpha=1;
  for(const[x,y,col]of[[34,p.y,'#ff4f8b'],[W-34-PW,q.y,'#4fc3ff']]){g.shadowColor=col;g.shadowBlur=18;g.fillStyle=col;g.beginPath();g.roundRect(x,y-PH/2,PW,PH,6);g.fill()}
  g.shadowColor='#ffd23f';g.shadowBlur=16;g.fillStyle='#ffe680';g.beginPath();g.arc(ball.x,ball.y,R,0,7);g.fill();g.shadowBlur=0;
  if(serveT>0&&state=='play'){g.fillStyle='#c9d3ff';g.font='700 40px Fredoka,sans-serif';g.fillText(Math.min(3,Math.ceil(serveT/.37)),W/2,H/2+60)}
  if(rally>=5){g.fillStyle='#ffd23f';g.font='600 16px Fredoka,sans-serif';g.fillText(`Rally ${rally}`,W/2,H-16)}
  fx.draw(g,W,H);g.restore()}
 h.loop(dt=>{fx.step(dt,0);if(state=='play')update(dt);else if((endT+=dt)>1)h.over(me>cpu?'You win!':'Computer wins',me>cpu,`${me} to ${cpu}`);draw()});
}};
