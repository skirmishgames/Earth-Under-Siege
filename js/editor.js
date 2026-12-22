// Touch and mouse map editor.
window.EUS=window.EUS||{};
(function(){
const M=EUS.Map;
const SETS={core:'Core',worldkiller:'World Killer',nemesis:'Nemesis'};
const GROUPS={points:'Points',blips:'Blips',objectives:'Objectives',terrain:'Terrain',allies:'Allies',armory:'Armory',focus:'Focus'};
const EDGE=['door','security-door'];
let owned={core:true,worldkiller:true,nemesis:true};
try{owned=Object.assign(owned,JSON.parse(localStorage.getItem('eus-sets')||'{}'));}catch(e){}

EUS.Editor=function(root,mission,onChange){
  const map=mission.map;
  root.innerHTML=`<div class="board-wrap"><canvas></canvas><div class="zoom"><button data-z="in" aria-label="Zoom in">+</button><button data-z="out" aria-label="Zoom out">&minus;</button><button data-z="fit" aria-label="Fit map to screen">&#9974;</button></div></div>
  <div class="toolbar" id="adds"><button class="primary" data-a="tiles">Add tile</button><button class="primary" data-a="tokens">Add token</button><button data-a="label">Add label</button><button data-a="undo">Undo</button></div>
  <div class="toolbar" id="selbar" hidden><button data-a="rotate">Rotate</button><button data-a="flip">Flip side</button><button data-a="copy">Copy</button><button data-a="text">Edit text</button><button class="danger" data-a="delete">Delete</button></div>
  <div class="muted" id="selname"></div>
  <div id="warn"></div><div id="sheet"></div>`;
  const wrap=EUS.$('.board-wrap',root),cv=wrap.querySelector('canvas'),ctx=cv.getContext('2d');
  let view={x:-1,y:-1,z:60},sel=null,drag=null,undo=[],raf=0,dpr=1;
  const pointers=new Map();let pinch=null;

  function redraw(){if(!raf)raf=requestAnimationFrame(paint);}
  function paint(){
    raf=0;const W=cv.clientWidth,H=cv.clientHeight;if(!W)return;
    dpr=window.devicePixelRatio||1;
    if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
    const css=getComputedStyle(document.documentElement);
    ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=css.getPropertyValue('--board');ctx.fillRect(0,0,cv.width,cv.height);
    ctx.setTransform(view.z*dpr,0,0,view.z*dpr,-view.x*view.z*dpr,-view.y*view.z*dpr);
    ctx.strokeStyle=css.getPropertyValue('--grid');ctx.lineWidth=1/view.z;ctx.beginPath();
    for(let x=Math.floor(view.x);x<view.x+W/view.z;x++){ctx.moveTo(x,view.y);ctx.lineTo(x,view.y+H/view.z);}
    for(let y=Math.floor(view.y);y<view.y+H/view.z;y++){ctx.moveTo(view.x,y);ctx.lineTo(view.x+W/view.z,y);}
    ctx.stroke();
    M.draw(ctx,map);
    if(sel){
      ctx.strokeStyle='#ffd400';ctx.lineWidth=3/view.z;
      if(sel.kind==='tile'){for(const [x,y] of M.cells(sel.o))ctx.strokeRect(x+.02,y+.02,.96,.96);}
      else{const b=M.itemBox(sel.o);ctx.strokeRect(b.x-.04,b.y-.04,b.w+.08,b.h+.08);}
    }
  }
  function fit(){
    const W=cv.clientWidth||320,H=cv.clientHeight||400,b=M.bounds(map);
    view.z=Math.max(14,Math.min(160,Math.min(W/(b.w+1),H/(b.h+1))));
    view.x=b.x+b.w/2-W/view.z/2;view.y=b.y+b.h/2-H/view.z/2;redraw();
  }
  function zoom(f,cx,cy){
    const r=cv.getBoundingClientRect();if(cx==null){cx=r.width/2;cy=r.height/2;}
    const wx=view.x+cx/view.z,wy=view.y+cy/view.z;
    view.z=Math.max(14,Math.min(220,view.z*f));view.x=wx-cx/view.z;view.y=wy-cy/view.z;redraw();
  }
  const world=e=>{const r=cv.getBoundingClientRect();return{x:view.x+(e.clientX-r.left)/view.z,y:view.y+(e.clientY-r.top)/view.z};};
  function hit(p){
    // Tokens sit on top of tiles; later entries are drawn last. Pad small targets for fingers.
    const pad=8/view.z;
    for(let i=map.items.length-1;i>=0;i--){const b=M.itemBox(map.items[i]);if(p.x>=b.x-pad&&p.x<=b.x+b.w+pad&&p.y>=b.y-pad&&p.y<=b.y+b.h+pad)return{kind:'item',o:map.items[i]};}
    for(let i=map.tiles.length-1;i>=0;i--){if(M.cells(map.tiles[i]).some(([x,y])=>p.x>=x&&p.x<x+1&&p.y>=y&&p.y<y+1))return{kind:'tile',o:map.tiles[i]};}
    return null;
  }
  const snapQ=v=>Math.round(v*4)/4;
  function snap(s){
    const o=s.o;
    if(s.kind==='tile'){o.x=Math.round(o.x);o.y=Math.round(o.y);return;}
    if(EDGE.includes(o.t)){
      // Doors sit on the nearest zone edge and turn to match it.
      const vx=Math.round(o.x),hy=Math.round(o.y);
      if(Math.abs(o.x-vx)<Math.abs(o.y-hy)){o.x=vx;o.y=Math.floor(o.y)+.5;o.r=90;}
      else{o.y=hy;o.x=Math.floor(o.x)+.5;o.r=0;}
      return;
    }
    o.x=snapQ(o.x);o.y=snapQ(o.y);
  }
  function push(){undo.push(JSON.stringify(map));if(undo.length>60)undo.shift();}
  function changed(){
    onChange();redraw();
    const w=map.tiles.length||map.items.length?M.check(map):[];
    EUS.$('#warn',root).innerHTML=w.length?`<div class="warn"><ul>${w.map(x=>`<li>${EUS.esc(x)}</li>`).join('')}</ul></div>`:'';
  }
  function select(s){
    sel=s;
    EUS.$('#selbar',root).hidden=!s;EUS.$('#adds',root).hidden=false;
    let name='';
    if(s){
      name=s.kind==='tile'?'Tile '+M.tile(s.o.id).name:s.o.t==='label'?'Label':M.token(s.o.t).name;
      root.querySelector('[data-a=flip]').hidden=s.kind!=='tile'||!otherSide(s.o.id);
      root.querySelector('[data-a=text]').hidden=!(s.kind==='item'&&s.o.t==='label');
    }
    EUS.$('#selname',root).textContent=name?'Selected: '+name:'Drag to move the map. Tap a tile or token to select it.';
    redraw();
  }
  function otherSide(id){
    // SP is printed on the back of each of J1-J7: flipping it gives the first of those not on the map.
    if(/^J[1-7]$/.test(id))return M.tile('SP');
    if(id==='SP')return EUS.TILES.find(x=>/^J[1-7]$/.test(x.id)&&!map.tiles.some(p=>p.id===x.id));
    const t=M.tile(id);return EUS.TILES.find(x=>x.piece===t.piece&&x.id!==id);
  }

  cv.addEventListener('pointerdown',e=>{
    cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===2){const [a,b]=[...pointers.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2};drag=null;return;}
    const p=world(e),h=hit(p);
    // A tile only drags once it is selected, so swiping across a full map still pans.
    const grab=h&&(h.kind==='item'||(sel&&sel.o===h.o));
    drag={sx:e.clientX,sy:e.clientY,h,grab,moved:false,vx:view.x,vy:view.y,ox:grab?h.o.x:0,oy:grab?h.o.y:0};
  });
  cv.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&pointers.size===2){
      const [a,b]=[...pointers.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2,r=cv.getBoundingClientRect();
      view.x-=(mx-pinch.mx)/view.z;view.y-=(my-pinch.my)/view.z;zoom(d/pinch.d,mx-r.left,my-r.top);pinch={d,mx,my};return;
    }
    if(!drag)return;
    const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;
    if(!drag.moved&&Math.hypot(dx,dy)<6)return;
    if(!drag.moved){drag.moved=true;if(drag.grab){push();select(drag.h);}}
    if(drag.grab){drag.h.o.x=drag.ox+dx/view.z;drag.h.o.y=drag.oy+dy/view.z;}
    else{view.x=drag.vx-dx/view.z;view.y=drag.vy-dy/view.z;}
    redraw();
  });
  const up=e=>{
    pointers.delete(e.pointerId);
    if(pinch){if(pointers.size<2)pinch=null;drag=null;return;}
    if(!drag)return;
    if(!drag.moved)select(drag.h);
    else if(drag.grab){snap(drag.h);changed();}
    drag=null;
  };
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect();zoom(e.deltaY<0?1.12:1/1.12,e.clientX-r.left,e.clientY-r.top);},{passive:false});

  const centre=()=>({x:view.x+cv.clientWidth/view.z/2,y:view.y+cv.clientHeight/view.z/2});
  function addTile(id){
    push();const t=M.tile(id),c=centre();
    let p={id,x:Math.round(c.x-t.w/2),y:Math.round(c.y-t.h/2),r:0};
    // Nudge to the nearest free spot so new tiles never land on top of others.
    const taken=new Set(map.tiles.flatMap(q=>M.cells(q).map(String)));
    const free=q=>!M.cells(q).some(x=>taken.has(String(x)));
    if(!free(p)){
      let best=null;
      for(let dx=-14;dx<=14;dx++)for(let dy=-14;dy<=14;dy++){const q={...p,x:p.x+dx,y:p.y+dy},d=dx*dx+dy*dy;if((!best||d<best.d)&&free(q))best={q,d};}
      if(best)p=best.q;
    }
    map.tiles.push(p);select({kind:'tile',o:p});changed();fit();
  }
  function addItem(it){
    push();const c=centre();it.x=c.x;it.y=c.y;it.r=it.r||0;
    const s={kind:'item',o:it};snap(s);
    // Spiral out until the new token does not cover another one.
    const clash=()=>{const a=M.itemBox(it);return map.items.some(o=>{const b=M.itemBox(o);return a.x<b.x+b.w-.02&&b.x<a.x+a.w-.02&&a.y<b.y+b.h-.02&&b.y<a.y+a.h-.02;});};
    const x0=it.x,y0=it.y;
    for(let n=1;n<80&&clash();n++){const g=Math.PI*(3-Math.sqrt(5))*n,r=.14*Math.sqrt(n);it.x=x0+r*Math.cos(g);it.y=y0+r*Math.sin(g);snap(s);}
    map.items.push(it);select(s);changed();
  }

  function sheet(kind){
    const box=EUS.$('#sheet',root);
    let tab=kind==='tiles'?'core':'points';
    const draw=()=>{
      let chips,body,extra='';
      if(kind==='tiles'){
        chips=Object.entries(SETS).filter(([k])=>owned[k]).map(([k,v])=>`<button class="chip ${tab===k?'on':''}" data-t="${k}">${v}</button>`).join('');
        if(!owned[tab])tab=Object.keys(SETS).find(k=>owned[k])||'core';
        const used=new Set(map.tiles.filter(p=>p.id!=='SP').map(p=>M.tile(p.id).piece));
        const rooms=map.tiles.filter(p=>/^(SP|J[1-7])$/.test(p.id)).length;
        if(rooms>=7)used.add('r1-7');
        body=EUS.TILES.filter(t=>t.set===tab).map(t=>`<button class="pick ${used.has(t.piece)?'used':''}" data-add="${EUS.esc(t.id)}"><img loading="lazy" src="${t.img}" alt=""><span>${EUS.esc(t.id==='SP'?'SP':t.id)} · ${t.w}&times;${t.h}</span></button>`).join('');
        extra=`<div class="row muted" style="grid-column:1/-1">I own: ${Object.entries(SETS).slice(1).map(([k,v])=>`<label><input type="checkbox" data-own="${k}" ${owned[k]?'checked':''}> ${v}</label>`).join('')}<span>Faded tiles are already on the map (or their other side is).</span></div>`;
      }else{
        chips=Object.entries(GROUPS).map(([k,v])=>`<button class="chip ${tab===k?'on':''}" data-t="${k}">${v}</button>`).join('');
        body=EUS.TOKENS.filter(t=>t.group===tab).map(t=>`<button class="pick" data-add="${t.id}"><img loading="lazy" src="${t.img}" alt=""><span>${EUS.esc(t.name)}</span></button>`).join('');
      }
      box.innerHTML=`<div class="sheet"><div class="sheet-head"><div class="chips">${chips}</div><button data-close>Done</button></div><div class="sheet-body">${extra}${body}</div></div>`;
    };
    draw();
    box.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.t){tab=b.dataset.t;draw();}
      else if(b.dataset.add){
        if(kind==='tiles'){addTile(b.dataset.add);box.innerHTML='';}
        else{addItem({t:b.dataset.add});box.innerHTML='';}
      }else if(b.hasAttribute('data-close'))box.innerHTML='';
    };
    box.onchange=e=>{const k=e.target.dataset.own;if(k){owned[k]=e.target.checked;try{localStorage.setItem('eus-sets',JSON.stringify(owned));}catch(x){}draw();}};
  }

  function act(a){
    const list=sel&&(sel.kind==='tile'?map.tiles:map.items);
    if(a==='tiles'||a==='tokens')return sheet(a);
    if(a==='label'){const t=prompt('Label text');if(t)addItem({t:'label',text:t.slice(0,40)});return;}
    if(a==='undo'){if(!undo.length)return;const prev=JSON.parse(undo.pop());map.tiles=prev.tiles;map.items=prev.items;select(null);changed();return;}
    if(!sel)return;
    if(a==='text'){const t=prompt('Label text',sel.o.text);if(t!=null){push();sel.o.text=t.slice(0,40);changed();}return;}
    push();
    if(a==='rotate'){
      if(sel.kind==='tile'){
        const o=sel.o,t=M.tile(o.id),[w,h]=M.size(t,o.r),cx=o.x+w/2,cy=o.y+h/2;
        o.r=(o.r+90)%360;const [w2,h2]=M.size(t,o.r);o.x=Math.round(cx-w2/2);o.y=Math.round(cy-h2/2);
      }else sel.o.r=((sel.o.r||0)+90)%360;
    }else if(a==='flip'){
      const other=otherSide(sel.o.id);if(other)sel.o.id=other.id;select(sel);
    }else if(a==='copy'){
      const o={...sel.o,x:sel.o.x+.5,y:sel.o.y+.5};
      if(sel.kind==='tile'){o.x=sel.o.x+1;o.y=sel.o.y+1;}
      list.push(o);if(sel.kind==='item')snap({kind:'item',o});select({kind:sel.kind,o});
    }else if(a==='delete'){list.splice(list.indexOf(sel.o),1);select(null);}
    changed();
  }
  root.querySelectorAll('.toolbar [data-a]').forEach(b=>b.addEventListener('click',()=>act(b.dataset.a)));
  root.querySelectorAll('[data-z]').forEach(b=>b.addEventListener('click',()=>{const z=b.dataset.z;if(z==='fit')fit();else zoom(z==='in'?1.3:1/1.3);}));
  const key=e=>{
    if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
    if(e.key==='Delete'||e.key==='Backspace'){if(sel){e.preventDefault();act('delete');}}
    else if(e.key==='r')act('rotate');
    else if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();act('undo');}
    else if(sel&&e.key.startsWith('Arrow')){
      e.preventDefault();push();const step=sel.kind==='tile'?1:.25;
      sel.o.x+=e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0;sel.o.y+=e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0;changed();
    }
  };
  document.addEventListener('keydown',key);
  const off=M.onImage(redraw);
  const ro=new ResizeObserver(redraw);ro.observe(wrap);
  select(null);
  requestAnimationFrame(()=>{fit();const w=map.tiles.length?M.check(map):[];EUS.$('#warn',root).innerHTML=w.length?`<div class="warn"><ul>${w.map(x=>`<li>${EUS.esc(x)}</li>`).join('')}</ul></div>`:'';});
  return()=>{document.removeEventListener('keydown',key);off();ro.disconnect();};
};
})();
