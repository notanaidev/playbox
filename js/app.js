{
const $=s=>document.querySelector(s),G=PB.G,ids=Object.keys(G);
let cat='All',cur=null;const cats=['All','Board','Cards','Arcade','Puzzle'];
const best=id=>+PB.store.get(id,0)||0;
const card=id=>`<button class="card" data-go="${id}"><svg viewBox="0 0 160 100" aria-hidden="true">${G[id].art}</svg><div><h3>${G[id].name}</h3><p>${G[id].blurb}${best(id)?` Best: ${best(id)}`:''}</p></div></button>`;
const draw=()=>{const q=$('#q').value.trim().toLowerCase();
 $('#cats').innerHTML=cats.map(c=>`<button class="chip" data-cat="${c}" aria-pressed="${c==cat}">${c}</button>`).join('');
 $('#grid').innerHTML=ids.filter(id=>(cat=='All'||G[id].cat==cat)&&(G[id].name+' '+G[id].blurb+' '+G[id].cat).toLowerCase().includes(q)).map(card).join('')||'<p>No games match that search.</p>'};
$('#mosaic').innerHTML=['chess','blocks','flap','snake'].map((id,i)=>`<button class="tile" data-go="${id}" style="--r:${[-2,1.5,1,-1.5][i]}deg" aria-label="Play ${G[id].name}"><svg viewBox="0 0 160 100" aria-hidden="true">${G[id].art}</svg><span>${G[id].name}</span></button>`).join('');
document.addEventListener('click',e=>{const go=e.target.closest('[data-go]'),c=e.target.closest('[data-cat]');if(go)location.hash=go.dataset.go;if(c){cat=c.dataset.cat;draw()}});
$('#q').addEventListener('input',draw);
$('#rand').onclick=()=>{location.hash=ids[Math.random()*ids.length|0]};
$('#back').onclick=()=>{location.hash=''};
$('#re').onclick=()=>cur&&PB.run(cur);
addEventListener('keydown',e=>{if(e.key=='Escape'&&cur&&!document.querySelector('.prom'))location.hash=''});
const route=()=>{const id=decodeURIComponent(location.hash.slice(1));
 if(G[id]){cur=id;$('#view').hidden=false;document.body.style.overflow='hidden';$('#vt').textContent=G[id].name;$('#help').textContent=G[id].help;PB.run(id);$('#view').scrollTop=0}
 else{PB.stop();cur=null;$('#view').hidden=true;document.body.style.overflow='';draw()}};
addEventListener('hashchange',route);route();
}
