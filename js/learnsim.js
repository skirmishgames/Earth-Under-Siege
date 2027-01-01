// Learn to Play: the small rules engine behind the lessons and the training mission.
// EUS.Check runs one dice check. EUS.Sim runs a board with one Operative and a few Enemies.
window.EUS=window.EUS||{};
(function(){
const esc=s=>EUS.esc(s);
// Die faces as listed by players on BoardGameGeek (see CHECKLOG.md).
const FACES={white:[0,0,1,1,1,2],red:[1,1,1,2,2,3]};
const LIMIT={white:6,red:3};
const rand=()=>(EUS.learnRandom||Math.random)();
const pick=a=>a[Math.floor(rand()*a.length)];
const SKILL={attack:'Attack',defense:'Defense',science:'Science',stealth:'Stealth'};
const ic=(k,alt)=>`<img class="lico" src="assets/icons/${k}.webp" alt="${alt||''}">`;
const star='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.5l-6.3 3.6 1.5-7.1L1.8 9.2 9 8.4z"/></svg>';
const s=n=>n===1?'':'s';

function odds(pool,auto,tn){
  let d=[1];
  for(const c of ['white','red'])for(let i=0;i<pool[c];i++){
    const n=Array(d.length+3).fill(0);
    d.forEach((p,k)=>FACES[c].forEach(f=>n[k+f]+=p/6));d=n;
  }
  return d.reduce((a,p,k)=>a+(k+auto>=tn?p:0),0);
}
const dieHTML=(d,i,sel)=>`<button type="button" class="die ${d.c}${sel?' sel':''}" data-die="${i}" ${sel===undefined?'disabled':`aria-pressed="${!!sel}"`} aria-label="${d.c} die, ${d.v===undefined?'not rolled':d.v+' hit'+s(d.v)}">${d.v===undefined?'':star.repeat(d.v)||'<i>blank</i>'}</button>`;

/* One check. o: {skill,tn,why,white,red,auto,autoWhy,kit:{focus:[],cards:n},card,desperate,skip}
   Resolves to {pass,hits,rerolled,boosted,plus}. `card` offers Make it Count, which adds a red die. */
EUS.Check=function(el,o){
  const kit=o.kit||{focus:[],cards:0},pool={white:o.white||0,red:o.red||0},auto=o.auto||0;
  let dice=null,sel=new Set(),carded=false,plus=0,out={rerolled:false,boosted:false};
  const hits=()=>dice.reduce((a,d)=>a+d.v,0)+auto;
  return new Promise(done=>{
    const box=document.createElement('div');box.className='check';box.setAttribute('role','group');box.setAttribute('aria-label',SKILL[o.skill]+' check');
    el.innerHTML='';el.appendChild(box);
    const finish=r=>{el.innerHTML='';done(Object.assign(out,{plus},r));};
    function draw(){
      const head=`<div class="chead">${ic(o.skill)}<b>${esc(o.title||SKILL[o.skill]+' check')}</b><span class="tn">Target <b>${o.tn}</b></span></div>${o.why?`<p class="muted">${esc(o.why)}</p>`:''}`;
      const autos=auto?`<p class="muted">+${auto} automatic hits${o.autoWhy?' from '+esc(o.autoWhy):''}</p>`:'';
      if(!dice){
        const show=[...Array(pool.white)].map(()=>({c:'white'})).concat([...Array(pool.red)].map(()=>({c:'red'})));
        const boosts=[];
        kit.focus.forEach((f,i)=>{
          if(kit.focus.indexOf(f)!==i)return;
          const c=f===o.skill?'red':'white';
          if(pool[c]<LIMIT[c])boosts.push(`<button type="button" data-focus="${f}">${ic('focus-'+f)}Spend ${SKILL[f]||'Movement'} Focus: +1 ${c}</button>`);
        });
        if(o.card&&!carded&&kit.cards>0){
          if(pool.red<LIMIT.red)boosts.push(`<button type="button" data-mic="0">${ic('reaction')}Play Make it Count: +1 red</button>`);
          if(kit.focus.includes('attack')&&o.plusUseful)boosts.push(`<button type="button" data-mic="1">${ic('reaction')}Make it Count and its Focus Effect: +1 red, +2 damage</button>`);
        }
        box.innerHTML=head+`<div class="dice">${show.map((d,i)=>dieHTML(d,i)).join('')}</div>${autos}
          <p class="odds">Chance to pass: <b>${Math.round(odds(pool,auto,o.tn)*100)}%</b></p>
          <div class="acts">${boosts.join('')}<button type="button" class="primary" data-roll>Roll</button>${o.skip?`<button type="button" data-skip>${esc(o.skip)}</button>`:''}</div>`;
      }else{
        const h=hits(),ok=h>=o.tn,can=!ok&&!out.rerolled&&kit.cards>0,des=!ok&&!can&&o.desperate&&o.desperate();
        box.innerHTML=head+`<div class="dice rolled">${dice.map((d,i)=>dieHTML(d,i,can||des?sel.has(i):undefined)).join('')}</div>${autos}
          <p class="verdict ${ok?'ok':'bad'}" role="status">${h} hit${s(h)}. ${ok?'Passed.':'Failed.'}</p>
          ${can||des?'<p class="muted">Tap the dice you want to reroll.</p>':''}
          <div class="acts">${can?`<button type="button" class="primary" data-re ${sel.size?'':'disabled'}>Discard a Tactics card and reroll (${kit.cards} left)</button>`:''}
          ${des?`<button type="button" data-des ${sel.size?'':'disabled'}>${ic('investigate')}Desperate Measures: add to the Escalation Track and reroll</button>`:''}
          <button type="button" class="${ok?'primary':''}" data-ok>${ok?'Continue':'Accept the result'}</button></div>`;
      }
    }
    const reroll=()=>{sel.forEach(i=>dice[i].v=pick(FACES[dice[i].c]));sel=new Set(blanks());draw();};
    const blanks=()=>dice.map((d,i)=>d.v===0?i:-1).filter(i=>i>=0);
    box.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b||b.disabled)return;
      if(b.dataset.focus){kit.focus.splice(kit.focus.indexOf(b.dataset.focus),1);const c=b.dataset.focus===o.skill?'red':'white';pool[c]++;if(c==='red')out.boosted=true;o.changed&&o.changed();draw();}
      else if(b.dataset.mic){carded=true;kit.cards--;if(pool.red<LIMIT.red)pool.red++;if(b.dataset.mic==='1'){kit.focus.splice(kit.focus.indexOf('attack'),1);plus=2;}o.changed&&o.changed();draw();}
      else if('roll' in b.dataset){dice=[];for(const c of ['white','red'])for(let i=0;i<pool[c];i++)dice.push({c,v:pick(FACES[c])});sel=new Set(blanks());draw();}
      else if('skip' in b.dataset)finish({pass:false,skipped:true,hits:0});
      else if(b.dataset.die!==undefined){const i=+b.dataset.die;sel.has(i)?sel.delete(i):sel.add(i);draw();const n=box.querySelector(`[data-die="${i}"]`);if(n)n.focus();return;}
      else if('re' in b.dataset){kit.cards--;out.rerolled=true;o.changed&&o.changed();reroll();}
      else if('des' in b.dataset){o.onDesperate();reroll();}
      else if('ok' in b.dataset)return finish({pass:hits()>=o.tn,hits:hits()});
      const f=box.querySelector('.primary:not(:disabled)')||box.querySelector('[data-ok]');if(f)f.focus({preventScroll:true});
    });
    draw();
    const r=box.getBoundingClientRect();if(r.bottom>innerHeight||r.top<90)box.scrollIntoView({block:'nearest'});
    const f=box.querySelector('[data-roll]');if(f)f.focus({preventScroll:true});
  });
};

/* ---------- Enemies, from the printed cards ---------- */
// Health that reads "Threat Level" on the card uses level I, for one Operative.
const FOES={
  'vormacht-grunts':{name:'Vormacht Grunts',one:'Grunt',init:1,n:3,per:2,move:2,def:4,hp:1,att:[{name:'Blaster',tn:3,min:0,max:2,dmg:1,noise:0}]},
  'dominator':{name:'Dominator',one:'Dominator',init:4,n:1,per:3,move:2,def:5,hp:1,att:[{name:'Neural Flayer',tn:5,min:0,max:2,dmg:1,noise:1,stun:true}]},
  'headhunter':{name:'Headhunter',one:'Headhunter',init:5,n:1,per:6,move:2,def:6,hp:5,att:[{name:'Reaper Rifle',tn:7,min:1,max:4,dmg:2,noise:2,cripple:true}]},
};
const BLIP={basic:'Basic Blip',patrol:'Patrol Blip','elite-patrol':'Elite Patrol Blip'};
const DIR={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]},OPP={N:'S',S:'N',E:'W',W:'E'};
const key=(x,y)=>x+','+y,same=(a,b)=>a.x===b.x&&a.y===b.y;
const gap=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);

/* ---------- Map: zones, walls, doors, sight ---------- */
function makeMap(sc){
  const cell=new Map(),edges=new Map();
  sc.tiles.forEach(([id,x,y],n)=>{
    const t=EUS.TILES.find(k=>k.id===id);
    t.cells.forEach(([cx,cy])=>cell.set(key(x+cx,y+cy),{x:x+cx,y:y+cy,n,id,
      open:new Set(t.open.filter(o=>o[0]===cx&&o[1]===cy).map(o=>o[2])),walls:new Set(t.walls.filter(o=>o[0]===cx&&o[1]===cy).map(o=>o[2]))}));
  });
  const doors=new Map();
  const ek=(x,y,d)=>d==='N'?key(x,y)+'N':d==='W'?key(x,y)+'W':d==='S'?key(x,y+1)+'N':key(x+1,y)+'W';
  (sc.doors||[]).forEach(([x,y,d])=>doors.set(ek(x,y,d),{x,y,d,open:false}));
  for(const c of cell.values())for(const d in DIR){
    const o=cell.get(key(c.x+DIR[d][0],c.y+DIR[d][1])),k=ek(c.x,c.y,d);
    if(!o)edges.set(k,'wall');
    else if(doors.has(k))edges.set(k,'door');
    else if(o.n===c.n)edges.set(k,c.walls.has(d)||o.walls.has(OPP[d])?'wall':'free');
    else edges.set(k,c.open.has(d)&&o.open.has(OPP[d])?'free':'wall');
  }
  const edge=(x,y,d)=>edges.get(ek(x,y,d)),door=(x,y,d)=>doors.get(ek(x,y,d));
  const segs=[];
  for(const [k,v] of edges)if(v!=='free'){
    const m=k.match(/^(-?\d+),(-?\d+)([NW])$/),x=+m[1],y=+m[2];
    segs.push(m[3]==='N'?[x,y,x+1,y]:[x,y,x,y+1]);
  }
  const side=(ax,ay,bx,by,cx,cy)=>Math.sign((bx-ax)*(cy-ay)-(by-ay)*(cx-ax));
  // Touching an end counts: a line may not clip the corner of a wall.
  const cross=(a,b,g)=>side(a.x+.5,a.y+.5,b.x+.5,b.y+.5,g[0],g[1])*side(a.x+.5,a.y+.5,b.x+.5,b.y+.5,g[2],g[3])<=0
    &&side(g[0],g[1],g[2],g[3],a.x+.5,a.y+.5)*side(g[0],g[1],g[2],g[3],b.x+.5,b.y+.5)<=0;
  // Returns false, or {doors:n}. One open doorway at most, and only straight through it.
  function los(a,b){
    if(same(a,b))return{doors:0};
    if(a.x!==b.x&&a.y!==b.y)return segs.some(g=>cross(a,b,g))?false:{doors:0};
    const d=a.x<b.x?'E':a.x>b.x?'W':a.y<b.y?'S':'N';let x=a.x,y=a.y,n=0;
    while(x!==b.x||y!==b.y){
      const e=edge(x,y,d);
      if(e==='wall'||e===undefined)return false;
      if(e==='door'){if(!door(x,y,d).open||++n>1)return false;}
      x+=DIR[d][0];y+=DIR[d][1];
    }
    return{doors:n};
  }
  // Shortest path. `stop` ends the search at a zone, `maxShut` limits closed doors on the way.
  function paths(from,max,maxShut,stop){
    const seen=new Map([[key(from.x,from.y)+'/0',{x:from.x,y:from.y,path:[],shut:0}]]),q=[...seen.values()],best=new Map();
    while(q.length){
      const c=q.shift(),k=key(c.x,c.y);
      if(!best.has(k))best.set(k,c);
      if(c.path.length>=max||(c.path.length&&stop&&stop(c)))continue;
      for(const d in DIR){
        const e=edge(c.x,c.y,d);if(!e||e==='wall')continue;
        const shut=c.shut+(e==='door'&&!door(c.x,c.y,d).open?1:0);if(shut>maxShut)continue;
        const n={x:c.x+DIR[d][0],y:c.y+DIR[d][1],path:c.path.concat(d),shut},nk=key(n.x,n.y)+'/'+Math.min(shut,1);
        if(!seen.has(nk)){seen.set(nk,n);q.push(n);}
      }
    }
    return best;
  }
  return{cell,doors,edge,door,los,paths};
}

/* ---------- The board ---------- */
EUS.Sim=function(root,sc){
  const map=makeMap(sc),quick=()=>EUS.learnFast||matchMedia('(prefers-reduced-motion:reduce)').matches;
  const wait=ms=>new Promise(r=>setTimeout(r,quick()?0:ms));
  const S={round:1,phase:'Operative Phase',alarm:false,track:0,pool:[],inv:[],dropped:[],flags:{},over:null,busy:false,mode:sc.mode||'move',
    op:{x:sc.op[0],y:sc.op[1],move:3,order:3,xmove:0,xorder:0,dmove:0,dorder:0,cover:false,watch:false,stun:false,cripple:false,has:false},
    kit:{focus:(sc.focus||[]).slice(),cards:sc.cards||0},
    units:(sc.units||[]).map(([blip,x,y,spawn])=>({blip,x,y,spawn,n:0,type:null,aware:false,surprise:false,seen:false,hurt:0})),
    tokens:(sc.tokens||[]).map(([t,x,y])=>({t,x,y})),lines:[]};
  const op=S.op,can=a=>(sc.actions||[]).includes(a);
  let gone=false,reveal=null;
  root.innerHTML=`<div class="sim"><div class="simtop"><span class="phase"></span><span class="simtrack"></span></div>
    <div class="lboard" style="aspect-ratio:${sc.w}/${sc.h}">${sc.tiles.map(([id,x,y])=>{const t=EUS.TILES.find(k=>k.id===id);return `<img class="ltile" src="${t.img}" alt="" style="${at(x,y,t.w,t.h)}">`;}).join('')}
    <div class="zones">${[...map.cell.values()].map(c=>`<button type="button" class="zone" data-z="${key(c.x,c.y)}" style="${at(c.x,c.y,1,1)}"></button>`).join('')}</div><div class="pieces"></div></div>
    <div class="say" aria-live="polite"></div><div class="panel"></div><div class="hud"></div><div class="acts main"></div></div>`;
  const q=c=>root.querySelector(c),panel=q('.panel');
  function at(x,y,w,h){return `left:${x/sc.w*100}%;top:${y/sc.h*100}%;width:${w/sc.w*100}%;height:${h/sc.h*100}%`;}
  const say=(t,bad)=>{S.lines.unshift({t,bad});S.lines.length=Math.min(S.lines.length,4);};
  const nameOf=u=>u.type?FOES[u.type].name:BLIP[u.blip]||'Blip';
  const here=z=>S.units.filter(u=>same(u,z));
  const engaged=()=>S.units.filter(u=>u.aware&&u.type&&same(u,op));
  const need=()=>1+engaged().length;
  const done=()=>S.over||gone;

  function targets(){return S.units.filter(u=>{const l=map.los(op,u),d=gap(op,u);return u.type&&l&&d>=1&&d<=3;});}
  function zonesFor(mode){
    const out=new Map();
    if(S.busy||done())return out;
    if(mode==='move'&&op.move>=need())map.paths(op,op.cripple?1:2,1,z=>S.units.some(u=>u.aware&&u.type&&same(u,z))).forEach((p,k)=>{if(p.path.length)out.set(k,p);});
    if(mode==='careful'&&op.move>0){if(!engaged().length)map.paths(op,op.cripple?0:1,1).forEach((p,k)=>out.set(k,p));else out.set(key(op.x,op.y),{path:[]});}
    if(mode==='attack'&&op.order>0)targets().forEach(u=>out.set(key(u.x,u.y),u));
    return out;
  }

  function draw(){
    if(gone)return;
    q('.phase').innerHTML=sc.enemy?`Round ${S.round}: <b>${S.phase}</b>`:`<b>${esc(sc.label||'Training map')}</b>`;
    q('.simtrack').innerHTML=sc.enemy?(S.alarm?`${ic('alarm')}<b class="red">Alarm</b>`:`${ic('investigate')}Escalation ${S.track}/10`):'';
    const zs=zonesFor(S.mode),sight=S.mode==='look'||sc.sight;
    root.querySelectorAll('.zone').forEach(b=>{
      const [x,y]=b.dataset.z.split(',').map(Number),z={x,y},on=zs.has(b.dataset.z)||!!sc.inspect;
      b.className='zone'+(on&&!sc.inspect?' on '+S.mode:'')+(sight&&map.los(op,z)?' seen':'')+(reveal&&reveal(z)?' heard':'');
      b.disabled=!on;
      const inZone=[...(same(op,z)&&!sc.noOp?['Billy']:[]),...here(z).map(u=>nameOf(u)+(u.aware?', aware':'')),...S.tokens.filter(t=>same(t,z)).map(t=>EUS.TOKENS.find(k=>k.id===t.t).name),...(S.inv.some(t=>same(t,z))?['Investigate token']:[])];
      b.setAttribute('aria-label',`Zone ${String.fromCharCode(65+x)}${y+1}${inZone.length?': '+inZone.join(', '):''}`);
    });
    let h='';
    for(const t of S.tokens){const k=EUS.TOKENS.find(z=>z.id===t.t),wide=k.w>.5;h+=`<img class="tok" src="${k.img}" alt="" style="${at(t.x+(wide?.14:.55),t.y+(wide?.3:.55),wide?.72:.36,wide?.363:.36)}">`;}
    for(const d of map.doors.values()){
      const v=d.d==='E'||d.d==='W',cx=d.x+(d.d==='E'?1:d.d==='W'?0:.5),cy=d.y+(d.d==='S'?1:d.d==='N'?0:.5);
      h+=`<span class="ldoor${v?' v':''}${d.open?' open':''}" style="${at(cx-.19,cy-.19,.38,.38)}"><img src="assets/tokens/door.webp" alt=""></span>`;
    }
    for(const t of S.inv)h+=`<img class="tok" src="assets/tokens/investigate.webp" alt="" style="${at(t.x+.36,t.y+.36,.28,.28)}">`;
    for(const t of S.dropped)h+=`<img class="tok" src="assets/icons/surprise.webp" alt="" style="${at(t.x+.36,t.y+.36,.28,.28)}">`;
    const slot={};
    for(const u of S.units){
      const k=key(u.x,u.y),i=slot[k]=(slot[k]||0)+1,px=u.x+(i%2?.5:.04),py=u.y+(i<3?.05:.3);
      h+=u.type?`<span class="pawn foe${u.aware?' aware':''}" style="${at(px,py,.46,.46)}"><img src="assets/learn/face-${u.type}.webp" alt="">${u.n>1?`<b>${u.n}</b>`:''}${u.surprise?`<img class="mark" src="assets/icons/surprise.webp" alt="">`:u.blip?`<img class="mark" src="assets/tokens/${u.blip}.webp" alt="">`:''}</span>`
        :`<span class="pawn blip${u.aware?' aware':''}" style="${at(px,py,.44,.44)}"><img src="assets/tokens/${u.blip}.webp" alt=""></span>`;
    }
    if(!sc.noOp)h+=`<span class="pawn op${op.cover?' cover':''}" style="${at(op.x+.04,op.y+.5,.46,.46)}"><img src="assets/learn/face-billy.webp" alt="">${op.cover?`<img class="mark" src="assets/icons/defense.webp" alt="">`:''}</span>`;
    q('.pieces').innerHTML=h;
    q('.say').innerHTML=S.lines.map((l,i)=>`<p class="${i?'old':''}${l.bad?' bad':''}">${EUS.inline(l.t)}</p>`).join('');
    if(!sc.inspect)q('.hud').innerHTML=hud();
    const A=q('.acts.main');
    if(S.busy||S.over||sc.inspect){A.innerHTML='';}
    else{
      const btn=(a,icon,label,ok,on)=>`<button type="button" data-do="${a}" ${ok?'':'disabled'} class="${on?'on':''}" ${on!==undefined?`aria-pressed="${!!on}"`:''}>${icon?ic(icon):''}${label}</button>`;
      const n=need(),b=[];
      if(can('move'))b.push(btn('move','token-move',n>1?`Move (${n} tokens to disengage)`:`Move up to ${op.cripple?1:2}`,op.move>=n,S.mode==='move'));
      if(can('careful'))b.push(btn('careful','token-move','Careful Move',op.move>0,S.mode==='careful'));
      if(can('look'))b.push(btn('look','perception','Show what Billy sees',true,S.mode==='look'));
      if(can('attack'))b.push(btn('attack','token-order','Attack',op.order>0&&targets().length,S.mode==='attack'));
      if(can('watch'))b.push(btn('watch','token-order','Overwatch',op.order>0&&!op.watch&&!S.units.some(u=>u.aware&&map.los(op,u))));
      if(can('plan'))b.push(btn('plan','token-order','Plan: card into Attack Focus',op.order>0&&S.kit.cards>0&&S.kit.focus.length<3));
      if(can('pickup')&&S.tokens.some(t=>t.t==='objective-unknown'&&same(t,op)))b.push(btn('pickup','token-order','Pick up the case',op.order>0));
      if(can('leave')&&S.tokens.some(t=>t.t==='extraction'&&same(t,op)))b.push(btn('leave','free',op.has?'Leave the map':'Leave (needs the case)',op.has&&!here(op).length));
      (sc.extra||[]).forEach((x,i)=>b.push(btn('x'+i,x.icon,x.label,x.ok?x.ok(api):true)));
      if(can('recover'))b.push(btn('recover','recover','Recover tokens',op.xmove+op.xorder>0));
      if(can('end'))b.push(btn('end','','End Operative Phase',true));
      A.innerHTML=b.join('');
      const e=A.querySelector('[data-do=end]');if(e)e.classList.add('primary');
    }
    sc.onChange&&sc.onChange(api);
  }
  function hud(){
    const tok=(k,n,c)=>[...Array(n)].map(()=>`<span class="at ${c}"><img src="assets/icons/token-${k}.webp" alt=""></span>`).join('');
    const row=`${tok('move',op.move,'')}${tok('order',op.order,'')}${tok('move',op.xmove,'x')}${tok('order',op.xorder,'x')}${tok('move',op.dmove,'d')}${tok('order',op.dorder,'d')}`;
    return `<div class="hrow" role="img" aria-label="${op.move} Movement and ${op.order} Order tokens available, ${op.xmove+op.xorder} exhausted, ${op.dmove+op.dorder} damaged">${row}</div>
    <div class="hrow">${S.kit.focus.map(f=>`<img class="foc" src="assets/icons/focus-${f}.webp" alt="${SKILL[f]||'Movement'} Focus">`).join('')}${sc.cards?`<span class="pill">${S.kit.cards} Tactics card${s(S.kit.cards)}</span>`:''}${op.cover?'<span class="pill">In cover</span>':''}${op.watch?'<span class="pill">Overwatch</span>':''}${op.stun?'<span class="pill bad">Stunned</span>':''}${op.cripple?'<span class="pill bad">Crippled</span>':''}${op.has?'<span class="pill">Case</span>':''}</div>`;
  }
  // A question with buttons. Resolves to the index picked.
  function ask(text,opts,extra){
    return new Promise(r=>{
      panel.innerHTML=`<div class="check ask">${extra||''}<p>${EUS.inline(text)}</p><div class="acts">${opts.map((o,i)=>`<button type="button" data-i="${i}" class="${i?'':'primary'}">${esc(o)}</button>`).join('')}</div></div>`;
      const b=panel.firstChild;b.addEventListener('click',e=>{const k=e.target.closest('[data-i]');if(k){panel.innerHTML='';r(+k.dataset.i);}});
      b.scrollIntoView({block:'nearest'});b.querySelector('.primary').focus({preventScroll:true});
    });
  }
  const step=(title,text)=>{draw();return ask(`**${title}.** ${text}`,['Next']);};
  const check=o=>{draw();return EUS.Check(panel,Object.assign({kit:S.kit,changed:draw,desperate:()=>sc.enemy&&!S.alarm,onDesperate:()=>{say('Desperate Measures put an Investigate token on the Escalation Track.',true);addTrack();draw();}},o));};

  /* ----- alert, blips, escalation ----- */
  function addTrack(){
    if(S.alarm)return;
    S.track++;
    if(S.track===6||S.track===8){S.pool.push('patrol');say(`Escalation space ${S.track}: a Patrol joins the Deploy Pool.`,true);}
    else if(S.track===9){S.pool.push('elite-patrol');say('Escalation space 9: an Elite Patrol joins the Deploy Pool.',true);}
    else if(S.track===7)say('Escalation space 7 gives Overwatch tokens to zones with Basic Blips. Training skips that one.');
    else if(S.track>=10){say('Escalation space 10: the alarm is triggered.',true);alarm();}
  }
  function dropBlip(u){if(u.blip==='patrol'||u.blip==='elite-patrol')S.pool.push(u.blip);u.blip=null;}
  function spawn(u){
    u.type=u.blip==='elite-patrol'?'headhunter':u.spawn||pick(['vormacht-grunts','dominator']);u.n=FOES[u.type].n;
    say(`The ${BLIP[u.blip]} spawns: **${FOES[u.type].name}**${u.n>1?', '+u.n+' figures':''}.`);
    if(u.aware)dropBlip(u);
    sc.onSpawn&&sc.onSpawn(u.type);
  }
  function aware(u,why){
    if(u.aware)return;
    u.aware=true;if(!S.alarm)u.surprise=true;
    say(`${nameOf(u)} ${u.n>1?'are':'is'} now **aware**${why?': '+why:''}.`,true);
    if(u.type)dropBlip(u);
    S.flags.spotted=true;
  }
  // Anyone who can see an aware Enemy becomes aware too.
  function chain(){
    for(let again=true;again;){
      again=false;
      for(const u of S.units)if(!u.aware&&S.units.some(v=>v.aware&&map.los(u,v))){aware(u,'they can see an aware Enemy');again=true;}
    }
  }
  function alarm(){
    if(S.alarm)return;
    S.alarm=true;S.inv=[];S.dropped=[];
    for(const u of S.units){u.surprise=false;if(u.blip==='basic')u.blip='patrol';u.aware=true;if(u.type&&u.blip)dropBlip(u);}
  }
  function investigate(z){if(S.alarm)return;if(S.inv.some(t=>same(t,z)))addTrack();else S.inv.push({x:z.x,y:z.y});}
  function collect(){for(const t of S.inv.slice())if(!S.alarm&&here(t).length){S.inv.splice(S.inv.indexOf(t),1);say('An Enemy reached an Investigate token. It goes on the Escalation Track.',true);addTrack();}}
  function noise(z,v,who){
    if(!v)return[];
    if(S.alarm)return[];
    const hear=S.units.filter(u=>!u.aware&&gap(u,z)<=v);
    if(!hear.length){say(`Noise ${v}: no unaware Enemy within ${v} zone${s(v)}. Nothing happens.`);return hear;}
    hear.forEach(u=>{if(u.blip==='basic')u.blip='patrol';});
    say(`Noise ${v}: heard. An Investigate token goes where ${who||'the noise was made'} and Basic Blips in range flip to Patrols.`,true);
    investigate(z);collect();return hear;
  }
  // Spawns what comes into view, then one Stealth check against the sharpest unaware Enemy that can see Billy.
  async function sight(o){
    o=o||{};
    const fresh=[];
    for(const u of S.units){
      const l=!!map.los(u,op);
      if(l&&!u.type)spawn(u);
      if(l&&!u.aware&&(!u.seen||(o.closer&&o.closer(u))))fresh.push(u);
      u.seen=l;
    }
    chain();
    const watch=S.units.filter(u=>!u.aware&&map.los(u,op));
    if(fresh.some(u=>!u.aware)){
      const val=u=>FOES[u.type].per+(same(u,op)?2:0),top=watch.reduce((a,u)=>val(u)>val(a)?u:a);
      const r=await check({skill:'stealth',tn:val(top),white:4,red:o.careful?1:0,title:`Stealth: stay hidden from the ${nameOf(top)}`,
        why:`Perception ${FOES[top.type].per}${same(top,op)?', +2 because you share a zone':''}.${o.careful?' Your Careful Move adds a red die.':''}`,skip:'Let them see me'});
      if(r.pass){S.flags.hid=(S.flags.hid||0)+1;if(o.careful)S.flags.hidCareful=true;if(same(top,op))S.flags.hidClose=true;say('Still hidden.');}
      else{watch.forEach(u=>aware(u));chain();}
    }
    draw();
  }

  /* ----- Operative ----- */
  function pay(k,n){n=n||1;op[k]-=n;op['x'+k]+=n;}
  function lose(k){if(op.watch){op.watch=false;say('Billy loses Overwatch.');}}
  async function walk(p,careful){
    lose();pay('move',careful?1:need());
    for(const d of p.path){
      const e=map.door(op.x,op.y,d);
      if(e&&!e.open){e.open=true;S.flags.door=true;say('Opening a door is free, once per move.');draw();await sight({careful});}
      op.x+=DIR[d][0];op.y+=DIR[d][1];op.cover=false;draw();await wait(180);
      await sight({careful,closer:u=>same(u,op)});
      if(done())return;
      if(engaged().length&&p.path.length>1){say('You share a zone with an aware Enemy, so you are **engaged** and the move ends.',true);break;}
    }
    if(p.path.length)S.flags.moved=Math.max(S.flags.moved||0,p.path.length);
    if(careful){op.cover=true;S.flags.cover=true;say('Billy takes **cover**: 2 automatic hits on Defense checks until he leaves this zone.');}
  }
  async function shoot(u,free){
    if(!free){lose();pay('order');}
    const f=FOES[u.type],l=map.los(op,u),cov=l.doors?2:0;
    const r=await check({skill:'attack',tn:f.def+cov,white:5,card:true,plusUseful:f.hp-u.hurt>1,title:`Attack the ${f.one}`,
      why:`Defense ${f.def}${cov?', +2 cover because you shoot through a doorway':''}. Billy rolls 4 dice, and his rifle adds 1.`});
    // The shot gives Billy away before the damage lands.
    S.units.filter(v=>!v.aware&&(v===u||map.los(v,op))).forEach(v=>aware(v,v===u?'they were attacked':'they saw the attack'));chain();
    if(r.pass){
      S.flags.hit=true;const dmg=1+r.plus;u.hurt+=dmg;
      if(u.hurt>=f.hp){u.hurt=0;u.n--;say(`Hit. One ${f.one} is killed.`);
        if(!u.n){S.units.splice(S.units.indexOf(u),1);S.flags.wiped=(S.flags.wiped||0)+1;if(u.surprise)S.dropped.push({x:u.x,y:u.y});say('The whole unit is down. In a full game you now draw a Valor token.');}
      }else say(`Hit for ${dmg}. ${f.one} has ${f.hp-u.hurt} health left.`);
    }else say('The shot misses.');
    if(u.type==='dominator'&&u.n&&!done()){if(op.order){pay('order');say('Your Weakness is an Insult: the Dominator survived, so Billy exhausts an Order token.',true);}}
    // Unwise to Draw My Attention: a Headhunter who survives shoots back at once.
    if(u.type==='headhunter'&&u.n&&!done()){say('Unwise to Draw My Attention: the Headhunter survived, so it shoots back.',true);await enemyFire(u);}
    S.flags.shots=(S.flags.shots||0)+1;
  }
  async function hurt(n){
    for(let i=0;i<n&&!done();i++){
      const a=[];if(op.move)a.push(['move','Flip a Movement token']);if(op.order)a.push(['order','Flip an Order token']);
      let from='';
      if(!a.length){from='x';if(op.xmove)a.push(['xmove','Flip a Movement token']);if(op.xorder)a.push(['xorder','Flip an Order token']);}
      if(!a.length)break;
      let k=0;if(a.length>1){draw();k=await ask(`Damage ${i+1} of ${n}. Which Action token do you flip?${from?' None are available, so it comes from the Exhausted box.':''}`,a.map(x=>x[1]));}
      op[a[k][0]]--;op['d'+a[k][0].replace('x','')]++;
      if(op.dmove+op.dorder>=6){S.over='down';say('All six Action tokens are damaged. Billy is **downed**.',true);}
    }
    draw();
  }

  /* ----- Enemy Phase ----- */
  const inRange=(u,a)=>{const l=map.los(u,op),d=gap(u,op);return l&&d>=a.min&&d<=a.max?l:null;};
  const ready=u=>u.type&&FOES[u.type].att.some(a=>inRange(u,a));
  async function watchFire(u){
    while(op.watch&&S.units.includes(u)&&u.type&&targets().includes(u)){
      draw();
      if(await ask(`The ${nameOf(u)} ${u.n>1?'are':'is'} in Billy's sights. Use Overwatch for a free attack?`,['Fire','Hold']))return;
      op.watch=false;await shoot(u,true);
    }
  }
  // A zone holds 2 Enemy units. One that ends its move in a full zone goes back to the last zone with room.
  async function enemyMove(u){
    u.room={x:u.x,y:u.y};
    await enemyWalk(u);
    if(S.units.includes(u)&&here(u).length>2){Object.assign(u,u.room);say('A zone holds 2 Enemy units at most, so the extra one is shoved into the next zone.');draw();}
  }
  async function enemyWalk(u){
    let moved=0;const max=()=>u.type?FOES[u.type].move:2,insert=S.tokens.find(t=>t.t==='insertion');
    while(moved<max()&&!done()&&S.units.includes(u)){
      if(u.aware&&ready(u))return;
      const all=map.paths(u,99,99);
      const far=z=>{const p=all.get(key(z.x,z.y));return p?p.path.length:999;};
      const goal=u.aware?op:S.inv.slice().sort((a,b)=>far(a)-far(b))[0]||insert;
      if(!goal||same(goal,u))return;
      const d=all.get(key(goal.x,goal.y)).path[0],door=map.door(u.x,u.y,d),shut=door&&!door.open;
      if(here(u).length<3)u.room={x:u.x,y:u.y};
      if(shut)door.open=true;
      const saw=!!map.los(u,op);
      u.x+=DIR[d][0];u.y+=DIR[d][1];moved++;
      if(shut&&!saw&&!map.los(u,op)){door.open=false;}
      draw();await wait(380);
      await sight({closer:v=>v===u&&same(v,op)});
      collect();draw();
      await watchFire(u);
    }
  }
  async function enemyFire(u){
    const f=FOES[u.type];
    for(const a of f.att){
      const l=inRange(u,a);if(!l||done()||!S.units.includes(u))continue;
      const cov=op.cover||l.doors>0,tn=a.tn+u.n-1,dmg=a.dmg+u.n-1;
      const r=await check({skill:'defense',tn,white:1,auto:cov?2:0,autoWhy:'cover',title:`Defense: ${f.name} attack${u.n>1?'':'s'}`,
        why:`${a.name}, attack ${a.tn}${u.n>1?`, +${u.n-1} because ${u.n} figures fire together`:''}. A hit deals ${dmg} damage.`});
      S.flags.defended=(S.flags.defended||0)+1;
      if(r.pass)say(`The ${a.name} misses.`);
      else{say(`The ${a.name} hits for ${dmg}.`,true);await hurt(dmg);if(a.stun&&!done()&&!op.stun){op.stun=true;if(op.move)pay('move');else if(op.order)pay('order');say('Billy is **stunned**: he exhausts an Action token and recovers 1 fewer next time.',true);}}
      if(!r.pass&&a.cripple&&!done()&&!op.cripple){op.cripple=true;say('Billy is **crippled**: he moves 1 less zone and recovers 1 fewer token.',true);}
      noise(u,a.noise,'the shot was fired');
    }
  }
  async function end(){
    S.busy=true;S.flags.ended=true;S.phase='Enemy Phase';S.lines=[];
    if(!S.alarm){
      const hot=S.units.filter(u=>u.aware);
      if(hot.length){await step('Alarm Check step',`${hot.map(nameOf).join(' and ')} ${hot.length>1||hot[0].n>1?'are':'is'} still aware. **The alarm is triggered.** Every Enemy is now aware and hunts Billy.`);alarm();S.flags.alarm=true;say('The alarm is on for the rest of the mission.',true);}
      else{
        const n=S.dropped.length;
        await step('Alarm Check step',`No aware Enemies, so no alarm.${n?' The Surprise token left by the unit you killed flips to Investigate.':''}`);
        S.flags.quiet=(S.flags.quiet||0)+1;
        S.dropped.splice(0).forEach(investigate);collect();
      }
    }
    if(!done()){
      const go=S.units.filter(u=>u.aware||u.blip==='patrol'||u.blip==='elite-patrol');
      await step('Enemy Movement step',go.length?(S.alarm?'Everyone heads for Billy.':S.inv.length?'Patrols head for the nearest Investigate token.':'Patrols with nothing to investigate head for the Insertion Point.'):'Nothing moves. Basic Blips stay where they are.');
      for(const u of go)if(S.units.includes(u)&&!done())await enemyMove(u);
    }
    if(!done()){
      const act=S.units.filter(u=>u.aware&&u.type).sort((a,b)=>FOES[b.type].init-FOES[a.type].init);
      await step('Enemy Activation step',act.length?'Aware Enemies attack, highest initiative first.':'Only aware Enemies attack, and there are none.');
      for(const u of act)if(S.units.includes(u)&&!done())await enemyFire(u);
    }
    if(!done()&&sc.deploy){
      S.phase='Escalation Phase';
      if(S.alarm)S.pool.unshift('elite-patrol');
      const now=S.pool.splice(0).sort((a,b)=>(b==='elite-patrol')-(a==='elite-patrol'));
      await step('Escalation Phase',`${S.alarm?'The alarm is on, so an Elite Patrol joins the Deploy Pool. ':''}${now.length?`${now.length} Blip${s(now.length)} in the Deploy Pool ${now.length>1?'arrive':'arrives'} at the Deploy Point.`:'The Deploy Pool is empty, so nobody arrives.'}`);
      for(const b of now){
        const z={x:sc.deploy[0],y:sc.deploy[1]};
        if(here(z).length>=2){S.pool.push(b);say('The Deploy Point is full. That Blip waits for the next round.');continue;}
        S.units.push({blip:b,x:z.x,y:z.y,n:0,type:null,aware:S.alarm,surprise:false,seen:false,hurt:0});
      }
      await sight();collect();
    }
    if(!done()){
      S.round++;S.phase='Refresh Phase';
      const n=3-(op.stun?1:0)-(op.cripple?1:0);
      await step('Refresh Phase',`Billy recovers up to ${n} Action tokens${sc.cards?' and draws back up to 5 cards':''}. In a full game the On-Point player also resolves a Threat card.`);
      await recover(n);op.stun=false;if(sc.cards)S.kit.cards=Math.max(S.kit.cards,5);
      S.phase='Operative Phase';S.flags.rounds=S.round;
      say(`Round ${S.round}. Your turn.`);
    }
    S.busy=false;S.mode=sc.mode||'move';
  }
  async function recover(n){
    const m=op.xmove,o=op.xorder;
    if(m+o<=n){op.move+=m;op.order+=o;op.xmove=op.xorder=0;return;}
    const ways=[];for(let i=Math.min(m,n);i>=0;i--)if(n-i<=o)ways.push([i,n-i]);
    let k=0;if(ways.length>1){draw();k=await ask(`Recover ${n} tokens. Which ones?`,ways.map(([a,b])=>[a?`${a} Movement`:'',b?`${b} Order`:''].filter(Boolean).join(' + ')));}
    const [a,b]=ways[k];op.move+=a;op.xmove-=a;op.order+=b;op.xorder-=b;
  }

  async function act(fn){if(S.busy||done())return;S.busy=true;draw();await fn();S.busy=false;if(S.mode==='attack'&&!targets().length)S.mode='move';draw();if(S.over&&!gone)sc.onOver&&sc.onOver(S.over,api);}
  root.addEventListener('click',async e=>{
    if(gone)return;
    const z=e.target.closest('.zone');
    if(z&&!z.disabled){
      const [x,y]=z.dataset.z.split(',').map(Number);
      if(sc.inspect)return sc.inspect({x,y},api);
      const hit=zonesFor(S.mode).get(z.dataset.z);if(!hit)return;
      if(S.mode==='attack'){
        const t=targets().filter(u=>same(u,{x,y}));
        return act(async()=>{const k=t.length>1?await ask('Two units are there. Which do you shoot?',t.map(nameOf)):0;await shoot(t[k]);});
      }
      const careful=S.mode==='careful';return act(()=>walk(hit,careful));
    }
    const b=e.target.closest('[data-do]');if(!b||b.disabled||S.busy)return;
    const a=b.dataset.do;
    if(['move','careful','attack','look'].includes(a)){S.mode=a;if(a==='look'){S.flags.look=true;say('Billy can see every yellow zone.');}if(a==='careful')say('Tap the next zone, or tap Billy\'s own zone to take cover where he stands.');draw();const n=root.querySelector(`[data-do=${a}]`);if(n)n.focus({preventScroll:true});return;}
    if(a==='end')return act(end);
    if(a==='recover')return act(()=>recover(6));
    if(a==='watch')return act(async()=>{pay('order');op.watch=op.cover=true;S.flags.watch=true;say('Billy is in **Overwatch** and in cover. Moving or using another Order ends the Overwatch.');});
    if(a==='plan')return act(async()=>{lose();pay('order');S.kit.cards--;S.kit.focus.push('attack');say('Plan: Billy discards Make it Count, whose Focus Cost is Attack, and gains an Attack Focus token.');});
    if(a==='pickup')return act(async()=>{lose();pay('order');op.has=true;S.tokens=S.tokens.filter(t=>t.t!=='objective-unknown');say('Billy has the case. Now get out.');});
    if(a==='leave')return act(async()=>{S.over='won';});
    if(a[0]==='x')return act(()=>sc.extra[+a.slice(1)].run(api));
  });
  const api={S,map,draw,say,noise,sight,end,reveal:f=>{reveal=f;draw();},gap,same,wait,destroy(){gone=true;}};
  (sc.start||[]).forEach(t=>say(t));
  S.units.forEach(u=>{if(map.los(u,op)&&!sc.inspect){spawn(u);u.seen=true;}});
  draw();
  return api;
};
Object.assign(EUS.Sim,{FOES,BLIP,odds,ic,star,FACES,makeMap});
})();
