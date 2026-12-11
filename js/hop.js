PB.G.hop={name:'Hop',cat:'Arcade',blurb:'Bounce ever upward on springy platforms. Don’t look down.',help:'Left and Right (or A and D) steer; on touch, hold the left or right half of the screen. You bounce by yourself. Blue platforms slide, brown ones crumble, springs launch you. Go off one side to come back on the other.',
art:`<rect width="160" height="100" fill="#f5f7ff"/><path d="M0 10h160M0 30h160M0 50h160M0 70h160M0 90h160M20 0v100M60 0v100M100 0v100M140 0v100" stroke="#dfe4fb"/><rect x="20" y="80" width="34" height="8" rx="4" fill="#2fbf71"/><rect x="96" y="56" width="34" height="8" rx="4" fill="#4fc3ff"/><rect x="40" y="30" width="34" height="8" rx="4" fill="#b97a4a"/><rect x="112" y="18" width="34" height="8" rx="4" fill="#2fbf71"/><path d="M122 18v-6h6v6" fill="none" stroke="#ff4f8b" stroke-width="2"/><ellipse cx="80" cy="48" rx="11" ry="12" fill="#ff4f8b"/><circle cx="76" cy="45" r="3" fill="#fff"/><circle cx="84" cy="45" r="3" fill="#fff"/><circle cx="77" cy="45.5" r="1.5" fill="#11152e"/><circle cx="85" cy="45.5" r="1.5" fill="#11152e"/>`,
start(h){
 const W=380,H=620,G=1500,JV=-760,[c,g]=h.cv(W,H),fx=h.fx();
 let p={x:W/2,y:H-120,vx:0,vy:JV,face:1,sq:0},plats=[],cam=0,top=H,n=0,k={},side=0,state='ready',deadT=0,time=0,gen=H-40;
 const add=(y,type)=>{const t=type||(()=>{const r=Math.random(),d=Math.min(1,-cam/6000);return r<.12+d*.25?'m':r<.2+d*.3?'b':'n'})();const pl={x:20+Math.random()*(W-110),y,w:70,t,vx:t=='m'?(Math.random()<.5?-1:1)*(60+Math.random()*80):0,spring:t=='n'&&Math.random()<.09,gone:0};plats.push(pl);return pl};
 add(H-40,'n').x=W/2-35;
 const fill=()=>{while(gen>cam-200){const gap=60+Math.min(70,-cam/90)+Math.random()*30;gen-=gap;add(gen,null);if(plats[plats.length-1].t=='b')add(gen-(10+Math.random()*20),'n').x=Math.random()*(W-70);if(Math.random()<.18)add(gen-gap/2,'b')}};fill();
 h.on(window,'keydown',e=>{if(/^(ArrowLeft|ArrowRight|a|d|A|D)$/.test(e.key)){e.preventDefault();k[e.key.toLowerCase()]=1;if(state=='ready')state='play'}});h.on(window,'keyup',e=>k[e.key.toLowerCase()]=0);
 c.style.touchAction='none';const sideOf=e=>{const r=c.getBoundingClientRect();return e.clientX-r.left<r.width/2?-1:1};
 h.on(c,'pointerdown',e=>{side=sideOf(e);c.setPointerCapture(e.pointerId);if(state=='ready')state='play'});h.on(c,'pointermove',e=>{if(side)side=sideOf(e)});for(const ev of['pointerup','pointercancel'])h.on(c,ev,()=>side=0);
 h.pausable();
 function update(dt){const dir=(k.arrowleft||k.a?-1:0)+(k.arrowright||k.d?1:0)+side;p.vx+=(Math.max(-1,Math.min(1,dir))*330-p.vx)*Math.min(1,dt*9);if(dir)p.face=Math.sign(dir);
  const py0=p.y;p.vy+=G*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x<-16)p.x+=W+32;if(p.x>W+16)p.x-=W+32;p.sq=Math.max(0,p.sq-dt*5);
  for(const pl of plats){if(pl.t=='m'){pl.x+=pl.vx*dt;if(pl.x<0||pl.x>W-pl.w)pl.vx*=-1}if(pl.gone)pl.y+=400*dt*pl.gone,pl.gone+=dt}
  if(p.vy>0)for(const pl of plats){if(pl.gone||p.x<pl.x-12||p.x>pl.x+pl.w+12)continue;if(py0+14<=pl.y&&p.y+14>=pl.y){
   if(pl.t=='b'){pl.gone=.01;h.sfx.capture();fx.burst(pl.x+pl.w/2,pl.y,'#b97a4a',10,120,.5,4);continue}
   p.y=pl.y-14;const spr=pl.spring&&Math.abs(p.x-(pl.x+pl.w/2))<22;p.vy=spr?JV*1.55:JV;p.sq=1;spr?h.sfx.power():h.sfx.flap();fx.burst(p.x,pl.y,spr?'#ff4f8b':'#c9d3ff',spr?14:6,100,.4,3,40);if(spr)pl.sprung=.3;break}}
  for(const pl of plats)if(pl.sprung)pl.sprung=Math.max(0,pl.sprung-dt);
  if(p.y<cam+H*.38)cam=p.y-H*.38;const h2=Math.max(0,Math.round((H-120-p.y)/10));if(h2>n){n=h2;h.score(n)}
  plats=plats.filter(pl=>pl.y<cam+H+40);fill();
  if(p.y>cam+H+30){state='dead';deadT=0;h.sfx.hit()}}
 function draw(){g.fillStyle='#f5f7ff';g.fillRect(0,0,W,H);g.strokeStyle='#e1e6fb';g.lineWidth=1;const off=(-cam)%24;
  for(let y=off;y<H;y+=24){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}for(let x=0;x<W;x+=24){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}
  g.save();fx.pre(g);g.translate(0,-cam);
  for(const pl of plats){g.globalAlpha=pl.gone?Math.max(0,1-pl.gone*2):1;const col={n:'#2fbf71',m:'#4fc3ff',b:'#b97a4a'}[pl.t];g.fillStyle='rgba(17,21,46,.12)';g.beginPath();g.roundRect(pl.x,pl.y+4,pl.w,12,6);g.fill();
   g.fillStyle=col;g.beginPath();g.roundRect(pl.x,pl.y,pl.w,12,6);g.fill();g.fillStyle='rgba(255,255,255,.4)';g.fillRect(pl.x+6,pl.y+2,pl.w-12,3);
   if(pl.t=='b'){g.strokeStyle='#7a4a26';g.lineWidth=1.5;g.beginPath();g.moveTo(pl.x+24,pl.y);g.lineTo(pl.x+30,pl.y+6);g.lineTo(pl.x+26,pl.y+12);g.moveTo(pl.x+48,pl.y);g.lineTo(pl.x+44,pl.y+12);g.stroke()}
   if(pl.spring){const sx=pl.x+pl.w/2,ht=pl.sprung?16:8;g.strokeStyle='#ff4f8b';g.lineWidth=2.5;g.beginPath();for(let i=0;i<=4;i++)g.lineTo(sx+(i%2?5:-5),pl.y-i*ht/4);g.stroke();g.fillStyle='#ff4f8b';g.fillRect(sx-8,pl.y-ht-3,16,4)}}
  g.globalAlpha=1;const s=p.sq*.25;g.save();g.translate(p.x,p.y);g.scale(1+s,1-s);
  g.fillStyle='#ff4f8b';g.beginPath();g.ellipse(0,0,15,16,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-5,-7,5,3,-.5,0,7);g.fill();
  for(const ex of[-5,5]){g.fillStyle='#fff';g.beginPath();g.arc(ex+p.face*2,-3,4.5,0,7);g.fill();g.fillStyle='#11152e';g.beginPath();g.arc(ex+p.face*3.5,-3+(p.vy>0?1.5:-1),2.2,0,7);g.fill()}
  g.strokeStyle='#11152e';g.lineWidth=2;g.beginPath();p.vy>200?g.arc(p.face*2,7,3,0,7):g.arc(p.face*2,4,4,.3,2.8);g.stroke();
  g.fillStyle='#c2185b';g.beginPath();g.ellipse(-7,13,5,3,0,0,7);g.ellipse(7,13,5,3,0,0,7);g.fill();g.restore();
  fx.draw(g);g.restore();
  g.fillStyle='rgba(17,21,46,.75)';g.font='700 34px Fredoka,sans-serif';g.textAlign='left';g.fillText(n,14,44);
  if(state=='ready'){g.textAlign='center';g.font='600 20px Fredoka,sans-serif';g.fillText('Press Left or Right to start',W/2,H/2)}}
 h.loop(dt=>{time+=dt;fx.step(dt,300);if(state=='play')update(dt);else if(state=='ready'){p.vy+=G*dt;p.y+=p.vy*dt;if(p.y>H-54){p.y=H-54;p.vy=JV;p.sq=1}}
  else if((deadT+=dt)>.9)h.over('You fell!',false,`Height ${n}`);draw()});
}};
