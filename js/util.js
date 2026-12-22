window.EUS=window.EUS||{};
(function(){
const $=(s,el=document)=>el.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ICONS={hit:'Hit',white:'White die',red:'Red die',black:'Black die',focus:'Focus',attack:'Attack',defense:'Defense',science:'Science',stealth:'Stealth',damage:'Damage',perception:'Perception',noise:'Noise',armor:'Armor',order:'Order',move:'Move',reaction:'Reaction',free:'Free action',wild:'Wild',health:'Health','blip-yellow':'Patrol Blip','blip-red':'Elite Blip','threat-level':'Threat Level','move-action':'Move action','draw-card':'Draw a card',movement:'Movement'};
const ICON_ART={attack:'focus-attack',defense:'focus-defense',science:'focus-science',stealth:'focus-stealth',move:'focus-move',movement:'focus-move',basic_blip:'basic',patrol:'patrol','blip-yellow':'patrol',elite_patrol:'elite-patrol','blip-red':'elite-patrol',elite_guard:'elite-guard',special_patrol:'special-patrol',investigate:'investigate'};
// Small markdown subset used by rules and mission text: **bold**, *italic*, "- " bullets, "### " subheads, {icon}.
function inline(s){
  return esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<i>$2</i>')
    .replace(/\{(attack|defense|science|stealth|move|movement|basic_blip|patrol|blip-yellow|elite_patrol|blip-red|elite_guard|special_patrol|investigate)\}/g,(m,k)=>`<img class="ico-img" src="assets/tokens/${ICON_ART[k]}.webp" alt="${ICONS[k]||(EUS.RULES&&EUS.RULES.icons&&EUS.RULES.icons[k])||k}" title="${ICONS[k]||(EUS.RULES&&EUS.RULES.icons&&EUS.RULES.icons[k])||k}">`)
    .replace(/\{([a-z_-]+)\}/g,(m,k)=>ICONS[k]||(EUS.RULES&&EUS.RULES.icons&&EUS.RULES.icons[k])?`<span class="ico ${k}">${esc(ICONS[k]||EUS.RULES.icons[k])}</span>`:m);
}
function md(s){
  if(!s)return '';
  if(Array.isArray(s))s=s.map(x=>'- '+x).join('\n');
  let out='',list=false,para=[];
  const flush=()=>{if(para.length){out+='<p>'+para.map(inline).join('<br>')+'</p>';para=[];}};
  const end=()=>{if(list){out+='</ul>';list=false;}};
  for(const line of String(s).split('\n')){
    const t=line.trim();
    if(!t){flush();end();continue;}
    if(/^[-•] /.test(t)){flush();if(!list){out+='<ul>';list=true;}out+='<li>'+inline(t.slice(2))+'</li>';}
    else if(t.startsWith('### ')){flush();end();out+='<h3>'+inline(t.slice(4))+'</h3>';}
    else{end();para.push(t);}
  }
  flush();end();return out;
}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function download(name,data,type){
  const a=document.createElement('a');
  a.href=typeof data==='string'&&data.startsWith('data:')?data:URL.createObjectURL(new Blob([data],{type:type||'application/json'}));
  a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
const slug=s=>(s||'mission').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'mission';
Object.assign(EUS,{$,esc,md,inline,uid,download,slug});
})();
