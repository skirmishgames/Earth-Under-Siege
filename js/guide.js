// Designer's guide: using the maker, and building missions and campaigns.
window.EUS=window.EUS||{};
(function(){
const ICONS=['attack','defense','science','stealth','move','health','damage','noise','perception','order','free','wild','basic_blip','patrol','elite_patrol','elite_guard'];
const SECTIONS=[
['start','Start here',`
<p>The maker builds missions from the game's own tiles and tokens. You need no account. Your work is saved in the browser you are using, so export anything you want to keep.</p>
<ol>
<li>Open <a href="#maker">Maker</a> and press <b>New mission</b>.</li>
<li>Lay the map on the <b>Map</b> tab.</li>
<li>Write the briefing and results on the <b>Story</b> tab.</li>
<li>Set objectives, enemies and special rules on the <b>Rules</b> tab.</li>
<li>Read it through on the <b>Preview</b> tab, then print it, export it or send it in.</li>
</ol>
<p>Before you design, play a few official missions and read them in <a href="#missions">Missions</a>. Look up any mechanic in <a href="#rules">Rules</a>.</p>`],
['map','Making the map',`
<p>Each grey square is one zone, 3 inches on your table.</p>
<ul>
<li><b>Add tile</b> opens the tiles by box. Untick the boxes you don't own to hide them. A faded tile is already on the map, or its other side is.</li>
<li><b>Add token</b> holds Insertion and Extraction Points, Deploy Points, Blips, objectives, terrain, allies, armory and Focus tokens.</li>
<li><b>Add label</b> writes a short note on the map, such as a room name.</li>
<li>Tap a tile or token to select it. Then you can <b>Rotate</b>, <b>Flip side</b>, <b>Copy</b> or <b>Delete</b> it.</li>
<li>Drag a selected tile to move it. Tokens drag straight away. Drag empty space to move the view, and pinch or scroll to zoom.</li>
<li>Doors and security doors snap to the nearest zone edge.</li>
<li>On a keyboard: <b>R</b> rotates, <b>Delete</b> removes, the arrow keys nudge, and <b>Ctrl+Z</b> (Cmd+Z on a Mac) undoes.</li>
</ul>
<p>The yellow box under the map lists problems: a tile used twice, more tokens than the box holds, rooms with no way in, corridors that run off the edge or a missing Insertion Point.</p>`],
['write','Writing the mission',`
<p><b>Story tab:</b> type, number, title, author, briefing, debriefing, rewards, consequences and where the team goes next.</p>
<p><b>Rules tab:</b> HQ level for Assault Mode, objectives, setup, the Display list, special rules and hidden sections.</p>
<ul>
<li>Put each objective on its own line and write (mandatory) after the ones needed to win.</li>
<li>Pick Display enemies from their cards, one for each initiative slot from 1 to 7. The maker keeps them in order. <b>Empower</b> flips a card to its stronger side.</li>
<li>A hidden section holds text the players must not read yet. Give it a heading that says when to open it.</li>
</ul>
<p>Text fields understand <code>**bold**</code>, <code>*italic*</code> and lines starting with <code>- </code> for lists. Type a name in curly brackets to get an icon:</p>
<div class="icons">${ICONS.map(i=>`<div><code>{${i}}</code> {{${i}}}</div>`).join('')}</div>`],
['design','Designing a good mission',`
<h3>Objectives</h3>
<p>Give the team one clear mandatory job: steal something, rescue someone, sabotage a system, kill a named target or hold out for a set number of rounds. An optional objective off the safe route makes players choose between loot and speed.</p>
<h3>Layout</h3>
<ul>
<li>Official core missions use 10 to 16 tiles. For a first design, 6 to 8 is plenty.</li>
<li>Put the Insertion Point in a small room or a corner. Making it the Extraction Point too sends the team back past whatever they woke.</li>
<li>Number Deploy Points 1 to 4 and place them in side rooms and far corners, so reinforcements can arrive behind the team.</li>
<li>Give every room a door. Use a security door to guard the prize, and put the console or the long way round somewhere else.</li>
<li>Put armory tokens in rooms off the main route.</li>
<li>Cameras belong at corridor corners, watching the short way.</li>
</ul>
<h3>Enemies</h3>
<ul>
<li>One or two Blips per room is normal. A large HQ I map carries about a dozen basic Blips.</li>
<li>Most core missions list seven enemy cards, one for each role. A small mission or a boss fight can use four.</li>
<li>Raise the HQ level to bring in the heavier versions.</li>
</ul>
<h3>Special rules</h3>
<p>Give a mission one new idea. Say who may do it, where they must stand, what it costs, which check and target number it needs, and what happens. Check the rules list first: doors, cameras, terminals, scanners, turrets and barrels already have rules.</p>
<h3>Playtesting</h3>
<p>Play it at the team size you expect. Note the rounds where nothing happened and the rules you had to guess. Change one or two things, raise the version number and play again.</p>`],
['campaign','Building a campaign',`
<h3>In the maker</h3>
<ol>
<li>Press <b>New campaign</b>. Add a title, author and introduction.</li>
<li>Press <b>New mission</b> inside the campaign for each mission, or add ones you already made.</li>
<li>On each mission's <b>Story</b> tab, press <b>Add a branch</b>. Say when the team takes it and which mission it leads to.</li>
<li>Back on the campaign, add <b>campaign rules</b> for anything that lasts between missions.</li>
<li>Open <b>Preview</b> to print the whole book or export it as one file.</li>
</ol>
<h3>Shape</h3>
<p>Start with three missions: an opening raid, a harder middle and a finale. The official core campaign has 21 missions in 12 steps, grouped in three acts at HQ levels I, II and III. Most steps offer path a or path b, and the paths rejoin at turning points.</p>
<ul>
<li>Make the two paths different kinds of job, such as a rescue against a sabotage.</li>
<li>Give the road not taken a price. In the official campaign another team goes and fails, and a Complication card is added.</li>
<li>Reward an ordinary mission with 1 Tactics card or 1 Base Upgrade. At a turning point, raise the HQ level and pay more.</li>
<li>A failed mandatory objective means replaying the mission, so keep each one winnable in an evening.</li>
<li>Let each debriefing set up the next choice.</li>
<li>End on the biggest map or a boss.</li>
</ul>`],
['share','Saving, printing and sharing',`
<ul>
<li><b>Export file</b> on a Preview tab saves a mission or campaign. <b>Import file</b> on the maker's front page loads it, on any device.</li>
<li><b>Print or save PDF</b> makes a booklet with the maps. <b>Map image</b> saves the map alone.</li>
<li>To publish on <a href="#fan">Fan Made</a>, press <b>Send to Fan Made</b> on a Preview tab, or use the <a href="#fan/submit">submission form</a>. Download the file, then email it in.</li>
<li>An entry counts as playtested after three players send feedback.</li>
</ul>
<p>Write your own text. Don't copy missions from the official books.</p>`]];

EUS.GuideView=function(el,part){
  el.innerHTML=`<h1>Designer's guide</h1>
  <nav class="chips no-print" aria-label="Guide contents">${SECTIONS.map(([id,t])=>`<a class="btn chip" href="#guide/${id}">${t}</a>`).join('')}</nav>
  ${SECTIONS.map(([id,t,body])=>`<section class="guide" id="g-${id}"><h2>${t}</h2>${body.replace(/\{\{([a-z_]+)\}\}/g,(m,k)=>EUS.inline('{'+k+'}'))}</section>`).join('')}`;
  const target=part&&el.querySelector('#g-'+CSS.escape(part));
  if(target)requestAnimationFrame(()=>target.scrollIntoView());
  return null;
};
})();
