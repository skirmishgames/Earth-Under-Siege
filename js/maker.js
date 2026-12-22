// Mission and campaign maker.
window.EUS=window.EUS||{};
(function(){
const S=EUS.Store,{esc,$}=EUS;
const ENEMIES=['Vormacht Grunts','Vormacht Heavy','Vormacht Fireteam','Ravagers','Reaver','Stalkers','Spotter Drones','Gun Drone','Dominator','Enslaver','Warleader','Warbringer','Headhunter','Marauder','Mind Killer','Gate Shaper','Hunter Killer','Berserker','Awakened','Thought Reaper','Assault Drone'];
const BOSSES=['Kaazag','Gravity Maw','World Killer','The Seer','The Crippler','The Shadow Hunter','Fist of Kaazag','Thought Eater','The Void','Red Death','Ultimate Horror','The Harbinger','The Juggernaut','The Flayer'];
const RULE_STARTERS=[
 ['The Alarm','If the alarm is triggered, ...'],
 ['Time Limit','The Operatives have N rounds to complete their objectives. ...'],
 ['Hack the terminal','An Operative in the same zone may perform an Order and make a {science} check. ...'],
 ['Reinforcements','At the beginning of the Enemy Phase, ...'],
];
const full=m=>`${m.kind==='spec-op'?'Spec Op':'Mission'}${m.number?' '+m.number:''}: ${m.title||'Untitled'}`;
const persist=(type,obj)=>{S.put(type,obj);const w=$('#savewarn');if(w)w.hidden=!S.failed();};
const field=(label,key,val,area,ph)=>`<label class="f">${label}${area?`<textarea data-k="${key}" placeholder="${esc(ph||'')}">${esc(val)}</textarea>`:`<input data-k="${key}" value="${esc(val)}" placeholder="${esc(ph||'')}">`}</label>`;
function bind(el,obj,save){
  el.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){obj[k]=e.target.value;save();}});
}
function exportFile(bundle,name){EUS.download(EUS.slug(name)+'.eus.json',JSON.stringify(bundle,null,1));}

/* ---------- printable book ---------- */
EUS.renderBook=function(el,campaign,missions,opts={}){
  const spoil=(title,body)=>!body?'':opts.spoilers?`<details class="rule spoiler"><summary>${title}</summary><div class="body">${body}</div></details>`:body;
  const num=new Map(missions.map(m=>[m.id,full(m)]));
  const block=(t,v)=>v?`<h2>${t}</h2>${EUS.md(v)}`:'';
  let html='';
  if(campaign)html+=`<section class="book-mission"><h1>${esc(campaign.title||'Untitled campaign')}</h1><p class="muted">${campaign.author?'By '+esc(campaign.author)+' · ':''}Version ${esc(campaign.version||'1.0')} · Fan campaign for Earth Under Siege</p>${campaign.intro?`<div class="story">${EUS.md(campaign.intro)}</div>`:''}
    <h2>Missions</h2><ul>${missions.map(m=>`<li>${esc(full(m))}</li>`).join('')}</ul>${campaign.rules.length?'<h2>Campaign rules</h2>'+campaign.rules.map(r=>`<h3>${esc(r.name)}</h3>${EUS.md(r.text)}`).join(''):''}</section>`;
  for(const m of missions){
    const info=[['Assault Mode',m.hq&&'HQ Level '+m.hq],['Objectives',m.objectives],['Setup',m.setup],['Display',m.display.join(', ')]].filter(r=>r[1]).map(([k,v])=>`<div><b>${k}:</b> ${EUS.md(v).replace(/^<p>/,'').replace(/<\/p>$/,'')}</div>`).join('');
    const next=m.next.filter(n=>n.to&&num.has(n.to)).map(n=>`- ${n.when?n.when+': ':''}**${num.get(n.to)}**`).join('\n');
    const tiles=m.map.tiles.map(p=>p.id);
    html+=`<section class="book-mission"><h1>${esc(full(m))}</h1>${!campaign&&m.author?`<p class="muted">By ${esc(m.author)} · Version ${esc(m.version)}</p>`:''}
    ${m.briefing?`<h2>Briefing</h2><div class="story">${EUS.md(m.briefing)}</div>`:''}
    ${m.map.tiles.length||m.map.items.length?`<img class="map" data-map="${esc(m.id)}" alt="Setup map for ${esc(m.title)}">`:''}
    ${tiles.length?`<p class="muted">Tiles: ${esc(tiles.join(', '))}</p>`:''}
    ${info?`<div class="infobox">${info}</div>`:''}
    ${m.specialRules.length?'<h2>Special rules</h2><ul>'+m.specialRules.map(r=>`<li><b>${esc(r.name)}:</b> ${EUS.inline(r.text).replace(/\n/g,'<br>')}</li>`).join('')+'</ul>':''}
    ${m.hidden.map(h=>opts.spoilers?spoil(esc(h.title||'Do not read until told'),EUS.md(h.text)):`<div class="card"><h3>${esc(h.title||'Do not read until told')}</h3>${EUS.md(h.text)}</div>`).join('')}
    ${spoil('Debriefing and results',block('Debriefing',m.debriefing)+block('Rewards',m.rewards)+block('Consequences',m.consequences)+block('Next mission',next))}
    </section>`;
  }
  el.innerHTML=html;
  return Promise.all(missions.map(async m=>{const i=el.querySelector(`img[data-map="${CSS.escape(m.id)}"]`);if(i)i.src=await EUS.Map.toDataURL(m.map);}));
};

/* ---------- home ---------- */
function home(el){
  const camps=S.all('campaigns'),miss=S.all('missions');
  el.innerHTML=`<h1>Mission and campaign maker</h1>
  <div class="toolbar"><button class="primary" id="nm">New mission</button><button class="primary" id="nc">New campaign</button><button id="imp">Import file</button><input type="file" id="file" accept=".json,application/json" hidden></div>
  <p class="muted">Saved in this browser only. Export anything you want to keep. New here? Read the <a href="#guide">designer's guide</a>.</p>
  <h2>Campaigns</h2><div class="list">${camps.map(c=>`<a class="item" href="#maker/c/${c.id}"><span><b>${esc(c.title||'Untitled campaign')}</b><span class="muted">${c.missions.length} ${c.missions.length===1?'mission':'missions'}</span></span></a>`).join('')||'<p class="muted">None yet.</p>'}</div>
  <h2>Missions</h2><div class="list">${miss.map(m=>`<a class="item" href="#maker/m/${m.id}"><span><b>${esc(full(m))}</b><span class="muted">${m.map.tiles.length} tiles</span></span></a>`).join('')||'<p class="muted">None yet.</p>'}</div>`;
  $('#nm',el).onclick=()=>{const m=S.blankMission();S.put('missions',m);location.hash='maker/m/'+m.id;};
  $('#nc',el).onclick=()=>{const c=S.blankCampaign();S.put('campaigns',c);location.hash='maker/c/'+c.id;};
  $('#imp',el).onclick=()=>$('#file',el).click();
  $('#file',el).onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try{const r=S.importBundle(JSON.parse(await f.text()));location.hash=r.campaign?'maker/c/'+r.campaign.id:'maker/m/'+r.missions[0].id;}
    catch(x){alert('Import failed. '+x.message);}
  };
}

/* ---------- mission ---------- */
function missionEditor(el,m,tab){
  const camp=S.all('campaigns').find(c=>c.missions.includes(m.id));
  const tabs=[['map','Map'],['story','Story'],['rules','Rules'],['preview','Preview']];
  if(!tabs.some(t=>t[0]===tab))tab='map';
  el.innerHTML=`<p class="no-print"><a href="#maker${camp?'/c/'+camp.id:''}">${camp?'Back to '+esc(camp.title||'campaign'):'All my missions'}</a></p>
  <div class="warn" id="savewarn" hidden>This browser refused to save. Export your work before closing the page.</div>
  <h1 class="no-print">${esc(full(m))}</h1>
  <div class="subtabs no-print">${tabs.map(([k,v])=>`<a class="btn ${k===tab?'primary':''}" href="#maker/m/${m.id}/${k}">${v}</a>`).join('')}</div><div id="body"></div>`;
  const body=$('#body',el),save=()=>persist('missions',m);
  if(tab==='map')return EUS.Editor(body,m,save);
  if(tab==='story'){
    const others=S.all('missions').filter(x=>x.id!==m.id&&(!camp||camp.missions.includes(x.id)));
    body.innerHTML=`<div class="row"><label class="f grow">Type<select data-k="kind"><option value="mission" ${m.kind==='mission'?'selected':''}>Campaign mission</option><option value="spec-op" ${m.kind==='spec-op'?'selected':''}>Spec Op</option></select></label><div class="grow">${field('Number','number',m.number,false,'13a')}</div></div>
    ${field('Title','title',m.title)}<div class="row"><div class="grow">${field('Author','author',m.author)}</div><div class="grow">${field('Version','version',m.version)}</div></div>
    ${field('Briefing','briefing',m.briefing,true,'What command tells the team before they drop in.')}
    ${field('Debriefing','debriefing',m.debriefing,true,'Read after a successful mission.')}
    ${field('Rewards','rewards',m.rewards,true,'1 Tactics card. Unlock HQ Level II.')}
    ${field('Consequences','consequences',m.consequences,true)}
    <h2>Next mission</h2><div id="next"></div><button id="addnext">Add a branch</button>`;
    bind(body,m,save);
    const list=$('#next',body);
    const draw=()=>{list.innerHTML=m.next.map((n,i)=>`<div class="card"><label class="f">When<input data-n="${i}" data-f="when" value="${esc(n.when)}" placeholder="If the prisoners escaped"></label><label class="f">Go to<select data-n="${i}" data-f="to"><option value="">Choose a mission</option>${others.map(o=>`<option value="${o.id}" ${o.id===n.to?'selected':''}>${esc(full(o))}</option>`).join('')}</select></label><button class="danger" data-del="${i}">Remove branch</button></div>`).join('');};
    draw();
    list.addEventListener('input',e=>{const n=e.target.dataset.n;if(n!=null){m.next[n][e.target.dataset.f]=e.target.value;save();}});
    list.addEventListener('click',e=>{const d=e.target.dataset.del;if(d!=null){m.next.splice(+d,1);save();draw();}});
    $('#addnext',body).onclick=()=>{m.next.push({to:'',when:''});save();draw();};
    return null;
  }
  if(tab==='rules'){
    body.innerHTML=`<label class="f">Assault Mode HQ level<select data-k="hq">${['','I','II','III','IV','V'].map(v=>`<option value="${v}" ${m.hq===v?'selected':''}>${v||'Not set'}</option>`).join('')}</select></label>
    ${field('Objectives','objectives',m.objectives,true,'Hack the terminal (mandatory).\nKill the Warleader.')}
    ${field('Setup','setup',m.setup,true,'Place all Operatives at the Insertion Point.')}
    <h2>Display</h2><p class="muted">Enemies in initiative order.</p><div id="disp"></div>
    <div class="row"><select id="enemy" class="grow"><option value="">Add an enemy</option><optgroup label="Enemies">${ENEMIES.map(e=>`<option>${e}</option>`).join('')}</optgroup><optgroup label="Empowered">${ENEMIES.map(e=>`<option>${e} (Empowered)</option>`).join('')}</optgroup><optgroup label="Bosses">${BOSSES.map(e=>`<option>${e}</option>`).join('')}</optgroup></select></div>
    <h2>Special rules</h2><div id="sr"></div><div class="row"><button data-add="specialRules">Add a rule</button><select id="starter" class="grow"><option value="">Start from a common rule</option>${RULE_STARTERS.map((r,i)=>`<option value="${i}">${r[0]}</option>`).join('')}</select></div>
    <h2>Hidden sections</h2><p class="muted">"Do not read until" text, revealed during play.</p><div id="hid"></div><button data-add="hidden">Add a hidden section</button>`;
    bind(body,m,save);
    const disp=$('#disp',body),sr=$('#sr',body),hid=$('#hid',body);
    const drawDisp=()=>{disp.innerHTML=m.display.map((d,i)=>`<div class="seq"><span class="grow">${i+1}. ${esc(d)}</span><button data-up="${i}" aria-label="Move up" ${i?'':'disabled'}>&uarr;</button><button data-rm="${i}" aria-label="Remove">&times;</button></div>`).join('');};
    const pairs=(box,key,a,al,ph)=>{box.innerHTML=m[key].map((r,i)=>`<div class="card"><label class="f">${al}<input data-p="${key}" data-i="${i}" data-f="${a}" value="${esc(r[a])}" placeholder="${ph}"></label><label class="f">Text<textarea data-p="${key}" data-i="${i}" data-f="text">${esc(r.text)}</textarea></label><button class="danger" data-drop="${key}:${i}">Remove</button></div>`).join('');};
    const drawSR=()=>pairs(sr,'specialRules','name','Rule name','The Alarm');
    const drawH=()=>pairs(hid,'hidden','title','Heading','Do not read until the terminal is hacked');
    drawDisp();drawSR();drawH();
    $('#enemy',body).onchange=e=>{if(e.target.value){m.display.push(e.target.value);e.target.value='';save();drawDisp();}};
    $('#starter',body).onchange=e=>{const r=RULE_STARTERS[e.target.value];if(r){m.specialRules.push({name:r[0],text:r[1]});save();drawSR();}e.target.value='';};
    body.addEventListener('input',e=>{const d=e.target.dataset;if(d.p){m[d.p][d.i][d.f]=e.target.value;save();}});
    body.addEventListener('click',e=>{
      const d=e.target.dataset;
      if(d.up!=null){const i=+d.up;[m.display[i-1],m.display[i]]=[m.display[i],m.display[i-1]];drawDisp();}
      else if(d.rm!=null){m.display.splice(+d.rm,1);drawDisp();}
      else if(d.add){m[d.add].push(d.add==='hidden'?{title:'',text:''}:{name:'',text:''});d.add==='hidden'?drawH():drawSR();}
      else if(d.drop){const [k,i]=d.drop.split(':');m[k].splice(+i,1);k==='hidden'?drawH():drawSR();}
      else return;
      save();
    });
    return null;
  }
  const warn=EUS.Map.check(m.map);
  if(!m.title)warn.push('No title.');
  if(!m.objectives)warn.push('No objectives.');
  else if(!/\(mandatory\)/i.test(m.objectives))warn.push('No objective is marked (mandatory).');
  if(!m.display.length)warn.push('The Display list is empty.');
  body.innerHTML=`${warn.length?`<div class="warn no-print"><b>Before you play</b><ul>${warn.map(w=>`<li>${esc(w)}</li>`).join('')}</ul></div>`:''}
  <div class="toolbar no-print"><button class="primary" id="pr">Print or save PDF</button><button id="ex">Export file</button><button id="send">Send to Fan made</button><button id="png">Map image</button><button id="dup">Duplicate</button><button class="danger" id="del">Delete</button></div>
  <div id="book"></div>`;
  const book=$('#book',body),done=EUS.renderBook(book,null,[m]);
  $('#pr',body).onclick=async()=>{await done;window.print();};
  $('#ex',body).onclick=()=>exportFile(S.bundle(null,[m]),m.title);
  $('#send',body).onclick=()=>{location.hash='fan/submit/m-'+m.id;};
  $('#png',body).onclick=async()=>EUS.download(EUS.slug(m.title)+'-map.png',await EUS.Map.toDataURL(m.map,512,'image/png'));
  $('#dup',body).onclick=()=>{const c=JSON.parse(JSON.stringify(m));c.id=EUS.uid();c.title=(c.title||'Untitled')+' (copy)';S.put('missions',c);location.hash='maker/m/'+c.id;};
  $('#del',body).onclick=()=>{if(confirm('Delete this mission? This cannot be undone.')){S.remove('missions',m.id);location.hash=camp?'maker/c/'+camp.id:'maker';}};
  return null;
}

/* ---------- campaign ---------- */
function campaignEditor(el,c,tab){
  if(!['setup','preview'].includes(tab))tab='setup';
  el.innerHTML=`<p class="no-print"><a href="#maker">All my missions and campaigns</a></p>
  <div class="warn" id="savewarn" hidden>This browser refused to save. Export your work before closing the page.</div>
  <h1 class="no-print">${esc(c.title||'Untitled campaign')}</h1>
  <div class="subtabs no-print"><a class="btn ${tab==='setup'?'primary':''}" href="#maker/c/${c.id}">Campaign</a><a class="btn ${tab==='preview'?'primary':''}" href="#maker/c/${c.id}/preview">Preview</a></div><div id="body"></div>`;
  const body=$('#body',el),save=()=>persist('campaigns',c);
  const missions=()=>c.missions.map(id=>S.get('missions',id)).filter(Boolean);
  if(tab==='preview'){
    body.innerHTML='<div class="toolbar no-print"><button class="primary" id="pr">Print or save PDF</button><button id="ex">Export file</button><button id="send">Send to Fan made</button><button class="danger" id="del">Delete campaign</button></div><div id="book"></div>';
    const done=EUS.renderBook($('#book',body),c,missions());
    $('#pr',body).onclick=async()=>{await done;window.print();};
    $('#ex',body).onclick=()=>exportFile(S.exportCampaign(c),c.title||'campaign');
    $('#send',body).onclick=()=>{location.hash='fan/submit/c-'+c.id;};
    $('#del',body).onclick=()=>{if(confirm('Delete this campaign? Its missions stay in your mission list.')){S.remove('campaigns',c.id);location.hash='maker';}};
    return null;
  }
  body.innerHTML=`${field('Campaign title','title',c.title)}<div class="row"><div class="grow">${field('Author','author',c.author)}</div><div class="grow">${field('Version','version',c.version)}</div></div>
  ${field('Introduction','intro',c.intro,true,'The story so far and what is at stake.')}
  <h2>Missions</h2><div id="ms"></div>
  <div class="row"><button class="primary" id="new">New mission</button><select id="add" class="grow"><option value="">Add one of my missions</option></select></div>
  <h2>Campaign rules</h2><p class="muted">Anything that lasts between missions: resources, HQ levels, mini-Overlords, a campaign clock.</p><div id="cr"></div><button id="addrule">Add a campaign rule</button>`;
  bind(body,c,save);
  const ms=$('#ms',body),cr=$('#cr',body),add=$('#add',body);
  const drawM=()=>{
    const list=missions(),byId=new Map(list.map(m=>[m.id,m]));
    ms.innerHTML=list.map((m,i)=>{
      const to=m.next.filter(n=>byId.has(n.to)).map(n=>`${n.when?esc(n.when)+': ':''}${esc(full(byId.get(n.to)))}`);
      return `<div class="card"><div class="seq"><span class="grow"><a href="#maker/m/${m.id}">${esc(full(m))}</a></span><button data-up="${i}" aria-label="Move up" ${i?'':'disabled'}>&uarr;</button><button data-rm="${i}" aria-label="Remove from campaign">&times;</button></div>${to.length?`<div class="muted">Then: ${to.join(' / ')}</div>`:i<list.length-1?'<div class="muted">No branch set. Add one under Story in the mission.</div>':''}</div>`;
    }).join('')||'<p class="muted">No missions yet.</p>';
    add.innerHTML='<option value="">Add one of my missions</option>'+S.all('missions').filter(m=>!c.missions.includes(m.id)).map(m=>`<option value="${m.id}">${esc(full(m))}</option>`).join('');
  };
  const drawR=()=>{cr.innerHTML=c.rules.map((r,i)=>`<div class="card"><label class="f">Rule name<input data-r="${i}" data-f="name" value="${esc(r.name)}"></label><label class="f">Text<textarea data-r="${i}" data-f="text">${esc(r.text)}</textarea></label><button class="danger" data-drop="${i}">Remove</button></div>`).join('');};
  drawM();drawR();
  body.addEventListener('input',e=>{const d=e.target.dataset;if(d.r!=null){c.rules[d.r][d.f]=e.target.value;save();}});
  body.addEventListener('click',e=>{
    const d=e.target.dataset;
    if(d.up!=null){const i=+d.up;[c.missions[i-1],c.missions[i]]=[c.missions[i],c.missions[i-1]];save();drawM();}
    else if(d.rm!=null){c.missions.splice(+d.rm,1);save();drawM();}
    else if(d.drop!=null){c.rules.splice(+d.drop,1);save();drawR();}
  });
  add.onchange=()=>{if(add.value){c.missions.push(add.value);save();drawM();}};
  $('#addrule',body).onclick=()=>{c.rules.push({name:'',text:''});save();drawR();};
  $('#new',body).onclick=()=>{const m=S.blankMission();m.number=String(c.missions.length+1);m.author=c.author;S.put('missions',m);c.missions.push(m.id);save();location.hash='maker/m/'+m.id;};
  return null;
}

EUS.MakerView=function(el,parts){
  const [kind,id,tab]=parts;
  if(kind==='m'&&S.get('missions',id))return missionEditor(el,S.get('missions',id),tab);
  if(kind==='c'&&S.get('campaigns',id))return campaignEditor(el,S.get('campaigns',id),tab);
  home(el);return null;
};
})();
