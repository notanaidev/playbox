PB.G.flap={name:'Flap',cat:'Arcade',blurb:'One button, endless pipes, zero mercy.',help:'Click, tap, Space or Up to flap. P pauses. Score 10 for bronze, 20 for silver, 40 for gold.',
art:`<rect width="160" height="100" fill="#6ec6ff"/><path d="M0 78q20-14 40 0t40 0 40 0 40 0V100H0z" fill="#8fd9a8"/><ellipse cx="40" cy="22" rx="18" ry="7" fill="#fff"/><ellipse cx="120" cy="14" rx="14" ry="5" fill="#fff"/><rect x="92" y="0" width="22" height="34" fill="#2fbf71"/><rect x="89" y="28" width="28" height="8" rx="2" fill="#1f9d55"/><rect x="92" y="66" width="22" height="26" fill="#2fbf71"/><rect x="89" y="62" width="28" height="8" rx="2" fill="#1f9d55"/><rect x="95" y="0" width="4" height="28" fill="#7ee0a6"/><rect y="88" width="160" height="12" fill="#e8c26b"/><circle cx="56" cy="50" r="10" fill="#ffd23f" stroke="#11152e" stroke-width="1.5"/><circle cx="60" cy="47" r="3" fill="#fff"/><circle cx="61" cy="47" r="1.4" fill="#11152e"/><path d="M65 50l7 2-7 3z" fill="#ff8f5a"/><ellipse cx="51" cy="52" rx="6" ry="3.5" fill="#ffb800" transform="rotate(-20 51 52)"/>`,
start(h){
 const W=360,H=560,GY=H-64,[c,g]=h.cv(W,H),fx=h.fx();
 let y=H*.42,v=0,p=[],t=1.1,n=0,state='ready',time=0,dieT=0,wing=0,scroll=0;
 const city=[];for(let x=0;x<W*2;){const w=22+Math.random()*30;city.push([x,w,40+Math.random()*90]);x+=w+2}
 const clouds=[[40,70,1],[200,130,.7],[300,50,.9],[120,200,.6]];
 const flap=()=>{if(state=='dead')return;if(state=='ready')state='play';v=-335;wing=1;h.sfx.flap()};
 h.keys(k=>(k=='space'||k=='up')&&flap());h.on(c,'pointerdown',e=>{e.preventDefault();flap()});h.pausable();
 const gap=()=>Math.max(128,165-n*1.2),speed=()=>Math.min(200,150+n*1.5);
 const crash=()=>{state='dead';h.sfx.hit();fx.shake(18);fx.flash(.8);fx.burst(90,y,['#ffd23f','#ffb800','#fff'],22,200,.9,5)};
 function bird(){g.save();g.translate(90,y);g.rotate(state=='ready'?0:Math.max(-.45,Math.min(1.35,v/520)));
  g.fillStyle='#ffd23f';g.strokeStyle='#11152e';g.lineWidth=2.5;g.beginPath();g.ellipse(0,0,17,14,0,0,7);g.fill();g.stroke();
  g.fillStyle='#fff3b0';g.beginPath();g.ellipse(-2,6,10,6,0,0,7);g.fill();
  const wa=state=='dead'?.4:Math.sin(time*28)*(wing>0?1:.25);g.save();g.translate(-6,1);g.rotate(wa*.9);g.fillStyle='#ffb800';g.beginPath();g.ellipse(-4,0,10,6,0,0,7);g.fill();g.stroke();g.restore();
  g.fillStyle='#fff';g.beginPath();g.arc(7,-5,6,0,7);g.fill();g.stroke();g.fillStyle='#11152e';
  if(state=='dead'){g.lineWidth=2;g.beginPath();g.moveTo(5,-7);g.lineTo(10,-2);g.moveTo(10,-7);g.lineTo(5,-2);g.stroke()}else{g.beginPath();g.arc(9,-5,2.6,0,7);g.fill()}
  g.fillStyle='#ff8f5a';g.beginPath();g.moveTo(13,0);g.lineTo(25,3);g.lineTo(13,8);g.closePath();g.fill();g.stroke();
  g.fillStyle='rgba(255,79,139,.4)';g.beginPath();g.arc(3,4,3,0,7);g.fill();g.restore()}
 function pipe(o){const G=o.gap,x=o.x,grad=g.createLinearGradient(x,0,x+56,0);grad.addColorStop(0,'#5fe39a');grad.addColorStop(.35,'#2fbf71');grad.addColorStop(1,'#1a8a4d');
  g.fillStyle=grad;g.strokeStyle='#0f5c33';g.lineWidth=3;g.fillRect(x,-4,56,o.g+4);g.strokeRect(x,-4,56,o.g+4);g.fillRect(x,o.g+G,56,GY-o.g-G);g.strokeRect(x,o.g+G,56,GY-o.g-G);
  for(const[yy]of[[o.g-24],[o.g+G]]){g.fillRect(x-5,yy,66,24);g.strokeRect(x-5,yy,66,24)}g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+8,0,6,o.g-26);g.fillRect(x+8,o.g+G+26,6,GY-o.g-G-26)}
 function draw(){g.save();fx.pre(g);const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#4aa8ff');sky.addColorStop(.7,'#bfe9ff');sky.addColorStop(1,'#e8f8ff');g.fillStyle=sky;g.fillRect(0,0,W,H);
  g.fillStyle='#fff7c2';g.beginPath();g.arc(W-70,90,34,0,7);g.fill();
  g.fillStyle='#fff';for(const o of clouds){const x=((o[0]-scroll*.08*o[2])%(W+120)+W+120)%(W+120)-60;g.beginPath();g.ellipse(x,o[1],46*o[2],15*o[2],0,0,7);g.ellipse(x+18*o[2],o[1]-8*o[2],26*o[2],14*o[2],0,0,7);g.fill()}
  g.fillStyle='#a9cbe8';for(const[x,w,ht]of city){const xx=((x-scroll*.2)%(W*2)+W*2)%(W*2)-40;g.fillRect(xx,GY-ht,w,ht);g.fillStyle='#c9e0f2';for(let wy=GY-ht+8;wy<GY-8;wy+=14)g.fillRect(xx+5,wy,4,6);g.fillStyle='#a9cbe8'}
  g.fillStyle='#8fd9a8';g.beginPath();g.moveTo(0,GY);for(let x=0;x<=W+20;x+=20)g.lineTo(x,GY-22-Math.sin((x+scroll*.45)/38)*12);g.lineTo(W,GY);g.fill();
  p.forEach(pipe);
  g.fillStyle='#e8c26b';g.fillRect(0,GY,W,H-GY);g.fillStyle='#7ee081';g.fillRect(0,GY,W,10);g.fillStyle='#4ade80';for(let x=-(scroll%24);x<W;x+=24){g.beginPath();g.moveTo(x,GY+10);g.lineTo(x+12,GY+10);g.lineTo(x+6,GY+16);g.fill()}
  g.fillStyle='#d4a94f';for(let x=-(scroll%40);x<W;x+=40)g.fillRect(x,GY+26,20,4);
  bird();fx.draw(g,W,H);g.restore();
  g.textAlign='center';g.lineJoin='round';
  if(state!='ready'){g.font='700 56px Fredoka,sans-serif';g.lineWidth=8;g.strokeStyle='#11152e';g.strokeText(n,W/2,86);g.fillStyle='#fff';g.fillText(n,W/2,86)}
  else{g.font='700 34px Fredoka,sans-serif';g.lineWidth=7;g.strokeStyle='#11152e';g.strokeText('Get ready',W/2,150);g.fillStyle='#ffd23f';g.fillText('Get ready',W/2,150);
   g.font='600 18px Fredoka,sans-serif';g.fillStyle='#11152e';g.fillText('Tap, click or press Space to flap',W/2,H*.42+70)}}
 h.loop(dt=>{time+=dt;fx.step(dt);wing=Math.max(0,wing-dt*4);
  if(state=='ready'){y=H*.42+Math.sin(time*3)*8;scroll+=110*dt}
  else if(state=='play'){v+=980*dt;y+=v*dt;scroll+=speed()*dt;t+=dt;if(t>1.5){t=0;const G=gap();p.push({x:W+10,g:80+Math.random()*(GY-G-160),gap:G})}
   for(const o of p){o.x-=speed()*dt;if(!o.s&&o.x+56<74){o.s=1;h.score(++n);h.sfx.point();fx.burst(110,y,'#fff',6,90,.4,3)}}p=p.filter(o=>o.x>-70);
   if(y<-20)y=-20;if(y>GY-14||p.some(o=>o.x-5<104&&o.x+61>76&&(y-12<o.g||y+12>o.g+o.gap)))crash()}
  else{v+=1200*dt;y=Math.min(GY-14,y+v*dt);if((dieT+=dt)>1.1){const m=n>=40?'Gold medal!':n>=20?'Silver medal!':n>=10?'Bronze medal!':'Game over';h.over(m,n>=10)}}
  draw()});
}};
