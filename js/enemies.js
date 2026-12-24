// Enemy card thumbnails, the large view, and the Display picker used by the maker.
window.EUS=window.EUS||{};
(function(){
const {esc}=EUS;
const key=s=>String(s||'').toLowerCase().replace(/^the /,'').trim();
const byName=new Map(EUS.ENEMY_CARDS.map(c=>[key(c.name),c]));
const boards=new Map(EUS.DASHBOARDS.map(c=>[key(c.name),c]));
const src=(id,emp,thumb,lv)=>`assets/enemies/${id}${emp?'-emp':''}${lv?'-lv':''}${thumb?'-t':''}.webp`;
// A Display line such as "Gate Shaper (empowered)" or "The Void (Level I)" into its card or dashboard.
function parse(line){
  const emp=/\(empowered\)/i.test(line),level=/\s*\(level i{1,3}\)/i,name=String(line).replace(/\s*\(empowered\)/i,'').replace(level,'').trim();
  const board=boards.get(key(name));
  return{line,name,emp,lv:!!(board&&board.level&&level.test(line)),card:byName.get(key(name)),board};
}
function thumb(p){
  if(p.card)return `<button type="button" class="ecard" data-card="${p.card.id}" ${p.emp?'data-emp':''} aria-label="Show ${esc(p.card.name)} card"><img src="${src(p.card.id,p.emp,true)}" alt=""><span>${esc(p.card.name)}${p.emp?' (empowered)':''}</span></button>`;
  if(p.board)return `<button type="button" class="ecard wide" data-board="${p.board.id}" ${p.lv?'data-lv':''} aria-label="Show ${esc(p.board.name)} dashboard"><img src="${src(p.board.id,false,true,p.lv)}" alt=""><span>${esc(p.board.name)}${p.lv?` (Level ${p.board.level})`:''}</span></button>`;
  return '';
}
// A mission's Display, plus its Overlord if it has one. Nemesis dashboards belong to the
// Nemesis book's missions; the other books play those bosses with an enemy card. Those
// missions use the Level side.
function lines(display,boss,book){
  const out=(display||[]).slice();
  if(boss&&!out.some(l=>key(parse(l).name)===key(boss))){
    const b=boards.get(key(boss));
    if(!b||!b.level)out.push(boss);
    else if(book==='NM')out.push(`${boss} (Level ${b.level})`);
  }
  return out;
}
// Cards for a mission page.
function strip(display,boss,book){
  const html=lines(display,boss,book).map(l=>thumb(parse(l))).join('');
  return html?`<h2 class="no-print">Enemy cards</h2><p class="muted no-print">Tap a card to read it.</p><div class="ecards no-print">${html}</div>`:'';
}

/* ---------- large view ---------- */
let box;
// `alt` is the second side: empowered for a card, the Level side for a Nemesis dashboard.
function show(id,alt,board){
  if(!box){
    box=document.createElement('dialog');box.id='cardview';document.body.appendChild(box);
    box.addEventListener('click',e=>{
      if(e.target===box||e.target.closest('[data-close]'))box.close();
      const f=e.target.closest('[data-flip]');if(f)show(box.dataset.id,!box.dataset.alt,box.classList.contains('wide'));
      const pan=e.target.closest('.pan img');if(pan)pan.parentNode.classList.toggle('zoom');
    });
  }
  const c=(board?EUS.DASHBOARDS:EUS.ENEMY_CARDS).find(x=>x.id===id);
  box.dataset.id=id;box.dataset.alt=alt?'1':'';box.className=board?'wide':'';
  const emp=!board&&alt,lv=board&&alt;
  const img=`<img src="${src(id,emp,false,lv)}" alt="${esc(c.name)}${board?' dashboard':emp?' card, empowered side':' card'}${lv?', Level '+c.level:''}">`;
  const flip=board?(c.level?(lv?'Show full side':`Show Level ${c.level} side`):''):(emp?'Show normal side':'Show empowered side');
  // A dashboard is wide: it fits the screen first and a tap zooms in to read it.
  box.innerHTML=`${board?`<div class="pan">${img}</div><p class="muted">Tap the dashboard to zoom in or out.</p>`:img}
  <div class="row">${flip?`<button type="button" data-flip>${flip}</button>`:''}<button type="button" class="primary" data-close>Close</button></div>`;
  if(!box.open)box.showModal();
}
document.addEventListener('click',e=>{
  const c=e.target.closest('[data-card]'),b=e.target.closest('[data-board]');
  if(c)show(c.dataset.card,c.hasAttribute('data-emp'),false);else if(b)show(b.dataset.board,b.hasAttribute('data-lv'),true);
});
window.addEventListener('hashchange',()=>{if(box&&box.open)box.close();});

/* ---------- picker ---------- */
// Keeps `list` (a mission's Display) in initiative order, one enemy per slot, bosses last.
function order(list){
  const rank=l=>{const p=parse(l);return p.card?p.card.init:p.board?9:8;};
  list.sort((a,b)=>rank(a)-rank(b));
}
function picker(el,list,save){
  el.innerHTML=`<div class="chosen"></div>
  <details class="rule"><summary>Choose enemies</summary><div class="body">
  <p class="muted">Tap a card to add it. A mission takes one enemy for each initiative slot, so a second pick in a slot replaces the first.</p>
  ${[1,2,3,4,5,6,7].map(n=>`<h3>Initiative ${n}</h3><div class="ecards epick">${EUS.ENEMY_CARDS.filter(c=>c.init===n).map(c=>`<button type="button" class="ecard" data-pick="${c.id}"><img src="${src(c.id,false,true)}" alt="" loading="lazy"><span>${esc(c.name)}${c.box==='worldkiller'?' (World Killer)':''}</span></button>`).join('')}</div>`).join('')}
  ${[['Overlords',c=>!c.level],['Nemesis mini-Overlords',c=>c.level]].map(([title,f])=>`<h3>${title}</h3><div class="ecards epick">${EUS.DASHBOARDS.filter(f).map(c=>`<button type="button" class="ecard wide" data-boss="${esc(c.name)}"><img src="${src(c.id,false,true)}" alt="" loading="lazy"><span>${esc(c.name)}</span></button>`).join('')}</div>`).join('')}
  </div></details>`;
  const chosen=el.querySelector('.chosen');
  const draw=()=>{
    chosen.innerHTML=list.map((l,i)=>{const p=parse(l);return `<div class="seq">${thumb(p).replace(/<span>.*<\/span>/,'')}<span class="grow">${p.card?`${p.card.init}. `:''}${esc(p.name)}${p.emp?' (empowered)':''}${p.lv?` (Level ${p.board.level})`:''}</span>${p.card?`<button type="button" data-emp-i="${i}" aria-pressed="${p.emp}">${p.emp?'Empowered':'Empower'}</button>`:''}${p.board&&p.board.level?`<button type="button" data-lv-i="${i}" aria-pressed="${p.lv}">Level ${p.board.level} side</button>`:''}<button type="button" data-drop-i="${i}" aria-label="Remove ${esc(p.name)}">&times;</button></div>`;}).join('')||'<p class="muted">No enemies yet.</p>';
    const have=new Set(list.map(l=>key(parse(l).name)));
    el.querySelectorAll('[data-pick]').forEach(b=>b.classList.toggle('on',have.has(key(EUS.ENEMY_CARDS.find(c=>c.id===b.dataset.pick).name))));
    el.querySelectorAll('[data-boss]').forEach(b=>b.classList.toggle('on',have.has(key(b.dataset.boss))));
  };
  el.addEventListener('click',e=>{
    const t=e.target.closest('[data-pick],[data-boss],[data-emp-i],[data-lv-i],[data-drop-i]');if(!t)return;
    if(t.dataset.pick){
      const c=EUS.ENEMY_CARDS.find(x=>x.id===t.dataset.pick);
      const at=list.findIndex(l=>{const p=parse(l);return p.card&&p.card.init===c.init;});
      if(at<0)list.push(c.name);else if(parse(list[at]).card===c)list.splice(at,1);else list[at]=c.name;
    }else if(t.dataset.boss){
      const at=list.findIndex(l=>key(parse(l).name)===key(t.dataset.boss));
      if(at<0)list.push(t.dataset.boss);else list.splice(at,1);
    }else if(t.dataset.empI!=null){
      const p=parse(list[+t.dataset.empI]);list[+t.dataset.empI]=p.emp?p.name:p.name+' (Empowered)';
    }else if(t.dataset.lvI!=null){
      const p=parse(list[+t.dataset.lvI]);list[+t.dataset.lvI]=p.lv?p.name:`${p.name} (Level ${p.board.level})`;
    }else list.splice(+t.dataset.dropI,1);
    order(list);save();draw();
  });
  draw();
}
EUS.Enemies={parse,lines,strip,picker,src};
})();
