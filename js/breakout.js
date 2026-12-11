PB.G.breakout={name:'Breakout',cat:'Arcade',blurb:'Bounce the ball, smash every brick, catch power-ups.',
help:'Move the mouse or drag to steer, or hold the arrow keys. Click, tap or Space launches. Silver bricks take two hits. Catch W for a wide paddle, M for multi-ball, S to slow down and a heart for a life. P pauses.',
art:`<rect width="160" height="100" fill="#10154a"/>${['#ff4f8b','#ff8f5a','#ffd23f','#7ee081','#4fc3ff'].map((c,r)=>[0,1,2,3,4,5,6,7].filter(i=>!(r==4&&i%3==1)&&!(r==3&&i==5)).map(i=>`<rect x="${8+i*18.3}" y="${10+r*9}" width="16" height="7" rx="1.5" fill="${c}"/><rect x="${8+i*18.3}" y="${10+r*9}" width="16" height="2" rx="1" fill="#fff" opacity=".35"/>`).join('')).join('')}<circle cx="100" cy="66" r="3" fill="#ffd23f" opacity=".3"/><circle cx="96" cy="70" r="4" fill="#ffd23f"/><rect x="104" y="56" width="14" height="7" rx="3.5" fill="#ff4f8b"/><text x="111" y="62" font-size="6" font-family="Fredoka" font-weight="700" fill="#fff" text-anchor="middle">M</text><rect x="58" y="88" width="40" height="6" rx="3" fill="#fff"/>`,
start(h){
 const W=480,H=400,PY=H-30,R=6,[c,g]=h.cv(W,H),fx=h.fx();
 const COL=['#ff4f8b','#ff8f5a','#ffd23f','#7ee081','#4fc3ff','#8f7bff'];
 const LV=[['1111111111','1111111111','1111111111','1111111111','1111111111','1111111111'],
  ['2222222222','1111111111','.11111111.','..111111..','...1111...','....11....'],
  ['2.2.2.2.2.','.1.1.1.1.1','1.1.1.1.1.','.2.2.2.2.2','1.1.1.1.1.','.1.1.1.1.1'],
  ['1111..1111','1221..1221','1111..1111','..........','2222222222','1111111111'],
  ['.22222222.','2111111112','2122222212','2122222212','2111111112','.22222222.']];
 let br,balls,pw,pad={x:W/2,w:92,tw:92,sq:0},wideT=0,slowT=0,lives=3,lvl=0,n=0,combo=0,state='play',k={},pows=[],time=0,deadT=0,banner=0;
 const build=()=>{br=[];LV[lvl%LV.length].forEach((row,r)=>[...row].forEach((ch,i)=>{if(ch!='.')br.push({x:6+i*47,y:46+r*21,w:44,h:16,hp:+ch,max:+ch,c:COL[r]})}));banner=1.6};
 const base=()=>300*(1+lvl*.07)*(slowT>0?.7:1);
 const newBall=()=>{balls=[{x:pad.x,y:PY-R,vx:0,vy:0,stuck:1,tr:[]}]};
 build();newBall();
 const launch=()=>{for(const b of balls)if(b.stuck){b.stuck=0;const a=(Math.random()-.5)*.8;b.vx=Math.sin(a)*base();b.vy=-Math.cos(a)*base();h.sfx.bounce()}};
 const aim=e=>{const r=c.getBoundingClientRect();pad.x=(e.clientX-r.left)*W/r.width};
 c.style.touchAction='none';h.on(c,'pointermove',aim);h.on(c,'pointerdown',e=>{aim(e);launch()});
 h.keys(x=>x=='space'&&launch());h.on(window,'keydown',e=>k[e.key]=1);h.on(window,'keyup',e=>k[e.key]=0);h.pausable();
 const setSpeed=b=>{const s=Math.hypot(b.vx,b.vy)||1,t=base();b.vx*=t/s;b.vy*=t/s};
 const POW={W:['#4fc3ff','W'],M:['#ff4f8b','M'],S:['#ffd23f','S'],L:['#ff4f6b','♥']};
 function hitBrick(o,b){o.hp--;combo++;const pts=10*Math.min(combo,8);n+=pts;h.score(n);h.sfx.brick(combo);
  fx.burst(o.x+o.w/2,o.y+o.h/2,o.hp?'#dfe4ff':o.c,o.hp?6:16,170,.55,4);if(combo>2)fx.text(o.x+o.w/2,o.y,`x${Math.min(combo,8)}`,'#ffd23f',18);
  if(!o.hp){br.splice(br.indexOf(o),1);fx.shake(3);if(Math.random()<.16){const r=Math.random(),t=r<.3?'W':r<.58?'M':r<.86?'S':'L';pows.push({x:o.x+o.w/2,y:o.y+o.h/2,t})}}
  if(!br.length){state='clear';deadT=0;h.sfx.level();fx.text(W/2,H/2,'Level cleared!','#7ee081',34);n+=100*(lvl+1);h.score(n)}}
 function stepBall(b,dt){const steps=Math.ceil(Math.hypot(b.vx,b.vy)*dt/4);for(let i=0;i<steps;i++){b.x+=b.vx*dt/steps;b.y+=b.vy*dt/steps;
  if(b.x<R){b.x=R;b.vx=Math.abs(b.vx);h.sfx.bounce()}if(b.x>W-R){b.x=W-R;b.vx=-Math.abs(b.vx);h.sfx.bounce()}if(b.y<R+30){b.y=R+30;b.vy=Math.abs(b.vy);h.sfx.bounce()}
  if(b.vy>0&&b.y+R>=PY&&b.y-R<=PY+12&&Math.abs(b.x-pad.x)<=pad.w/2+R){const a=Math.max(-1,Math.min(1,(b.x-pad.x)/(pad.w/2)))*1.05,s=base();b.vx=Math.sin(a)*s;b.vy=-Math.cos(a)*s;b.y=PY-R;combo=0;pad.sq=1;h.sfx.bounce()}
  for(const o of br){const cx=Math.max(o.x,Math.min(b.x,o.x+o.w)),cy=Math.max(o.y,Math.min(b.y,o.y+o.h)),dx=b.x-cx,dy=b.y-cy;
   if(dx*dx+dy*dy<R*R){if(Math.abs(dx)>Math.abs(dy))b.vx=Math.sign(dx)*Math.abs(b.vx);else b.vy=(dy?Math.sign(dy):-Math.sign(b.vy))*Math.abs(b.vy);hitBrick(o,b);return}}}}
 function brick(o){const a=o.hp<o.max;g.fillStyle=o.max>1?(a?'#9aa3c7':'#c9d0ea'):o.c;g.beginPath();g.roundRect(o.x,o.y,o.w,o.h,5);g.fill();
  g.fillStyle='rgba(255,255,255,.38)';g.beginPath();g.roundRect(o.x+2,o.y+2,o.w-4,4,2);g.fill();g.fillStyle='rgba(0,0,0,.2)';g.fillRect(o.x+3,o.y+o.h-4,o.w-6,3);
  if(a){g.strokeStyle='#4a5275';g.lineWidth=1.5;g.beginPath();g.moveTo(o.x+12,o.y+3);g.lineTo(o.x+20,o.y+9);g.lineTo(o.x+16,o.y+14);g.moveTo(o.x+20,o.y+9);g.lineTo(o.x+30,o.y+7);g.stroke()}}
 function draw(){g.save();fx.pre(g);const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#141a5c');bg.addColorStop(1,'#0a0e33');g.fillStyle=bg;g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(120,140,255,.07)';g.lineWidth=1;for(let x=0;x<W;x+=24){g.beginPath();g.moveTo(x,30);g.lineTo(x,H);g.stroke()}for(let y=30;y<H;y+=24){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,W,30);g.fillStyle='#c9d3ff';g.font='600 16px Fredoka,sans-serif';g.textAlign='left';g.fillText(`Level ${lvl+1}`,12,21);
  for(let i=0;i<lives;i++){const x=W-18-i*22,y=15;g.fillStyle='#ff4f6b';g.beginPath();g.moveTo(x,y+6);g.bezierCurveTo(x-10,y-2,x-5,y-9,x,y-3);g.bezierCurveTo(x+5,y-9,x+10,y-2,x,y+6);g.fill()}
  if(slowT>0){g.fillStyle='#ffd23f';g.textAlign='center';g.fillText('Slow',W/2,21)}
  br.forEach(brick);
  for(const p of pows){const[cl,l]=POW[p.t];g.fillStyle=cl;g.beginPath();g.roundRect(p.x-16,p.y-8,32,16,8);g.fill();g.fillStyle='#fff';g.font='700 13px Fredoka,sans-serif';g.textAlign='center';g.fillText(l,p.x,p.y+5)}
  for(const b of balls){b.tr.forEach((t,i)=>{g.globalAlpha=i/b.tr.length*.35;g.fillStyle='#ffd23f';g.beginPath();g.arc(t[0],t[1],R*(i/b.tr.length),0,7);g.fill()});g.globalAlpha=1;
   g.shadowColor='#ffd23f';g.shadowBlur=14;g.fillStyle='#ffe680';g.beginPath();g.arc(b.x,b.y,R,0,7);g.fill();g.shadowBlur=0}
  const sq=pad.sq*.25,pw2=pad.w*(1+sq*.3),ph=12*(1-sq);g.shadowColor=wideT>0?'#4fc3ff':'#ff4f8b';g.shadowBlur=16;const pg=g.createLinearGradient(0,PY,0,PY+12);pg.addColorStop(0,'#fff');pg.addColorStop(1,'#c9d3ff');
  g.fillStyle=pg;g.beginPath();g.roundRect(pad.x-pw2/2,PY+(12-ph),pw2,ph,6);g.fill();g.shadowBlur=0;g.fillStyle=wideT>0?'#4fc3ff':'#ff4f8b';g.fillRect(pad.x-pw2/2+8,PY+(12-ph)+4,pw2-16,3);
  if(balls.some(b=>b.stuck)&&state=='play'){g.fillStyle='#c9d3ff';g.font='600 18px Fredoka,sans-serif';g.textAlign='center';g.fillText('Click, tap or press Space to launch',W/2,H/2+70)}
  if(banner>0){g.globalAlpha=Math.min(1,banner);g.font='700 40px Fredoka,sans-serif';g.textAlign='center';g.lineWidth=6;g.strokeStyle='#11152e';g.strokeText(`Level ${lvl+1}`,W/2,H/2+20);g.fillStyle='#fff';g.fillText(`Level ${lvl+1}`,W/2,H/2+20);g.globalAlpha=1}
  fx.draw(g,W,H);g.restore()}
 h.loop(dt=>{time+=dt;fx.step(dt);banner=Math.max(0,banner-dt);pad.sq=Math.max(0,pad.sq-dt*5);
  if(k.ArrowLeft||k.a)pad.x-=460*dt;if(k.ArrowRight||k.d)pad.x+=460*dt;
  wideT=Math.max(0,wideT-dt);slowT=Math.max(0,slowT-dt);pad.tw=wideT>0?140:92;pad.w+=(pad.tw-pad.w)*Math.min(1,dt*10);pad.x=Math.max(pad.w/2,Math.min(W-pad.w/2,pad.x));
  if(state=='play'){for(const b of balls){if(b.stuck){b.x=pad.x;b.y=PY-R;continue}setSpeed(b);stepBall(b,dt);b.tr.push([b.x,b.y]);if(b.tr.length>8)b.tr.shift()}
   balls=balls.filter(b=>b.y<H+20);
   if(!balls.length){lives--;combo=0;fx.shake(14);h.sfx.hit();if(!lives){state='dead';deadT=0}else{newBall();fx.text(W/2,H/2,'Ball lost','#ff8fa3',28)}}
   for(const p of pows)p.y+=130*dt;
   pows=pows.filter(p=>{if(p.y>PY-8&&p.y<PY+16&&Math.abs(p.x-pad.x)<pad.w/2+14){h.sfx.power();fx.burst(p.x,PY,POW[p.t][0],14,160,.5,4);
     if(p.t=='W')wideT=12;else if(p.t=='S')slowT=8;else if(p.t=='L')lives=Math.min(5,lives+1);
     else{const b0=balls.find(b=>!b.stuck)||balls[0];for(const a of[-.5,.5])balls.push({x:b0.x,y:b0.y,vx:Math.sin(a)*base(),vy:-Math.cos(a)*base(),stuck:0,tr:[]})}return false}return p.y<H+20})}
  else if(state=='clear'&&(deadT+=dt)>1.4){lvl++;state='play';pows=[];build();newBall()}
  else if(state=='dead'&&(deadT+=dt)>.8)h.over('Game over',false,`Reached level ${lvl+1} · Score ${n}`);
  draw()});
}};
