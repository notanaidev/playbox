// Blackjack: six-deck shoe, dealer stands on all 17s, blackjack pays 3 to 2, double on any first two cards,
// one split. shortcut: no insurance or re-splitting; add if players ask for them.
(()=>{
const SU=['♠︎','♥︎','♦︎','♣︎'],SN=['spades','hearts','diamonds','clubs'],RK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'],RN=['','ace','2','3','4','5','6','7','8','9','10','jack','queen','king'];
const red=s=>s==1||s==2;
const total=cs=>{let t=0,a=0;for(const c of cs){t+=c.r==1?11:Math.min(10,c.r);if(c.r==1)a++}while(t>21&&a){t-=10;a--}return{t,soft:a>0}};
const natural=cs=>cs.length==2&&total(cs).t==21;
PB.css(`.bjw{display:grid;gap:12px;width:min(760px,calc(100vw - 60px))}
.bjt{--cw:clamp(52px,11vw,80px);background:#1f7a4d radial-gradient(ellipse at 50% 0,#2a9a62,#1a6a42 70%);border-radius:14px;padding:18px 12px;display:grid;gap:22px;color:#fff;min-height:calc(var(--cw)*3.6 + 120px);align-content:space-between}
.bjrow{display:flex;flex-wrap:wrap;gap:28px;justify-content:center}
.bjh{display:grid;justify-items:center;gap:8px;padding:8px 10px;border-radius:12px}.bjh.act{background:rgba(255,255,255,.12);box-shadow:0 0 0 2px #ffd23f}
.bjh header{display:flex;gap:8px;align-items:center;font:500 14px var(--font);color:rgba(255,255,255,.8)}
.bjh header b{font:600 15px var(--font);color:#11152e;background:#fff;border-radius:999px;padding:1px 9px;min-width:2.2em;text-align:center}
.bjcs{display:flex;min-height:calc(var(--cw)*1.4)}
.bjc{position:relative;width:var(--cw);height:calc(var(--cw)*1.4);border-radius:calc(var(--cw)*.09);background:#fff;color:#11152e;box-shadow:0 1px 3px rgba(0,0,0,.4);flex:none}
.bjc+.bjc{margin-left:calc(var(--cw)*-.55)}.bjc.red{color:#e11d48}
.bjc .tl{position:absolute;left:7%;top:4%;font:700 calc(var(--cw)*.24) var(--font);line-height:.95;text-align:center}.bjc .tl i{display:block;font-style:normal;font-size:.8em}
.bjc .md{position:absolute;right:9%;bottom:6%;font:600 calc(var(--cw)*.5) var(--font);line-height:1}
.bjc.back{background:repeating-linear-gradient(45deg,#2e5bff 0 5px,#3d68ff 5px 10px);border:3px solid #fff}
.bjc.new{animation:bjin .32s cubic-bezier(.2,.8,.3,1) both}@keyframes bjin{from{transform:translate(90px,-110px) rotate(-14deg);opacity:0}}
.bjres{font:600 14px var(--font);min-height:1.3em}.bjres.win{color:#ffd23f}.bjres.lose{color:#ffb4bf}
.bjmsg{text-align:center;font:600 17px var(--font);margin:0;min-height:1.3em}
.bjbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center}
.bjbar .stat{font-size:14px;color:var(--mut);margin-right:6px}.bjbar .stat b{font:600 20px var(--font);color:var(--ink);margin-left:4px}
.bjbar .coin{width:46px;height:46px;border-radius:50%;padding:0;justify-content:center;font-weight:700;border:3px dashed currentColor}
.bjbar .k{color:var(--mut);font-size:12px;margin-left:4px}`);
const card=(c,anim)=>c.hide?`<div class="bjc back${anim?' new':''}" aria-label="face-down card"></div>`
 :`<div class="bjc${red(c.s)?' red':''}${anim?' new':''}" aria-label="${RN[c.r]} of ${SN[c.s]}"><span class="tl">${RK[c.r]}<i>${SU[c.s]}</i></span><span class="md">${SU[c.s]}</span></div>`;
PB.G.blackjack={name:'Blackjack',cat:'Cards',blurb:'Beat the dealer to 21 without going over.',
help:'Pick a bet and press Deal. Hit to take a card, Stand to stop. Double doubles your bet for exactly one more card. Split turns a pair into two hands. The dealer draws to 16 and stands on 17. Blackjack pays 3 to 2. Keys: H hit, S stand, D double, P split, Enter deal. Score is your chip count.',
art:`<rect width="160" height="100" fill="#1f7a4d"/><g transform="rotate(-10 62 52)"><rect x="42" y="22" width="40" height="56" rx="4" fill="#fff"/><text x="49" y="36" font-family="Geist" font-weight="700" font-size="12" fill="#11152e">A</text><text x="70" y="70" font-family="Geist" font-size="20" text-anchor="middle" fill="#11152e">♠︎</text></g><g transform="rotate(8 98 52)"><rect x="78" y="22" width="40" height="56" rx="4" fill="#fff"/><text x="85" y="36" font-family="Geist" font-weight="700" font-size="12" fill="#e11d48">K</text><text x="106" y="70" font-family="Geist" font-size="20" text-anchor="middle" fill="#e11d48">♥︎</text></g>`,
start(h){
 const st=h.store,MIN=10;
 let chips=+st.get('bj-chips',1000)||1000,bet=Math.min(+st.get('bj-bet',50)||50,chips),shoe=[],dealer=[],hands=[],cur=0,phase='bet',msg='Place your bet',shown=new Set();
 const w=document.createElement('div');w.className='bjw';
 w.innerHTML=`<div class="bjt"><div class="bjrow bjd"></div><p class="bjmsg" aria-live="polite"></p><div class="bjrow bjp"></div></div><div class="bjbar"></div>`;
 h.stage.append(w);
 const dEl=w.querySelector('.bjd'),pEl=w.querySelector('.bjp'),mEl=w.querySelector('.bjmsg'),bar=w.querySelector('.bjbar');
 const shuffle=()=>{shoe=[];for(let d=0;d<6;d++)for(let s=0;s<4;s++)for(let r=1;r<=13;r++)shoe.push({r,s});
  for(let i=shoe.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[shoe[i],shoe[j]]=[shoe[j],shoe[i]]}};
 let uid=0;const draw=()=>{if(shoe.length<60)shuffle();return{...shoe.pop(),id:++uid}};
 const save=()=>{st.set('bj-chips',chips);st.set('bj-bet',bet);h.score(chips)};
 const hand=(cs,label,i,res)=>{const t=cs.some(c=>c.hide)?total(cs.filter(c=>!c.hide)):total(cs);
  const html=cs.map(c=>{const n=!shown.has(c.id+(c.hide?'h':''));shown.add(c.id+(c.hide?'h':''));return card(c,n&&!h.calm)}).join('');
  return `<div class="bjh${i===cur&&phase=='play'&&hands.length>1?' act':''}"><header>${label}${cs.length?`<b>${t.soft&&t.t<21?`${t.t-10}/${t.t}`:t.t}</b>`:''}</header><div class="bjcs">${html}</div>${res!=null?`<div class="bjres ${res.c||''}">${res.t||''}</div>`:''}</div>`};
 function render(){
  dEl.innerHTML=hand(dealer,'Dealer');
  pEl.innerHTML=hands.length?hands.map((x,i)=>hand(x.cs,hands.length>1?`Hand ${i+1}`:'You',i,{t:x.res||(x.bet?`Bet ${x.bet}`:''),c:x.c})).join(''):hand([],'You');
  mEl.textContent=msg;
  const H=hands[cur],can=phase=='play'&&H;
  bar.innerHTML=phase=='play'||phase=='dealer'?`<span class="stat">Chips<b>${chips}</b></span>
   <button class="play" data-a="hit"${can?'':' disabled'}>Hit<span class="k">H</span></button><button class="chip" data-a="stand"${can?'':' disabled'}>Stand<span class="k">S</span></button>
   <button class="chip" data-a="double"${can&&H.cs.length==2&&chips>=H.bet?'':' disabled'}>Double<span class="k">D</span></button>
   <button class="chip" data-a="split"${can&&canSplit()?'':' disabled'}>Split<span class="k">P</span></button>`
  :`<span class="stat">Chips<b>${chips}</b></span><span class="stat">Bet<b>${bet}</b></span>
   ${[10,25,100].map(v=>`<button class="chip coin" data-b="${v}" aria-label="Add ${v} to bet"${bet+v>chips?' disabled':''}>${v}</button>`).join('')}
   <button class="chip" data-a="clear"${bet?'':' disabled'}>Clear</button><button class="play" data-a="deal"${bet>=MIN&&bet<=chips?'':' disabled'}>Deal</button>`}
 const canSplit=()=>{const H=hands[cur];return hands.length==1&&H.cs.length==2&&Math.min(10,H.cs[0].r)==Math.min(10,H.cs[1].r)&&chips>=H.bet};
 function deal(){if(phase=='play'||phase=='dealer'||bet<MIN||bet>chips)return;chips-=bet;cur=0;
  hands=[{cs:[draw(),draw()],bet}];dealer=[draw(),{...draw(),hide:true}];phase='play';msg='';h.sfx.flip();
  if(natural(hands[0].cs)||natural(dealer.map(c=>({...c,hide:false}))))return reveal(true);
  render()}
 function next(){while(cur<hands.length&&hands[cur].done)cur++;if(cur>=hands.length)return reveal(false);render()}
 function act(a){if(phase!='play')return;const H=hands[cur];
  if(a=='hit'){H.cs.push(draw());h.sfx.flip();const t=total(H.cs).t;if(t>=21){H.done=true;if(t>21){H.res='Bust';H.c='lose';h.sfx.wrong()}}return next()}
  if(a=='stand'){H.done=true;h.sfx.tap();return next()}
  if(a=='double'&&H.cs.length==2&&chips>=H.bet){chips-=H.bet;H.bet*=2;H.cs.push(draw());H.done=true;h.sfx.flip();if(total(H.cs).t>21){H.res='Bust';H.c='lose'}return next()}
  if(a=='split'&&canSplit()){chips-=H.bet;const[a1,b1]=H.cs;hands=[{cs:[a1,draw()],bet:H.bet},{cs:[b1,draw()],bet:H.bet}];h.sfx.flip();
   if(a1.r==1)hands.forEach(x=>x.done=true);return next()}}
 // Dealer turn: flip the hole card, then draw one card at a time to 17 unless every hand has bust.
 function reveal(nat){phase='dealer';dealer[1]={...dealer[1],hide:false};render();
  const live=!nat&&hands.some(x=>total(x.cs).t<=21);
  const step=()=>{if(live&&total(dealer).t<17){dealer.push(draw());h.sfx.flip();render();h.after(560,step)}else settle(nat)};
  h.after(nat?300:560,step)}
 function settle(nat){const d=total(dealer).t,dn=natural(dealer);let net=0;
  for(const x of hands){const t=total(x.cs).t,pn=nat&&hands.length==1&&natural(x.cs);let pay=0;
   if(pn&&dn){pay=x.bet;x.res='Push'}else if(pn){pay=x.bet*2.5;x.res=`Blackjack! +${x.bet*1.5}`;x.c='win'}
   else if(dn){x.res='Dealer blackjack';x.c='lose'}else if(t>21){x.res='Bust';x.c='lose'}
   else if(d>21||t>d){pay=x.bet*2;x.res=`Win +${x.bet}`;x.c='win'}else if(t==d){pay=x.bet;x.res='Push'}else{x.res='Lose';x.c='lose'}
   chips+=pay;net+=pay-x.bet}
  chips=Math.floor(chips);phase='done';msg=net>0?`You win ${net} chips`:net<0?`You lose ${-net} chips`:'Push. Your bet comes back';
  (net>0?h.sfx.win:net<0?h.sfx.lose:h.sfx.step)();bet=Math.min(bet,chips);save();render();
  if(chips<MIN){const o=h.overlay('Out of chips','The house always gets you in the end.',[['Start over with 1000',()=>{o.remove();chips=1000;bet=50;hands=[];dealer=[];phase='bet';msg='Place your bet';save();render()}]])}}
 h.on(bar,'click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.b){bet=Math.min(chips,bet+ +b.dataset.b);h.sfx.tap();msg='Place your bet';save();return render()}
  const a=b.dataset.a;if(a=='clear'){bet=0;phase='bet';save();return render()}if(a=='deal')return deal();act(a)});
 h.on(window,'keydown',e=>{if(e.target.closest?.('input')||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
  const a={h:'hit',s:'stand',d:'double',p:'split'}[k];if(a&&phase=='play'){e.preventDefault();act(a)}else if(k=='enter'&&(phase=='bet'||phase=='done')){e.preventDefault();deal()}});
 h.score(chips);render();
}};
})();
