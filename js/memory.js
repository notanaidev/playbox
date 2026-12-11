(()=>{
const IC=[['#ffb800','<circle cx="12" cy="12" r="5"/><g stroke="#ffb800" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></g>'],
 ['#6d5cff','<path d="M15.5 3a9 9 0 1 0 5.5 14.5A7 7 0 0 1 15.5 3z"/>'],
 ['#ff8f00','<path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 16.9 5.9 20.4l1.5-6.8L2.2 9l6.9-.7z"/>'],
 ['#ff3d6e','<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>'],
 ['#22a35a','<path d="M20 4C9 4 4 9 4 16c0 1.5.3 3 .8 4C6 14 9 11 14 9c-4 3-6.5 6-8 11 9 1 14-5 14-16z"/>'],
 ['#1e9bff','<path d="M12 2.5S5 10 5 14.5a7 7 0 0 0 14 0C19 10 12 2.5 12 2.5z"/>'],
 ['#ffc400','<path d="M13.5 2L5 13.5h6L9.5 22 19 9.5h-6z"/>'],
 ['#e11d48','<circle cx="8" cy="16.5" r="4"/><circle cx="16.5" cy="17.5" r="3.6"/><path d="M8 12.5C9 8 12 5 17 3M16.5 14C16 10 15 6 17 3" fill="none" stroke="#2f7a3a" stroke-width="1.8" stroke-linecap="round"/>'],
 ['#00b3a4','<path d="M12 2l7 10-7 10-7-10z"/>'],
 ['#ff5fa2','<g><circle cx="12" cy="6.5" r="3.6"/><circle cx="17.2" cy="10.3" r="3.6"/><circle cx="15.2" cy="16.5" r="3.6"/><circle cx="8.8" cy="16.5" r="3.6"/><circle cx="6.8" cy="10.3" r="3.6"/></g><circle cx="12" cy="11.8" r="3" fill="#ffd23f"/>'],
 ['#8f7bff','<circle cx="12" cy="12" r="5.5"/><ellipse cx="12" cy="12" rx="10.5" ry="3.4" fill="none" stroke="#8f7bff" stroke-width="1.8" transform="rotate(-20 12 12)"/>'],
 ['#ff6a3d','<path d="M12 22c-4.5 0-7-3-7-6.5 0-4 3-5.5 4-9.5 1.5 1.5 2 3 2 4.5 1-1 2-3.5 2-6.5 4 3 6 7 6 11.5 0 3.5-2.5 6.5-7 6.5z"/>']];
const svg=([c,p])=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="${c}">${p}</svg>`;
PB.css(`.memw{display:grid;gap:12px;justify-items:center}
.mem{display:grid;gap:clamp(6px,1.6vw,12px);perspective:900px}
.mc{border:0;padding:0;background:none;aspect-ratio:3/4;width:var(--cw)}
.mc .in{position:relative;display:block;width:100%;height:100%;transition:transform .42s cubic-bezier(.3,1.4,.5,1);transform-style:preserve-3d}
.mc.up .in{transform:rotateY(180deg)}
.mc .fr,.mc .bk{position:absolute;inset:0;border-radius:14px;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:grid;place-items:center;box-shadow:0 5px 0 rgba(17,21,46,.25)}
.mc .fr{background:repeating-linear-gradient(45deg,#2e5bff 0 8px,#3a66ff 8px 16px);border:3px solid #fff}
.mc .fr::after{content:'';width:34%;aspect-ratio:1;background:#ffd23f;border-radius:30%;transform:rotate(45deg);box-shadow:0 0 0 4px rgba(255,255,255,.35)}
.mc .bk{background:#fff;transform:rotateY(180deg);border:3px solid #e2e7ff}.mc .bk svg{width:62%;height:62%}
.mc.ok .bk{border-color:#7ee081;animation:mok .5s ease}.mc.ok{opacity:.75}
.mc.no .in{animation:mno .4s ease}
@keyframes mok{40%{transform:rotateY(180deg) scale(1.1)}}@keyframes mno{0%,100%{transform:rotateY(180deg)}25%{transform:rotateY(180deg) translateX(-6px)}75%{transform:rotateY(180deg) translateX(6px)}}
.mstat{display:flex;gap:18px;font-weight:800;color:var(--mut)}.mstat b{font:600 22px Fredoka,sans-serif;color:var(--ink)}`);
const MODES=[['Easy',4,3],['Normal',4,4],['Hard',6,4]];
PB.G.memory={name:'Memory',cat:'Puzzle',blurb:'Flip cards and find every matching pair.',help:'Turn over two cards at a time. Matching pairs stay up. Fewer moves and less time mean a bigger score.',
art:`<rect width="160" height="100" fill="#2e5bff"/>${[0,1,2,3,4,5,6,7].map(i=>{const x=22+(i%4)*30,y=12+(i/4|0)*40,up=[1,4,6].includes(i),ic=IC[i==4?2:3];return `<rect x="${x}" y="${y+2}" width="26" height="34" rx="5" fill="#1b3bd1"/><rect x="${x}" y="${y}" width="26" height="34" rx="5" fill="${up?'#fff':'#5c7cff'}" stroke="#fff" stroke-width="1.5"/>`+(up?`<g transform="translate(${x+4},${y+8}) scale(.75)" fill="${ic[0]}">${ic[1]}</g>`:`<rect x="${x+9}" y="${y+13}" width="8" height="8" rx="2" fill="#ffd23f" transform="rotate(45 ${x+13} ${y+17})"/>`)}).join('')}`,
start(h){
 let mode=+h.store.get('memory-mode',1);const[,cols,rows]=MODES[mode],pairs=cols*rows/2;
 const ids=[...Array(12).keys()].sort(()=>Math.random()-.5).slice(0,pairs),d=[...ids,...ids];
 for(let i=d.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}
 const w=document.createElement('div');w.className='memw';
 w.innerHTML=`<div class="row" style="margin:0">${MODES.map((m,i)=>`<button class="chip" data-m="${i}" aria-pressed="${i==mode}">${m[0]}</button>`).join('')}</div>
 <div class="mstat"><span>Moves <b>0</b></span><span>Pairs <b>0/${pairs}</b></span><span>Time <b>0:00</b></span></div>
 <div class="mem" style="grid-template-columns:repeat(${cols},auto);--cw:min(${cols==6?86:100}px,${(88/cols).toFixed(1)}vw)">${d.map((v,i)=>`<button class="mc" data-i="${i}" aria-label="Hidden card"><span class="in"><span class="fr"></span><span class="bk">${svg(IC[v])}</span></span></button>`).join('')}</div>`;
 h.stage.append(w);
 const[mEl,pEl,tEl]=w.querySelectorAll('.mstat b');let open=[],done=0,moves=0,lock=0,t0=0,secs=0,fin=0;
 h.on(w,'click',e=>{const m=e.target.closest('[data-m]');if(m){h.store.set('memory-mode',+m.dataset.m);PB.run('memory');return}
  const c=e.target.closest('.mc');if(!c||lock||fin||c.classList.contains('up'))return;if(!t0)t0=performance.now();
  c.classList.add('up');c.setAttribute('aria-label','Card showing symbol '+(d[c.dataset.i]+1));h.sfx.flip();open.push(c);if(open.length<2)return;
  moves++;mEl.textContent=moves;const[a,b]=open;open=[];
  if(d[a.dataset.i]==d[b.dataset.i]){done++;pEl.textContent=`${done}/${pairs}`;h.score(done*10);h.after(250,()=>{a.classList.add('ok');b.classList.add('ok');h.sfx.eat()});
   if(done==pairs){fin=1;const sc=Math.max(10,Math.round(pairs*100-(moves-pairs)*15-secs*2)),stars=moves<=pairs*1.5?3:moves<=pairs*2.2?2:1;h.score(sc);
    h.after(800,()=>h.over('★'.repeat(stars)+'☆'.repeat(3-stars),true,`${MODES[mode][0]} · ${moves} moves in ${tEl.textContent} · Score ${sc}`))}}
  else{lock=1;h.after(550,()=>{a.classList.add('no');b.classList.add('no');h.sfx.wrong()});h.after(1000,()=>{for(const x of[a,b]){x.classList.remove('up','no');x.setAttribute('aria-label','Hidden card')}lock=0})}});
 h.loop(()=>{if(t0&&!fin){secs=(performance.now()-t0)/1000|0;tEl.textContent=`${secs/60|0}:${String(secs%60).padStart(2,'0')}`}});
}};
})();
