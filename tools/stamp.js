// Adds ?v=<hash> to the CSS and JS links in index.html so browsers fetch new versions.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.join(__dirname,'..'),page=path.join(root,'index.html');
const html=fs.readFileSync(page,'utf8').replace(/(href|src)="((?:css|js)\/[^"?]+)(?:\?v=\w+)?"/g,(m,attr,file)=>{
  const h=crypto.createHash('md5').update(fs.readFileSync(path.join(root,file))).digest('hex').slice(0,8);
  return `${attr}="${file}?v=${h}"`;
});
fs.writeFileSync(page,html);
console.log('stamped');
