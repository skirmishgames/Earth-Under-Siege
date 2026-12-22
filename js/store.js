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
// Imported and published files are other people's text: keep known fields, as plain strings.
const str=(v,n=20000)=>v==null?'':String(v).slice(0,n);
const safeId=v=>typeof v==='string'&&/^[\w-]{1,80}$/.test(v)?v:'';
const rows=(v,keys)=>Array.isArray(v)?v.filter(x=>x&&typeof x==='object').map(x=>Object.fromEntries(keys.map(k=>[k,str(x[k])]))):[];
const num=v=>Math.max(-200,Math.min(200,+v||0));
const turn=v=>[0,90,180,270].includes(+v)?+v:0;
function clean(m){
  m=m||{};const o=blankMission();
  for(const k of ['number','title','author','version','hq','briefing','objectives','setup','debriefing','rewards','consequences'])if(m[k]!=null)o[k]=str(m[k]);
  o.id=safeId(m.id)||o.id;o.kind=m.kind==='spec-op'?'spec-op':'mission';o.updated=+m.updated||o.updated;
  o.display=Array.isArray(m.display)?m.display.map(x=>str(x,80)):[];
  o.specialRules=rows(m.specialRules,['name','text']);o.hidden=rows(m.hidden,['title','text']);o.next=rows(m.next,['to','when']);
  o.map={tiles:((m.map&&m.map.tiles)||[]).filter(p=>p&&EUS.Map.tile(p.id)).map(p=>({id:p.id,x:num(p.x),y:num(p.y),r:turn(p.r)})),
         items:((m.map&&m.map.items)||[]).filter(i=>i&&(i.t==='label'||EUS.Map.token(i.t))).map(i=>({t:i.t,x:num(i.x),y:num(i.y),r:turn(i.r),...(i.t==='label'?{text:str(i.text,40)}:{})}))};
  return o;
}
function cleanCampaign(c){
  c=c||{};const o=blankCampaign();
  for(const k of ['title','author','version','intro'])if(c[k]!=null)o[k]=str(c[k]);
  o.id=safeId(c.id)||o.id;o.rules=rows(c.rules,['name','text']);o.missions=Array.isArray(c.missions)?c.missions.filter(safeId):[];
  return o;
}
function importBundle(data){
  if(!data||data.format!=='eus-mission'||!Array.isArray(data.missions))throw new Error('This is not an Earth Under Siege mission file.');
  const ids=new Map();
  const missions=data.missions.map(m=>{const c=clean(m);if(get('missions',c.id))c.id=EUS.uid();ids.set(m&&m.id,c.id);return c;});
  missions.forEach(m=>{m.next=m.next.map(n=>({to:ids.get(n.to)||n.to,when:n.when}));put('missions',m);});
  let camp=null;
  if(data.campaign){camp=cleanCampaign(data.campaign);if(get('campaigns',camp.id))camp.id=EUS.uid();
    camp.missions=(data.campaign.missions||[]).map(i=>ids.get(i)).filter(Boolean);put('campaigns',camp);}
  return{campaign:camp,missions};
}
EUS.Store={blankMission,blankCampaign,put,remove,get,all,bundle,exportCampaign,importBundle,clean,cleanCampaign,failed:()=>failed};
})();
