// Official mission index and published fan missions.
window.EUS=window.EUS||{};
(function(){
const BOOKS={CB:'Core campaign',WK:'World Killer',NM:'Nemesis',BSO:'Bonus Special Ops'};
let book='all',q='';
const label=m=>`${m.type==='spec-op'?'Spec Op':'Mission'} ${m.number}: ${m.name}`;
const joined=v=>Array.isArray(v)?v.map(x=>typeof x==='string'?x:(x.text||x.name||'')).join('\n'):v;

function index(el){
  const list=(EUS.OFFICIAL&&EUS.OFFICIAL.missions)||[];
  el.innerHTML=`<h1>Official missions</h1>
  <input id="q" type="search" placeholder="Search by name, number, tile or enemy" value="${EUS.esc(q)}">
  <div class="chips">${[['all','All'],...Object.entries(BOOKS)].map(([k,v])=>`<button class="chip ${book===k?'on':''}" data-b="${k}">${v}</button>`).join('')}</div>
  <div class="list" id="list"></div>
  ${EUS.ORIGINALS.length?'<h2>Fan missions</h2><div class="list" id="fan"></div>':''}`;
  const render=()=>{
    const rows=list.filter(m=>(book==='all'||m.book===book)&&(!q||[label(m),(m.tiles||[]).join(' '),(m.display||[]).join(' '),m.boss||''].join(' ').toLowerCase().includes(q)));
    EUS.$('#list',el).innerHTML=rows.map(m=>`<a class="item" href="#missions/${encodeURIComponent(m.id)}">${m.maps&&m.maps[0]&&m.maps[0].img?`<img loading="lazy" src="${EUS.esc(m.maps[0].img)}" alt="">`:''}<span><b>${EUS.esc(label(m))}</b><span class="muted">${BOOKS[m.book]||m.book}, p. ${(m.pages||[]).join(', ')}${m.hq?' · HQ '+EUS.esc(String(m.hq).replace(/^HQ\s*/i,'')):''}</span></span></a>`).join('')||'<p class="muted">No missions match.</p>';
  };
  EUS.$('#q',el).addEventListener('input',e=>{q=e.target.value.trim().toLowerCase();render();});
  el.querySelectorAll('[data-b]').forEach(b=>b.addEventListener('click',()=>{book=b.dataset.b;el.querySelectorAll('[data-b]').forEach(x=>x.classList.toggle('on',x===b));render();}));
  render();
  const fan=EUS.$('#fan',el);
  if(fan)fan.innerHTML=EUS.ORIGINALS.map((b,i)=>`<a class="item" href="#missions/fan/${i}"><span><b>${EUS.esc((b.campaign||b.missions[0]).title)}</b><span class="muted">${b.campaign?b.missions.length+' mission campaign':'Mission'}, version ${EUS.esc((b.campaign||b.missions[0]).version||'1.0')}${(b.campaign||b.missions[0]).author?', by '+EUS.esc((b.campaign||b.missions[0]).author):''}</span></span></a>`).join('');
}
const reveal=(title,html)=>html?`<details class="rule"><summary>${EUS.esc(title)}</summary><div class="body">${html}</div></details>`:'';
// Some Special Ops are printed twice, with and without the expansion figures.
const twins=m=>EUS.OFFICIAL.missions.filter(o=>o!==m&&o.type===m.type&&o.number===m.number&&o.name===m.name);
function detail(el,m){
  const maps=(m.maps||[]).map((x,i)=>x.img?`<img class="map" loading="lazy" src="${EUS.esc(x.img)}" alt="Setup map${m.maps.length>1?' '+(i+1):''} for ${EUS.esc(m.name)}">`:'').join('');
  const info=[['Assault Mode',m.hq&&('HQ '+String(m.hq).replace(/^HQ\s*/i,''))],['Objectives',joined(m.objectives)],['Setup',joined(m.setup)],['Display',[(m.display||[]).join(', '),m.displayNote].filter(Boolean).join('\n')]]
    .filter(r=>r[1]).map(([k,v])=>`<div><b>${k}:</b> ${EUS.md(v).replace(/^<p>/,'').replace('</p>','')}</div>`).join('');
  const hidden=(m.hidden||[]).map(h=>reveal(h.title||'Do not read until told',EUS.md(h.text))).join('');
  const after=[['Debriefing',m.debriefing],['Rewards',m.rewards],['Consequences',m.consequences],['Next mission',m.next]].filter(r=>joined(r[1])).map(([k,v])=>`<h3>${k}</h3>${EUS.md(joined(v))}`).join('');
  el.innerHTML=`<p class="no-print"><a href="#missions">All missions</a></p><h1>${EUS.esc(label(m))}</h1>
  <p class="muted">${BOOKS[m.book]||m.book}, p. ${(m.pages||[]).join(', ')}</p>
  ${twins(m).map(o=>`<p class="muted">Also printed in the ${BOOKS[o.book]||o.book} book (p. ${(o.pages||[]).join(', ')}): <a href="#missions/${encodeURIComponent(o.id)}">see that version</a>.${o.book==='CB'?' It plays with core box figures.':m.book==='CB'?' It uses the expansion figures.':''}</p>`).join('')}
  ${m.briefing?`<h2>Briefing</h2><div class="story">${EUS.md(m.briefing)}</div>`:''}
  ${maps}
  ${m.tiles&&m.tiles.length?`<p class="muted">Tiles: ${EUS.esc(m.tiles.join(', '))}</p>`:''}
  ${info?`<div class="infobox">${info}</div>`:''}
  ${(m.specialRules||[]).length?'<h2>Special rules</h2>'+m.specialRules.map(r=>`<div><b>${EUS.esc(r.name)}:</b> ${EUS.md(r.text).replace(/^<p>/,'').replace('</p>','')}</div>`).join(''):''}
  ${(m.errata||[]).length?'<div class="warn"><b>Errata and FAQ</b>'+EUS.md(m.errata.map(e=>typeof e==='string'?e:[e.q,e.a].filter(Boolean).join(' ')))+'</div>':''}
  ${hidden||after?'<h2>Spoilers</h2>':''}${hidden}${reveal('Debriefing and results',after)}`;
}
EUS.MissionsView=function(el,parts){
  if(parts[0]==='fan'&&EUS.ORIGINALS[+parts[1]]){
    const b=EUS.ORIGINALS[+parts[1]];
    el.innerHTML='<p class="no-print"><a href="#missions">All missions</a></p><div class="toolbar no-print"><button id="copy">Copy to my maker</button><button onclick="print()">Print</button></div><div id="book"></div>';
    EUS.renderBook(EUS.$('#book',el),b.campaign,b.missions.map(EUS.Store.clean));
    EUS.$('#copy',el).onclick=()=>{const r=EUS.Store.importBundle(JSON.parse(JSON.stringify(b)));location.hash=r.campaign?'maker/c/'+r.campaign.id:'maker/m/'+r.missions[0].id;};
    return null;
  }
  const m=parts[0]&&((EUS.OFFICIAL&&EUS.OFFICIAL.missions)||[]).find(x=>x.id===parts[0]);
  if(m)detail(el,m);else index(el);
  return null;
};
})();
