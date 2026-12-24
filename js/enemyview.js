// Enemies: every enemy card and dashboard, with a page each listing the official missions.
window.EUS=window.EUS||{};
(function(){
const {esc}=EUS;
const BOXES={core:'Core',worldkiller:'World Killer',nemesis:'Nemesis'};
const BOOKS={CB:'Core campaign',WK:'World Killer',NM:'Nemesis',BSO:'Bonus Special Ops'};
let box='all';

// In the order the grid shows them, so Previous and Next follow it.
const groups=()=>[
  ...[1,2,3,4,5,6,7].map(n=>['Initiative '+n,EUS.ENEMY_CARDS.filter(c=>c.init===n)]),
  ['Overlords',EUS.DASHBOARDS.filter(c=>!c.level)],
  ['Nemesis mini-Overlords',EUS.DASHBOARDS.filter(c=>c.level)],
];
const all=()=>groups().flatMap(g=>g[1]);
const isCard=c=>c.init!=null;

function grid(el){
  const draw=()=>{
    el.querySelector('#elist').innerHTML=groups().map(([title,list])=>{
      const show=list.filter(c=>box==='all'||c.box===box);
      return show.length?`<h2>${title}</h2><div class="ecards egrid">${show.map(c=>`<a class="ecard${isCard(c)?'':' wide'}" href="#enemies/${c.id}"><img src="${EUS.Enemies.src(c.id,false,true)}" alt="" loading="lazy"><span>${esc(c.name)}</span></a>`).join('')}</div>`:'';
    }).join('');
    el.querySelectorAll('[data-box]').forEach(b=>b.classList.toggle('on',b.dataset.box===box));
  };
  el.innerHTML=`<h1>Enemies</h1>
  <p class="muted">Tap an enemy to see both sides and the official missions that use it.</p>
  <div class="chips">${[['all','All'],...Object.entries(BOXES)].map(([k,v])=>`<button type="button" class="chip" data-box="${k}">${v}</button>`).join('')}</div>
  <div id="elist"></div>`;
  el.querySelectorAll('[data-box]').forEach(b=>b.addEventListener('click',()=>{box=b.dataset.box;draw();}));
  draw();
}

// Missions whose Display holds this card, or whose Overlord this dashboard is.
function appearances(c){
  return EUS.OFFICIAL.missions.map(m=>{
    const hits=EUS.Enemies.lines(m.display,m.boss,m.book).map(EUS.Enemies.parse).filter(p=>(isCard(c)?p.card:p.board)===c);
    return hits.length?{m,emp:hits.some(p=>p.emp)}:null;
  }).filter(Boolean);
}

function side(c,alt,label){
  const card=isCard(c);
  return `<figure><button type="button" class="ecard${card?'':' wide'}" ${card?`data-card="${c.id}"${alt?' data-emp':''}`:`data-board="${c.id}"${alt?' data-lv':''}`} aria-label="Enlarge ${esc(c.name)}, ${label}"><img src="${EUS.Enemies.src(c.id,card&&alt,false,!card&&alt)}" alt="${esc(c.name)}, ${label}"></button><figcaption class="muted">${label}</figcaption></figure>`;
}

function page(el,i){
  const list=all(),c=list[i],prev=list[(i+list.length-1)%list.length],next=list[(i+1)%list.length];
  const card=isCard(c),seen=appearances(c);
  const sides=card?side(c,false,'Normal side')+side(c,true,'Empowered side')
    :side(c,false,c.level?'Full side':'Dashboard')+(c.level?side(c,true,`Level ${c.level} side`):'');
  el.innerHTML=`<p><a href="#enemies">All Enemies</a></p><h1>${esc(c.name)}</h1>
  <p class="muted emeta">${card?'Initiative '+c.init:c.level?'Nemesis mini-Overlord':'Overlord'}, ${BOXES[c.box]} box. Tap a picture to enlarge it.</p>
  <div class="esides${card?'':' boards'}">${sides}</div>
  <h2>Official missions</h2>
  ${seen.length?`<div class="list">${seen.map(({m,emp})=>`<a class="item" href="#missions/${m.id}"><span><b>${m.type==='spec-op'?'Spec Op':'Mission'} ${esc(m.number)}: ${esc(m.name)}</b><span class="muted">${BOOKS[m.book]||esc(m.book)}${emp?', empowered':''}</span></span></a>`).join('')}</div>`
    :'<p class="muted">No official mission lists this enemy.</p>'}
  <div class="opnav"><a class="btn" href="#enemies/${prev.id}" rel="prev">Previous: ${esc(prev.name)}</a><a class="btn" href="#enemies">All Enemies</a><a class="btn" href="#enemies/${next.id}" rel="next">Next: ${esc(next.name)}</a></div>`;
  const key=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||document.querySelector('dialog[open]'))return;
    if(e.key==='ArrowLeft')location.hash='enemies/'+prev.id;
    else if(e.key==='ArrowRight')location.hash='enemies/'+next.id;
  };
  window.addEventListener('keydown',key);
  return ()=>window.removeEventListener('keydown',key);
}

EUS.EnemiesView=function(el,parts){
  const i=all().findIndex(c=>c.id===parts[0]);
  return i<0?grid(el)||null:page(el,i);
};
})();
