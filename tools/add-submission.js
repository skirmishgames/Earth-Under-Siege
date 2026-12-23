#!/usr/bin/env node
/*
  Publishes a fan submission to the Fan Made page.

  node tools/add-submission.js <file.eus.json> [--summary "text"] [--credit "name"] [--playtested] [--id slug] [--no-pdf] [--dry]
  node tools/add-submission.js --feedback <id> [--version 1.1]   one playtest report; 3 makes it Playtested
  node tools/add-submission.js --remove <id>
  node tools/add-submission.js --list

  Running it again with the same title updates the entry and keeps its playtest count.
*/
const fs=require('fs'),path=require('path');
global.window=global;
for(const f of ['util','data/tiles','data/tokens','map','store'])require('../js/'+f+'.js');

const COM=path.join(__dirname,'..','community'),INDEX=path.join(COM,'index.json');
const args=process.argv.slice(2);
const opt=k=>{const i=args.indexOf(k);return i<0?null:args[i+1]&&!args[i+1].startsWith('--')?args[i+1]:true;};
const text=k=>typeof opt(k)==='string'?opt(k):'';
const fail=m=>{console.error('Error: '+m);process.exit(1);};
const today=()=>new Date().toISOString().slice(0,10);
const index=JSON.parse(fs.readFileSync(INDEX,'utf8'));
const save=()=>fs.writeFileSync(INDEX,JSON.stringify(index,null,1)+'\n');
const find=id=>index.entries.find(e=>e.id===id)||fail('No entry '+id);

if(opt('--list')){index.entries.forEach(e=>console.log(`${e.id}  ${e.kind}  "${e.title}" by ${e.author}  v${e.version}  reports ${e.feedback}${e.playtested?'  [playtested]':''}`));process.exit(0);}
if(opt('--feedback')){
  const e=find(text('--feedback'));e.feedback=(e.feedback||0)+1;if(text('--version')){e.version=text('--version');delete e.pdf;fs.rmSync(path.join(COM,e.id+'.pdf'),{force:true});}
  if(e.feedback>=3)e.playtested=true;e.updated=today();save();
  console.log(`${e.title}: ${e.feedback} report(s)${e.playtested?', playtested':''}.`);process.exit(0);
}
if(opt('--remove')){
  const e=find(text('--remove'));index.entries=index.entries.filter(x=>x!==e);save();for(const x of ['.eus.json','.pdf'])fs.rmSync(path.join(COM,e.id+x),{force:true});
  console.log('Removed '+e.id+'.');process.exit(0);
}

const file=args.find(a=>a.endsWith('.json'));
if(!file||!fs.existsSync(file))fail('Give the path to a submission file.');
let data;try{data=JSON.parse(fs.readFileSync(file,'utf8'));}catch(e){fail('Not valid JSON: '+e.message);}
if(data.format!=='eus-mission'||!Array.isArray(data.missions)||!data.missions.length)fail('Not an Earth Under Siege mission file.');

const sub=data.submission||{},warnings=[];
const missions=data.missions.map(EUS.Store.clean);
const campaign=data.campaign?EUS.Store.cleanCampaign(data.campaign):null;
if(campaign){const ids=new Set(missions.map(m=>m.id));campaign.missions=campaign.missions.filter(i=>ids.has(i));}
if(!campaign&&missions.length!==1)fail('A file without a campaign must hold exactly one mission.');
const head=campaign||missions[0];
const title=head.title.trim()||fail('No title.');
const author=(text('--credit')||String(sub.credit||head.author||'')).trim()||fail('No author. Use --credit.');
head.author=author;
const id=EUS.slug(text('--id')||title).slice(0,40);
const old=index.entries.find(e=>e.id===id);
if(old&&old.author!==author&&!text('--id'))fail(`${id} already exists by ${old.author}. Use --id to publish under another name.`);

missions.forEach(m=>EUS.Map.check(m.map).forEach(w=>warnings.push((m.title||m.id)+': '+w)));
if(!sub.agreed)warnings.push('Not made with the submission form, so the publishing box was not ticked. Confirm by email.');
const boxes=Array.isArray(sub.boxes)?sub.boxes.filter(b=>['core','worldkiller','nemesis'].includes(b)):['core',...new Set(missions.flatMap(m=>EUS.Map.sets(m.map)).filter(b=>b!=='core'))];
const entry={id,title,author,kind:campaign?'campaign':'mission',missions:missions.length,
  summary:(text('--summary')||String(sub.summary||(old&&old.summary)||'')).slice(0,400),
  version:head.version||'1.0',boxes,focus:(Array.isArray(sub.focus)?sub.focus:(old&&old.focus)||[]).map(f=>String(f).slice(0,200)).slice(0,8),
  bgg:String(sub.bgg||(old&&old.bgg)||'').replace(/[^\w .-]/g,'').slice(0,30),
  feedback:(old&&old.feedback)||0,playtested:!!opt('--playtested')||!!(old&&old.playtested),
  added:(old&&old.added)||today(),updated:today()};

console.log(`${campaign?'Campaign':'Mission'}: "${title}" by ${author} (${missions.length} mission(s))`);
if(sub.played)console.log('Submitter has played it '+sub.played+' time(s).');
if(sub.notes)console.log('Notes: '+sub.notes);
warnings.forEach(w=>console.log('Warning: '+w));
if(opt('--dry')){console.log('Dry run, nothing written.');process.exit(0);}
fs.writeFileSync(path.join(COM,id+'.eus.json'),JSON.stringify(EUS.Store.bundle(campaign,missions)));
fs.rmSync(path.join(COM,id+'.pdf'),{force:true}); // never leave a PDF of an older version
index.entries=[entry,...index.entries.filter(e=>e.id!==id)];save();
console.log(`Published community/${id}.eus.json.`);
if(!opt('--no-pdf'))require('./make-pdf.js')(id)
  .then(()=>console.log(`Wrote community/${id}.pdf. Commit and push to put it live.`))
  .catch(e=>console.log(`No PDF (${e.message.split('\n')[0]}). The page offers browser printing instead. To add one later: node tools/make-pdf.js ${id}`));
