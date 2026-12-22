import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {patches as thai} from '../src/route-blockout/baked.js';
import {patches as west} from '../src/route-blockout/asia-west-baked.js';
import {thaiCaps,westCaps} from '../src/route-blockout/rail-profiles.js';

// The reference file holds absolute (x,y) pixels on the original paintings,
// marked at the visible lip or capital, before alpha projection. No height,
// terrain line or collision data is used as the expected edge.
for(const [route,patches,caps] of [['th:asia',thai,thaiCaps],['asia:west',west,westCaps]]){
  test(`EF2 ${route}: decoded rail tops follow the painting within one map unit`,()=>{
    execFileSync('python3',['tests/helpers/route-rail-edges.py',route],{
      input:JSON.stringify({caps,patches:patches.map(({atlas,layers})=>({atlas,layers}))}),
    });
  });
}
