import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {ROUTE_GEOMETRY} from '../src/route-geometry.js';
import {drawFrontierAmbient,drawFrontierTree} from '../src/frontier-ambient.js';
import {imageMeta} from './helpers/image-meta.mjs';
test('frontier tree contact remains at the authored root, under the canopy at every world scale',()=>{
  for(const scale of [1,2,3])for(const big of [false,true])for(const anchor of [[.5,1],[.56,.98]]){
    const tree={x:.45,y:.63,big},ellipses=[],images=[],transforms=[];
    const ctx={save(){},restore(){},translate(...v){transforms.push(v);},scale(...v){transforms.push(v);},beginPath(){},ellipse(...v){ellipses.push(v);},fill(){},drawImage(...v){images.push(v);}};
    const w=1672*scale,h=941*scale;
    drawFrontierAmbient(ctx,{x:31,y:-17,w,h,reduced:true,trees:[tree],waterfalls:[]});
    assert.deepEqual(transforms,[[31,-17],[w,h]]);
    const contact=ellipses.find(e=>e[0]===tree.x&&e[1]===tree.y);assert.ok(contact,'root has its own centered contact shadow');
    assert.ok(contact[2]*w<30*scale&&contact[3]*h<3*scale,'contact remains compact');
    assert.ok(ellipses.some(e=>e[0]>tree.x&&e[1]>tree.y),'cast shadow follows the map light');
    const image={complete:true,naturalWidth:1200,naturalHeight:1280};
    drawFrontierTree(ctx,tree,{x:31+tree.x*w,y:-17+tree.y*h,height:h,image,anchor});
    const [,x,y,width,height]=images[0];assert.ok(Math.abs(y+height*anchor[1]-(-17+tree.y*h))<1e-9);assert.ok(Math.abs(x+width*anchor[0]-(31+tree.x*w))<1e-9);
  }
});
test('Border 1–2 keeps translucent architecture with tree layers held for placement',()=>{
  const {layers}=ROUTE_GEOMETRY['th:asia'].scenery;
  assert.equal(layers.some(layer=>Number.isFinite(layer.rootX)),false);
  for(const name of ['th-gate-roof','th-gate-west-pillar','west-stairs-newel','pool-rail-west-span',
                     'bridge-near-rail','cave-lintel','cave-east-column','jade-gate-roof','jade-bridge-near-rail']){
    const layer=layers.find(piece=>piece.src.endsWith('/'+name+'.webp')||piece.src.endsWith('/'+name+'-front.webp'));   // E6: a piece that also held leaves is rebuilt as <name>-front.webp (the leaves are swaying sprites now)
    assert.ok(layer&&existsSync(layer.src),name);
    assert.ok(imageMeta(readFileSync(layer.src)).hasAlpha,name+' keeps transparency');
  }
  assert.equal(ROUTE_GEOMETRY['asia:west'].ambient.treeArt,undefined);
  assert.deepEqual(Object.keys(ROUTE_GEOMETRY['west:cyberhell'].ambient.treeArt).sort(),['purple','teal','white']);
});
