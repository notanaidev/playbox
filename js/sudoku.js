(()=>{
const SD=(()=>{/*ENGINE*/
const BOX=i=>((i/27|0)*3+((i%9)/3|0)),pop=m=>{let c=0;while(m){m&=m-1;c++}return c};
function solve(g0,limit=2,rand=false){const g=g0.slice(),R=Array(9).fill(0),C=Array(9).fill(0),B=Array(9).fill(0);let found=0,sol=null;
 for(let i=0;i<81;i++)if(g[i]){const m=1<<g[i];if((R[i/9|0]|C[i%9]|B[BOX(i)])&m)return{count:0,sol:null};R[i/9|0]|=m;C[i%9]|=m;B[BOX(i)]|=m}
 const rec=()=>{let bi=-1,bm=0,bc=10;for(let i=0;i<81;i++)if(!g[i]){const m=~(R[i/9|0]|C[i%9]|B[BOX(i)])&0x3FE,c=pop(m);if(c<bc){bc=c;bi=i;bm=m;if(c<2)break}}
  if(bi<0){found++;if(!sol)sol=g.slice();return found>=limit}if(!bc)return false;
  const ds=[];for(let d=1;d<=9;d++)if(bm&(1<<d))ds.push(d);if(rand)ds.sort(()=>Math.random()-.5);
  const r=bi/9|0,c=bi%9,b=BOX(bi);for(const d of ds){const m=1<<d;g[bi]=d;R[r]|=m;C[c]|=m;B[b]|=m;if(rec())return true;R[r]&=~m;C[c]&=~m;B[b]&=~m;g[bi]=0}return false};
 rec();return{count:found,sol}}
function make(clues){const full=solve(Array(81).fill(0),1,true).sol,p=full.slice();let n=81;
 for(const i of[...Array(81).keys()].sort(()=>Math.random()-.5)){if(n<=clues)break;const v=p[i];p[i]=0;if(solve(p,2).count!=1)p[i]=v;else n--}
 return{puzzle:p,sol:full}}
return{solve,make,BOX};
/*END*/})();
PB.css(`.sdw{display:grid;gap:12px;justify-items:center}
.sdbar{display:flex;gap:16px;font-weight:800;color:var(--mut);flex-wrap:wrap;justify-content:center}.sdbar b{font:600 20px Fredoka,sans-serif;color:var(--ink)}
.sd{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));width:min(500px,94vw);aspect-ratio:1;background:#1b2470;border:3px solid #1b2470;border-radius:12px;overflow:hidden;gap:1px;box-shadow:0 8px 0 #121856}
.sd button{border:0;padding:0;background:light-dark(#fff,#1d2350);color:var(--ink);font:600 clamp(18px,5vw,28px) Fredoka,sans-serif;position:relative;display:grid;place-items:center}
.sd button:nth-child(9n+3),.sd button:nth-child(9n+6){margin-right:2px}.sd .rb{margin-bottom:2px}
.sd .giv{color:var(--ink)}.sd .usr{color:#2e5bff}.sd .bad{color:#e11d48;background:light-dark(#ffe4ea,#4a1f33)}
.sd .peer{background:light-dark(#eef1ff,#252c66)}.sd .same{background:light-dark(#d7defd,#323b85)}.sd .sel{background:light-dark(#ffe57a,#6b5a12)!important}
.sd .nt{position:absolute;inset:6%;display:grid;grid-template-columns:repeat(3,1fr);font:700 clamp(8px,2vw,12px) Nunito,sans-serif;color:var(--mut)}.sd .nt span{display:grid;place-items:center}
.sd .pop{animation:sdp .25s ease}@keyframes sdp{50%{transform:scale(1.25)}}
.sd .glow{animation:sdg .6s ease}@keyframes sdg{50%{background:#7ee081}}
.sdpad{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:6px;width:min(500px,94vw)}
.sdpad button{border:0;border-radius:12px;background:var(--card);box-shadow:0 3px 0 var(--line);font:600 clamp(20px,5vw,28px) Fredoka,sans-serif;color:var(--ink);padding:6px 0;line-height:1}
.sdpad button small{display:block;font:700 11px Nunito,sans-serif;color:var(--mut)}.sdpad button[disabled]{opacity:.3}`);
const LV=[['Easy',38,300],['Medium',30,600],['Hard',25,1000]];
PB.G.sudoku={name:'Sudoku',cat:'Puzzle',blurb:'Fill the grid so every row, column and box has 1 to 9.',help:'Pick a square, then a number (or type 1 to 9; arrows move). Notes mode pencils in small candidates. Three mistakes and the puzzle is over. Every puzzle has exactly one solution.',
art:`<rect width="160" height="100" fill="#fff"/><g transform="translate(35,5)">${[...Array(81)].map((_,i)=>{const r=i/9|0,c=i%9,v='53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79'[i];return v!='.'?`<text x="${c*10+5}" y="${r*10+8}" font-family="Fredoka,sans-serif" font-weight="600" font-size="8" text-anchor="middle" fill="${i%7==3?'#2e5bff':'#11152e'}">${v}</text>`:''}).join('')}<rect x="30" y="40" width="10" height="10" fill="#ffd23f" opacity=".6"/><path d="M0 0h90v90H0zM30 0v90M60 0v90M0 30h90M0 60h90" fill="none" stroke="#1b2470" stroke-width="1.6"/><path d="M10 0v90M20 0v90M40 0v90M50 0v90M70 0v90M80 0v90M0 10h90M0 20h90M0 40h90M0 50h90M0 70h90M0 80h90" stroke="#1b2470" stroke-width=".4"/></g>`,
start(h){
 const li=+h.store.get('sd-lv',0),{puzzle,sol}=SD.make(LV[li][1]);
 let v=puzzle.slice(),notes=Array.from({length:81},()=>new Set()),sel=-1,noteMode=0,mist=0,undo=[],t0=performance.now(),secs=0,done=0;
 const w=document.createElement('div');w.className='sdw';
 w.innerHTML=`<div class="row" style="margin:0">${LV.map((l,i)=>`<button class="chip" data-l="${i}" aria-pressed="${i==li}">${l[0]}</button>`).join('')}</div>
 <div class="sdbar"><span>Mistakes <b>0/3</b></span><span>Time <b>0:00</b></span></div>
 <div class="sd" role="grid">${[...Array(81)].map((_,i)=>`<button class="${(i/9|0)%3==2&&i<72?'rb':''}"></button>`).join('')}</div>
 <div class="sdpad">${[1,2,3,4,5,6,7,8,9].map(d=>`<button data-d="${d}">${d}<small></small></button>`).join('')}</div>
 <div class="row" style="margin:0"><button class="chip" data-a="note" aria-pressed="false">Notes</button><button class="chip" data-a="erase">Erase</button><button class="chip" data-a="hint">Hint</button><button class="chip" data-a="undo">Undo</button></div>`;
 h.stage.append(w);
 const cells=[...w.querySelectorAll('.sd button')],pads=[...w.querySelectorAll('.sdpad button')],[mEl,tEl]=w.querySelectorAll('.sdbar b'),noteBtn=w.querySelector('[data-a=note]');
 const peers=i=>{const r=i/9|0,c=i%9,b=SD.BOX(i),o=[];for(let j=0;j<81;j++)if(j!=i&&((j/9|0)==r||j%9==c||SD.BOX(j)==b))o.push(j);return o};
 function render(){const pr=sel>=0?peers(sel):[],sv=sel>=0?v[sel]:0;
  cells.forEach((c,i)=>{const cls=[(i/9|0)%3==2&&i<72?'rb':''];if(puzzle[i])cls.push('giv');else if(v[i])cls.push(v[i]==sol[i]?'usr':'bad');
   if(i==sel)cls.push('sel');else if(sv&&v[i]==sv)cls.push('same');else if(pr.includes(i))cls.push('peer');
   const keep=c.classList.contains('pop')?' pop':'';c.className=cls.join(' ')+keep;
   c.innerHTML=v[i]?v[i]:notes[i].size?`<span class="nt">${[1,2,3,4,5,6,7,8,9].map(d=>`<span>${notes[i].has(d)?d:''}</span>`).join('')}</span>`:'';
   c.setAttribute('aria-label',`Row ${(i/9|0)+1} column ${i%9+1}, ${v[i]||'empty'}`)});
  pads.forEach((p,k)=>{const left=9-v.filter((x,i)=>x==k+1&&x==sol[i]).length;p.lastChild.textContent=left||'';p.disabled=!left})}
 const flash=i=>{cells[i].classList.remove('pop');void cells[i].offsetWidth;cells[i].classList.add('pop')};
 function put(d){if(sel<0||puzzle[sel]||done||(v[sel]&&v[sel]==sol[sel]))return;
  if(noteMode&&d){if(v[sel])return;undo.push([sel,v[sel],new Set(notes[sel])]);notes[sel].has(d)?notes[sel].delete(d):notes[sel].add(d);h.sfx.tap();return render()}
  undo.push([sel,v[sel],new Set(notes[sel])]);v[sel]=d;notes[sel].clear();
  if(d){if(d==sol[sel]){h.sfx.eat();for(const p of peers(sel))notes[p].delete(d);render();flash(sel);check(sel)}else{mist++;mEl.textContent=`${mist}/3`;h.sfx.wrong();render();if(mist>=3){done=1;h.after(600,()=>h.over('Out of mistakes',false,'Three wrong numbers ends the puzzle'))}}}
  else render()}
 function check(i){const r=i/9|0,c=i%9,b=SD.BOX(i),groups=[[...Array(9)].map((_,k)=>r*9+k),[...Array(9)].map((_,k)=>k*9+c),[...Array(81).keys()].filter(j=>SD.BOX(j)==b)];
  for(const g of groups)if(g.every(j=>v[j]==sol[j]))g.forEach((j,k)=>h.after(k*35,()=>{cells[j].classList.remove('glow');void cells[j].offsetWidth;cells[j].classList.add('glow')}));
  if(v.every((x,j)=>x==sol[j])){done=1;const sc=Math.max(50,LV[li][2]-secs);h.score(sc);h.after(900,()=>h.over('Solved!',true,`${LV[li][0]} in ${tEl.textContent} · Score ${sc}`))}}
 const act=a=>{if(a=='note'){noteMode^=1;noteBtn.setAttribute('aria-pressed',!!noteMode)}else if(a=='erase'){const nm=noteMode;noteMode=0;put(0);noteMode=nm}
  else if(a=='undo'){const u=undo.pop();if(u){[sel,v[u[0]]]=[u[0],u[1]];notes[u[0]]=u[2];render()}}
  else if(a=='hint'){if(done)return;let i=sel>=0&&!puzzle[sel]&&v[sel]!=sol[sel]?sel:v.findIndex((x,j)=>x!=sol[j]);if(i<0)return;sel=i;const nm=noteMode;noteMode=0;put(sol[i]);noteMode=nm;secs+=30;t0-=30000}};
 h.on(w,'click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.l){h.store.set('sd-lv',+t.dataset.l);PB.run('sudoku')}else if(t.dataset.d)put(+t.dataset.d);else if(t.dataset.a)act(t.dataset.a);
  else if(t.closest('.sd')){sel=cells.indexOf(t);h.sfx.tap();render()}});
 h.on(window,'keydown',e=>{if(e.target.closest('input'))return;const k=e.key;
  if(/^[1-9]$/.test(k))put(+k);else if(k=='Backspace'||k=='Delete'||k=='0')act('erase');else if(k=='n'||k=='N')act('note');else if((e.ctrlKey||e.metaKey)&&k=='z'){e.preventDefault();act('undo')}
  else{const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[k];if(d){e.preventDefault();sel=sel<0?40:(sel+d+81)%81;render()}}});
 h.loop(()=>{if(!done){secs=(performance.now()-t0)/1000|0;tEl.textContent=`${secs/60|0}:${String(secs%60).padStart(2,'0')}`}});
 render();
}};
})();
