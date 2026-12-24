// Fan Made: published fan missions and campaigns, and the form that sends one in.
window.EUS=window.EUS||{};
(function(){
const S=EUS.Store,{esc,$}=EUS;
const EMAIL='skirmishgames.app@gmail.com';
const BOXES={core:'Core box',worldkiller:'World Killer',nemesis:'Nemesis'};
const NEEDED=3;
let filter='all',query='';

async function entries(){
  const r=await fetch('community/index.json',{cache:'no-cache'});
  if(!r.ok)throw new Error('The list did not load. Reload the page to try again.');
  return (await r.json()).entries;
}
const kind=e=>e.kind==='campaign'?`Campaign, ${e.missions} ${e.missions===1?'mission':'missions'}`:'Mission';
const status=e=>e.playtested?'<span class="tag">Playtested</span>':'<span class="tag errata">Needs playtesting</span>';
const boxes=list=>(list||[]).map(b=>BOXES[b]||b).join(', ');
const mail=(subject,body)=>`mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

function list(el){
  el.innerHTML=`<h1>Fan Made</h1>
  <p>Missions and campaigns by other players. Open one to read it, print it or copy it into your maker.</p>
  <div class="toolbar"><a class="btn primary" href="#fan/submit">Submit yours</a><a class="btn" href="#guide">How to make one</a></div>
  <input id="fq" type="search" placeholder="Search by title or author" value="${esc(query)}">
  <div class="chips">${[['all','All'],['mission','Missions'],['campaign','Campaigns'],['playtested','Playtested']].map(([k,v])=>`<button class="chip ${filter===k?'on':''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="list" id="fl"><p class="muted">Loading.</p></div>`;
  const box=$('#fl',el);
  let all=[];
  const draw=()=>{
    const rows=all.filter(e=>(filter==='all'||(filter==='playtested'?e.playtested:e.kind===filter))&&(!query||(e.title+' '+e.author).toLowerCase().includes(query)));
    box.innerHTML=rows.map(e=>`<a class="item" href="#fan/${esc(e.id)}"><span><b>${esc(e.title)}</b><span class="muted">${kind(e)} by ${esc(e.author)}, version ${esc(e.version)} ${status(e)}</span>${e.summary?`<span class="muted">${esc(e.summary)}</span>`:''}</span></a>`).join('')
      ||`<p class="muted">${all.length?'Nothing matches.':'Nothing here yet. <a href="#fan/submit">Send in the first one</a>.'}</p>`;
  };
  $('#fq',el).addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();draw();});
  el.querySelectorAll('[data-f]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.f;el.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x===b));draw();}));
  entries().then(a=>{all=a;draw();}).catch(x=>{box.innerHTML=`<p class="warn">${esc(x.message)}</p>`;});
}

async function entry(el,id){
  el.innerHTML='<p class="muted">Loading.</p>';
  let e,data;
  try{
    e=(await entries()).find(x=>x.id===id);
    if(!e)throw new Error('That mission is not on the list any more.');
    const r=await fetch('community/'+encodeURIComponent(e.id)+'.eus.json',{cache:'no-cache'});
    if(!r.ok)throw new Error('The mission file did not load. Reload the page to try again.');
    data=await r.json();
  }catch(x){el.innerHTML=`<p><a href="#fan">All Fan Made</a></p><p class="warn">${esc(x.message)}</p>`;return;}
  const missions=data.missions.map(S.clean),campaign=data.campaign?S.cleanCampaign(data.campaign):null;
  const feedback=['Title: '+e.title+' (version '+e.version+')','Operatives:','HQ level:','Rounds played:','Result (won or lost):','What dragged or felt unfair:','Which rules were unclear:',...(e.focus||[]).map(f=>f+'\nAnswer:'),'Anything else:'].join('\n');
  el.innerHTML=`<p class="no-print"><a href="#fan">All Fan Made</a></p>
  <div class="no-print"><p class="muted">${kind(e)} by ${esc(e.author)}${e.bgg?` (BGG: <a href="https://boardgamegeek.com/user/${encodeURIComponent(e.bgg)}" target="_blank" rel="noopener">${esc(e.bgg)}</a>)`:''}, version ${esc(e.version)} ${status(e)}</p>
  ${e.summary?`<p>${esc(e.summary)}</p>`:''}
  ${e.boxes&&e.boxes.length?`<p class="muted">You need: ${esc(boxes(e.boxes))}</p>`:''}
  ${e.playtested?'':`<p class="muted">Playtest reports: ${e.feedback||0} of ${NEEDED}.</p>`}
  ${(e.focus||[]).length?`<h3>Playtesters, watch for</h3><ul>${e.focus.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:''}
  <div class="toolbar"><button class="primary" id="copy">Copy to my maker</button>${e.pdf?`<a class="btn" id="pdf" href="community/${encodeURIComponent(e.id)}.pdf?v=${encodeURIComponent(e.version+'-'+e.updated)}" download="${esc(EUS.slug(e.title))}.pdf">Download PDF</a>`:'<button id="pr">Print or save PDF</button>'}<button id="dl">Download file</button><a class="btn" id="fb" href="${mail('Earth Under Siege playtest: '+e.title,feedback)}">Send feedback</a><button id="link">Copy link</button></div>
  <p class="muted">Debriefings and hidden sections stay closed until you open them.${e.pdf?' The PDF prints them in full.':''}</p></div>
  <div id="book"></div>`;
  const done=EUS.renderBook($('#book',el),campaign,missions,{spoilers:true});
  $('#copy',el).onclick=()=>{const r=S.importBundle(JSON.parse(JSON.stringify(data)));location.hash=r.campaign?'maker/c/'+r.campaign.id:'maker/m/'+r.missions[0].id;};
  if($('#pr',el))$('#pr',el).onclick=async()=>{await done;window.print();};
  $('#dl',el).onclick=()=>EUS.download(EUS.slug(e.title)+'.eus.json',JSON.stringify(data,null,1));
  $('#link',el).onclick=ev=>{const url=location.href.split('#')[0]+'#fan/'+e.id;const b=ev.currentTarget;
    (navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>{b.textContent='Link copied';}).catch(()=>prompt('Copy this link',url));};
}

// Boxes a mission needs, judged from its map. The sender can correct the ticks.
function boxesFor(missions){
  const need=new Set(['core']);
  for(const m of missions){
    EUS.Map.sets(m.map).forEach(s=>need.add(s));
    if(m.map.items.some(i=>i.t==='truck'||i.t==='tower'))need.add('worldkiller');
    if(EUS.Map.check(m.map).some(w=>/Nemesis pieces/.test(w)))need.add('nemesis');
    for(const l of m.display||[]){const p=EUS.Enemies.parse(l),c=p.card||p.board;if(c)need.add(c.box);}
  }
  return [...need];
}
function problems(m){
  const w=EUS.Map.check(m.map);
  if(!m.title)w.push('No title.');
  if(!m.briefing)w.push('No briefing.');
  if(!/\(mandatory\)/i.test(m.objectives))w.push('No objective is marked (mandatory).');
  if(!m.display.length)w.push('The Display list is empty.');
  return w;
}

function submit(el,pre){
  const camps=S.all('campaigns'),miss=S.all('missions');
  const opt=(p,o,fallback)=>`<option value="${p}-${esc(o.id)}">${esc(o.title||fallback)}</option>`;
  el.innerHTML=`<p><a href="#fan">All Fan Made</a></p><h1>Send in your work</h1>
  <ol><li>Choose a mission or campaign you saved in the maker.</li><li>Fill in the form and download the submission file.</li><li>Email the file to <a href="mailto:${EMAIL}">${EMAIL}</a>.</li></ol>
  <p>Ivan reads each one before it goes up, and replies if something needs changing.</p>
  ${camps.length||miss.length?'':'<p class="warn">Nothing saved in this browser yet. <a href="#maker">Make a mission</a> or import a file in the maker first.</p>'}
  <label class="f">What are you sending?<select id="pick"><option value="">Choose one</option>${camps.length?`<optgroup label="Campaigns">${camps.map(c=>opt('c',c,'Untitled campaign')).join('')}</optgroup>`:''}${miss.length?`<optgroup label="Missions">${miss.map(m=>opt('m',m,'Untitled mission')).join('')}</optgroup>`:''}</select></label>
  <div id="probs"></div>
  <label class="f">Credit me as<input id="credit" autocomplete="name"></label>
  <label class="f">BoardGameGeek username (optional)<input id="bgg"></label>
  <label class="f">Summary, without spoilers<textarea id="summary" placeholder="One or two sentences shown on the list."></textarea></label>
  <label class="f">Times you have played it<input id="played" type="number" min="0" inputmode="numeric" value="0"></label>
  <label class="f">What should playtesters watch for? (optional, one per line)<textarea id="focus"></textarea></label>
  <p class="muted">Boxes needed</p><div class="row">${Object.entries(BOXES).map(([k,v])=>`<label><input type="checkbox" data-box="${k}" ${k==='core'?'checked':''}> ${v}</label>`).join('')}</div>
  <label class="f">Anything else (optional)<textarea id="notes"></textarea></label>
  <p><label><input type="checkbox" id="agree"> I wrote this, or have the author's permission, and I am happy for it to be published on eus.skirmishgames.app with credit.</label></p>
  <div class="toolbar"><button class="primary" id="get" disabled>Download submission file</button><a class="btn" id="send" aria-disabled="true">Write the email</a></div>
  <p class="muted" id="hint"></p>`;
  const v=id=>$('#'+id,el).value.trim();
  let chosen=null,downloaded=false;
  const pick=()=>{
    const [type,...rest]=$('#pick',el).value.split('-'),id=rest.join('-');
    chosen=null;downloaded=false;
    if(type==='c'){const c=S.get('campaigns',id);if(c)chosen={campaign:c,missions:c.missions.map(i=>S.get('missions',i)).filter(Boolean),title:c.title};}
    if(type==='m'){const m=S.get('missions',id);if(m)chosen={campaign:null,missions:[m],title:m.title};}
    const out=$('#probs',el);out.innerHTML='';
    if(!chosen)return;
    const author=(chosen.campaign||chosen.missions[0]||{}).author;
    if(author&&!v('credit'))$('#credit',el).value=author;
    const need=boxesFor(chosen.missions);
    el.querySelectorAll('[data-box]').forEach(b=>b.checked=need.includes(b.dataset.box));
    const found=chosen.missions.flatMap(m=>problems(m).map(p=>(chosen.campaign?(m.title||'Untitled mission')+': ':'')+p));
    if(chosen.campaign&&!chosen.campaign.title)found.unshift('The campaign has no title.');
    if(!chosen.missions.length)found.unshift('The campaign has no missions.');
    if(found.length)out.innerHTML=`<div class="warn"><b>Check these before sending</b><ul>${found.map(f=>`<li>${esc(f)}</li>`).join('')}</ul></div>`;
  };
  const fileName=()=>'submission-'+EUS.slug(chosen.title)+'.eus.json';
  const refresh=()=>{
    const ok=chosen&&chosen.title&&chosen.missions.length&&v('credit')&&v('summary')&&$('#agree',el).checked;
    $('#get',el).disabled=!ok;
    const send=$('#send',el);
    send.setAttribute('aria-disabled',String(!(ok&&downloaded)));
    if(ok&&downloaded)send.href=mail('Earth Under Siege submission: '+chosen.title,['Hi Ivan,','','The submission file is attached.','',`Title: ${chosen.title}`,`File: ${fileName()}`,`Credit me as: ${v('credit')}`,`BGG username: ${v('bgg')||'-'}`,`Times played: ${v('played')||'0'}`,'',v('summary'),'',`Notes: ${v('notes')||'-'}`,'','(Attach the file you just downloaded.)'].join('\n'));
    else send.removeAttribute('href');
    $('#hint',el).textContent=!ok?'Choose your work, add your credit and a summary, and tick the box.':downloaded?'Your email app opens with the details filled in. Attach the file, then send.':'Download the file first so you can attach it.';
  };
  $('#get',el).onclick=()=>{
    const credit=v('credit'),sign=o=>({...o,author:o.author||credit});
    const data=S.bundle(chosen.campaign?sign(chosen.campaign):null,chosen.missions.map(sign));
    data.submission={credit,bgg:v('bgg'),summary:v('summary'),played:v('played'),focus:v('focus').split('\n').map(s=>s.trim()).filter(Boolean),boxes:[...el.querySelectorAll('[data-box]:checked')].map(b=>b.dataset.box),notes:v('notes'),agreed:true,date:new Date().toISOString().slice(0,10)};
    EUS.download(fileName(),JSON.stringify(data,null,1));downloaded=true;refresh();
  };
  el.addEventListener('input',e=>{if(e.target.id==='pick')pick();else downloaded=false;refresh();});
  if(pre&&[...$('#pick',el).options].some(o=>o.value===pre)){$('#pick',el).value=pre;pick();}
  refresh();
}

EUS.FanView=function(el,parts){
  if(parts[0]==='submit')submit(el,parts[1]);
  else if(parts[0])entry(el,parts[0]);
  else list(el);
  return null;
};
})();
