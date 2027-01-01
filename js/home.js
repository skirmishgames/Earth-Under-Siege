// Home page: box art and a tile for every section.
(function(){
// [address, title, what you find there, art]
const TILES=[
  ['learn','Learn To Play','Ten short lessons, one on a real map','learn'],
  ['rules','Rules','Every rule and FAQ answer, searchable','rules'],
  ['icons','Icons','What each symbol and token means','icons'],
  ['operatives','Operatives','Who they are and how they play','operatives'],
  ['enemies','Enemies','Every card and dashboard, both sides','enemies'],
  ['missions','Missions','The official missions and their maps','missions'],
  ['maker','Maker','Lay out tiles and write your own','maker'],
  ['guide','Guide','How to design a mission or campaign','guide'],
  ['fan','Fan Made','Missions and campaigns from players','fan'],
  ['resources','Resources','Campaign tracker, videos and BGG','resources'],
];
EUS.HomeView=function(el){
  el.innerHTML=`<section class="hero">
    <picture><source media="(max-width:619px)" srcset="assets/home/box-sm.webp 600w, assets/home/box.webp 1000w" sizes="100vw">
    <img src="assets/home/box.webp" alt="Earth Under Siege: Flashpoint box art: AEGIS Operatives facing a Xethan in front of an open gate" width="1000" height="1000"></picture>
    <div>
      <h1>Earth Under Siege Workshop</h1>
      <p>The Xethan are here. Check a rule at the table, pick your Operative, or build a campaign of your own for the cooperative board game.</p>
      <p class="herogo"><a class="btn primary" href="#learn">Learn To Play</a><a class="btn" href="#rules">Look Up A Rule</a><a class="btn" href="#operatives">Meet The Operatives</a></p>
    </div>
  </section>
  <nav class="tiles" aria-label="Sections">${TILES.map(([to,title,what,art])=>`<a class="tile" href="#${to}">
    <img src="assets/home/${art}.webp" alt="" width="640" height="400"><b>${title}</b><span>${what}</span></a>`).join('')}</nav>`;
};
})();
