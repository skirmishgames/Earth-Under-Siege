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
  const rules=await page.evaluate(()=>EUS.RULES.entries.length);
  assert.ok(rules>0,'rules loaded');
  await page.fill('#q','stealth');
  assert.ok(await page.locator('details.rule').count()>0,'search finds stealth');
  await page.locator('details.rule summary').first().click();
  await noOverflow('rules');await shot('rules');
  const braces=()=>page.evaluate(()=>(document.querySelector('main').textContent.match(/\{[a-z_-]+\}/g)||[]).join(' '));
  await page.fill('#q','');
  await page.evaluate(()=>document.querySelectorAll('details.rule').forEach(d=>d.open=true));
  await page.waitForTimeout(500);
  assert.strictEqual(await braces(),'','unknown icon in rules');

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
  await page.selectOption('#enemy','Ravagers');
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
  await page.goto(BASE+'#about');await shot('about');
  await page.click('#theme');await page.goto(BASE+'#rules');await shot('light');
  assert.deepStrictEqual(errors,[]);
  console.log('Smoke test passed.',{rules,missions:n});
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
