// تشغيل من جذر المشروع: node tools/download-media.mjs  (Node 18+)
// الصور من Open Exercises Dataset by Laurent Wu (CC BY 4.0): لازم يفضل اسمه ظاهر في التطبيق.
import fs from 'node:fs';
const A='trainee-app/';
let g=fs.readFileSync(A+'gifd.js','utf8'),sw=fs.readFileSync(A+'sw.js','utf8');
const re=/"(\d+)":\s*"(https:\/\/laurentwu\.github\.io\/[^"]+)"/g,fail=[];let n=0;
for(const [all,id,url] of [...g.matchAll(re)]){
  try{
    const r=await fetch(url);if(!r.ok)throw 0;
    fs.writeFileSync(`${A}assets/${id}.webp`,Buffer.from(await r.arrayBuffer()));
    g=g.replace(all,`"${id}":CSH_GIF_BASE+"assets/${id}.webp"`);
    if(!sw.includes(`'./assets/${id}.webp'`))sw=sw.replace("const APP_SHELL = [",`const APP_SHELL = [\n  './assets/${id}.webp',`);
    n++;
  }catch{fail.push(id)}
}
if(n)sw=sw.replace(/csh-trainee-v(\d+)/,(_,v)=>'csh-trainee-v'+(+v+1));
fs.writeFileSync(A+'gifd.js',g);fs.writeFileSync(A+'sw.js',sw);
console.log('downloaded',n,'failed',fail.join()||'none');
