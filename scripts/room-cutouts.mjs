// FX2: the front pieces the game really lays over (or reveals on) each room painting - printed as {painting: {layers, front}} for build-scene-fx.py.
// The same lists the room uses: the blockout plan of every zone (?blockout=1) - no mask may sit on any of them.
import {roomBlockout} from '../src/route-blockout/room-floor.js';
import {roomBackground} from '../src/zone-rooms.js';

const out = {};
for (const zone of ['th','asia','west','cyberhell'])
  for (const key of ['canteen','sala','krata','dab','lokan','ngiw','lan','tea','tarang','krajok','sawan']) {
    const image = roomBackground(zone,key), bare = image.split('?')[0];
    const plan = roomBlockout(zone,key,image,'?blockout=1');
    if (!plan) continue;
    const old = out[bare] || {layers:[], front:[]}, add = (list,more) => [...new Set([...list, ...more.filter(Boolean).map(s=>s.split('?')[0])])];
    out[bare] = {layers:add(old.layers, plan.layers.map(l=>l.src)), front:add(old.front, [plan.front])};
  }
process.stdout.write(JSON.stringify(out));
