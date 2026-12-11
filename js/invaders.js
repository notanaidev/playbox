(()=>{
const SP=[[['..####..','.######.','##.##.##','########','.#.##.#.','#......#'],['..####..','.######.','##.##.##','########','..#..#..','.#.##.#.']],
 [['#..####..#','.########.','##.####.##','##########','..#....#..','.#......#.'],['...####...','#########.','##.####.##','##########','.#.#..#.#.','#........#']],
 [['...####...','.########.','##########','###.##.###','##########','.#.#..#.#.','#.#....#.#'],['...####...','.########.','##########','###.##.###','##########','..#.##.#..','.#......#.']]];
const UFO=['...######...','.##########.','##.##.##.##.','############','..##....##..'];
const COL=['#ff4f8b','#ffd23f','#4fc3ff'],PTS=[30,20,10];
PB.G.invaders={name:'Invaders',cat:'Arcade',blurb:'Hold the line against wave after wave from above.',help:'Left and Right (or A and D) move, Space fires. On touch, hold and drag on the playfield: the ship follows your finger and fires by itself. Hide behind the bunkers. P pauses.',
art:`<rect width="160" height="100" fill="#0b0f2a"/>${[[20,12,0],[48,12,0],[76,12,0],[104,12,0],[20,32,1],[48,32,1],[76,32,1],[104,32,1]].map(([x,y,t])=>SP[t][0][0].length&&SP[t][0].map((row,r)=>[...row].map((ch,cx)=>ch=='#'?`<rect x="${x+cx*2.2}" y="${y+r*2.2}" width="2.2" height="2.2" fill="${COL[t]}"/>`:'').join('')).join('')).join('')}<rect x="70" y="84" width="20" height="6" rx="1" fill="#7ee081"/><rect x="77.5" y="79" width="5" height="6" fill="#7ee081"/><rect x="79" y="58" width="2" height="10" fill="#fff"/><path d="M20 76h22v10H20zM118 76h22v10h-22z" fill="#2fbf71" opacity=".8"/>`,
start(h){
 const W=480,H=600,PY=H-50,PX=3,[c,g]=h.cv(W,H),fx=h.fx();
 let al,dir,stepT,frame=0,wave=0,ship={x:W/2,inv:0},bullets=[],bombs=[],shields,lives=3,n=0,cool=0,k={},touch=null,ufo=null,ufoT=12,state='play',deadT=0,beat=0,time=0;
 const stars=[...Array(70)].map(()=>[Math.random()*W,Math.random()*H,Math.random()*1.5+.3]);
 function newWave(){al=[];const top=70+Math.min(wave,5)*16;for(let r=0;r<5;r++)for(let i=0;i<9;i++)al.push({t:r==0?0:r<3?1:2,x:58+i*44,y:top+r*38});dir=1;stepT=0;wave++;bullets=[];bombs=[]}
 function newShields(){shields=[];for(let s=0;s<4;s++){const bx=56+s*112;for(let y=0;y<9;y++)for(let x=0;x<14;x++){if(y<2&&(x<2-y||x>11+y))continue;if(y>5&&x>3&&x<10)continue;shields.push({x:bx+x*4,y:PY-70+y*4})}}}
 newWave();newShields();
 const fire=()=>{if(cool>0||bullets.length>=2||state!='play'||ship.inv>1.6)return;bullets.push({x:ship.x,y:PY-14});cool=.28;h.sfx.shoot()};
 h.on(window,'keydown',e=>{k[e.key]=1;if(e.key==' '){e.preventDefault();fire()}if(e.key.startsWith('Arrow'))e.preventDefault()});h.on(window,'keyup',e=>k[e.key]=0);
 c.style.touchAction='none';const px=e=>{const r=c.getBoundingClientRect();return(e.clientX-r.left)*W/r.width};
 h.on(c,'pointerdown',e=>{touch=px(e);c.setPointerCapture(e.pointerId)});h.on(c,'pointermove',e=>{if(touch!=null)touch=px(e)});
 for(const ev of['pointerup','pointercancel'])h.on(c,ev,()=>touch=null);h.pausable();
 const sprite=(m,x,y,col,s=PX)=>{g.fillStyle=col;const w=m[0].length*s,hh=m.length*s;m.forEach((row,r)=>{for(let i=0;i<row.length;i++)if(row[i]=='#')g.fillRect(x-w/2+i*s,y-hh/2+r*s,s,s)})};
 const hitShield=(x,y)=>{const i=shields.findIndex(b=>x>=b.x-1&&x<=b.x+5&&y>=b.y-1&&y<=b.y+5);if(i<0)return false;const b=shields[i];shields=shields.filter(o=>Math.hypot(o.x-b.x,o.y-b.y)>(Math.random()<.5?5:9));fx.burst(x,y,'#2fbf71',5,80,.3,3);return true};
 function boom(x,y,col,big){fx.burst(x,y,[col,'#fff'],big?30:16,big?240:170,.6,4);if(big){fx.shake(14);fx.flash(.3,'#ff4f6b')}}
 function loseLife(){lives--;boom(ship.x,PY,'#7ee081',1);h.sfx.hit();bombs=[];ship.inv=2.5;if(!lives){state='dead';deadT=0}}
 function update(dt){time+=dt;cool-=dt;ship.inv=Math.max(0,ship.inv-dt);
  const mv=(k.ArrowLeft||k.a?-1:0)+(k.ArrowRight||k.d?1:0);ship.x+=mv*280*dt;if(touch!=null){ship.x+=Math.max(-320*dt,Math.min(320*dt,touch-ship.x));fire()}if(k[' '])fire();ship.x=Math.max(24,Math.min(W-24,ship.x));
  const alive=al.length,iv=Math.max(.045,.65*alive/45-wave*.02);stepT+=dt;
  if(stepT>iv){stepT=0;frame^=1;const edge=al.some(a=>(dir>0&&a.x>W-30)||(dir<0&&a.x<30));if(edge){dir*=-1;al.forEach(a=>a.y+=16)}else al.forEach(a=>a.x+=8*dir);beat=(beat+1)%4;h.sfx.march(beat)}
  for(const a of al)if(a.y>PY-24){state='dead';deadT=0;lives=0;boom(ship.x,PY,'#7ee081',1);h.sfx.hit();return}
  if(al.length&&Math.random()<dt*(.9+wave*.25)){const cols={};for(const a of al)if(!cols[a.x|0]||cols[a.x|0].y<a.y)cols[a.x|0]=a;const cs=Object.values(cols),a=cs[Math.random()*cs.length|0];bombs.push({x:a.x,y:a.y+12,t:Math.random()<.3})}
  for(const b of bullets)b.y-=560*dt;for(const b of bombs)b.y+=(b.t?260:190)*dt;
  bullets=bullets.filter(b=>{if(b.y<20)return false;if(hitShield(b.x,b.y))return false;
   const i=al.findIndex(a=>Math.abs(a.x-b.x)<16&&Math.abs(a.y-b.y)<12);if(i>=0){const a=al[i];al.splice(i,1);n+=PTS[a.t];h.score(n);boom(a.x,a.y,COL[a.t]);h.sfx.brick(5-a.t*2);return false}
   if(ufo&&Math.abs(ufo.x-b.x)<22&&Math.abs(ufo.y-b.y)<10){const p=[50,100,150,300][Math.random()*4|0];n+=p;h.score(n);boom(ufo.x,ufo.y,'#ff4f6b',0);fx.text(ufo.x,ufo.y,'+'+p,'#ffd23f',24);h.sfx.gold();ufo=null;return false}return true});
  bombs=bombs.filter(b=>{if(b.y>H)return false;if(hitShield(b.x,b.y))return false;if(!ship.inv&&Math.abs(b.x-ship.x)<20&&b.y>PY-8&&b.y<PY+10){loseLife();return false}
   const bi=bullets.findIndex(u=>Math.abs(u.x-b.x)<5&&Math.abs(u.y-b.y)<10);if(bi>=0){bullets.splice(bi,1);fx.burst(b.x,b.y,'#fff',6,90,.3,2);return false}return true});
  if(!ufo&&(ufoT-=dt)<0){const d=Math.random()<.5?1:-1;ufo={x:d>0?-30:W+30,y:46,d};ufoT=15+Math.random()*12}
  if(ufo){ufo.x+=ufo.d*110*dt;if(ufo.x<-40||ufo.x>W+40)ufo=null}
  if(!al.length){state='clear';deadT=0;h.sfx.level();fx.text(W/2,H/2,`Wave ${wave+1}`,'#7ee081',40)}}
 function draw(){g.save();fx.pre(g);g.fillStyle='#070a22';g.fillRect(0,0,W,H);for(const s of stars){g.fillStyle=`rgba(255,255,255,${.25+.35*Math.sin(time*2+s[0])**2})`;g.fillRect(s[0],s[1],s[2],s[2])}
  g.fillStyle='rgba(126,224,129,.08)';g.fillRect(0,PY+18,W,2);
  for(const a of al)sprite(SP[a.t][frame],a.x,a.y,COL[a.t]);
  if(ufo){sprite(UFO,ufo.x,ufo.y,(time*8|0)%2?'#ff4f6b':'#ff8fa3')}
  g.fillStyle='#2fbf71';for(const b of shields)g.fillRect(b.x,b.y,4,4);
  g.fillStyle='#fff';for(const b of bullets){g.shadowColor='#fff';g.shadowBlur=8;g.fillRect(b.x-1.5,b.y-8,3,12)}g.shadowBlur=0;
  for(const b of bombs){g.strokeStyle=b.t?'#ff4f6b':'#ffd23f';g.lineWidth=2.5;g.beginPath();for(let i=0;i<4;i++){const yy=b.y-12+i*4;g.lineTo(b.x+((i+(time*12|0))%2?3:-3),yy)}g.stroke()}
  if(state!='dead'&&(!ship.inv||(time*10|0)%2)){g.fillStyle='#7ee081';g.beginPath();g.roundRect(ship.x-20,PY-2,40,12,3);g.fill();g.fillRect(ship.x-4,PY-12,8,12);g.fillStyle='#c6ff8e';g.fillRect(ship.x-14,PY,28,3)}
  g.fillStyle='#c9d3ff';g.font='600 16px Fredoka,sans-serif';g.textAlign='left';g.fillText(`Wave ${wave}`,12,24);g.textAlign='right';
  for(let i=0;i<lives;i++){const x=W-20-i*30;g.fillStyle='#7ee081';g.fillRect(x-10,14,20,7);g.fillRect(x-2,9,4,6)}
  fx.draw(g,W,H);g.restore()}
 h.loop(dt=>{fx.step(dt,200);if(state=='play')update(dt);else{time+=dt;deadT+=dt;
  if(state=='clear'&&deadT>1.5){newWave();state='play';if(wave%3==1)newShields()}
  if(state=='dead'&&deadT>1.2)h.over('Game over',false,`Reached wave ${wave} · Score ${n}`)}draw()});
}};
})();
