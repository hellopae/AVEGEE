// Loaded only by ?perf=1. Use the browser clock, never the simulation's capped dt.
import {townTerrainStats, townTerrainViewStats} from './town-terrain.js';
import {townFluidFxStats,profileFluidFx} from './town-fluid-fx.js';
import {terrainDetailStats} from './terrain-detail.js';
import {gpuBudgetStats, gpuLossEpoch} from './gpu-budget.js';
import {getGraphicsMode, mapDprCap} from './graphics-setting.js';
import {fluidMode} from './fluid-shader.js';
import {weatherEnabled} from './map-ambient.js';
import {zoneLoadStats} from './preload.js';
import {spriteCacheStats} from './scene.js';

export function summarize(frames, tasks) {
  const ms = frames.map(f => f.ms).sort((a,b)=>a-b);
  const rank = p => +(ms[Math.ceil(p*ms.length)-1] || 0).toFixed(2);
  const over = n => ms.filter(t=>t>n).length;
  const seconds = ms.reduce((a,b)=>a+b,0)/1000;
  const rate = n => seconds ? +(n/seconds).toFixed(1) : 0;
  return {frames:ms.length, fps:rate(ms.length), drawFps:rate(frames.filter(f=>f.draw).length),
    maxMs:rank(1), p50:rank(.5), p95:rank(.95), p99:rank(.99), over33:over(33), over50:over(50), over100:over(100),
    longTasks:tasks.filter(t=>t.type==='longtask').length};
}

function stats(cv) {
  const fx = townFluidFxStats(), mode = fluidMode();
  const webgl = mode !== 'shader' ? 'not-requested' : fx?.shader === 'ready' ? 'active'
    : fx?.shader === 'failed' ? 'failed' : typeof WebGLRenderingContext === 'undefined' ? 'unsupported'
    : fx?.shader || 'not-requested';
  return {graphics:getGraphicsMode(), weather:weatherEnabled(), webgl, fluid:mode, deviceDpr:devicePixelRatio, cap:mapDprCap(),
    canvas:[cv.width,cv.height], mapDpr:cv.clientWidth ? cv.width/cv.clientWidth : null,
    preload:zoneLoadStats(),terrain:townTerrainStats(), view:townTerrainViewStats(), detail:terrainDetailStats(), fx,
    sprites:{...spriteCacheStats}, gpu:{...gpuBudgetStats,losses:gpuLossEpoch()}};
}

export function installMonitor(g, cv, camera, dialog) {
  profileFluidFx();
  const panel = document.createElement('aside'), info = document.createElement('div'), button = document.createElement('button');
  panel.id = 'perf-monitor';
  panel.style.cssText = 'position:fixed;top:5px;right:5px;z-index:2147483647;background:#111e;color:white;padding:6px;white-space:pre;font:12px/1.4 monospace;pointer-events:none';
  button.style.pointerEvents = 'auto';
  panel.append(info,button);
  document.body.append(panel);
  const frames = [], tasks = [], observers = [];
  let recording, last, current, mark, lastSample;
  const supported = globalThis.PerformanceObserver?.supportedEntryTypes || [];
  function collect(entries) {
    for (const {entryType:type,startTime:at,duration:ms} of entries) tasks.push({type,at,ms});
  }
  for (const type of ['longtask','long-animation-frame']) if (supported.includes(type)) {
    const observer = new PerformanceObserver(list=>collect(list.getEntries()));
    observer.observe({type});
    observers.push(observer);
  }
  function sample(at) {
    lastSample = at;
    const s = {at,zone:g.zone,...stats(cv)};
    recording?.samples.push(s);
    return s;
  }
  function display() {
    const s = stats(cv), m = summarize(frames,tasks);
    info.textContent = `FPS ${m.fps} Draw ${m.drawFps} ${s.graphics}
p50 ${m.p50} p95 ${m.p95} p99 ${m.p99} ms
>33 ${m.over33} >50 ${m.over50} >100 ${m.over100} LT ${supported.includes('longtask')?m.longTasks:'–'}
WebGL ${s.webgl} / ${s.fluid}
DPR ${s.deviceDpr} → ${s.mapDpr?.toFixed(2) ?? '–'} FX ${s.fx?.ms ?? '–'} ms
Terrain ${s.terrain.ready} Evict ${s.terrain.evicted}`;
    button.textContent = recording ? `เหลือ ${Math.max(0,Math.ceil((recording.end-performance.now())/1000))} วินาที` : 'บันทึก 30 วินาที';
  }
  function finish() {
    for (const observer of observers) collect(observer.takeRecords());
    const {start,end} = recording;
    const inside = e => e.at >= start && e.at < end;
    const report = {...recording, frames:frames.filter(inside), tasks:tasks.filter(inside)};
    report.summary = summarize(report.frames,report.tasks);
    recording = null;
    button.disabled = false;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(report)],{type:'application/json'}));
    a.download = 'avegee-perf-'+Date.now()+'.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
    display();
  }
  button.onclick = () => {
    const start = performance.now();
    frames.length = tasks.length = 0;
    recording = {schema:'avegee-perf-v1',recordedAt:new Date().toISOString(),durationMs:30000,start,end:start+30000, userAgent:navigator.userAgent,
      screen:[screen.width,screen.height], viewport:[innerWidth,innerHeight], supported, samples:[]};
    button.disabled = true;
    sample(start);
    setTimeout(finish,30000);
    display();
  };
  display();
  setInterval(()=>{
    const cutoff = recording?.start ?? performance.now()-5000;
    for (const list of [frames,tasks]) while (list[0]?.at < cutoff) list.shift();
    display();
  },500);
  return {
    frame(at) {
      current = {at,ms:at-last,zone:g.zone,x:g.player.x,y:g.player.y,camera:camera.view,hidden:document.hidden,
        phase:dialog.open?'dialog':g.assetsLoading?'loading':g.paused?'paused':g.player.tx!=null||(current && (current.x!==g.player.x||current.y!==g.player.y))?'walking':'idle'};
      if (last != null) frames.push(current);
      last = at;
      if (recording && at-lastSample>=300) sample(at);
      mark = performance.now();
    },
    stage(name) {
      if (!current) return;
      const now = performance.now();
      current[name] = now-mark;
      mark = now;
    },
    drawn() {
      if (current) { current.draw=true; current.terrain=townTerrainViewStats().mode; }
    }
  };
}
