// Phone-sized smoke test. Run: python3 -m http.server 8123, then node test/smoke.js
const {chromium}=require('playwright');
const assert=require('assert');
const BASE=process.env.BASE||'http://localhost:8123/';
(async()=>{
  const browser=await chromium.launch();
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,acceptDownloads:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('dialog',d=>d.accept(d.type()==='prompt'?'Server room':undefined));
  const noOverflow=async where=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'sideways scroll on '+where);
  const shot=n=>process.env.SHOTS?page.screenshot({path:`${process.env.SHOTS}/${n}.png`}):null;

  await page.goto(BASE);
  const marks=await page.$$eval('link[rel=icon],link[rel=apple-touch-icon]',l=>l.map(x=>x.href));
  assert.strictEqual(marks.length,3,'the site has its own tab icon');
  for(const url of marks)assert.ok((await page.request.get(url)).ok(),'icon loads: '+url);
  const tiles=await page.locator('.tile').count();
  assert.strictEqual(tiles,10,'home shows a tile for every section');
  assert.strictEqual(await page.locator('.tabs a[data-tab=about]').count(),1,'About is in the menu');
  assert.strictEqual(await page.locator('.tabs a.on').textContent(),'Home');
  await page.evaluate(()=>Promise.all([...document.querySelectorAll('#view img')].map(i=>i.decode())));
  await noOverflow('home');await shot('home');
  for(const to of await page.locator('.tile').evaluateAll(a=>a.map(x=>x.getAttribute('href')))){
    assert.strictEqual(await page.locator(`.tabs a[href="${to}"]`).count(),1,'tile '+to+' has a menu entry');
  }
  await page.click('.tile[href="#rules"]');
  const rules=await page.evaluate(()=>EUS.RULES.entries.length);
  assert.ok(rules>0,'rules loaded');
  assert.strictEqual(await page.locator('#list .sect h2').first().textContent(),'Basics and Setup','sections by default');
  assert.strictEqual(await page.locator('details.rule').count(),rules,'every rule sits in a section');
  const names=await page.locator('#list .sect h2').allTextContents();
  assert.strictEqual(new Set(names).size,names.length,'no section repeats');
  assert.strictEqual(await page.locator('#jump button').count(),names.length,'one button per section');
  await shot('rules-buttons');
  await page.click('#jump button:text-is("Combat")');await page.waitForTimeout(200);
  const at=await page.evaluate(()=>{const h=[...document.querySelectorAll('.sect h2')].find(h=>h.textContent==='Combat');return{top:h.getBoundingClientRect().top,head:document.querySelector('header').offsetHeight};});
  assert.ok(at.top>=at.head&&at.top<250,'Combat lands under the header');
  await shot('rules-sections');
  await page.click('.sect:has(h2:text-is("Combat")) [data-top]');
  assert.strictEqual(await page.evaluate(()=>scrollY),0);
  await page.click('[data-o=az]');
  assert.strictEqual(await page.locator('#list .letter').first().textContent(),'A');
  assert.strictEqual(await page.locator('#list .sect h2').count(),0);
  assert.ok(await page.locator('#jump').isHidden(),'no section buttons in A to Z');
  await page.click('[data-o=section]');await page.evaluate(()=>scrollTo(0,0));
  await shot('rules-top');
  await page.fill('#q','stealth');
  assert.ok(await page.locator('details.rule').count()>0,'search finds stealth');
  await page.locator('details.rule summary').first().click();
  await noOverflow('rules');await shot('rules');
  const braces=()=>page.evaluate(()=>(document.querySelector('main').textContent.match(/\{[a-z_-]+\}/g)||[]).join(' '));
  await page.fill('#q','');
  await page.evaluate(()=>document.querySelectorAll('details.rule').forEach(d=>d.open=true));
  await page.waitForTimeout(500);
  assert.strictEqual(await braces(),'','unknown icon in rules');

  // Learn to Play: finish every lesson with loaded dice, then win the training mission.
  await page.evaluate(()=>{EUS.learnFast=true;EUS.learnRandom=()=>.99;});
  const learn=async id=>{await page.evaluate(h=>{location.hash=h;},'#learn/'+id);await page.waitForFunction(i=>location.hash==='#learn/'+i&&document.querySelector('.lsteps [aria-current]').getAttribute('href')==='#learn/'+i,id);await page.waitForTimeout(60);};
  const act=s=>page.click('.stage '+s),zone=z=>act(`[data-z="${z}"]`);
  const pass=async()=>{await act('[data-roll]');await act('[data-ok]');};
  const finished=async id=>{await page.waitForFunction(n=>document.querySelectorAll('.goals li.ok').length===n,await page.locator('.goals li').count(),{timeout:4000}).catch(()=>assert.fail('lesson not finished: '+id));await decode0();await noOverflow('learn '+id);await shot('learn-'+id);};
  const decode0=()=>page.evaluate(()=>Promise.all([...document.querySelectorAll('#view img')].map(i=>{i.loading='eager';return i.decode();})));
  await learn('mission');for(const z of ['2,0','0,2','2,4','3,2','2,2','5,3'])await zone(z);await finished('mission');
  await learn('round');for(const i of [0,1,2,3,4,5,6,7])await act(`[data-i="${i}"]`);await finished('round');
  await learn('tokens');for(const a of ['move','move','order','order','hit','hit','rec','heal'])await act(`[data-a=${a}]`);await finished('tokens');
  await learn('moving');await zone('2,2');await zone('3,2');await zone('4,2');await act('[data-do=look]');await act('[data-do=recover]');await act('[data-do=careful]');await zone('5,2');await finished('moving');
  await learn('dice');await act('[data-l="0"]');await act('[data-focus=attack]');await pass();
  await page.evaluate(()=>{EUS.learnRandom=()=>0;});await act('[data-l="2"]');await act('[data-roll]');await page.evaluate(()=>{EUS.learnRandom=()=>.99;});await act('[data-re]');await act('[data-ok]');await finished('dice');
  await learn('stealth');await zone('2,1');await pass();await act('[data-do=careful]');await zone('2,2');await zone('2,3');await pass();await act('[data-do=recover]');await act('[data-do=move]');await zone('2,4');await finished('stealth');
  await learn('combat');await zone('2,3');await pass();await act('[data-do=careful]');await zone('2,1');await act('[data-do=end]');
  for(let i=0;i<14&&await page.locator('.goals li.ok').count()<3;i++){const b=page.locator('.stage .check .primary:not(:disabled)').first();if(await b.count())await b.click();await page.waitForTimeout(40);}await finished('combat');
  await learn('noise');await act('[data-do=x0]');await page.waitForSelector('.stage [data-do=x1]');await act('[data-do=x1]');await page.waitForSelector('.stage [data-do=end]');await act('[data-do=end]');
  for(let i=0;i<30&&await page.locator('.goals li.ok').count()<3;i++){const b=page.locator('.stage .check .primary:not(:disabled)').first();if(await b.count())await b.click();await page.waitForTimeout(40);}await finished('noise');
  await learn('escalation');for(let i=0;i<10;i++)await act('[data-add]');await finished('escalation');
  await learn('training');
  const sneak=async()=>{for(let i=0;i<20;i++){const b=page.locator('.stage .check .primary:not(:disabled)').first();if(await b.count())await b.click();else if(await page.locator('.stage .acts.main button').count())return;await page.waitForTimeout(30);}};
  await zone('2,2');await sneak();await zone('0,2');await sneak();await act('[data-do=pickup]');await act('[data-do=end]');await sneak();
  await zone('2,2');await sneak();await zone('2,4');await sneak();await act('[data-do=leave]');
  await finished('training');
  assert.ok(/never went off/.test(await page.locator('.after').textContent()),'quiet win');
  await page.goto(BASE+'#learn');
  const lessons=await page.evaluate(()=>EUS.LESSONS.length);
  assert.strictEqual(await page.locator('.lessons .tile.done').count(),lessons,'progress saved');
  // New players come here first, so nothing from the campaign may show.
  const src=['learn','learnsim'].map(f=>require('fs').readFileSync(require('path').join(__dirname,'../js',f+'.js'),'utf8')).join('').replace(/^.*not in the Campaign Book.*$/m,'');
  const spoiler=src.match(/#missions|#enemies|#fan|youtube|Kaazag|Gravity Maw|World Killer|Nemesis|Seer|Warleader|Gate Shaper|Devastator|Counter-Strike|intel\b/i);
  assert.ok(!spoiler,'spoiler in Learn: '+spoiler);
  const dead=await page.evaluate(()=>EUS.LESSONS.flatMap(l=>l.rules.map(r=>r[0])).filter(i=>!EUS.RULES.entries.some(e=>e.id===i)));
  assert.deepStrictEqual(dead,[],'lesson rule links');
  await decode0();await noOverflow('learn');await shot('learn');
  await page.evaluate(()=>localStorage.removeItem('eus-learn-v1'));

  await page.goto(BASE+'#icons');
  const icons=await page.evaluate(()=>EUS.ICON_GROUPS.reduce((n,g)=>n+g.items.length,0));
  assert.strictEqual(await page.locator('.leg').count(),icons);
  await page.evaluate(()=>Promise.all([...document.querySelectorAll('.leg img')].map(i=>{i.loading='eager';return i.decode();})));
  await noOverflow('icons');await shot('icons');
  await page.fill('#iq','barricade');
  assert.strictEqual(await page.locator('.leg').count(),1,'icon search');
  await page.fill('#iq','');

  await page.goto(BASE+'#operatives');
  const ops=await page.evaluate(()=>EUS.OPERATIVES.map(o=>o.id));
  const decode=()=>page.evaluate(()=>Promise.all([...document.querySelectorAll('#view img')].map(i=>i.decode())));
  assert.strictEqual(await page.locator('.opcard').count(),ops.length);
  await decode();await noOverflow('operatives');await shot('operatives');
  await page.click('[data-role="psi"]');
  assert.strictEqual(await page.locator('.opcard').count(),2,'operative role filter');
  await page.click('[data-role="all"]');
  for(const id of ops){
    await page.goto(BASE+'#operatives/'+id);
    await page.waitForSelector('.dossier');
    await decode();await noOverflow('operative '+id);
    for(const full of await page.locator('[data-art="-full"]').all()){await full.click();await decode();}
  }
  for(let i=1;i<=7;i++){
    await page.goto(BASE+'#operatives/team/'+i);
    await page.waitForSelector('.teamtext');await noOverflow('team '+i);
  }

  await page.goto(BASE+'#missions');
  const n=await page.evaluate(()=>EUS.OFFICIAL.missions.length);
  assert.strictEqual(await page.locator('#list a.item').count(),n);
  await noOverflow('missions');await shot('missions');
  const ids=await page.evaluate(()=>EUS.OFFICIAL.missions.map(m=>m.id));
  assert.strictEqual(new Set(ids).size,ids.length,'mission ids are unique');
  for(const id of ids){
    await page.goto(BASE+'#missions/'+id);
    await page.waitForSelector('h1');
    await page.waitForFunction(()=>[...document.images].every(i=>{i.loading='eager';return i.complete;}));
    assert.ok(await page.evaluate(()=>[...document.images].every(i=>i.naturalWidth>0)),'map image missing on '+id);
    await noOverflow(id);
    assert.strictEqual(await braces(),'','unknown icon on '+id);
  }
  if(ids.length){await page.goto(BASE+'#missions/'+ids[0]);await page.waitForTimeout(300);await shot('mission');}

  // Every tile and token image loads.
  const broken=await page.evaluate(async()=>{
    const bad=[];
    await Promise.all([...EUS.TILES,...EUS.TOKENS].map(t=>new Promise(r=>{const i=new Image();i.onload=r;i.onerror=()=>{bad.push(t.img);r();};i.src=t.img;})));
    return bad;
  });
  assert.deepStrictEqual(broken,[]);

  // Build a mission.
  await page.goto(BASE+'#maker');
  await page.click('#nm');
  await page.waitForSelector('canvas');
  for(const id of ['A1','D1']){await page.click('[data-a=tiles]');await page.click(`.sheet [data-add="${id}"]`);}
  for(const [g,id] of [['points','insertion'],['points','extraction'],['blips','basic'],['terrain','door']]){
    await page.click('[data-a=tokens]');await page.click(`.sheet [data-t="${g}"]`);await page.click(`.sheet [data-add="${id}"]`);
  }
  await page.click('[data-a=rotate]');
  await page.click('[data-a=label]');
  await page.click('[data-z=fit]');await page.waitForTimeout(400);
  await noOverflow('editor');await shot('editor');
  await page.click('[data-a=tokens]');await shot('palette');await page.click('.sheet [data-close]');
  const hash=await page.evaluate(()=>location.hash.split('/').slice(0,3).join('/'));
  await page.goto(BASE+hash+'/story');
  await page.fill('[data-k=title]','Test drop');
  await page.fill('[data-k=briefing]','Get in. Get out.');
  await page.goto(BASE+hash+'/rules');
  await page.fill('[data-k=objectives]','Reach the Extraction Point (mandatory).');
  await page.click('#disp summary');
  assert.strictEqual(await page.locator('#disp [data-pick]').count(),21);
  await page.click('#disp [data-pick=stalkers]');
  await page.click('#disp [data-pick=ravagers]');
  await page.click('#disp [data-pick=vormacht-grunts]'); // same slot: replaces Ravagers
  await page.click('#disp [data-pick=ravagers]');
  await page.click('#disp [data-boss="Kaazag"]');
  const picked=()=>page.locator('#disp .chosen .grow').allTextContents();
  assert.deepStrictEqual(await picked(),['1. Ravagers','3. Stalkers','Kaazag']);
  await page.click('#disp [data-emp-i="0"]');
  assert.strictEqual((await picked())[0],'1. Ravagers (empowered)');
  await page.click('#disp [data-boss="The Crippler"]');
  await page.click('#disp [data-lv-i="3"]');
  assert.strictEqual((await picked())[3],'The Crippler (Level III)');
  await page.locator('#disp .chosen').scrollIntoViewIfNeeded();await shot('nemesis-picked');
  await page.click('#disp [data-lv-i="3"]');
  assert.strictEqual((await picked())[3],'The Crippler');
  await page.click('#disp [data-boss="The Crippler"]');
  await page.click('#disp .chosen [data-card=ravagers]');
  await page.waitForFunction(()=>{const i=document.querySelector('#cardview img');return i&&i.naturalWidth>300&&/ravagers-emp/.test(i.src);});
  await shot('card-view');
  await page.click('#cardview [data-flip]');
  await page.waitForFunction(()=>/ravagers\.webp/.test(document.querySelector('#cardview img').src));
  await page.click('#cardview [data-close]');
  await noOverflow('picker');await shot('picker');
  await page.click('[data-add=specialRules]');
  await page.fill('[data-p=specialRules][data-f=name]','The Alarm');
  await page.goto(BASE+hash+'/preview');
  await page.waitForFunction(()=>{const i=document.querySelector('img.map');return i&&i.naturalWidth>100;});
  await noOverflow('preview');await shot('preview');
  const [dl]=await Promise.all([page.waitForEvent('download'),page.click('#ex')]);
  const file=JSON.parse(require('fs').readFileSync(await dl.path()));
  assert.strictEqual(file.format,'eus-mission');
  assert.strictEqual(file.missions[0].map.tiles.length,2);
  assert.strictEqual(file.missions[0].map.items.length,5);

  // Import it into a campaign-free store and check it survives a round trip.
  await page.goto(BASE+'#maker');
  await page.setInputFiles('#file',{name:'t.eus.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(file))});
  await page.waitForSelector('canvas');
  await page.goto(BASE+'#maker');
  await page.click('#nc');
  await page.fill('[data-k=title]','Test campaign');
  await page.selectOption('#add',{index:1});
  await page.click('#new');
  await page.waitForSelector('canvas');
  await page.goto(BASE+'#maker');
  assert.ok(await page.locator('a.item').count()>=4);
  await noOverflow('maker');await shot('maker');
  // Enemy cards on a mission with an Overlord, and every card file.
  await page.goto(BASE+'#missions/cb-12a');
  await page.waitForFunction(()=>[...document.querySelectorAll('.ecards img')].length>1&&[...document.querySelectorAll('.ecards img')].every(i=>i.complete&&i.naturalWidth>0));
  assert.strictEqual(await page.locator('.ecards [data-board=gravity-maw]').count(),1);
  await page.locator('.ecards').scrollIntoViewIfNeeded();await shot('mission-cards');
  await page.click('.ecards [data-board=gravity-maw]');
  await page.waitForFunction(()=>{const i=document.querySelector('#cardview img');return i.naturalWidth>1000;});
  await shot('dashboard-view');
  await page.click('#cardview .pan img');
  await page.waitForFunction(()=>document.querySelector('#cardview .pan img').getBoundingClientRect().width>1000);
  await noOverflow('dashboard zoomed');
  await page.click('#cardview [data-close]');
  const missing=await page.evaluate(async()=>{const out=[];
    const files=[...EUS.ENEMY_CARDS.flatMap(c=>['','-t','-emp','-emp-t'].map(x=>c.id+x)),...EUS.DASHBOARDS.flatMap(c=>(c.level?['','-t','-lv','-lv-t']:['','-t']).map(x=>c.id+x))];
    for(const f of files)if(!(await fetch('assets/enemies/'+f+'.webp',{method:'HEAD'})).ok)out.push(f);
    const known=l=>{const p=EUS.Enemies.parse(l);return p.card;};
    for(const m of EUS.OFFICIAL.missions)for(const l of m.display||[])if(!known(l))out.push(m.id+': '+l);
    return out;});
  assert.deepStrictEqual(missing,[],'card files and Display names');
  // Nemesis missions open the Level side; the core version of the same boss shows no dashboard.
  await page.goto(BASE+'#missions/nm-so22');
  await page.click('.ecards [data-board=the-void][data-lv]');
  await page.waitForFunction(()=>{const i=document.querySelector('#cardview img');return /the-void-lv\.webp/.test(i.src)&&i.naturalWidth>1000;});
  await page.click('#cardview [data-flip]');
  await page.waitForFunction(()=>/the-void\.webp/.test(document.querySelector('#cardview img').src));
  await shot('nemesis-view');
  await page.click('#cardview [data-close]');
  await page.goto(BASE+'#missions/cb-so22');
  await page.waitForSelector('.ecards [data-card]');
  assert.strictEqual(await page.locator('.ecards [data-board]').count(),0,'core Spec Op 22 has no dashboard');
  const bossless=await page.evaluate(()=>EUS.OFFICIAL.missions.filter(m=>m.book==='NM'&&!/data-board/.test(EUS.Enemies.strip(m.display,m.boss,m.book))).map(m=>m.id));
  assert.deepStrictEqual(bossless,[],'every Nemesis mission has its dashboard');

  // Enemies: the grid, the box filter and a page each.
  await page.goto(BASE+'#enemies');
  assert.strictEqual(await page.locator('a.ecard').count(),35);
  await noOverflow('enemies');await shot('enemies');
  await page.click('[data-box=nemesis]');
  assert.strictEqual(await page.locator('a.ecard').count(),10);
  await page.click('[data-box=all]');
  const links=await page.locator('a.ecard').evaluateAll(a=>a.map(x=>x.getAttribute('href')));
  for(const h of links){
    await page.goto(BASE+h);
    await page.waitForFunction(()=>document.querySelector('.esides img')&&[...document.querySelectorAll('.esides img')].every(i=>i.complete&&i.naturalWidth>0));
  }
  await page.goto(BASE+'#enemies/reaver');
  assert.strictEqual(await page.locator('.esides figure').count(),2);
  assert.ok(await page.locator('#view .list a.item').count()>3,'missions listed for Reaver');
  await noOverflow('enemy page');await shot('enemy-page');
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(()=>location.hash==='#enemies/berserker');
  await page.goto(BASE+'#enemies/the-void');
  assert.deepStrictEqual(await page.locator('#view .list a.item').evaluateAll(a=>a.map(x=>x.getAttribute('href'))),['#missions/nm-so22']);
  await noOverflow('boss page');await shot('boss-page');

  // Guide.
  await page.goto(BASE+'#guide');
  assert.ok(await page.locator('section.guide').count()>=5);
  assert.strictEqual((await braces()).replace(/\{(attack|defense|science|stealth|move|health|damage|noise|perception|order|free|wild|basic_blip|patrol|elite_patrol|elite_guard)\}/g,'').trim(),'','unknown icon in guide');
  await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));
  await noOverflow('guide');await shot('guide');
  await page.goto(BASE+'#guide/campaign');await page.waitForTimeout(300);
  assert.ok(await page.evaluate(()=>Math.abs(document.querySelector('#g-campaign').getBoundingClientRect().top)<200),'guide anchor');

  // Published entries offer their PDF.
  for(const e of require('../community/index.json').entries){
    await page.goto(BASE+'#fan/'+e.id);
    await page.waitForFunction(()=>{const i=[...document.querySelectorAll('#book img')];return i.length&&i.every(x=>x.complete&&x.naturalWidth>0);});
    if(e.pdf){
      const [p]=await Promise.all([page.waitForEvent('download'),page.click('#pdf')]);
      assert.ok(require('fs').statSync(await p.path()).size>50000,e.id+' PDF');
    }
  }
  // Empty fan list, then a submission.
  await page.route('**/community/index.json',r=>r.fulfill({contentType:'application/json',body:'{"entries":[]}'}));
  await page.goto(BASE+'#fan');
  await page.waitForFunction(()=>/Nothing here yet/.test(document.querySelector('#fl').textContent));
  await noOverflow('fan');await shot('fan');
  await page.unroute('**/community/index.json');
  await page.goto(BASE+hash+'/preview');
  await page.click('#send');
  await page.waitForSelector('#credit');
  assert.ok(await page.locator('#get').isDisabled(),'download locked until the form is filled');
  await page.fill('#credit','Tester <b>');
  await page.fill('#summary','A short test drop.');
  await page.fill('#focus','Is the door placed well?');
  await page.check('#agree');
  const [sdl]=await Promise.all([page.waitForEvent('download'),page.click('#get')]);
  assert.strictEqual(sdl.suggestedFilename(),'submission-test-drop.eus.json');
  const subPath=await sdl.path();
  assert.ok((await page.getAttribute('#send','href')).startsWith('mailto:skirmishgames.app@gmail.com'));
  await noOverflow('submit');await shot('submit');

  // Publish it into a throwaway copy of the site and read it back.
  const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'eus-'));
  const subFile=path.join(tmp,'sub.eus.json');fs.copyFileSync(subPath,subFile);
  for(const d of ['js','tools','community'])fs.cpSync(path.join(__dirname,'..',d),path.join(tmp,d),{recursive:true});
  fs.writeFileSync(path.join(tmp,'community/index.json'),'{"entries":[]}');
  cp.execFileSync('node',[path.join(tmp,'tools/add-submission.js'),subFile,'--no-pdf'],{stdio:'pipe'});
  await page.route('**/community/**',r=>r.fulfill({contentType:'application/json',body:fs.readFileSync(path.join(tmp,'community',decodeURIComponent(new URL(r.request().url()).pathname.split('/').pop())))}));
  await page.goto(BASE+'#fan');
  await page.waitForSelector('#fl a.item');
  await shot('fan-list');
  await page.click('#fl a.item');
  await page.waitForFunction(()=>{const i=document.querySelector('img.map');return i&&i.naturalWidth>100;});
  assert.ok(await page.locator('main').textContent().then(t=>t.includes('Tester <b>')),'credit shown as plain text');
  await noOverflow('fan entry');await shot('fan-entry');
  await page.click('#copy');
  await page.waitForSelector('canvas');
  await page.unroute('**/community/**');
  fs.rmSync(tmp,{recursive:true,force:true});

  await page.goto(BASE+'#resources');
  assert.strictEqual(await page.locator('.list a.item[href*="youtube.com/watch"]').count(),2,'resource links');
  assert.strictEqual(await page.locator('.list a.item[href="https://stygianvoidkampff.github.io/AEGISCOM/"]').count(),1,'campaign tracker link');
  await noOverflow('resources');await shot('resources');
  await page.goto(BASE+'#about');await shot('about');
  await page.click('#theme');await page.goto(BASE+'#rules');await shot('light');
  assert.deepStrictEqual(errors,[]);
  console.log('Smoke test passed.',{rules,missions:n});
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
