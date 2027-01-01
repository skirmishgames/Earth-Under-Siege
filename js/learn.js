// Learn to Play: nine short lessons, then a training mission. The rules engine is in learnsim.js.
window.EUS=window.EUS||{};
(function(){
const KEY='eus-learn-v1',{ic,star}=EUS.Sim;
let mem={};try{mem=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(mem));}catch(e){}};

/* One small compound, built from core tiles: Insertion north, objective west, a 2x2 office east, Extraction south. */
const MAP={w:6,h:5,tiles:[['A9',1,1],['J2',2,0],['J3',0,2],['C2',4,2],['J7',2,4]],
  doors:[[2,1,'N'],[1,2,'W'],[3,2,'E'],[2,3,'S']]};
const POINTS=[['insertion',2,0],['extraction',2,4]];
const board=o=>Object.assign({},MAP,{tokens:POINTS,op:[2,0]},o);
const A=(id,t)=>`<a href="#rules/${id}">${t}</a>`;

/* Each lesson: id, title, art (full figure), intro, build(stage,api) -> {destroy}, goals, know (what to remember), rules. */
const LESSONS=[
{id:'mission',title:'Your Mission',art:['marissa','Marissa Vazquez, AEGIS Operative'],time:'2 min',
 intro:`<p>Earth has been invaded by the Xethan. You are AEGIS Operatives: 1 to 4 players on the same side, playing against the game. You sneak into an enemy base, do the job and get out. Everybody wins or everybody loses.</p>
 <p>This is a small base. <b>Tap each zone that has something in it</b> to find out what it is.</p>`,
 goals:[['Find all 6 things on the map',f=>f.found>=6]],
 know:['You win by finishing every mandatory objective and leaving by an Extraction Point.',
  'You lose if every Operative on the board is downed first. You also lose if you must draw a Threat card and the deck is empty, or if the box runs out of Blips or Enemy figures you need.',
  'Blips are hidden Enemies. You find out what they are when you see them.'],
 rules:[['winning-and-losing','Winning and losing'],['blips','Blips'],['setup','Setting up the game']],
 build(el,go){
  const info={'2,0':['Insertion Point','Every Operative starts here.'],'0,2':['Objective','The thing you came for. An Operative in the same zone spends an Order to pick it up.'],
   '2,4':['Extraction Point','The way out. Leaving is free, as long as no Enemy is in the zone.'],'3,2':['Patrol Blip (yellow)','A hidden Enemy that moves every round, even if it has no idea you are here.'],
   '2,2':['Basic Blip (green)','A hidden Enemy that stays put until something disturbs it.'],'5,3':['Deploy Point','Enemy reinforcements arrive here. Most missions have several, and a die picks one.']};
  const seen=new Set(),out=document.createElement('div');out.className='infobox found';out.setAttribute('aria-live','polite');
  out.innerHTML='<div><b>Tap the map.</b> Each square is one zone. Pale lines are walls. The metal shutters are doors.</div>';
  const box=document.createElement('div');el.append(box,out);
  return EUS.Sim(box,board({label:'Tap to identify',noOp:true,tokens:[...POINTS,['objective-unknown',0,2],['deploy1',5,3]],units:[['patrol',3,2],['basic',2,2]],
   inspect(z){const k=z.x+','+z.y,i=info[k];if(i)seen.add(k);
    out.innerHTML=i?`<div><b>${i[0]}.</b> ${i[1]}</div><div class="muted2">${seen.size} of 6 found</div>`:'<div>An empty zone. Try one with a token in it.</div>';go({found:seen.size});}}));
 }},
{id:'round',title:'How a Round Works',art:['ravager','Ravager'],time:'2 min',
 intro:`<p>A mission is a string of rounds. Each round runs through four phases: you get ready, you act, the Enemy acts, then things get worse.</p>
 <p><b>Put a round in order.</b> Tap what happens first, then next, until the list is full.</p>`,
 goals:[['Put all 8 steps in order',f=>f.order]],
 know:['Skip the Refresh Phase in round 1. You start with full tokens and a full hand.',
  'There is no turn order in the Operative Phase. You move, a friend shoots, you move again. Talk it through.',
  'The Threat deck is also your clock: one card goes every round.'],
 rules:[['rounds-of-play','Rounds of play'],['refresh-phase','Refresh Phase'],['operative-phase','Operative Phase'],['enemy-phase','Enemy Phase'],['escalation-phase','Escalation Phase']],
 build(el,go){
  const STEPS=[['Refresh','Recover 3 Action tokens'],['Refresh','Draw back up to your hand size'],['Refresh','Resolve a Threat card'],['Operative','Operatives act, in any order you like'],['Enemy','Check for the alarm'],['Enemy','Patrols and aware Enemies move'],['Enemy','Aware Enemies attack'],['Escalation','Blips in the Deploy Pool arrive']];
  let n=0;const mix=[4,7,1,3,6,0,5,2];
  el.innerHTML=`<ol class="order">${STEPS.map(()=>'<li></li>').join('')}</ol><p class="hint" aria-live="polite">What comes first?</p><div class="acts">${mix.map(i=>`<button type="button" data-i="${i}">${STEPS[i][1]}</button>`).join('')}</div>`;
  el.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i,h=el.querySelector('.hint');
   if(i===n){const li=el.querySelectorAll('.order li')[n];li.className='p-'+STEPS[n][0];li.innerHTML=`<span>${STEPS[n][0]} Phase</span>${STEPS[n][1]}`;b.remove();n++;h.textContent=n<8?'Right. And then?':'That is a full round.';if(n===8)go({order:true});}
   else h.textContent=`Not yet. ${STEPS[i][0]===STEPS[n][0]?'Right phase, but something in it comes first.':`Next is a step of the ${STEPS[n][0]} Phase.`}`;};
 }},
{id:'tokens',title:'Action Tokens',art:['olivia','Olivia Moss, Science Officer'],time:'2 min',
 intro:`<p>Your six Action tokens are your energy and your health at once. Three are <b>Movement</b> tokens, three are <b>Order</b> tokens. Using one moves it from Available to Exhausted. Taking damage flips one to its damaged side.</p>
 <p><b>Try it.</b> Spend some, take a hit, then recover.</p>`,
 goals:[['Spend 4 tokens',f=>f.spent>=4],['Suffer 2 damage',f=>f.hurt>=2],['Recover, and see what stays behind',f=>f.back],['Heal a damaged token',f=>f.healed]],
 know:['Damage comes off your Available tokens first. Take your actions before the Enemy takes them from you.',
  'A healed token goes to Exhausted, not Available. You still have to recover it.',
  'When all six are damaged you are downed. A friend in your zone can revive you with a Science 5 check.'],
 rules:[['action-tokens','Action tokens'],['damage','Suffering damage'],['downed','Downed'],['healing','Healing']],
 build(el,go){
  const t=[...Array(6)].map((_,i)=>({k:i<3?'move':'order',s:'a'})),f={spent:0,hurt:0};let msg='Six tokens, all available.';
  const of=s=>t.filter(x=>x.s===s);
  function draw(){
   const img=(x,c)=>`<span class="at ${c}"><img src="assets/icons/token-${x.k}.webp" alt="${x.k==='move'?'Movement':'Order'} token${c==='d'?', damaged':''}"></span>`;
   el.innerHTML=`<div class="dash"><div><b>Available</b><div class="bin">${of('a').map(x=>img(x,'')).join('')}</div></div><div><b>Exhausted</b><div class="bin">${of('x').map(x=>img(x,'x')).join('')}${of('d').map(x=>img(x,'d')).join('')}</div></div></div>
   <p class="hint" aria-live="polite">${msg}</p><div class="acts"><button type="button" data-a="move" ${of('a').some(x=>x.k==='move')?'':'disabled'}>${ic('token-move')}Move</button><button type="button" data-a="order" ${of('a').some(x=>x.k==='order')?'':'disabled'}>${ic('token-order')}Use an Order</button>
   <button type="button" data-a="hit" ${of('d').length<6?'':'disabled'}>${ic('damage')}Suffer 1 damage</button><button type="button" data-a="rec" ${of('x').length?'':'disabled'}>${ic('recover')}Recover 3</button><button type="button" data-a="heal" ${of('d').length&&of('d').length<6?'':'disabled'}>${ic('health')}Heal 1</button>${of('d').length===6?'<button type="button" class="primary" data-a="rev">Get revived</button>':''}</div>`;
  }
  el.onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a;
   if(a==='move'||a==='order'){t.find(x=>x.s==='a'&&x.k===a).s='x';f.spent++;msg=a==='move'?'One Movement token: up to 2 zones, or a Careful Move of 1.':'One Order token: an attack, a search, a sabotage, an Order on a card.';}
   if(a==='hit'){const x=of('a')[0]||of('x')[0],from=x.s;x.s='d';f.hurt++;msg=of('d').length===6?'All six damaged. You are <b>downed</b>.':from==='a'?'An Available token flips to damaged and is out of action. At the table you choose which one.':'No Available tokens left, so an Exhausted one flips.';}
   if(a==='rec'){const d=of('d').length;of('x').slice(0,3).forEach(x=>x.s='a');if(d)f.back=true;msg=d?'Up to 3 come back. The damaged ones stay put: they cannot be recovered until healed.':'Up to 3 come back to Available. Now try it with damage.';}
   if(a==='heal'){of('d')[0].s='x';f.healed=true;msg='The token flips back, but it waits in Exhausted until you recover it.';}
   if(a==='rev'){of('d').slice(0,3).forEach(x=>x.s='x');msg='Revived: heal 3 damage and stand up. You keep an Injury token to remember it by.';}
   draw();go(f);const n=el.querySelector(`[data-a=${a}]:not(:disabled)`);if(n)n.focus({preventScroll:true});};
  draw();
 }},
{id:'moving',title:'Moving and Seeing',art:['kyle','Kyle Moss, Assassin'],time:'3 min',
 intro:`<p>A <b>Move</b> takes you up to 2 zones, never diagonally. You may open or close one door for free on the way. A <b>Careful Move</b> takes you 1 zone and puts you in cover at the end.</p>
 <p>You see a zone if a straight line from centre to centre touches no wall or corner. You can look straight through an open door, but only one at a time.</p>
 <p><b>You are Billy, the face in the blue ring.</b> Tap a glowing zone to move there. No Enemies yet.</p>`,
 goals:[['Move 2 zones with one token',f=>f.moved>=2],['Use "Show what Billy sees"',f=>f.look],['Open the door to the office and look inside',(f,a)=>a&&a.map.cell.size&&!!a.map.los(a.S.op,{x:5,y:2})],['End a Careful Move in cover',f=>f.cover]],
 know:['Cover gives you 2 automatic hits on Defense checks. You keep it until you leave the zone.',
  'Shooting through a doorway gives the target cover, whoever is shooting.',
  'A zone with an aware Enemy holds you: leaving costs 1 extra Movement token for each Enemy unit in it.'],
 rules:[['move','Move'],['careful-move','Careful Move'],['line-of-sight','Line of sight'],['cover','Cover'],['engaged','Engaged']],
 build:(el,go)=>EUS.Sim(el,board({actions:['move','careful','look','recover'],label:'Free movement',start:['Tap a glowing zone.'],onChange:a=>go(a.S.flags,a)}))},
{id:'dice',title:'Checks and Dice',art:['marauder','Marauder, an elite Enemy'],time:'3 min',
 intro:`<p>Anything risky is a <b>check</b>. Roll your skill in dice, count the hits (${ic('hit','hit')}) and match or beat the target number. Red dice are better than white: every red side has at least one hit.</p>
 <p>Focus tokens add dice. A token that matches the skill adds a red die, any other adds a white one. If you fail, you can discard one Tactics card to reroll any of your dice.</p>
 <p><b>Pick a check and roll it.</b> These are Billy's printed skills.</p>`,
 goals:[['Pass a check',f=>f.pass],['Spend a matching Focus token for a red die',f=>f.boost],['Fail, then discard a card to reroll',f=>f.re]],
 know:['You may roll at most 6 white, 3 red and 2 black Focus dice.',
  'Black Focus dice come from weapons and cards. After the roll you take the Focus token they show. You can hold 3.',
  'No cards left and no other reroll? Desperate Measures: put an Investigate token on the Escalation Track and reroll. You can keep doing that until the alarm goes off.'],
 rules:[['checks','Checks'],['rerolls','Rerolls and Desperate Measures'],['focus-tokens','Focus tokens']],
 build(el,go){
  const LIST=[['attack',4,5,'Shoot a Grunt','Attack 4 dice, +1 from his rifle, against Defense 4.'],['stealth',3,4,'Sneak past a Dominator','Stealth 4 dice against Perception 3.'],['science',4,1,'Disable a camera','Science 1 die. Billy is no technician, so bring someone who is.'],['defense',5,1,'Dodge a Dominator, in cover','Defense 1 die against Attack 5. Cover adds 2 hits.',2]];
  const f={};let kit;
  const menu=document.createElement('div'),stage=document.createElement('div');el.append(menu,stage);
  const fresh=()=>kit={focus:['attack','stealth','defense'],cards:5};fresh();
  const show=()=>{menu.innerHTML=`<div class="hrow">${kit.focus.map(x=>`<img class="foc" src="assets/icons/focus-${x}.webp" alt="${x} Focus">`).join('')}<span class="pill">${kit.cards} Tactics card${kit.cards===1?'':'s'}</span><button type="button" class="chip" data-fresh>Refill</button></div>
   <div class="acts picks">${LIST.map((l,i)=>`<button type="button" data-l="${i}">${ic(l[0])}${l[3]}: ${l[1]}</button>`).join('')}</div>`;};
  menu.onclick=async e=>{
   if(e.target.closest('[data-fresh]')){fresh();return show();}
   const b=e.target.closest('[data-l]');if(!b)return;const l=LIST[+b.dataset.l];
   menu.querySelectorAll('[data-l]').forEach(x=>x.classList.toggle('on',x===b));
   const r=await EUS.Check(stage,{skill:l[0],tn:l[1],white:l[2],title:l[3],why:l[4],auto:l[5],autoWhy:'cover',kit,changed(){const h=menu.querySelector('.hrow');show();if(!h)return;}});
   if(r.pass)f.pass=true;if(r.boosted)f.boost=true;if(r.rerolled)f.re=true;
   stage.innerHTML=`<p class="hint">${r.pass?'Passed':'Failed'} with ${r.hits} hit${r.hits===1?'':'s'}. Try another.</p>`;show();go(f);
  };
  show();
 }},
{id:'stealth',title:'Staying Hidden',art:['billy','Billy "No Mates", Sniper'],time:'4 min',
 intro:`<p>Enemies start <b>unaware</b>. When one first gets you in view, or shares a zone with you, roll Stealth against its Perception. Pass and it never knew you were there. Fail and it is <b>aware</b>.</p>
 <p>Sharing a zone adds 2 to its Perception. A Careful Move adds a red die to your roll.</p>
 <p><b>A Basic Blip waits down the hall.</b> Open the door, see what it is, and slip past it to the Extraction Point.</p>`,
 goals:[['Pass a Stealth check',f=>f.hid>=1],['Pass one during a Careful Move',f=>f.hidCareful],['Reach the Extraction Point without being seen',(f,a)=>a&&a.S.op.y===4&&!f.spotted]],
 know:['If several unaware Enemies can see you, roll once against the highest Perception. Fail and all of them become aware.',
  'You roll when they first see you, not every time you move in front of them. Step out of view and back in, and you roll again.',
  'Attacking is never stealthy. Any Enemy that can see your zone when you shoot becomes aware.'],
 rules:[['stealth-checks','Stealth checks'],['aware-and-unaware','Aware and unaware'],['spawning-enemies','Spawning Enemies']],
 build:(el,go,again)=>EUS.Sim(el,board({actions:['move','careful','recover'],label:'Sneak past',focus:['stealth','attack'],cards:5,units:[['basic',2,3,'vormacht-grunts']],
  start:['Tap the zone below to open the door.'],onSpawn:t=>again.card(t),onChange:a=>{if(a.S.flags.spotted&&!a.S.busy)again.retry('Spotted. At the table you would now have until the Alarm Check step to deal with them. Here, try again.');go(a.S.flags,a);}}))},
{id:'combat',title:'Attack and Defend',art:['heavy','Vormacht Heavy'],time:'4 min',
 intro:`<p>An attack costs an Order. Pick a target you can see and that is in range, then roll Attack against its Defense. Billy's Prowler rifle adds 1 die, reaches 1 to 3 zones, deals 1 damage and makes no noise.</p>
 <p>Enemies never roll. When they attack, <b>you</b> roll Defense against their Attack number. Each damage that gets through flips one of your Action tokens.</p>
 <p><b>Three Grunts stand in the hall.</b> They fire together, so every one you drop makes their volley weaker. Shoot, take cover, then end your phase.</p>`,
 goals:[['Kill a Grunt',f=>f.hit],['Get into cover',f=>f.cover||f.watch],['End your phase and face whoever is left',(f,a)=>a&&f.ended&&!a.S.busy]],
 know:['A group of identical figures attacks once: +1 Attack and +1 damage for each figure after the first.',
  'Kill the whole unit in the same phase you were spotted and nobody is left to trigger the alarm.',
  'Overwatch is an Order: hold your shot, take cover, and fire for free the moment an Enemy walks into view. You cannot do it while an aware Enemy can see you.'],
 rules:[['attacks','Making attacks'],['enemy-attacks','Enemy attacks'],['simultaneous-attacks','Simultaneous attacks'],['overwatch','Overwatch'],['defense-abilities','Enemy Defense abilities']],
 build:(el,go,again)=>{const sim=EUS.Sim(el,board({actions:['move','careful','attack','watch','end'],enemy:true,mode:'attack',op:[2,1],focus:['attack','stealth'],cards:5,units:[['basic',2,3,'vormacht-grunts']],
  onSpawn:t=>again.card(t),start:['Grunts: Defense 4, 1 health each. They have not seen you. Tap them to shoot.'],onChange:a=>go(a.S.flags,a),onOver:()=>again.retry('Billy is downed. It happens to him a lot: he only rolls 1 Defense die. Try again.')}));return sim;}},
{id:'noise',title:'Noise and the Alarm',art:['reaver','Reaver'],time:'4 min',
 intro:`<p>Loud actions show a Noise value. Count that many zones out, straight through walls and doors. If an unaware Enemy is in range, put an <b>Investigate</b> token where you made the noise. Basic Blips that heard it flip to Patrols, and Patrols go to look.</p>
 <p><b>Billy is between three rooms.</b> Make some noise, see who hears it, then let the Enemy Phase play out.</p>`,
 goals:[['Make a noise nobody hears',f=>f.silent],['Make a noise that wakes a Basic Blip',f=>f.woke],['Play an Enemy Phase and watch them come',(f,a)=>a&&f.ended&&!a.S.busy]],
 know:['<b>The alarm:</b> if any Enemy is aware at the start of the Enemy Phase, it goes off. From then on every Enemy knows where you are, and it never stops.',
  'Until the alarm, a newly aware Enemy only has a Surprise token. Kill it before your phase ends and the base stays quiet.',
  'Billy\'s rifle is silenced: Noise 0. On other weapons, check the number beside the speaker icon before you shoot.'],
 rules:[['noise-checks','Noise checks'],['investigate-tokens','Investigate tokens'],['alarm','The alarm'],['enemy-movement','Enemy movement'],['target-zone','Target Zone']],
 build:(el,go,again)=>{
  const loud=v=>({icon:'noise',label:`Make Noise ${v}`,ok:a=>!a.S.alarm,run:async a=>{a.reveal(z=>Math.abs(z.x-a.S.op.x)+Math.abs(z.y-a.S.op.y)<=v);await a.wait(700);
   const was=a.S.units.filter(u=>u.blip==='basic'),h=a.noise(a.S.op,v,'Billy stands');if(!h.length)a.S.flags.silent=true;if(was.some(u=>u.blip!=='basic'))a.S.flags.woke=true;a.draw();await a.wait(900);a.reveal(null);}});
  return EUS.Sim(el,board({actions:['move','careful','attack','end'],enemy:true,op:[2,2],focus:['stealth','attack'],cards:5,units:[['basic',4,2,'vormacht-grunts'],['basic',5,3,'dominator']],extra:[loud(1),loud(2)],
   onSpawn:t=>again.card(t),start:['Blue zones can hear the noise.'],onChange:a=>go(a.S.flags,a),onOver:()=>again.retry('Billy is downed. Try again, and maybe hide first.')}));
 }},
{id:'escalation',title:'The Escalation Track',art:['headhunter','Headhunter, an elite Enemy'],time:'2 min',
 intro:`<p>The track counts how suspicious the base is. An Investigate token goes on it whenever an Enemy reaches one on the map. The first five spaces are free. The rest hurt.</p>
 <p><b>Fill the track</b> and read what each space does.</p>`,
 goals:[['Fill the track to 10',f=>f.track>=10]],
 know:['Blips in the Deploy Pool arrive at random Deploy Points in the Escalation Phase. You fight them next round.',
  'A Patrol that spots you is replaced: when you reveal it and it becomes aware, its Blip goes back into the Deploy Pool.',
  'Once the alarm is on, an Elite Patrol joins the pool every round. Finish the job and run.'],
 rules:[['escalation-track','Escalation Track'],['deploy-step','Deploy step'],['removing-blips','Removing Blips'],['threat-level','Threat Level'],['threat-cards','Threat cards']],
 build(el,go){
  const FX={6:['blip-patrol','A Patrol joins the Deploy Pool.'],7:['enemy-overwatch','Every zone with a Basic Blip gets an Enemy Overwatch token. Whoever spawns there shoots the first Operative in range.'],8:['blip-patrol','Another Patrol joins the Deploy Pool.'],9:['blip-elite-patrol','An Elite Patrol joins the Deploy Pool.'],10:['alarm','The alarm is triggered.']};
  const WHY=['A Patrol reached the noise you made.','You failed a check and used Desperate Measures.','A Threat card went badly.','A Patrol checked the unit you killed.','Two Investigate tokens landed in one zone. The spare goes here.'];
  let n=0;
  const draw=()=>{el.innerHTML=`<div class="track" role="img" aria-label="Escalation Track, ${n} of 10">${[...Array(10)].map((_,i)=>`<span class="${i<n?'full':''}"><small>${i+1}</small>${i<n?ic('investigate'):FX[i+1]?ic(FX[i+1][0]):''}</span>`).join('')}</div>
   <div class="pool"><b>Deploy Pool</b>${[6,8,9].filter(k=>n>=k).map(k=>ic(FX[k][0])).join('')||'<span class="muted">Empty</span>'}</div>
   <p class="hint" aria-live="polite">${n?`${WHY[(n-1)%5]} ${FX[n]?'<b>'+FX[n][1]+'</b>':'No effect yet.'}`:'The base is quiet.'}</p>
   <div class="acts">${n<10?'<button type="button" class="primary" data-add>Add an Investigate token</button>':'<button type="button" data-zero>Start over</button>'}</div>`;};
  el.onclick=e=>{if(e.target.closest('[data-add]'))n++;else if(e.target.closest('[data-zero]'))n=0;else return;draw();go({track:n});const b=el.querySelector('button');if(b)b.focus({preventScroll:true});};
  draw();
 }},
{id:'training',title:'Training Mission',art:['operative','An AEGIS Operative'],time:'10 min',
 intro:`<p>Everything at once, on the AEGIS training ground. Billy goes in alone. <b>Take the practice case from the west room, then leave by the Extraction Point in the south.</b></p>
 <p>A Basic Blip stands in your way. A Patrol will come out of the office. Plan around both. It is hard to win a shooting match with Billy, so stay quiet while you can.</p>`,
 goals:[['Pick up the case',(f,a)=>a&&a.S.op.has],['Leave the map with it',(f,a)=>a&&a.S.over==='won']],
 know:['This exercise is made up for training. It is not in the Campaign Book and gives nothing away.',
  'This is the real rules flow with parts left out: Threat cards, Spawn Events, Valor tokens, gear, most Tactics cards and the black Focus die.',
  'Billy\'s hand here is five copies of one of his real cards, Make it Count. A real Operative has a 15-card starter deck.',
  'For your first real mission, bring at least two Operatives, and make one of them good at Science.'],
 rules:[['tactics-cards','Tactics cards'],['spawn-events','Spawn Events'],['valor-tokens','Valor tokens'],['gear-cards','Gear cards'],['squad-members','Squad Members']],
 build:(el,go,again)=>EUS.Sim(el,board({actions:['move','careful','attack','watch','plan','pickup','leave','end'],enemy:true,deploy:[5,2],focus:['attack','stealth'],cards:5,
  tokens:[...POINTS,['objective-unknown',0,2],['deploy1',5,2]],units:[['basic',2,3,'vormacht-grunts'],['patrol',4,2,'dominator']],
  onSpawn:t=>again.card(t),start:['Round 1. Your turn: 3 Movement tokens, 3 Order tokens.'],onChange:a=>go(a.S.flags,a),
  onOver:(o,a)=>o==='won'?again.won(a):again.retry('Billy is downed and the mission is lost. Try a different plan.')}))},
];
const idx=id=>LESSONS.findIndex(l=>l.id===id);

function hub(el){
  const n=LESSONS.filter(l=>mem[l.id]).length,next=LESSONS.find(l=>!mem[l.id]);
  el.innerHTML=`<section class="hero"><img src="assets/home/box.webp" alt="Earth Under Siege: Flashpoint box art" width="1000" height="1000">
  <div><h1>Learn To Play</h1><p>Nine short lessons you play with your fingers, then a training mission on a real map. About half an hour, no rulebook needed, and <b>no campaign spoilers</b>.</p>
  <p class="muted">Teaching a group? Have each player open this page on their own phone before game night. Progress is saved on each device.</p>
  <p class="herogo"><a class="btn primary" href="#learn/${(next||LESSONS[0]).id}">${n?next?'Continue':'Go Again':'Start Lesson 1'}</a>${n<LESSONS.length?'<a class="btn" href="#learn/training">Skip To The Mission</a>':''}</p></div></section>
  <div class="bar" role="img" aria-label="${n} of ${LESSONS.length} done"><i style="width:${n/LESSONS.length*100}%"></i></div>
  <nav class="tiles lessons" aria-label="Lessons">${LESSONS.map((l,i)=>`<a class="tile${mem[l.id]?' done':''}" href="#learn/${l.id}"><span class="lart"><img src="assets/learn/${l.art[0]}.webp" alt="" loading="lazy"></span><b>${i+1}. ${l.title}</b><span>${mem[l.id]?'Done':l.time}</span></a>`).join('')}</nav>
  ${n?'<p class="foot"><button type="button" class="chip" data-clear>Clear my progress</button></p>':''}`;
  const c=el.querySelector('[data-clear]');if(c)c.onclick=()=>{mem={};save();el.innerHTML='';hub(el);};
}

function lesson(el,i){
  const l=LESSONS[i],prev=LESSONS[i-1],next=LESSONS[i+1],got=new Set();let sim=null,alive=true;
  el.innerHTML=`<nav class="lsteps" aria-label="Lessons">${LESSONS.map((x,k)=>`<a href="#learn/${x.id}" class="${mem[x.id]?'done':''}" title="${x.title}" aria-label="Lesson ${k+1}: ${x.title}${mem[x.id]?', done':''}"${k===i?' aria-current="page"':''}>${k+1}</a>`).join('')}</nav>
  <h1>${l.title}</h1>
  <div class="lintro"><div>${l.intro}</div><figure><img src="assets/learn/${l.art[0]}.webp" alt="${EUS.esc(l.art[1])}"><figcaption>${EUS.esc(l.art[1])}</figcaption></figure></div>
  <div class="card goals"><ul>${l.goals.map((g,k)=>`<li data-g="${k}"><i aria-hidden="true"></i>${g[0]}</li>`).join('')}</ul><button type="button" class="chip" data-again>Restart</button></div>
  <div class="lplay"><div class="stage"></div><div class="foecard" hidden></div></div><div class="after" aria-live="polite"></div>
  <section class="lknow"><h2>Remember</h2><ul>${l.know.map(k=>`<li>${k}</li>`).join('')}</ul>
  <p class="chips"><span class="muted">Full rules</span>${l.rules.map(r=>`<a class="btn chip" href="#rules/${r[0]}">${r[1]}</a>`).join('')}</p></section>
  <div class="opnav">${prev?`<a class="btn" href="#learn/${prev.id}">Back: ${prev.title}</a>`:'<a class="btn" href="#learn">All Lessons</a>'}<a class="btn nextl" href="#learn${next?'/'+next.id:''}">${next?'Next: '+next.title:'All Lessons'}</a></div>`;
  const stage=el.querySelector('.stage'),after=el.querySelector('.after'),foe=el.querySelector('.foecard');
  const go=(f,a)=>{
    if(!alive)return;
    l.goals.forEach((g,k)=>{if(!got.has(k)&&g[1](f||{},a)){got.add(k);const li=el.querySelector(`[data-g="${k}"]`);li.classList.add('ok');li.querySelector('i').innerHTML=star;}});
    if(got.size===l.goals.length&&!after.dataset.done){
      after.dataset.done=1;mem[l.id]=1;save();
      const d=el.querySelector('.lsteps [aria-current]');d.classList.add('done');el.querySelector('.nextl').classList.add('primary');
      if(l.id!=='training')after.innerHTML=`<div class="infobox win"><div><b>Lesson done.</b> Keep playing with it, or move on.</div><div><a class="btn primary" href="#learn/${next.id}">Next: ${next.title}</a></div></div>`;
    }
  };
  const again={
    retry(t){after.innerHTML=`<div class="warn">${t} <button type="button" class="chip" data-again>Try Again</button></div>`;after.firstChild.scrollIntoView({block:'nearest'});},
    card(id){foe.hidden=false;foe.innerHTML=`<button type="button" class="ecard" data-card="${id}" aria-label="Show ${EUS.Sim.FOES[id].name} card"><img src="assets/enemies/${id}.webp" alt="${EUS.Sim.FOES[id].name} card" width="412" height="712"></button>`;},
    won(a){
      const q=!a.S.flags.alarm;
      after.innerHTML=`<div class="infobox win"><div><b>Mission complete in ${a.S.round} round${a.S.round===1?'':'s'}${q?', and the alarm never went off':', alarm and all'}.</b> You know enough to sit down and play.</div></div>
      <h2>Your first real game</h2><ol><li>Open your Campaign Book at Mission 1 and follow ${A('setup','the setup steps')}. Read only as far as the mission you are on.</li><li>Pick an <a href="#operatives">Operative</a>. Kyle, Marissa, Billy and Oscar are the easiest to play. Make sure somebody is good at Science.</li><li>Fewer than four players? Add ${A('squad-members','Squad Members')}, and check the bonuses for your ${A('threat-level','Threat Level')}.</li><li>Keep <a href="#rules">Rules</a> and <a href="#icons">Icons</a> open at the table. Leave the Missions and Enemies pages alone for now: they cover the whole campaign, bosses included.</li></ol>`;
      after.scrollIntoView({block:'nearest'});
    }};
  function start(){if(sim&&sim.destroy)sim.destroy();stage.onclick=null;const s=document.createElement('div');stage.replaceChildren(s);if(!after.dataset.done||l.id==='training')after.innerHTML='';foe.hidden=true;sim=l.build(s,go,again)||null;}
  el.addEventListener('click',e=>{if(e.target.closest('[data-again]')){start();stage.scrollIntoView({block:'nearest'});}});
  start();
  return()=>{alive=false;if(sim&&sim.destroy)sim.destroy();};
}
EUS.LESSONS=LESSONS;
EUS.LearnView=function(el,id){const i=idx(id);return i<0?hub(el):lesson(el,i);};
})();
