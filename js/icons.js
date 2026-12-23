// Icon Legend page: every icon and token, grouped, searchable.
(function(){
let query='';
EUS.IconsView=function(el){
  const esc=EUS.esc,groups=EUS.ICON_GROUPS;
  const art=a=>[].concat(a).map(f=>`<img src="assets/icons/${f}.webp" alt="" loading="lazy" width="56" height="56">`).join('');
  el.innerHTML=`<h1>Icon Legend</h1>
  <input type="search" id="iq" placeholder="Search icons, e.g. stealth or barricade" value="${esc(query)}" aria-label="Search icons">
  <nav id="ijump" class="sections" aria-label="Go to a section"></nav>
  <div id="ilist"></div>
  <p class="muted">Art from the rulebook and punchboards. Starting point: the fan-made Iconography sheet v1.3 by Jan Tuijp.</p>`;
  const list=EUS.$('#ilist',el),jump=EUS.$('#ijump',el);
  function draw(){
    const q=query.trim().toLowerCase();
    let html='',heads=[];
    groups.forEach(g=>{
      const rows=g.items.filter(([,name,text])=>!q||(name+' '+text+' '+g.title).toLowerCase().includes(q));
      if(!rows.length)return;
      html+=`<div class="sect" id="i-${heads.length}"><h2>${esc(g.title)}</h2><button class="chip" data-top>All Sections</button></div>`;
      heads.push(g.title);
      if(!q)html+=`<p class="muted">${esc(g.note)}</p>`;
      html+='<div class="legend">'+rows.map(([a,name,text,src,rule])=>`<div class="card leg"><div class="leg-art${[].concat(a).length>1?' two':''}">${art(a)}</div>
        <div class="leg-text"><h3>${esc(name)}</h3><p>${esc(text)}</p>${rule?`<a href="#rules/${rule}">${esc(src)}</a>`:`<span class="muted">${esc(src)}</span>`}</div></div>`).join('')+'</div>';
    });
    list.innerHTML=html||'<p class="muted">No icon matches that search.</p>';
    jump.hidden=!heads.length;
    jump.innerHTML=heads.map((h,i)=>`<button class="chip" data-s="i-${i}">${esc(h)}</button>`).join('');
  }
  EUS.$('#iq',el).addEventListener('input',e=>{query=e.target.value;draw();});
  jump.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b)list.querySelector('#'+b.dataset.s).scrollIntoView();});
  list.addEventListener('click',e=>{if(e.target.closest('[data-top]'))window.scrollTo(0,0);});
  draw();
};
})();
