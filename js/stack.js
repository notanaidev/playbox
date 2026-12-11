PB.G.stack={name:'Stack',cat:'Arcade',blurb:'Drop each slab right on top. Miss the edge and it gets cut.',help:'Click, tap or press Space to drop the moving slab. Whatever hangs over the edge is sliced off. Land it perfectly to keep its size; three perfect drops in a row make it grow back.',
art:`<rect width="160" height="100" fill="#ffd9e8"/>${[0,1,2,3,4,5].map(i=>{const y=84-i*10,w=40-(i==5?0:i*2),hue=330+i*14;return `<path d="M${80-w} ${y}l${w} ${-w/2}l${w} ${w/2}l${-w} ${w/2}z" fill="hsl(${hue} 75% 66%)"/><path d="M${80-w} ${y}v6l${w} ${w/2}v-6z" fill="hsl(${hue} 60% 50%)"/><path d="M${80+w} ${y}v6l${-w} ${w/2}v-6z" fill="hsl(${hue} 60% 42%)"/>`}).join('')}<path d="M118 22l18 -9l18 9l-18 9z" fill="hsl(50 85% 62%)"/><path d="M118 22v6l18 9v-6z" fill="hsl(50 70% 46%)"/><path d="M154 22v6l-18 9v-6z" fill="hsl(50 70% 38%)"/>`,
start(h){
 const W=380,H=620,BH=14,[c,g]=h.cv(W,H),fx=h.fx(),hue0=Math.random()*360;
 let st=[{x0:-60,x1:60,z0:-60,z1:60,y:0}],mv=null,axis='x',dir=1,falls=[],combo=0,n=0,cam=0,state='ready',deadT=0,time=0,ripples=[];
 const iso=(x,y,z)=>[W/2+(x-z)*.866,H*.62+(x+z)*.5-y+cam];
 const col=(i,l)=>`hsl(${(hue0+i*7)%360} ${l<60?62:78}% ${l}%)`;
 function slab(b,i,a=1){const y0=b.y,y1=b.y+(b.h||BH),P=(x,y,z)=>iso(x,y,z);g.globalAlpha=a;
  const poly=(pts,f)=>{g.fillStyle=f;g.beginPath();pts.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()};
  poly([P(b.x1,y1,b.z0),P(b.x1,y1,b.z1),P(b.x1,y0,b.z1),P(b.x1,y0,b.z0)],col(i,48));
  poly([P(b.x0,y1,b.z1),P(b.x1,y1,b.z1),P(b.x1,y0,b.z1),P(b.x0,y0,b.z1)],col(i,40));
  poly([P(b.x0,y1,b.z0),P(b.x1,y1,b.z0),P(b.x1,y1,b.z1),P(b.x0,y1,b.z1)],col(i,66));g.globalAlpha=1}
 const spawn=()=>{const t=st[st.length-1],range=150;axis=st.length%2?'x':'z';dir=1;mv={...t,y:t.y+BH,o:-range};mv.o=-range;place(mv)};
 const place=m=>{const t=st[st.length-1];if(axis=='x'){m.x0=t.x0+m.o;m.x1=t.x1+m.o;m.z0=t.z0;m.z1=t.z1}else{m.z0=t.z0+m.o;m.z1=t.z1+m.o;m.x0=t.x0;m.x1=t.x1}};
 function drop(){if(state=='ready'){state='play';spawn();return}if(state!='play')return;const t=st[st.length-1],a0=axis+'0',a1=axis+'1';let o=mv.o;
  if(Math.abs(o)<5){o=0;mv.o=0;place(mv);combo++;h.sfx.merge(Math.min(2048,4<<combo));ripples.push({b:{...mv},t:0});
   if(combo>=3&&mv[a1]-mv[a0]<120){mv[a0]-=3;mv[a1]+=3;fx.text(W/2,140,'Bigger!','#fff',26)}
   else fx.text(W/2,140,'Perfect!','#fff',26)}
  else{const lo=Math.max(t[a0],mv[a0]),hi=Math.min(t[a1],mv[a1]);combo=0;
   if(hi<=lo){falls.push({b:{...mv},vy:0,i:st.length,vr:0});mv=null;state='dead';deadT=0;h.sfx.hit();fx.shake(10);return}
   const cut={...mv};if(mv[a0]<lo){cut[a1]=lo;mv[a0]=lo}else{cut[a0]=hi;mv[a1]=hi}falls.push({b:cut,vy:0,i:st.length});h.sfx.drop()}
  delete mv.o;st.push(mv);n=st.length-1;h.score(n);const[x,y]=iso((mv.x0+mv.x1)/2,mv.y+BH,(mv.z0+mv.z1)/2);fx.burst(x,y,col(st.length-1,70),8,120,.5,3);spawn()}
 h.keys(k=>k=='space'&&drop());h.on(c,'pointerdown',e=>{e.preventDefault();drop()});
 function draw(){const hu=(hue0+st.length*7)%360,bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,`hsl(${hu} 70% 88%)`);bg.addColorStop(1,`hsl(${(hu+40)%360} 70% 72%)`);g.fillStyle=bg;g.fillRect(0,0,W,H);
  g.save();fx.pre(g);const below=st[0];slab({...below,y:-700,h:700},0);
  st.forEach((b,i)=>slab(b,i));for(const f of falls)slab(f.b,f.i,Math.max(0,1-f.b.fade));if(mv)slab(mv,st.length);
  for(const r of ripples){const e=r.t*40,b=r.b,y=b.y+BH;g.strokeStyle=`rgba(255,255,255,${1-r.t*1.6})`;g.lineWidth=3;g.beginPath();
   [[b.x0-e,b.z0-e],[b.x1+e,b.z0-e],[b.x1+e,b.z1+e],[b.x0-e,b.z1+e]].forEach(([x,z],j)=>{const p=iso(x,y,z);j?g.lineTo(...p):g.moveTo(...p)});g.closePath();g.stroke()}
  fx.draw(g,W,H);g.restore();
  g.textAlign='center';g.fillStyle='rgba(17,21,46,.85)';g.font='700 64px Fredoka,sans-serif';g.fillText(n,W/2,96);
  if(state=='ready'){g.font='600 22px Fredoka,sans-serif';g.fillText('Tap or press Space to start',W/2,H-60)}}
 h.loop(dt=>{time+=dt;fx.step(dt,200);
  if(mv&&state=='play'){const sp=150+Math.min(st.length,40)*5;mv.o+=dir*sp*dt;if(mv.o>150){mv.o=150;dir=-1}if(mv.o<-150){mv.o=-150;dir=1}place(mv)}
  for(const f of falls){f.vy+=900*dt;f.b.y-=f.vy*dt;f.b.fade=(f.b.fade||0)+dt*.7}falls=falls.filter(f=>f.b.fade<1);
  for(const r of ripples)r.t+=dt;ripples=ripples.filter(r=>r.t<.6);
  const target=Math.max(0,(st.length-6)*BH);cam+=(target-cam)*Math.min(1,dt*5);
  if(state=='dead'&&(deadT+=dt)>1.2)h.over(n>=30?'Sky high!':'Toppled',n>=30,`Height ${n}`);
  draw()});
}};
