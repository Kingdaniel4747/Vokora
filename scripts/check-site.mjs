import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'site-dist');
async function walk(dir){return(await Promise.all((await fs.readdir(dir,{withFileTypes:true})).map(e=>e.isDirectory()?walk(path.join(dir,e.name)):path.join(dir,e.name)))).flat();}
const files=await walk(out),html=files.filter(f=>f.endsWith('.html')&&!f.endsWith('404.html'));
assert.equal(html.length,18);
const canonicals=new Set();let checked=0;
for(const file of html){
 const text=await fs.readFile(file,'utf8');
 assert.equal((text.match(/<h1[ >]/g)||[]).length,1,file+' needs exactly one h1');
 assert(text.includes('<meta name="description"'),file);
 assert(text.includes('hreflang="de"')&&text.includes('hreflang="en"'),file);
 const canonical=/rel="canonical" href="([^"]+)"/.exec(text)?.[1];assert(canonical);assert(!canonicals.has(canonical));canonicals.add(canonical);
 const json=/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(text);assert(json);JSON.parse(json[1]);
 assert(!/TODO|Lorem ipsum|placehold\.co|example\.com/.test(text),file+' contains a placeholder');
 for(const match of text.matchAll(/(?:href|src)="([^"]+)"/g)){
  const link=match[1];if(/^(https?:|mailto:|data:)/.test(link))continue;
  const [clean,fragment]=link.split('#');
  let dest=clean.startsWith('/Vokora/')?path.join(out,clean.slice(8)):path.resolve(path.dirname(file),clean||path.basename(file));
  assert(dest===out || dest.startsWith(out+path.sep),link+' escapes site');
  if(dest.endsWith(path.sep)||clean.endsWith('/'))dest=path.join(dest,'index.html');
  const stat=await fs.stat(dest).catch(()=>null);assert(stat,`${file}: missing ${link}`);
  if(stat.isDirectory())dest=path.join(dest,'index.html');
  if(fragment){const target=await fs.readFile(dest,'utf8');assert(target.includes(`id="${fragment}"`),`${file}: missing anchor ${link}`);}
  checked++;
 }
}
const sitemap=await fs.readFile(path.join(out,'sitemap.xml'),'utf8');for(const canonical of canonicals)assert(sitemap.includes(canonical));
for(const file of ['llms.txt','llms-full.txt','robots.txt'])assert((await fs.readFile(path.join(out,file),'utf8')).length>30);
const {version}=JSON.parse(await fs.readFile(path.join(root,'package.json'),'utf8'));
for(const name of ['README.md','README.en.md']){
 const text=await fs.readFile(path.join(root,name),'utf8');assert(text.includes(`**${version}**`));
 for(const [,link] of text.matchAll(/(?:src="|\]\()([^"\)]+)(?:"|\))/g)){
  if(/^(https?:|#)/.test(link))continue;
  assert(await fs.stat(path.join(root,link)).catch(()=>null),name+': missing '+link);
 }
}
console.log(`Website checks passed: ${html.length} indexable pages, ${checked} local links/assets, unique canonicals, language alternates, JSON-LD, sitemap, Markdown and README links.`);
