PB.G.asteroids={name:'Asteroids',cat:'Arcade',blurb:'Blast the rocks apart before they smash your ship.',help:'Left and Right turn, Up thrusts, Space fires, Down jumps to hyperspace. Big rocks split into smaller, faster ones. Extra ship every 10,000 points. P pauses.',
art:`<rect width="160" height="100" fill="#0b0f2a"/><g fill="none" stroke-linejoin="round" stroke-width="2.2"><path d="M20 30l12-10 14 4 6 12-8 12-16 2-10-10z" stroke="#4fc3ff"/><path d="M112 14l10-4 10 6-2 10-10 4-9-6z" stroke="#ff4f8b"/><path d="M118 66l18-6 14 10-4 16-18 4-12-12z" stroke="#ffd23f"/><path d="M80 58l-8 18 8-4 8 4z" stroke="#fff"/></g><path d="M78 74l2 8 2-8" fill="#ff8f5a"/><circle cx="80" cy="44" r="1.5" fill="#fff"/><circle cx="80" cy="34" r="1.5" fill="#fff"/><circle cx="60" cy="80" r="1" fill="#fff"/><circle cx="140" cy="40" r="1" fill="#fff"/>`,
start(h){
 const W=560,H=560,[c,g]=h.cv(W,H),fx=h.fx(),RS=[0,14,28,48],PTS=[0,100,50,20],RC=['','#ffd23f','#ff4f8b','#4fc3ff'];
 let ship,rocks=[],shots=[],k={},lives=3,n=0,wave=0,state='play',t=0,time=0,cool=0,nextLife=10000,thrustS=0;
 const stars=[...Array(90)].map(()=>[Math.random()*W,Math.random()*H,Math.random()*1.4+.3]);
 const wrap=o=>{o.x=(o.x+W)%W;o.y=(o.y+H)%H};
 const rock=(x,y,s)=>{const a=Math.random()*6.283,sp=(40+Math.random()*50)*(1+(3-s)*.45+wave*.05),pts=[...Array(11)].map((_,i)=>{const r=RS[s]*(.72+Math.random()*.4);return[Math.cos(i/11*6.283)*r,Math.sin(i/11*6.283)*r]});return{x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,s,pts,rot:0,vr:(Math.random()-.5)*1.4}};
 const newShip=()=>{ship={x:W/2,y:H/2,a:-Math.PI/2,vx:0,vy:0,inv:2.5,th:0}};
 const newWave=()=>{wave++;for(let i=0;i<3+wave;i++){let x,y;do{x=Math.random()*W;y=Math.random()*H}while(Math.hypot(x-W/2,y-H/2)<170);rocks.push(rock(x,y,3))}};
 newShip();newWave();
 const KM={ArrowLeft:'l',a:'l',A:'l',ArrowRight:'r',d:'r',D:'r',ArrowUp:'u',w:'u',W:'u',' ':'f',ArrowDown:'h',s:'h',S:'h'};
 h.on(window,'keydown',e=>{const m=KM[e.key];if(!m||e.target.closest('input'))return;e.preventDefault();if(m=='h'&&!k.h)hyper();k[m]=1});h.on(window,'keyup',e=>{const m=KM[e.key];if(m)k[m]=0});
 h.pad(['left','up','right','space'],(b,d)=>{const m={left:'l',right:'r',up:'u',space:'f'}[b];k[m]=d?1:0});h.pausable();
 function hyper(){if(state!='play'||!ship)return;fx.burst(ship.x,ship.y,'#c9d3ff',14,120,.4,3);ship.x=Math.random()*W;ship.y=Math.random()*H;ship.vx=ship.vy=0;h.sfx.power()}
 function split(r,i){rocks.splice(i,1);n+=PTS[r.s];h.score(n);fx.burst(r.x,r.y,[RC[r.s],'#fff'],r.s*9,90+r.s*30,.7,3);fx.shake(r.s*3);h.sfx[r.s==3?'boom':'capture']();
  if(r.s>1)for(let j=0;j<2;j++)rocks.push(rock(r.x,r.y,r.s-1));
  if(n>=nextLife){nextLife+=10000;lives++;h.sfx.level();fx.text(W/2,60,'Extra ship!','#7ee081',26)}}
 function crash(){fx.burst(ship.x,ship.y,['#fff','#ff8f5a','#ffd23f'],40,220,1,4);fx.shake(18);fx.flash(.4,'#ff4f6b');h.sfx.hit();lives--;ship=null;state=lives?'respawn':'dead';t=0}
 function update(dt){
  if(ship){if(k.l)ship.a-=4.6*dt;if(k.r)ship.a+=4.6*dt;ship.th=k.u?1:0;
   if(k.u){ship.vx+=Math.cos(ship.a)*300*dt;ship.vy+=Math.sin(ship.a)*300*dt;if((thrustS-=dt)<0){thrustS=.09;h.sfx.thrust()}
    fx.burst(ship.x-Math.cos(ship.a)*12,ship.y-Math.sin(ship.a)*12,['#ff8f5a','#ffd23f'],1,60,.3,3)}
   const sp=Math.hypot(ship.vx,ship.vy);if(sp>380){ship.vx*=380/sp;ship.vy*=380/sp}const dr=Math.pow(.55,dt);ship.vx*=dr;ship.vy*=dr;
   ship.x+=ship.vx*dt;ship.y+=ship.vy*dt;wrap(ship);ship.inv=Math.max(0,ship.inv-dt);
   cool-=dt;if(k.f&&cool<=0&&shots.length<6){cool=.16;shots.push({x:ship.x+Math.cos(ship.a)*14,y:ship.y+Math.sin(ship.a)*14,vx:ship.vx+Math.cos(ship.a)*560,vy:ship.vy+Math.sin(ship.a)*560,l:.95});h.sfx.shoot()}}
  for(const r of rocks){r.x+=r.vx*dt;r.y+=r.vy*dt;r.rot+=r.vr*dt;wrap(r)}
  for(const s of shots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.l-=dt;wrap(s)}
  shots=shots.filter(s=>{if(s.l<=0)return false;const i=rocks.findIndex(r=>Math.hypot(r.x-s.x,r.y-s.y)<RS[r.s]*.9);if(i>=0){split(rocks[i],i);return false}return true});
  if(ship&&!ship.inv&&rocks.some(r=>Math.hypot(r.x-ship.x,r.y-ship.y)<RS[r.s]*.85+9))crash();
  if(!rocks.length){newWave();fx.text(W/2,H/2-40,`Wave ${wave}`,'#7ee081',36);h.sfx.level()}}
 function draw(){g.save();fx.pre(g);g.fillStyle='#070a22';g.fillRect(0,0,W,H);for(const s of stars){g.fillStyle='rgba(255,255,255,.5)';g.fillRect(s[0],s[1],s[2],s[2])}
  g.lineJoin='round';g.lineWidth=2.4;
  for(const r of rocks){g.save();g.translate(r.x,r.y);g.rotate(r.rot);g.strokeStyle=RC[r.s];g.shadowColor=RC[r.s];g.shadowBlur=10;g.fillStyle='rgba(20,26,92,.8)';
   g.beginPath();r.pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();g.stroke();g.restore()}
  g.shadowBlur=0;for(const s of shots){g.fillStyle='#fff';g.shadowColor='#fff';g.shadowBlur=10;g.beginPath();g.arc(s.x,s.y,2.5,0,7);g.fill()}g.shadowBlur=0;
  if(ship&&(!ship.inv||(time*12|0)%2)){g.save();g.translate(ship.x,ship.y);g.rotate(ship.a);g.strokeStyle='#fff';g.shadowColor='#c9d3ff';g.shadowBlur=12;g.fillStyle='#1b2470';
   g.beginPath();g.moveTo(16,0);g.lineTo(-11,-10);g.lineTo(-6,0);g.lineTo(-11,10);g.closePath();g.fill();g.stroke();
   if(ship.th&&(time*30|0)%2){g.strokeStyle='#ff8f5a';g.beginPath();g.moveTo(-8,-5);g.lineTo(-20-Math.random()*6,0);g.lineTo(-8,5);g.stroke()}g.restore()}
  g.shadowBlur=0;g.fillStyle='#c9d3ff';g.font='600 16px Fredoka,sans-serif';g.textAlign='left';g.fillText(`Wave ${wave}`,12,24);
  for(let i=0;i<lives;i++){g.save();g.translate(W-20-i*22,18);g.rotate(-Math.PI/2);g.strokeStyle='#fff';g.lineWidth=1.8;g.beginPath();g.moveTo(9,0);g.lineTo(-6,-6);g.lineTo(-3,0);g.lineTo(-6,6);g.closePath();g.stroke();g.restore()}
  if(state=='respawn'){g.fillStyle='#c9d3ff';g.font='600 22px Fredoka,sans-serif';g.textAlign='center';g.fillText('Get ready…',W/2,H/2+60)}
  fx.draw(g,W,H);g.restore()}
 h.loop(dt=>{time+=dt;fx.step(dt,0);if(state!='dead')update(dt);
  if(state=='respawn'&&(t+=dt)>1.6&&!rocks.some(r=>Math.hypot(r.x-W/2,r.y-H/2)<RS[r.s]+50)){newShip();state='play'}
  if(state=='dead'&&(t+=dt)>1.4)h.over('Game over',false,`Reached wave ${wave} · Score ${n}`);draw()});
}};
