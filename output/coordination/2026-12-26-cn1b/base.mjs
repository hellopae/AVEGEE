import {registerHooks} from 'node:module';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {relative} from 'node:path';
export const before=process.argv.includes('before'),label=before?'before':'after'
const files=execFileSync('git',['diff','--name-only','de9a9e2b','--','src'],{encoding:'utf8'}).trim().split('\n');
if(before)registerHooks({load(url,context,next){
 if(url.startsWith('file:')){
  let file=relative(process.cwd(),fileURLToPath(url))
  if(files.includes(file))return {format:'module',shortCircuit:true,source:execFileSync('git',['show','de9a9e2b:'+file],{maxBuffer:8<<20})}
 }
 return next(url,context)
}})
let seed=421;
Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
Date.now=()=>1798000000000
