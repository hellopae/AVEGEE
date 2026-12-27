import {readFileSync,writeFileSync} from 'node:fs';
import {basename} from 'node:path';
import {compile,sources,variants} from './build.mjs';
import {setLang} from '../../src/i18n.js';
import {tx} from '../../src/story-en.js';

const file=process.argv[2];
if(!file?.endsWith('.json'))throw Error('Usage: node tools/en2/import.mjs <file.json>');
const {dir,inventory,rows}=sources();
const byId=new Map(inventory.map(r=>[r.id,r]));
const batch=JSON.parse(readFileSync(file,'utf8')).map(({id,en})=>({id,th:byId.get(id)?.th,en}));
compile([...rows,...batch],inventory);
await setLang('en');
for(const {id,th,en} of batch){
  for(const line of variants(th)){
    const existing=tx(line);
    if(existing!==line&&existing!==en)throw Error(`${id}: conflicting translation: ${existing} / ${en}`);
  }
}
writeFileSync(new URL(encodeURIComponent(basename(file)),dir),JSON.stringify(batch,null,2)+'\n',{flag:'wx'});
console.log('Imported',batch.length);
