(()=>{
const BANK=`APPLE:Fruit that keeps the doctor away|OCEAN:Huge body of salt water|PIANO:Instrument with black and white keys|TIGER:Striped big cat|CASTLE:Home of a king, with towers and a moat|ROCKET:It blasts off into space|CHESS:Game with kings, queens and pawns|GARDEN:Where flowers and vegetables grow|WINTER:The coldest season|BREAD:Baked loaf made from flour|RIVER:Flowing water that runs to the sea|CAMERA:It takes photos|PLANET:Earth or Mars, for example|ISLAND:Land surrounded by water|DRAGON:Fire-breathing creature of legend|GUITAR:Six-stringed instrument|PENCIL:Writing tool with an eraser on top|HONEY:Sweet food made by bees|CLOCK:It tells the time|BRIDGE:Road over a river|JUNGLE:Dense tropical forest|PIRATE:Sailor who hunts for treasure|TRAIN:It travels on rails|ZEBRA:Black and white striped animal|LEMON:Sour yellow fruit|CANDLE:Wax stick with a wick|MIRROR:It shows your reflection|DESERT:Dry, sandy place|VOLCANO:Mountain that can erupt|ANCHOR:It keeps a ship in place|BUTTER:Spread made from cream|KITTEN:Young cat|PUPPY:Young dog|CLOUD:White fluffy thing in the sky|SUMMER:The warmest season|OLIVE:Small fruit pressed for oil|EAGLE:Bird of prey with sharp eyes|LADDER:Climb its rungs|TOMATO:Red fruit used in ketchup|WIZARD:Magician in a pointed hat|ROBOT:Machine that can act like a person|PAINT:Colourful liquid for walls or art|TICKET:You need one to board a plane|HELMET:Hard hat that protects your head|VIOLIN:Instrument played with a bow|CARROT:Orange vegetable rabbits love|BALLOON:Fill it with air or helium|COFFEE:Morning drink made from beans|SPIDER:Eight-legged web spinner|TURTLE:Reptile with a shell|PILLOW:Rest your head on it|NEST:A bird's home|DICE:Cubes rolled in board games|CROWN:Worn by a king or queen|MAPLE:Tree whose syrup tops pancakes|ORBIT:Path around a planet|SALAD:Dish of mixed leaves|WHALE:Largest animal in the ocean|ARROW:Shot from a bow|GLOVE:It covers a hand|SHADOW:Dark shape cast by light|HAMMER:Tool for hitting nails|QUEEN:Most powerful chess piece|KNIGHT:Chess piece that moves in an L|POCKET:Pouch sewn into trousers|MARKET:Place to buy and sell|FOREST:Large area full of trees|CIRCUS:Show with clowns and acrobats|PEPPER:Spice often paired with salt|LETTER:Message sent in an envelope|MUSEUM:Building full of exhibits|SCHOOL:Where pupils learn|ORANGE:Colour and fruit|THUNDER:Loud rumble after lightning|PEARL:Gem found inside an oyster|MAGNET:It attracts iron|COMPASS:Needle that points north|KETTLE:Boils water for tea|IGLOO:House made of snow blocks|PUZZLE:Game of fitting pieces together`.split('|').map(x=>{const[w,q]=x.split(':');return{w,q}});
const CW=(()=>{/*ENGINE*/
function build(list,maxSide=13){const G=new Map(),D=new Map(),placed=[],K=(r,c)=>r+','+c;let R0=0,R1=0,C0=0,C1=0;
 const fits=(w,r,c,d)=>{const r2=d=='d'?r+w.length-1:r,c2=d=='a'?c+w.length-1:c;return Math.max(R1,r2)-Math.min(R0,r)<maxSide&&Math.max(C1,c2)-Math.min(C0,c)<maxSide};
 const can=(w,r,c,d)=>{const dr=d=='d'?1:0,dc=d=='a'?1:0;let inter=0;if(G.has(K(r-dr,c-dc))||G.has(K(r+dr*w.length,c+dc*w.length)))return -1;
  for(let k=0;k<w.length;k++){const rr=r+dr*k,cc=c+dc*k,ex=G.get(K(rr,cc));
   if(ex){if(ex!=w[k]||D.get(K(rr,cc)).includes(d))return -1;inter++}else if(G.has(K(rr+dc,cc+dr))||G.has(K(rr-dc,cc-dr)))return -1}
  return inter};
 const put=(e,r,c,d)=>{const dr=d=='d'?1:0,dc=d=='a'?1:0;for(let k=0;k<e.w.length;k++){const key=K(r+dr*k,c+dc*k);G.set(key,e.w[k]);D.set(key,(D.get(key)||'')+d)}placed.push({...e,r,c,d});R0=Math.min(R0,r);C0=Math.min(C0,c);R1=Math.max(R1,d=='d'?r+e.w.length-1:r);C1=Math.max(C1,d=='a'?c+e.w.length-1:c)};
 put(list[0],0,0,'a');
 for(const e of list.slice(1)){let best=null;
  for(const[key,ch]of G){const[r0,c0]=key.split(',').map(Number);for(let i=0;i<e.w.length;i++){if(e.w[i]!=ch)continue;
   for(const d of'ad'){if(D.get(key).includes(d))continue;const r=d=='d'?r0-i:r0,c=d=='a'?c0-i:c0,s=fits(e.w,r,c,d)?can(e.w,r,c,d):-1;if(s>0){const v=s+Math.random()*.6;if(!best||v>best.v)best={r,c,d,v}}}}}
  if(best)put(e,best.r,best.c,best.d)}
 let r0=1e9,c0=1e9,r1=-1e9,c1=-1e9;for(const key of G.keys()){const[r,c]=key.split(',').map(Number);r0=Math.min(r0,r);r1=Math.max(r1,r);c0=Math.min(c0,c);c1=Math.max(c1,c)}
 return{placed:placed.map(p=>({...p,r:p.r-r0,c:p.c-c0})),H:r1-r0+1,W:c1-c0+1}}
function make(bank,want=12,maxSide=13){let best=null;
 for(let t=0;t<40;t++){const pick=[...bank].sort(()=>Math.random()-.5).slice(0,want+6).sort((a,b)=>b.w.length-a.w.length);
  const res=build(pick,maxSide);res.placed=res.placed.slice(0,want);
  const sc=res.placed.length*10-Math.max(res.W,res.H);if(!best||sc>best.sc)best={...res,sc}}
 // trimming may leave the grid larger than needed; rebuild bounds from the kept words
 const ps=best.placed;let r0=1e9,c0=1e9,r1=-1,c1=-1;for(const p of ps){r0=Math.min(r0,p.r);c0=Math.min(c0,p.c);r1=Math.max(r1,p.d=='d'?p.r+p.w.length-1:p.r);c1=Math.max(c1,p.d=='a'?p.c+p.w.length-1:p.c)}
 const placed=ps.map(p=>({...p,r:p.r-r0,c:p.c-c0})),H=r1-r0+1,W=c1-c0+1,grid=[...Array(H)].map(()=>Array(W).fill(''));
 for(const p of placed)for(let k=0;k<p.w.length;k++)grid[p.d=='d'?p.r+k:p.r][p.d=='a'?p.c+k:p.c]=p.w[k];
 const num={};let n=0;for(let r=0;r<H;r++)for(let c=0;c<W;c++){if(!grid[r][c])continue;const sa=(!c||!grid[r][c-1])&&c+1<W&&grid[r][c+1],sd=(!r||!grid[r-1][c])&&r+1<H&&grid[r+1][c];if(sa||sd)num[r*W+c]=++n}
 return{H,W,grid,words:placed.map(p=>({...p,n:num[p.r*W+p.c],cells:[...p.w].map((_,k)=>(p.d=='d'?p.r+k:p.r)*W+(p.d=='a'?p.c+k:p.c))})).sort((a,b)=>a.n-b.n),num}}
return{build,make};
/*END*/})();
PB.css(`.cww{display:flex;gap:22px;flex-wrap:wrap;justify-content:center;align-items:flex-start;width:min(960px,94vw)}
.cwl{display:grid;gap:10px;justify-items:center}
.cwbar{width:100%;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 14px;font-weight:600;min-height:44px}.cwbar b{color:var(--blue);margin-right:8px}
.cwg{display:grid;gap:2px;background:#0d1117;padding:2px;border-radius:8px;box-shadow:0 0 0 1px var(--line)}
.cwg div{position:relative;width:var(--s);height:var(--s)}
.cwg .x{background:transparent}
.cwg input{width:100%;height:100%;border:0;border-radius:3px;background:#fffdf7;color:#141834;text-align:center;font:600 calc(var(--s)*.55) var(--disp);text-transform:uppercase;padding:0;caret-color:transparent;cursor:pointer}
.cwg input:focus{outline:none}
.cwg .hw input{background:#d9e7ff}.cwg .hc input{background:#ffd23f}
.cwg .bad input{color:#d1242f}.cwg .rev input{color:#0969da}
.cwg sup{position:absolute;left:3px;top:1px;font:700 calc(var(--s)*.26) var(--font);color:#5b628a;pointer-events:none;z-index:1}
.cwside{flex:1 1 260px;max-width:360px;display:grid;gap:12px}
.cwp{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px}
.cwp h4{margin:0 0 6px;font:600 13px var(--font);color:var(--mut)}
.cwp ol{list-style:none;margin:0 0 12px;padding:0;max-height:240px;overflow:auto}
.cwp li{padding:4px 8px;border-radius:6px;cursor:pointer;line-height:1.35}.cwp li b{display:inline-block;min-width:1.8em}
.cwp li.on{background:var(--sel);color:var(--blue)}.cwp li.ok{opacity:.45;text-decoration:line-through}
.cwbtns{display:flex;gap:6px;flex-wrap:wrap}`);
PB.G.crossword={name:'Crossword',cat:'Words',blurb:'A fresh mini crossword every time you play.',
help:'Click a square and type. Click the same square again, or press Space, to switch between across and down. Arrow keys move, Backspace deletes, Tab jumps to the next clue. Check marks wrong letters in red; Reveal fills in a letter or a whole word.',
art:`<rect width="160" height="100" fill="#151b23"/>${[...Array(40)].map((_,i)=>{const c=i%8,r=i/8|0,bl=[2,5,9,12,18,21,24,27,30,33,37].includes(i);return `<rect x="${4+c*19.5}" y="${3+r*19}" width="18" height="17.5" rx="2" fill="${bl?'#0d1117':'#fffdf7'}"/>`}).join('')}${[['C',0,0],['H',1,0],['E',3,0],['S',4,0],['S',6,0],['P',1,1],['L',2,1],['A',6,1],['N',7,1],['E',0,2]].map(([ch,c,r])=>`<text x="${13+c*19.5}" y="${17+r*19}" font-family="Fredoka,sans-serif" font-weight="600" font-size="12" text-anchor="middle" fill="#141834">${ch}</text>`).join('')}<rect x="4" y="3" width="76" height="17.5" rx="2" fill="#ffd23f" opacity=".45"/>`,
start(h){
 const P=CW.make(BANK,12,13),{H,W,grid,words}=P;
 const at={};words.forEach((o,k)=>o.cells.forEach(q=>{(at[q]=at[q]||{})[o.d]=k}));
 const w=document.createElement('div');w.className='cww';const S=`min(40px,${(88/W).toFixed(2)}vw)`;
 w.innerHTML=`<div class="cwl"><div class="cwbar" aria-live="polite"></div><div class="cwg" style="grid-template-columns:repeat(${W},auto);--s:${S}">${grid.flat().map((ch,i)=>ch?`<div data-i="${i}">${P.num[i]?`<sup>${P.num[i]}</sup>`:''}<input maxlength="2" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Square ${P.num[i]||''}"></div>`:'<div class="x"></div>').join('')}</div></div>
 <div class="cwside"><div class="cwp"><h4>Across</h4><ol class="ca"></ol><h4>Down</h4><ol class="cd"></ol></div>
 <div class="cwbtns"><button class="chip" data-a="check">Check</button><button class="chip" data-a="letter">Reveal letter</button><button class="chip" data-a="word">Reveal word</button><button class="chip" data-a="new">New puzzle</button></div></div>`;
 h.stage.append(w);
 const li=o=>`<li data-k="${words.indexOf(o)}"><b>${o.n}</b>${o.q}</li>`;
 w.querySelector('.ca').innerHTML=words.filter(o=>o.d=='a').map(li).join('');w.querySelector('.cd').innerHTML=words.filter(o=>o.d=='d').map(li).join('');
 const box={};w.querySelectorAll('.cwg [data-i]').forEach(d=>box[d.dataset.i]=d);const inp=q=>box[q].querySelector('input');
 const bar=w.querySelector('.cwbar');let cur=words[0].cells[0],dir=words[0].d,t0=0,secs=0,reveals=0,done=0;
 const wk=()=>at[cur][dir]??at[cur][dir=='a'?'d':'a'];
 function paint(){const k=wk(),o=words[k];dir=o.d;Object.entries(box).forEach(([q,d])=>{d.classList.toggle('hw',o.cells.includes(+q));d.classList.toggle('hc',+q==cur)});
  w.querySelectorAll('.cwp li').forEach(l=>{const kk=+l.dataset.k;l.classList.toggle('on',kk==k);l.classList.toggle('ok',words[kk].cells.every(q=>inp(q).value==grid[q/W|0][q%W]))});
  bar.innerHTML=`<b>${o.n} ${o.d=='a'?'across':'down'}</b>`;bar.append(o.q);
  w.querySelector('.cwp li.on')?.scrollIntoView({block:'nearest'})}
 const go=(q,d)=>{if(d)dir=d;cur=q;if(at[cur][dir]==null)dir=dir=='a'?'d':'a';inp(q).focus({preventScroll:true});paint()};
 const step=n=>{const o=words[wk()],i=o.cells.indexOf(cur)+n;if(i>=0&&i<o.cells.length)go(o.cells[i])};
 const solved=()=>Object.keys(box).every(q=>inp(+q).value==grid[q/W|0][q%W]);
 function finish(){done=1;const sc=Math.max(50,words.length*60-secs-reveals*30);h.score(sc);h.after(600,()=>h.over('Solved!',true,`${words.length} clues in ${secs/60|0}:${String(secs%60).padStart(2,'0')} · Score ${sc}`))}
 h.on(w.querySelector('.cwg'),'pointerdown',e=>{const d=e.target.closest('[data-i]');if(!d)return;e.preventDefault();const q=+d.dataset.i;
  if(q==cur&&at[q].a!=null&&at[q].d!=null)dir=dir=='a'?'d':'a';go(q)});
 h.on(w.querySelector('.cwg'),'input',e=>{const d=e.target.closest('[data-i]');if(!d||done)return;const q=+d.dataset.i,v=e.target.value.replace(/[^a-z]/gi,'').slice(-1).toUpperCase();
  e.target.value=v;box[q].classList.remove('bad','rev');if(!t0)t0=performance.now();cur=q;if(v){h.sfx.tap();step(1)}paint();if(solved())finish()});
 h.on(w.querySelector('.cwg'),'keydown',e=>{const k=e.key;
  if(k=='Backspace'){e.preventDefault();if(inp(cur).value)inp(cur).value='';else{step(-1);inp(cur).value=''}paint()}
  else if(k==' '){e.preventDefault();if(at[cur].a!=null&&at[cur].d!=null){dir=dir=='a'?'d':'a';paint()}}
  else if(k=='Tab'){e.preventDefault();const n=(wk()+(e.shiftKey?words.length-1:1))%words.length;go(words[n].cells[0],words[n].d)}
  else{const m={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[k];if(!m)return;e.preventDefault();let r=cur/W|0,c=cur%W;
   for(;;){r+=m[0];c+=m[1];if(r<0||c<0||r>=H||c>=W)return;if(grid[r][c])return go(r*W+c,m[0]?'d':'a')}}});
 h.on(w,'click',e=>{const l=e.target.closest('.cwp li');if(l){const o=words[+l.dataset.k];return go(o.cells.find(q=>!inp(q).value)??o.cells[0],o.d)}
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(a=='new')return PB.run('crossword');if(done)return;
  if(a=='check'){let bad=0;for(const q in box){const v=inp(+q).value;if(v&&v!=grid[q/W|0][q%W]){box[q].classList.add('bad');bad++}}bad?h.sfx.wrong():h.sfx.eat();inp(cur).focus({preventScroll:true})}
  else{const qs=a=='letter'?[cur]:words[wk()].cells;for(const q of qs){if(inp(q).value!=grid[q/W|0][q%W]){inp(q).value=grid[q/W|0][q%W];box[q].classList.add('rev');box[q].classList.remove('bad');reveals++}}h.sfx.flip();
   if(!t0)t0=performance.now();paint();if(solved())finish();else inp(cur).focus({preventScroll:true})}});
 h.loop(()=>{if(t0&&!done)secs=(performance.now()-t0)/1000|0});
 go(cur,dir);
}};
})();
