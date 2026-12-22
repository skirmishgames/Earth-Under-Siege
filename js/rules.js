window.EUS=window.EUS||{};
(function(){
let query='',faqOnly=false,order='section';
// Sections in the order you meet them at the table. The campaign rules are long, so they split by book page.
const SECTIONS=['Basics and setup','Rounds and phases','Actions','Map and movement','Stealth and alarm','Combat','Conditions and keywords','Enemies','Cards and gear',
  'Campaign','Debriefing and HQ','Special Ops, Overlords and players','Assault Mode','Extinction Mode','Bravo Team','World Killer','Nemesis','Errata'];
const GROUP={Basics:'Basics and setup',Setup:'Basics and setup',Phases:'Rounds and phases',Map:'Map and movement',Movement:'Map and movement',
  'Stealth and Alarm':'Stealth and alarm','Conditions and Keywords':'Conditions and keywords','Cards and Gear':'Cards and gear'};
const pageOf=e=>parseInt(e.page,10)||0;
function section(e){
  if(e.group!=='Campaign')return GROUP[e.group]||e.group||'Other';
  const p=pageOf(e);
  if(p===17)return 'Assault Mode';
  if(p===18)return 'Extinction Mode';
  if(p>=14&&p<=16)return 'Special Ops, Overlords and players';
  return p>=9?'Debriefing and HQ':'Campaign';
}
const rank=s=>{const i=SECTIONS.indexOf(s);return i<0?SECTIONS.length:i;};
EUS.RulesView=function(el,openId){
  const data=(EUS.RULES&&EUS.RULES.entries)||[];
  const sorted=data.slice().sort((a,b)=>a.title.localeCompare(b.title,'en',{sensitivity:'base'}));
  const byId=new Map(sorted.map(e=>[e.id,e]));
  const BOOK={CR:'Core rulebook',CB:'Campaign Book',BSO:'Bonus Special Ops',WK:'World Killer',NM:'Nemesis'};
  const hay=new Map(sorted.map(e=>[e.id,[e.title,(e.aka||[]).join(' '),e.text,(e.faq||[]).map(f=>f.q+' '+f.a).join(' ')].join(' ').toLowerCase().replace(/[*{}]/g,'')]));
  if(openId)query='',faqOnly=false;
  el.innerHTML=`<input id="q" type="search" placeholder="Search rules and FAQ" value="${EUS.esc(query)}" autocomplete="off">
  <div class="chips" role="group" aria-label="Sort rules"><button class="chip ${order==='section'?'on':''}" data-o="section">By section</button><button class="chip ${order==='az'?'on':''}" data-o="az">A to Z</button></div>
  <div class="chips" role="group" aria-label="Filter rules"><button class="chip ${faqOnly?'':'on'}" data-f="0">All rules</button><button class="chip ${faqOnly?'on':''}" data-f="1">With FAQ or errata</button></div>
  <div class="muted" id="count"></div>
  <nav id="jump" class="sections" aria-label="Go to a section"></nav>
  <div id="list"></div>`;
  const list=EUS.$('#list',el);
  const entryHTML=(e,open)=>{
    const faq=e.faq||[];
    const err=faq.some(f=>f.type==='errata');
    return `<details class="rule" id="r-${EUS.esc(e.id)}" ${open?'open':''}><summary>${EUS.esc(e.title)}<small>${EUS.esc(BOOK[e.book]||e.book||'')}${e.page?' p. '+EUS.esc(e.page):''}</small>${faq.length?`<span class="tag ${err?'errata':''}">${err?'ERRATA':'FAQ'}</span>`:''}</summary></details>`;
  };
  function fill(d){
    if(d.dataset.filled)return;d.dataset.filled=1;
    const e=byId.get(d.id.slice(2));
    const faq=(e.faq||[]).map(f=>`<div class="faq ${f.type==='errata'?'errata':''}">${f.q?`<div class="q">${f.type==='errata'?'Errata: ':'Q: '}${EUS.inline(f.q)}</div>`:''}<div>${EUS.md(f.a)}</div><div class="muted">${EUS.esc(f.source||'FAQ')}</div></div>`).join('');
    const see=(e.see||[]).filter(i=>byId.has(i)).map(i=>`<a class="chip" href="#rules/${encodeURIComponent(i)}">${EUS.esc(byId.get(i).title)}</a>`).join('');
    d.insertAdjacentHTML('beforeend',`<div class="body">${EUS.md(e.text)}${faq}${see?`<div class="chips"><span class="muted">See also</span>${see}</div>`:''}</div>`);
    if(query.length>1)mark(d.querySelector('.body'),query);
  }
  function mark(root,q){
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
    while(w.nextNode())nodes.push(w.currentNode);
    for(const n of nodes){
      const i=n.data.toLowerCase().indexOf(q);if(i<0)continue;
      const m=n.splitText(i);m.splitText(q.length);const k=document.createElement('mark');m.replaceWith(k);k.appendChild(m);
    }
  }
  function render(){
    const q=query;
    let rows=sorted.filter(e=>(!faqOnly||(e.faq||[]).length)&&(!q||q.split(/\s+/).every(t=>hay.get(e.id).includes(t))));
    // Title matches first while searching. Otherwise by section (book page order) or A to Z.
    const bySection=!q&&order==='section';
    if(bySection)rows=rows.slice().sort((a,b)=>rank(section(a))-rank(section(b))||pageOf(a)-pageOf(b));
    if(q)rows=rows.map(e=>[(e.title+' '+(e.aka||[]).join(' ')).toLowerCase().includes(q)?0:1,e]).sort((a,b)=>a[0]-b[0]).map(r=>r[1]);
    let html='',head='';const heads=[];
    for(const e of rows){
      if(!q){
        const h=bySection?section(e):e.title[0].toUpperCase();
        if(h!==head){head=h;if(bySection){html+=`<div class="sect" id="s-${heads.length}"><h2>${EUS.esc(h)}</h2><button class="chip" data-top>All sections</button></div>`;heads.push(h);}else html+=`<div class="letter">${EUS.esc(h)}</div>`;}
      }
      html+=entryHTML(e,false);
    }
    const jump=EUS.$('#jump',el);
    jump.hidden=!heads.length;
    jump.innerHTML=heads.map((h,i)=>`<button class="chip" data-s="s-${i}">${EUS.esc(h)}</button>`).join('');
    list.innerHTML=html||'<p class="muted">Nothing matches that search.</p>';
    EUS.$('#count',el).textContent=`${rows.length} ${rows.length===1?'entry':'entries'}`;
    if(q&&rows.length<=2)list.querySelectorAll('details').forEach(d=>{d.open=true;fill(d);});
  }
  list.addEventListener('toggle',e=>{if(e.target.open)fill(e.target);},true);
  EUS.$('#q',el).addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();render();});
  el.querySelectorAll('[data-o]').forEach(b=>b.addEventListener('click',()=>{order=b.dataset.o;el.querySelectorAll('[data-o]').forEach(x=>x.classList.toggle('on',x===b));render();}));
  EUS.$('#jump',el).addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b)list.querySelector('#'+b.dataset.s).scrollIntoView();});
  list.addEventListener('click',e=>{if(e.target.closest('[data-top]'))window.scrollTo(0,0);});
  el.querySelectorAll('[data-f]').forEach(b=>b.addEventListener('click',()=>{faqOnly=b.dataset.f==='1';el.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x===b));render();}));
  render();
  if(openId){const d=document.getElementById('r-'+openId);if(d){d.open=true;fill(d);d.scrollIntoView();}}
  return null;
};
})();
