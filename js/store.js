// Everything the maker saves stays in this browser. Export and import move it elsewhere.
window.EUS=window.EUS||{};
(function(){
const KEY='eus-workshop-v1';
let mem={missions:{},campaigns:{}};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.missions)mem=s;}catch(e){}
let failed=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(mem));failed=false;}catch(e){failed=true;}}
const blankMission=()=>({id:EUS.uid(),kind:'mission',number:'',title:'',author:'',version:'1.0',hq:'',briefing:'',objectives:'',setup:'',display:[],specialRules:[],hidden:[],debriefing:'',rewards:'',consequences:'',next:[],map:{tiles:[],items:[]},updated:Date.now()});
const blankCampaign=()=>({id:EUS.uid(),title:'',author:'',version:'1.0',intro:'',rules:[],missions:[],updated:Date.now()});
function put(type,obj){obj.updated=Date.now();mem[type][obj.id]=obj;save();}
function remove(type,id){delete mem[type][id];if(type==='missions')Object.values(mem.campaigns).forEach(c=>c.missions=c.missions.filter(m=>m!==id));save();}
const get=(type,id)=>mem[type][id];
const all=type=>Object.values(mem[type]).sort((a,b)=>b.updated-a.updated);
// File format: {format:'eus-mission',v:1,campaign:{...}|null,missions:[...]}
function bundle(campaign,missions){return{format:'eus-mission',v:1,campaign:campaign||null,missions};}
function exportCampaign(c){return bundle(c,c.missions.map(id=>get('missions',id)).filter(Boolean));}
function clean(m){
  const b=blankMission(),o=Object.assign(b,m||{});
  for(const k of ['display','specialRules','hidden','next'])if(!Array.isArray(o[k]))o[k]=[];
  o.map={tiles:((m&&m.map&&m.map.tiles)||[]).filter(p=>EUS.Map.tile(p.id)).map(p=>({id:p.id,x:+p.x||0,y:+p.y||0,r:+p.r||0})),
         items:((m&&m.map&&m.map.items)||[]).filter(i=>i.t==='label'||EUS.Map.token(i.t)).map(i=>({t:i.t,x:+i.x||0,y:+i.y||0,r:+i.r||0,...(i.t==='label'?{text:String(i.text||'')}:{})}))};
  return o;
}
function importBundle(data){
  if(!data||data.format!=='eus-mission'||!Array.isArray(data.missions))throw new Error('This is not an Earth Under Siege mission file.');
  const ids={};
  const missions=data.missions.map(m=>{const c=clean(m);const old=c.id;c.id=get('missions',old)?EUS.uid():old||EUS.uid();ids[old]=c.id;return c;});
  missions.forEach(m=>{m.next=m.next.map(n=>({to:ids[n.to]||n.to,when:n.when||''}));put('missions',m);});
  let camp=null;
  if(data.campaign){camp=Object.assign(blankCampaign(),data.campaign);if(get('campaigns',camp.id))camp.id=EUS.uid();
    camp.missions=(data.campaign.missions||[]).map(i=>ids[i]).filter(Boolean);if(!Array.isArray(camp.rules))camp.rules=[];put('campaigns',camp);}
  return{campaign:camp,missions};
}
EUS.Store={blankMission,blankCampaign,put,remove,get,all,bundle,exportCampaign,importBundle,clean,failed:()=>failed};
})();
