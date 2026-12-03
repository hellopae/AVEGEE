// E7-4: WATSON-03's scan in the case-10 fight and in the interrogation room (DOM overlay over the same 20-frame sheet as the map scan).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
globalThis.matchMedia=()=>({matches:false});
const frames=[];let raf=null,now=0;
globalThis.requestAnimationFrame=f=>{raf=f;return 1;};globalThis.cancelAnimationFrame=()=>{raf=null;};
const mkEl=()=>{const el={style:{},dataset:{},parentNode:null,setAttribute(){},remove(){this.parentNode=null;},className:''};return el;};
const host=mkEl(),img=Object.assign(mkEl(),{offsetHeight:84,offsetWidth:84,offsetLeft:0,offsetTop:0});host.querySelector=()=>img;
let hostAlive=true;
globalThis.document={querySelector:q=>hostAlive&&q.includes('formation-member.guard')?host:null,createElement:()=>mkEl(),querySelectorAll:()=>[img].filter(e=>e.dataset.watsonHidden)};
host.appendChild=e=>{e.parentNode=host;frames.push(e);};host.style={};
globalThis.getComputedStyle=()=>({position:'absolute',transform:'none'});
globalThis.Image=class{constructor(){this.naturalWidth=960;this.complete=true;}set src(v){}};
globalThis.performance={now:()=>now};
const {WATSON_SCAN:W}=await import('../src/watson-scan.js');
const {playWatsonBattleScan,stopWatsonOverlay,watsonOverlayActive}=await import('../src/watson-scan-dom.js');
const step=ms=>{now+=ms;const f=raf;raf=null;f?.(now);};

test('E7-4 the sheet is the 5x4 grid of 192 px frames at 80 ms, shared with the map scan',()=>{
 assert.deepEqual([W.frame,W.columns,W.rows,W.frames,W.frameMs],[192,5,4,20,80]);
});
test('E7-4 the battle scan plays 20 frames over the Guard sprite, hides his standing picture, and ends by itself',()=>{
 assert.equal(playWatsonBattleScan(),true);step(16);assert.equal(watsonOverlayActive(),true);
 const el=frames.at(-1);assert.match(el.style.backgroundImage,/guard-watson03-scan-v1\.webp/);assert.equal(img.style.visibility,'hidden','the standing sprite is hidden while the scan plays');
 const seen=new Set();for(let i=0;i<30&&watsonOverlayActive();i++){seen.add(el.style.backgroundPosition);step(80);}
 assert.ok(seen.size>=18,'distinct frames '+seen.size);assert.equal(watsonOverlayActive(),false,'it stops after the last frame');assert.equal(img.style.visibility,'','the standing sprite is back');
});
test('E7-4 the scan stops at once when the dialog it stands in is gone (the inspection ends)',()=>{
 assert.equal(playWatsonBattleScan(),true);step(16);hostAlive=false;for(let i=0;i<60&&watsonOverlayActive();i++)step(16);
 assert.equal(watsonOverlayActive(),false);hostAlive=true;stopWatsonOverlay();
});
test('E7-4 reduced motion never starts it',()=>{
 globalThis.matchMedia=()=>({matches:true});assert.equal(playWatsonBattleScan(),false);assert.equal(watsonOverlayActive(),false);globalThis.matchMedia=()=>({matches:false});
});
test('E7-4 ui hooks: the fight scans at its opening and at the half-way line (case 10 only), the interrogation room on Kan\'s clue in Zone 4',()=>{
 const ui=readFileSync('src/ui.js','utf8');
 assert.match(ui,/b\.eventKey === Z4S\.eventKey && b\.guardGuest && !b\.over && g\.guardActive\(\)/);
 assert.match(ui,/if \(!seen\.start\) \{ seen\.start = true; playWatsonBattleScan\(\); \} else if \(b\.halfSaid && !seen\.half\)/);
 assert.match(ui,/if\(g\.zone==='cyberhell'&&g\.guardActive\?\.\(\)\)playWatsonTrialScan\(\)/);
});
