// Operatives Guide: a roster of cards, one page per Operative, and the team building notes.
(function(){
let role='all';
const ROLES=[['all','All'],['combat','Combat'],['support','Support'],['psi','Psi-Corp']];
const PIPS={'Low':['on','',''],'Medium':['on','on',''],'Medium to High':['on','on','half'],'High':['on','on','on']};
const art=(o,kind)=>`assets/operatives/${o.id}${kind||''}.webp`;
const pips=o=>`<span class="pips" aria-hidden="true">${(PIPS[o.complexity]||[]).map(c=>`<i class="${c}"></i>`).join('')}</span>`;

function roster(el){
  const esc=EUS.esc,ops=EUS.OPERATIVES;
  el.innerHTML=`<h1>Operatives Guide</h1>
  <p class="opintro">Pick an Operative to read how they play.</p>
  <div class="opbar"><div class="chips" role="group" aria-label="Show a role">${ROLES.map(([k,t])=>`<button class="chip" data-role="${k}">${t}</button>`).join('')}</div>
  <a class="btn chip" href="#operatives/team">Team Building Notes</a></div>
  <div class="opgrid"></div>`;
  const grid=EUS.$('.opgrid',el);
  function draw(){
    el.querySelectorAll('[data-role]').forEach(b=>{const on=b.dataset.role===role;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
    grid.classList.toggle('all',role==='all');
    grid.innerHTML=ops.filter(o=>role==='all'||o.role===role).map(o=>`<a class="opcard" href="#operatives/${o.id}">
      <span class="opface"><img src="${art(o,'-sm')}" alt="" width="300" height="345"></span>
      <b>${esc(o.known)}</b><span class="opclass">${esc(o.cls)}</span>
      <span class="oplevel">${pips(o)}<span class="sr">Complexity </span>${esc(o.complexity==='Medium to High'?'Med-High':o.complexity)}</span></a>`).join('');
  }
  el.addEventListener('click',e=>{const b=e.target.closest('[data-role]');if(b){role=b.dataset.role;draw();}});
  draw();
}

function dossier(el,i){
  const esc=EUS.esc,ops=EUS.OPERATIVES,o=ops[i];
  const prev=ops[(i+ops.length-1)%ops.length],next=ops[(i+1)%ops.length];
  // Link other Operatives where the text names them.
  const others=new RegExp('\\b('+ops.filter(x=>x!==o).map(x=>x.known).join('|')+')\\b','g');
  const para=s=>`<p>${EUS.inline(s).replace(others,n=>`<a href="#operatives/${ops.find(x=>x.known===n).id}">${n}</a>`)}</p>`;
  const bar='<span class="redact" role="img" aria-label="classified"></span>';
  const name=o.barred?(o.name?esc(o.name)+' ':'')+bar:esc(o.name);
  const list=a=>`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
  el.innerHTML=`<nav class="opstrip" aria-label="Operatives">${ops.map(x=>`<a href="#operatives/${x.id}" title="${esc(x.known)}"${x===o?' aria-current="page"':''}><img src="${art(x,'-sm')}" alt="${esc(x.known)}" width="300" height="345"></a>`).join('')}</nav>
  <h1>${esc(o.known)}</h1>
  <div class="dossier">
    <div class="opfile">
      <figure class="opface big"><img id="opimg" src="${art(o)}" alt="${esc(o.known)}" width="700" height="806"></figure>
      ${o.full?'<div class="chips opart" role="group" aria-label="Art"><button class="chip on" data-art="" aria-pressed="true">Portrait</button><button class="chip" data-art="-full" aria-pressed="false">Full Figure</button></div>':''}
      <dl>
        <dt>Name</dt><dd>${name}</dd>
        ${o.call?`<dt>Call Sign</dt><dd>${esc(o.call)}</dd>`:''}
        <dt>Class</dt><dd>${esc(o.cls)}</dd>
        <dt>Complexity</dt><dd>${esc(o.complexity)} ${pips(o)}</dd>
        <dt>Strengths</dt><dd>${list(o.strengths)}</dd>
        <dt>Weaknesses</dt><dd>${list(o.weaknesses)}</dd>
      </dl>
    </div>
    <div class="opread">
      <blockquote>"${esc(o.quote)}"</blockquote>
      <h2>Gameplay</h2>
      ${o.text.map(para).join('')}
    </div>
  </div>
  <div class="opnav"><a class="btn" href="#operatives/${prev.id}" rel="prev">Previous: ${esc(prev.known)}</a><a class="btn" href="#operatives">All Operatives</a><a class="btn" href="#operatives/${next.id}" rel="next">Next: ${esc(next.known)}</a></div>`;
  el.addEventListener('click',e=>{
    const b=e.target.closest('[data-art]');if(!b)return;
    EUS.$('#opimg',el).src=art(o,b.dataset.art);
    EUS.$('.opface.big',el).classList.toggle('full',!!b.dataset.art);
    el.querySelectorAll('[data-art]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b);});
  });
  const key=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(e.key==='ArrowLeft')location.hash='operatives/'+prev.id;
    else if(e.key==='ArrowRight')location.hash='operatives/'+next.id;
  };
  window.addEventListener('keydown',key);
  return ()=>window.removeEventListener('keydown',key);
}

// One section at a time, so there is nothing to scroll past.
function team(el,n){
  const esc=EUS.esc,all=EUS.TEAM_GUIDE,i=Math.min(Math.max(parseInt(n,10)||1,1),all.length)-1,[title,text]=all[i];
  el.innerHTML=`<h1>Team Building</h1>
  <nav class="sections" aria-label="Sections">${all.map(([t],k)=>`<a class="btn chip${k===i?' on':''}" href="#operatives/team/${k+1}"${k===i?' aria-current="page"':''}>${esc(t)}</a>`).join('')}</nav>
  <div class="card teamtext"><h2>${esc(title)}</h2>${text.map(p=>`<p>${EUS.inline(p)}</p>`).join('')}</div>
  <div class="opnav"><a class="btn" href="#operatives">All Operatives</a>${i<all.length-1?`<a class="btn" href="#operatives/team/${i+2}">Next: ${esc(all[i+1][0])}</a>`:''}</div>`;
}

EUS.OperativesView=function(el,parts){
  if(parts[0]==='team')return team(el,parts[1]);
  const i=EUS.OPERATIVES.findIndex(o=>o.id===parts[0]);
  return i<0?roster(el):dossier(el,i);
};
})();
