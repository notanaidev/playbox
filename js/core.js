// Shared shell for every game: storage, sound, particles, overlays, input helpers.
window.PB=(()=>{
const G={},$=s=>document.querySelector(s);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const store={get(k,d=0){try{const v=localStorage.getItem('pb-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('pb-'+k,JSON.stringify(v))}catch(e){}}};
const css=t=>{const s=document.createElement('style');s.textContent=t;document.head.append(s)};

// Sound: tiny synth, no audio files.
let ac=null,muted=!!store.get('mute',false);
const AC=()=>{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C()}if(ac.state=='suspended')ac.resume();return ac};
const tone=(f,d=.08,type='square',v=.06,slide=0,delay=0)=>{if(muted)return;try{const a=AC();if(!a)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.03)}catch(e){}};
const noise=(d=.2,v=.15,freq=1200,delay=0)=>{if(muted)return;try{const a=AC();if(!a)return;const n=a.sampleRate*d|0,buf=a.createBuffer(1,n,a.sampleRate),x=buf.getChannelData(0);
 for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n)**2;const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();
 f.type='lowpass';f.frequency.value=freq;g.gain.value=v;s.buffer=buf;s.connect(f);f.connect(g);g.connect(a.destination);s.start(a.currentTime+delay)}catch(e){}};
const S={
 tap:()=>tone(620,.04,'triangle',.05),
 move:()=>{tone(240,.05,'triangle',.09);noise(.04,.05,2500)},
 capture:()=>{tone(170,.1,'square',.05,-60);noise(.09,.12,1800)},
 check:()=>{tone(784,.07,'square',.04);tone(988,.1,'square',.04,0,.08)},
 eat:()=>{tone(660,.05,'square',.04);tone(990,.07,'square',.04,0,.05)},
 gold:()=>[784,988,1175,1568].forEach((f,i)=>tone(f,.07,'square',.035,0,i*.045)),
 flap:()=>tone(380,.08,'triangle',.06,260),
 point:()=>{tone(988,.05,'square',.035);tone(1319,.09,'square',.035,0,.05)},
 bounce:()=>tone(330,.035,'square',.05),
 brick:i=>tone(520+Math.min(i,12)*45,.05,'square',.045),
 slide:()=>noise(.05,.05,900),
 merge:v=>tone(180+Math.log2(v||2)*55,.09,'triangle',.09),
 clear:n=>[0,1,2,3].slice(0,n).forEach((k,i)=>tone(523*[1,1.26,1.5,2][i],.12,'square',.045,0,i*.06)),
 drop:()=>{tone(130,.08,'square',.07,-50);noise(.06,.08,700)},
 rotate:()=>tone(720,.025,'triangle',.04),
 step:()=>tone(200,.02,'triangle',.03),
 shoot:()=>tone(900,.07,'square',.03,-600),
 march:i=>tone([98,92,87,82][i],.09,'square',.06),
 thrust:()=>noise(.08,.04,500),
 power:()=>[440,660,880,1100].forEach((f,i)=>tone(f,.07,'triangle',.05,0,i*.045)),
 flip:()=>{tone(880,.03,'triangle',.035);noise(.03,.03,4000)},
 wrong:()=>tone(220,.12,'triangle',.06,-60),
 boom:()=>{noise(.6,.35,600);tone(80,.45,'sawtooth',.08,-50)},
 hit:()=>{noise(.15,.2,1400);tone(140,.2,'square',.06,-90)},
 lose:()=>{tone(392,.18,'square',.045,-40);tone(311,.2,'square',.045,-40,.18);tone(233,.4,'square',.045,-80,.38)},
 win:()=>[523,659,784,1046,1319].forEach((f,i)=>tone(f,.15,'square',.04,0,i*.085)),
 level:()=>[392,523,659,784].forEach((f,i)=>tone(f,.09,'triangle',.06,0,i*.06)),
};

// Particles, floating text and screen shake for canvas games.
const FX=()=>{let ps=[],ts=[],sh=0,fl=0,flc='#fff';return{
 burst(x,y,c,n=12,sp=160,life=.6,size=4,up=0){for(let i=0;i<n;i++){const a=Math.random()*6.283,s=sp*(.25+Math.random()*.75);ps.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-up,c:Array.isArray(c)?c[i%c.length]:c,l:life*(.6+Math.random()*.4),m:life,z:size*(.6+Math.random()*.8),r:Math.random()*6})}},
 text(x,y,s,c='#fff',size=22){ts.push({x,y,s,c,l:1,size})},
 shake(a){if(!calm)sh=Math.max(sh,a)},flash(a=.7,c='#fff'){if(!calm){fl=a;flc=c}},
 step(dt,grav=380){for(const p of ps){p.vy+=grav*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;p.r+=dt*8}ps=ps.filter(p=>p.l>0);for(const t of ts){t.y-=36*dt;t.l-=dt*.9}ts=ts.filter(t=>t.l>0);sh*=Math.pow(.002,dt);fl=Math.max(0,fl-dt*2.5)},
 pre(g){if(sh>.4)g.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh)},
 draw(g,W,H){for(const p of ps){g.globalAlpha=Math.max(0,p.l/p.m);g.fillStyle=p.c;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillRect(-p.z/2,-p.z/2,p.z,p.z);g.restore()}
  g.globalAlpha=1;g.textAlign='center';g.textBaseline='alphabetic';for(const t of ts){const k=Math.min(1,t.l*2.5),sc=1+(1-Math.min(1,(1-t.l)*6))*.4;g.globalAlpha=k;g.font=`700 ${t.size*sc|0}px "Mona Sans",sans-serif`;g.lineWidth=5;g.lineJoin='round';g.strokeStyle='rgba(10,14,40,.6)';g.strokeText(t.s,t.x,t.y);g.fillStyle=t.c;g.fillText(t.s,t.x,t.y)}
  if(fl>0&&W){g.globalAlpha=fl;g.fillStyle=flc;g.fillRect(-20,-20,W+40,H+40)}g.globalAlpha=1}}};

const stage=$('#stage'),padBox=$('#pad'),scEl=$('#sc'),bsEl=$('#bs'),pauseBtn=$('#pause'),muteBtn=$('#mute');
const setMute=m=>{muted=m;store.set('mute',m);muteBtn.classList.toggle('off',m);muteBtn.setAttribute('aria-label',m?'Turn sound on':'Turn sound off');muteBtn.title=m?'Sound is off':'Sound is on'};
setMute(muted);muteBtn.onclick=()=>{setMute(!muted);if(!muted)S.tap()};
let stop=()=>{};

function overlay(title,sub,btns,onBg){const o=document.createElement('div');o.className='ov';const h=document.createElement('h3');h.textContent=title;o.append(h);
 if(sub){const p=document.createElement('p');p.textContent=sub;o.append(p)}const row=document.createElement('div');o.append(row);
 btns.forEach(([t,f],i)=>{const b=document.createElement('button');b.className=i?'chip':'play';b.textContent=t;b.onclick=e=>{e.stopPropagation();f()};row.append(b)});
 if(onBg)o.addEventListener('pointerdown',e=>{if(e.target==o)onBg()});stage.append(o);o.querySelector('button')?.focus({preventScroll:true});return o}

function run(id){
 stop();stage.innerHTML='';stage.style.touchAction='';stage.style.width='';padBox.innerHTML='';pauseBtn.hidden=true;
 const offs=[],tos=[];let raf=0,best=+store.get(id,0)||0,score=0,paused=false,ended=false,pov=null;const best0=best;
 scEl.textContent=0;bsEl.textContent=best;
 const on=(t,e,f,o)=>{t.addEventListener(e,f,o);offs.push(()=>t.removeEventListener(e,f,o))};
 const setPause=p=>{if(ended||p==paused)return;paused=p;pauseBtn.classList.toggle('on',p);pauseBtn.setAttribute('aria-label',p?'Resume':'Pause');
  if(p)pov=overlay('Paused','Press P or tap to carry on',[['Resume',()=>setPause(false)]],()=>setPause(false));else{pov?.remove();pov=null}};
 const KEY={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',' ':'space'};
 const h={
  id,stage,sfx:S,store,calm,fx:FX,on,
  after(ms,f){const t=setTimeout(f,ms);tos.push(t);return t},
  loop(f){let l=0;const s=t=>{raf=requestAnimationFrame(s);const dt=l?Math.min(.05,(t-l)/1000):0;l=t;if(!paused)f(dt)};raf=requestAnimationFrame(s)},
  get paused(){return paused},get ended(){return ended},
  pausable(){pauseBtn.hidden=false;pauseBtn.classList.remove('on');pauseBtn.setAttribute('aria-label','Pause');on(window,'keydown',e=>{if((e.key=='p'||e.key=='P')&&!e.target.closest('input'))setPause(!paused)});
   on(document,'visibilitychange',()=>document.hidden&&setPause(true));on(window,'blur',()=>setPause(true))},
  score(n){score=n;scEl.textContent=n;if(n>best){best=n;store.set(id,n);bsEl.textContent=n}},
  add(n){h.score(score+n)},
  get value(){return score},
  over(title,win,sub){if(ended)return;ended=true;cancelAnimationFrame(raf);(win?S.win:S.lose)();if(score>0&&id!=='blackjack'&&window.PlayboxAccount?.submitScore)window.PlayboxAccount.submitScore(id,score);const nb=score>best0&&score>0;
   overlay(title,(sub||`Score ${score}`)+(nb?' · New best!':best?` · Best ${best}`:''),[['Play again',()=>run(id)],['All games',()=>location.hash='']])},
  ready(title,sub,f){let done=0;const go=()=>{if(done)return;done=1;o.remove();f()};const o=overlay(title,sub,[['Start',go]],go);
   on(window,'keydown',e=>{if(!done&&(KEY[e.key]||e.key=='Enter')){e.preventDefault();go()}})},
  overlay,
  keys(f,opt={}){on(window,'keydown',e=>{const k=KEY[e.key];if(!k||e.target.closest('input'))return;e.preventDefault();if(e.repeat&&!opt.repeat)return;f(k,e)});
   if(opt.up)on(window,'keyup',e=>{const k=KEY[e.key];if(k)opt.up(k,e)})},
  swipe(f,el=stage){el.style.touchAction='none';let s=null;on(el,'pointerdown',e=>{if(!e.target.closest('.ov'))s=[e.clientX,e.clientY,performance.now()]});
   on(el,'pointerup',e=>{if(!s)return;const dx=e.clientX-s[0],dy=e.clientY-s[1];s=null;if(Math.max(Math.abs(dx),Math.abs(dy))<22)return f('tap');
    f(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))})},
  pad(list,f){const L={left:'◀',right:'▶',up:'▲',down:'▼',space:'⤓',rot:'⟳',hold:'Hold'},N={left:'Left',right:'Right',up:'Up',down:'Down',space:'Drop',rot:'Rotate',hold:'Hold'};
   padBox.innerHTML=list.map(k=>`<button data-k="${k}" aria-label="${N[k]}">${L[k]}</button>`).join('');
   on(padBox,'pointerdown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();b.setPointerCapture(e.pointerId);f(b.dataset.k,true)}});
   const up=e=>{const b=e.target.closest('button');if(b)f(b.dataset.k,false)};on(padBox,'pointerup',up);on(padBox,'pointercancel',up)},
  cv(w,ht){const c=document.createElement('canvas'),d=Math.min(2,devicePixelRatio||1);c.width=w*d;c.height=ht*d;c.style.width=w+'px';const g=c.getContext('2d');g.scale(d,d);stage.append(c);return[c,g]},
 };
 stop=()=>{offs.forEach(f=>f());cancelAnimationFrame(raf);tos.forEach(clearTimeout);stop=()=>{}};
 pauseBtn.onclick=()=>setPause(!paused);
 G[id].start(h);
}
return{G,css,run,store,S,stop:()=>stop()};
})();
