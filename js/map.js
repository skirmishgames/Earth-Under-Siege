// Map model and drawing, shared by the editor, previews and exports.
// Units are zones (1 zone = 3 inches). Tiles sit on whole zones: x,y is the top-left
// of the rotated footprint. Tokens: x,y is the centre. r is clockwise degrees.
window.EUS=window.EUS||{};
(function(){
const TOKEN_SCALE=1.15;
const tile=id=>EUS.TILES.find(t=>t.id===id);
const token=id=>EUS.TOKENS.find(t=>t.id===id);
const cache=new Map(),waiting=new Set();
function img(src){
  let i=cache.get(src);
  if(!i){i=new Image();cache.set(src,i);i.onload=i.onerror=()=>waiting.forEach(f=>f());i.src=src;}
  return i;
}
function size(t,r){return r%180?[t.h,t.w]:[t.w,t.h];}
function cells(p){
  const t=tile(p.id);if(!t)return[];
  return t.cells.map(([cx,cy])=>{
    let c=[cx,cy];
    if(p.r===90)c=[t.h-1-cy,cx];else if(p.r===180)c=[t.w-1-cx,t.h-1-cy];else if(p.r===270)c=[cy,t.w-1-cx];
    return [p.x+c[0],p.y+c[1]];
  });
}
function itemBox(it){
  if(it.t==='label'){const w=Math.max(.3,(it.text||'').length*.11);return{x:it.x-w/2,y:it.y-.15,w,h:.3};}
  const k=token(it.t);if(!k)return{x:it.x,y:it.y,w:0,h:0};
  let w=k.w*TOKEN_SCALE,h=k.h*TOKEN_SCALE;if((it.r||0)%180)[w,h]=[h,w];
  return{x:it.x-w/2,y:it.y-h/2,w,h};
}
function bounds(map){
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  const add=(x,y,w,h)=>{x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+w);y1=Math.max(y1,y+h);};
  map.tiles.forEach(p=>cells(p).forEach(([x,y])=>add(x,y,1,1)));
  map.items.forEach(it=>{const b=itemBox(it);add(b.x,b.y,b.w,b.h);});
  if(x0>x1)return{x:0,y:0,w:6,h:6};
  return{x:x0,y:y0,w:x1-x0,h:y1-y0};
}
// ctx is already transformed so that 1 unit = 1 zone.
function draw(ctx,map){
  for(const p of map.tiles){
    const t=tile(p.id);if(!t)continue;
    const i=img(t.img),[w,h]=size(t,p.r);
    ctx.save();ctx.translate(p.x+w/2,p.y+h/2);ctx.rotate((p.r||0)*Math.PI/180);
    if(i.complete&&i.naturalWidth)ctx.drawImage(i,-t.w/2,-t.h/2,t.w,t.h);
    ctx.restore();
  }
  for(const it of map.items){
    if(it.t==='label'){
      ctx.save();ctx.font='700 0.2px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.lineWidth=.05;ctx.strokeStyle='#000';ctx.fillStyle='#fff';ctx.lineJoin='round';
      ctx.strokeText(it.text||'',it.x,it.y);ctx.fillText(it.text||'',it.x,it.y);ctx.restore();continue;
    }
    const k=token(it.t);if(!k)continue;
    const i=img(k.img),w=k.w*TOKEN_SCALE,h=k.h*TOKEN_SCALE;
    ctx.save();ctx.translate(it.x,it.y);ctx.rotate((it.r||0)*Math.PI/180);
    ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=6;
    if(i.complete&&i.naturalWidth)ctx.drawImage(i,-w/2,-h/2,w,h);
    ctx.restore();
  }
}
function ready(map){
  const srcs=[...map.tiles.map(p=>tile(p.id)),...map.items.map(i=>token(i.t))].filter(Boolean).map(t=>t.img);
  return Promise.all(srcs.map(s=>new Promise(res=>{const i=img(s);if(i.complete)return res();i.addEventListener('load',res,{once:true});i.addEventListener('error',res,{once:true});})));
}
async function toDataURL(map,pxPerZone=260,type='image/jpeg'){
  await ready(map);
  const b=bounds(map),m=.15;
  const z=Math.min(pxPerZone,4000/Math.max(b.w+2*m,b.h+2*m));
  const c=document.createElement('canvas');c.width=Math.round((b.w+2*m)*z);c.height=Math.round((b.h+2*m)*z);
  const ctx=c.getContext('2d');ctx.fillStyle='#0b0f14';ctx.fillRect(0,0,c.width,c.height);
  ctx.scale(z,z);ctx.translate(m-b.x,m-b.y);draw(ctx,map);
  return c.toDataURL(type,.9);
}
// Pieces in the box (core plus Nemesis extras). Two-sided tokens share one pool.
const POOLS=[
 ['green/yellow blips',['basic','patrol'],20],['red blips',['elite-patrol','elite-guard'],10],['Special Patrol blips',['special-patrol'],1],
 ['objective tokens',['objective-unknown','objective-x','objective-alert'],5],['Investigate tokens',['investigate'],20],
 ['doors',['door'],18],['security doors',['security-door'],4],['access point tokens',['access-open','access-closed'],4],
 ['security cameras',['camera','camera-off'],4,4],['data terminals',['data'],4,4],['explosive barrels',['explosive'],4,4],
 ['security scanners',['scanner'],2],['defense turrets',['turret'],4],['electrical boxes',['electrical'],1],['Devastator tokens',['capsule'],1],
 ['barricades',['barricade'],22],['Overwatch tokens',['overwatch'],15],['portal tokens',['portal'],8],
 ['Technician tokens',['technician'],4],['Soldier tokens',['soldier'],4,4],
 ['Insertion Points',['insertion'],5],['Extraction Points',['extraction'],2],
 ['Trucks (World Killer)',['truck'],1],['Guard Towers (World Killer)',['tower'],2],
 ['Focus tokens',['focus-attack','focus-defense','focus-science','focus-stealth','focus-move'],40],
 ['Allied armory 1',['armory-allied-1'],2],['Allied armory 2',['armory-allied-2'],2],['Xethan armory 1',['armory-xethan-1'],2],['Xethan armory 2',['armory-xethan-2'],2],
];
function supply(map){
  const n={};map.items.forEach(i=>n[i.t]=(n[i.t]||0)+1);
  const out=[];
  for(const [name,ids,core,extra] of POOLS){
    const c=ids.reduce((a,id)=>a+(n[id]||0),0);
    if(c>core+(extra||0))out.push(`Too many ${name}: ${c} on the map, ${core+(extra||0)} in the boxes.`);
    else if(c>core)out.push(`${c} ${name} need the Nemesis pieces (core has ${core}).`);
  }
  return out;
}
// Which zone edges can be crossed. Inside a tile: all but its printed walls.
// Between tiles: both sides open floor, or a door on the edge.
const DIRS={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]},ORDER='NESW';
function sides(p){
  const t=tile(p.id),open=new Set(),walls=new Set(),r=p.r||0;
  if(!t)return{open,walls};
  const place=([cx,cy,side])=>{
    let c=[cx,cy];
    if(r===90)c=[t.h-1-cy,cx];else if(r===180)c=[t.w-1-cx,t.h-1-cy];else if(r===270)c=[cy,t.w-1-cx];
    return [p.x+c[0],p.y+c[1],ORDER[(ORDER.indexOf(side)+r/90)%4]];
  };
  (t.open||[]).forEach(e=>open.add(place(e).join()));
  (t.walls||[]).forEach(e=>{const [x,y,s]=place(e),[dx,dy]=DIRS[s];walls.add(edgeKey(x,y,x+dx,y+dy));});
  return{open,walls};
}
function edgeKey(x,y,a,b){return x<a||y<b?`${x},${y}|${a},${b}`:`${a},${b}|${x},${y}`;}
function reach(map){
  const zone=new Map(),info=map.tiles.map(sides),open=new Set(),walls=new Set();
  map.tiles.forEach((p,i)=>{cells(p).forEach(c=>zone.set(c.join(),i));info[i].open.forEach(e=>open.add(e));info[i].walls.forEach(e=>walls.add(e));});
  const doors=map.items.filter(i=>i.t==='door'||i.t==='security-door');
  const door=(x,y,a,b)=>{const mx=(x+a+1)/2,my=(y+b+1)/2,along=x===a;
    return doors.some(d=>Math.abs(along?d.y-my:d.x-mx)<.25&&Math.abs(along?d.x-mx:d.y-my)<.35);};
  const start=map.items.filter(i=>i.t==='insertion').map(i=>`${Math.floor(i.x)},${Math.floor(i.y)}`).filter(k=>zone.has(k));
  const seen=new Set(start),stack=[...start];
  while(stack.length){
    const k=stack.pop(),[x,y]=k.split(',').map(Number);
    for(const s of ORDER){
      const [dx,dy]=DIRS[s],a=x+dx,b=y+dy,n=`${a},${b}`;
      if(!zone.has(n)||seen.has(n))continue;
      const same=zone.get(k)===zone.get(n);
      const pass=door(x,y,a,b)||(same?!walls.has(edgeKey(x,y,a,b)):open.has(`${x},${y},${s}`)&&open.has(`${a},${b},${ORDER[(ORDER.indexOf(s)+2)%4]}`));
      if(pass){seen.add(n);stack.push(n);}
    }
  }
  const cut=new Set();
  if(start.length)zone.forEach((i,k)=>{if(!seen.has(k))cut.add(map.tiles[i].id);});
  // Corridor floor that runs off the edge of the map. Outdoor (EX) tiles may.
  const loose=new Set();
  zone.forEach((i,k)=>{
    if(/^EX/.test(map.tiles[i].id))return;
    const [x,y]=k.split(',').map(Number);
    for(const s of ORDER){const [dx,dy]=DIRS[s];if(!zone.has(`${x+dx},${y+dy}`)&&open.has(`${x},${y},${s}`))loose.add(map.tiles[i].id);}
  });
  return{cut:[...cut],loose:[...loose]};
}
// Problems that would stop a map being built or played.
function check(map){
  const out=[],seen=new Map(),used=new Map();let overlap=false;
  for(const p of map.tiles){
    const t=tile(p.id);if(!t){out.push(`Unknown tile ${p.id}.`);continue;}
    const prev=used.get(t.piece);
    if(p.id==='SP'){/* one SP face on the back of each of J1-J7, counted below */}
    else if(prev)out.push(prev===p.id?`Tile ${p.id} is used twice. There is one copy.`:`${prev} and ${p.id} are two sides of the same physical tile.`);
    else used.set(t.piece,p.id);
    for(const c of cells(p)){const k=c.join(',');if(seen.has(k))overlap=true;seen.set(k,p.id);}
  }
  const rooms=map.tiles.filter(p=>p.id==='SP').length+new Set(map.tiles.filter(p=>/^J[1-7]$/.test(p.id)).map(p=>p.id)).size;
  if(rooms>7)out.push(`Too many small rooms: ${rooms} of J1-J7 and SP, but there are 7 (SP is the back of J1-J7).`);
  if(overlap)out.push('Some tiles overlap.');
  if(seen.size){
    const keys=[...seen.keys()],left=new Set(keys),stack=[keys[0]];left.delete(keys[0]);
    while(stack.length){const [x,y]=stack.pop().split(',').map(Number);
      for(const n of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){const k=n.join(',');if(left.has(k)){left.delete(k);stack.push(k);}}}
    if(left.size)out.push('The tiles are not all connected.');
  }else out.push('The map has no tiles yet.');
  if(map.tiles.length){
    if(!map.items.some(i=>i.t==='insertion'))out.push('No Insertion Point.');
    if(!map.items.some(i=>i.t==='extraction'))out.push('No Extraction Point.');
  }
  const r=reach(map);
  if(r.cut.length)out.push(`Cannot be reached from the Insertion Point: ${r.cut.join(', ')}. Add doors.`);
  if(r.loose.length)out.push(`Corridor runs off the map on ${r.loose.join(', ')}.`);
  const deploy={};
  map.items.forEach(i=>{if(/^deploy\d$/.test(i.t))deploy[i.t]=(deploy[i.t]||0)+1;});
  Object.entries(deploy).forEach(([k,n])=>{if(n>1)out.push(`Deploy Point ${k.slice(6)} is on the map ${n} times.`);});
  return [...new Set(out.concat(supply(map)))];
}
const sets=map=>[...new Set(map.tiles.map(p=>tile(p.id)).filter(Boolean).map(t=>t.set))];
EUS.Map={tile,token,img,size,cells,itemBox,bounds,draw,ready,toDataURL,check,reach,sets,TOKEN_SCALE,onImage:f=>{waiting.add(f);return()=>waiting.delete(f);}};
})();
