#!/usr/bin/env node
/*
  Builds the downloadable PDF for a Fan Made entry from the page the site renders,
  debriefing and hidden sections included, and marks the entry so the page offers it.

  node tools/make-pdf.js <id>        (needs Playwright: npm i playwright)
*/
const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'..'),INDEX=path.join(ROOT,'community','index.json');
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.ttf':'font/ttf'};

async function makePdf(id){
  const index=JSON.parse(fs.readFileSync(INDEX,'utf8'));
  const entry=index.entries.find(e=>e.id===id);
  if(!entry)throw new Error('No entry '+id);
  const {chromium}=require('playwright');
  const server=http.createServer((req,res)=>{
    let p=decodeURIComponent(req.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';
    const file=path.join(ROOT,path.normalize(p));
    if(!file.startsWith(ROOT)||!fs.existsSync(file)){res.writeHead(404);return res.end();}
    res.writeHead(200,{'Content-Type':TYPES[path.extname(file)]||'application/octet-stream'});
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let browser;
  try{
    browser=await chromium.launch();
    const page=await browser.newPage({viewport:{width:800,height:1000}});
    await page.goto(`http://127.0.0.1:${server.address().port}/#fan/${id}`);
    await page.waitForFunction(()=>{const i=[...document.querySelectorAll('#book img')];return i.length&&i.every(x=>x.complete&&x.naturalWidth>0);},null,{timeout:60000});
    await page.evaluate(()=>{document.querySelectorAll('#book details').forEach(d=>d.open=true);return document.fonts.ready;});
    await page.pdf({path:path.join(ROOT,'community',id+'.pdf'),format:'Letter',printBackground:true,
      margin:{top:'14mm',bottom:'16mm',left:'15mm',right:'15mm'},displayHeaderFooter:true,headerTemplate:'<span></span>',
      footerTemplate:'<div style="font-size:8px;width:100%;text-align:center;color:#555">Fan made for Earth Under Siege · eus.skirmishgames.app · <span class="pageNumber"></span> / <span class="totalPages"></span></div>'});
  }finally{if(browser)await browser.close();server.close();}
  entry.pdf=true;
  fs.writeFileSync(INDEX,JSON.stringify(index,null,1)+'\n');
}
module.exports=makePdf;
if(require.main===module){
  const id=process.argv[2];
  if(!id){console.error('Give the entry id.');process.exit(1);}
  makePdf(id).then(()=>console.log(`Wrote community/${id}.pdf.`)).catch(e=>{console.error('Error: '+e.message);process.exit(1);});
}
