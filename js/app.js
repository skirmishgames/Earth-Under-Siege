(function(){
const view=EUS.$('#view');
let cleanup=null;
// [title, address, what it is]
const LINKS=[
  ['AEGISCOM Campaign Tracker','https://stygianvoidkampff.github.io/AEGISCOM/','Fan tool by StygianVoidKampff. Tracks your base upgrades and damage, Operatives, missions and Special Ops. Saves in your browser, with export for backup.'],
  ['How To Setup Assault Mode','https://www.youtube.com/watch?v=F9eOS8yT_gQ','Video on YouTube'],
  ['Learn While Playing','https://www.youtube.com/watch?v=Nsc9GzRLkZo','Video on YouTube'],
  ['BoardGameGeek Page','https://boardgamegeek.com/boardgame/337973/earth-under-siege-flashpoint','Earth Under Siege: Flashpoint on BGG'],
];
const RESOURCES=`<h1>Resources</h1>
<div class="list">${LINKS.map(([title,url,what])=>`<a class="item" href="${url}" target="_blank" rel="noopener"><span><b>${title}</b><span class="muted">${what}</span></span></a>`).join('')}</div>`;
const ABOUT=`
<div class="card about">
<h1>About</h1>
<p>A fan workshop for Earth Under Siege, the cooperative board game designed by Steve Kozlowski. Look up rules and FAQ answers, browse the official missions, write your own missions and campaigns, and share them on the Fan Made page. The <a href="#guide">designer's guide</a> shows how.</p>
<p>Rules text, mission text, tile art and token art are used with permission from Dark Horizon Games. Earth Under Siege and its art belong to Dark Horizon Games. Art by Todd Ulrich, tile art by Henning Ludvigsen.</p>
<p>Get the game and news about it from the publisher: <a href="https://www.aresgames.eu/games/earth-under-siege" target="_blank" rel="noopener">Earth Under Siege at Ares Games</a>.</p>
<p>Where this site and the printed rules differ, the printed rules and the official FAQ win.</p>
<p>The Rajdhani typeface is by Indian Type Foundry, used under the SIL Open Font License.</p>
<h2>Your work</h2>
<p>Missions you make are saved in this browser only. Export them to keep a copy, move them to another device or share them.</p>
<h2>Contact</h2>
<p>Made by <a href="https://boardgamegeek.com/profile/slyfoxbgg" target="_blank" rel="noopener">Ivan</a>. Corrections, ideas and missions to share: <a href="mailto:skirmishgames.app@gmail.com">skirmishgames.app@gmail.com</a></p>
</div>`;
function route(){
  if(cleanup){cleanup();cleanup=null;}
  const parts=(location.hash.slice(1)||'home').split('/').map(decodeURIComponent);
  const tab=['home','learn','rules','icons','operatives','enemies','missions','maker','guide','fan','resources','about'].includes(parts[0])?parts[0]:'home';
  document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('on',a.dataset.tab===tab));
  view.innerHTML='';
  const el=document.createElement('div');view.appendChild(el);
  if(tab==='home')EUS.HomeView(el);
  else if(tab==='learn')cleanup=EUS.LearnView(el,parts[1]);
  else if(tab==='rules')cleanup=EUS.RulesView(el,parts[1]);
  else if(tab==='icons')cleanup=EUS.IconsView(el);
  else if(tab==='operatives')cleanup=EUS.OperativesView(el,parts.slice(1));
  else if(tab==='enemies')cleanup=EUS.EnemiesView(el,parts.slice(1));
  else if(tab==='missions')cleanup=EUS.MissionsView(el,parts.slice(1));
  else if(tab==='maker')cleanup=EUS.MakerView(el,parts.slice(1));
  else if(tab==='fan')cleanup=EUS.FanView(el,parts.slice(1));
  else if(tab==='guide')cleanup=EUS.GuideView(el,parts[1]);
  else el.innerHTML=tab==='resources'?RESOURCES:ABOUT;
  if(!((tab==='rules'||tab==='guide')&&parts[1]))window.scrollTo(0,0);
}
EUS.$('#theme').addEventListener('click',()=>{
  const d=document.documentElement,next=d.dataset.theme==='light'?'dark':'light';
  d.dataset.theme=next;try{localStorage.setItem('eus-theme',next);}catch(e){}
});
// Closed sections would print empty.
window.addEventListener('beforeprint',()=>document.querySelectorAll('details.spoiler').forEach(d=>d.open=true));
window.addEventListener('hashchange',route);
route();
})();
