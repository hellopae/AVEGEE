// Pixel mask navigation. No DOM or game state; positions remain normalized {x,y} in saves.
export const DUNGEON_GATE_GAP=.006;
const gridIndex=(cols,rows)=>p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[1]>=0&&p[0]<1&&p[1]<1?Math.floor(p[1]*rows)*cols+Math.floor(p[0]*cols):-1;

// Build typed arrays only. The worker hands their buffers to the same
// pathfinder used on platforms without module workers.
export function buildFrontierGrid({cols,rows,runs},corridor,footprint=0,gate=null) {
  const cells=new Uint8Array(cols*rows);let offset=0,on=0;
  for(const run of runs){if(on)cells.fill(1,offset,offset+run);offset+=run;on^=1;}
  if(offset!==cells.length)throw new Error('Invalid frontier mask dimensions');
  // Inset both banks before building the flood fill. The centre of a character
  // can be on a road pixel while the outside foot is already through a railing.
  // Erode the actual runs, skipping the empty banks. A footprint must
  // fit on this row and on every row up to half its width above and below.
  function inset() {
    const horizontal=new Uint8Array(cells.length), surface=new Uint8Array(cells.length);
    const radius=Math.ceil(footprint/2);
    for(let y=0;y<rows;y++){
      const start=y*cols,row=cells.subarray(start,start+cols);
      for(let x=row.indexOf(1);x>=0;){
        const gap=row.indexOf(0,x);
        const end=gap<0?cols:gap;
        if(end-x>2*footprint)horizontal.fill(1,start+x+footprint,start+end-footprint);
        if(gap<0)break;
        x=row.indexOf(1,gap);
      }
    }
    const margin=radius*cols;
    for(let i=horizontal.indexOf(1,margin);i>=0 && i<cells.length-margin;i=horizontal.indexOf(1,i+1)){
      let d=cols;
      while(d<=margin && horizontal[i-d] && horizontal[i+d])d+=cols;
      if(d>margin)surface[i]=1;
    }
    return surface;
  }
  const interior = footprint ? inset() : null;
  const index=gridIndex(cols,rows);
  const cellProgress=new Float64Array(cells.length);cellProgress.fill(Infinity);
  const queue=new Int32Array(cells.length);let head=0,tail=0;
  const lengths=corridor.slice(1).map((p,i)=>Math.hypot(p[0]-corridor[i][0],p[1]-corridor[i][1])),total=lengths.reduce((a,b)=>a+b,0);
  let distance=0;
  // All centerline cells are sources. Breadth-first expansion assigns branch cells the
  // progress of the nearest centerline source by road distance, never across a cliff.
  for(let k=0;k<lengths.length;k++){
    const a=corridor[k],b=corridor[k+1],steps=Math.ceil(Math.hypot((b[0]-a[0])*cols,(b[1]-a[1])*rows)*2);
    for(let j=0;j<=steps;j++){
      const u=j/steps,i=index([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]);
      if(i>=0&&cells[i]&&cellProgress[i]===Infinity){queue[tail++]=i;cellProgress[i]=(distance+lengths[k]*u)/total;}
    }
    distance+=lengths[k];
  }
  // Preserve left/right/up/down order for equal-length paths.
  function visit(j,value){
    if(cells[j]&&cellProgress[j]===Infinity){cellProgress[j]=value;queue[tail++]=j;}
  }
  while(head<tail){
    const i=queue[head++],x=i%cols,value=cellProgress[i];
    if(x)visit(i-1,value);
    if(x<cols-1)visit(i+1,value);
    if(i>=cols)visit(i-cols,value);
    if(i<cells.length-cols)visit(i+cols,value);
  }
  // Reuse the queue to open the connected courtyard up to the exit cut.
  // Only lower values past the third limit, leaving earlier gates and voids intact.
  if(gate){
    const {vertex,exitCut:[cut,top,bottom]}=gate;
    const limit=lengths.slice(0,vertex).reduce((a,b)=>a+b,0)/total-DUNGEON_GATE_GAP;
    head=tail=0;
    function open(i){
      if(cellProgress[i]>limit && cellProgress[i]<Infinity){
        cellProgress[i]=limit;
        queue[tail++]=i;
      }
    }
    open(index(corridor[vertex]));
    while(head<tail){
      const i=queue[head++],x=i%cols,y=Math.floor(i/cols);
      const across=y>=top&&y<bottom;
      if(x&&!(across&&x===cut))open(i-1);
      if(x<cols-1&&!(across&&x+1===cut))open(i+1);
      open(i-cols);open(i+cols);
    }
  }
  return {cells,interior,cellProgress};
}

export const frontierGate=row=>({vertex:row.checkpointVertex[2],exitCut:row.exitCut});

export async function prepareFrontierNavigation(mask,corridor,footprint,bounds,gate=null){
  let grid, worker, timer;
  if(typeof Worker==='function' && globalThis.location?.protocol!=='file:'){
    try {
      worker=new Worker(new URL('./dungeon-navigation-worker.js?v=wk2-fps49',import.meta.url),{type:'module'});
      grid=await new Promise((resolve,reject)=>{
        timer=setTimeout(reject,4000);
        worker.onerror=reject;
        worker.onmessageerror=reject;
        worker.onmessage=e=>resolve(e.data);
        worker.postMessage({mask,corridor,footprint,gate});
      });
    } catch { /* Native builds can disallow workers. Use the same grid locally. */ }
    finally { clearTimeout(timer); worker?.terminate(); }
  }
  return createFrontierNavigation(mask,corridor,footprint,bounds,grid,gate);
}

export function createFrontierNavigation(mask,corridor,footprint=0,keyClearanceBounds=null,grid=null,gate=null) {
  const {cols,rows}=mask;
  const {cells,interior,cellProgress}=grid || buildFrontierGrid(mask,corridor,footprint,gate);
  let queue;
  const index=gridIndex(cols,rows);
  const point=i=>[(i%cols+.5)/cols,(Math.floor(i/cols)+.5)/rows];
  const neighbors=(i,fn)=>{const x=i%cols;if(x)fn(i-1);if(x<cols-1)fn(i+1);if(i>=cols)fn(i-cols);if(i<cells.length-cols)fn(i+cols);};
  const allowed=(i,limit)=>i>=0&&!!cells[i]&&cellProgress[i]<=limit;
  const walkable=(p,limit=1)=>allowed(index(p),limit);
  const progress=p=>cellProgress[index(p)]??Infinity;
  function snap(p,limit=1){
    if(walkable(p,limit))return [...p];
    const target=Array.isArray(p)&&p.every(Number.isFinite)?p:corridor[0];let best=-1,dist=Infinity;
    // Check rows nearest the save point first. Preserve row-major tie
    // breaking even when a later row was visited first.
    const start=Math.max(0,Math.min(rows-1,Math.floor(target[1]*rows)));
    const scan=y=>{
      if(y<0||y>=rows)return false;
      const dy2=(((y+.5)/rows-target[1])*rows)**2;
      if(dy2>dist)return false;
      const offset=y*cols;
      for(let x=0;x<cols;x++){
        const i=offset+x;
        if(!allowed(i,limit))continue;
        const d=(((x+.5)/cols-target[0])*cols)**2+dy2;
        if(d<dist || (d===dist && i<best)){dist=d;best=i;}
      }
      return true;
    };
    scan(start);
    for(let step=1;step<rows;step++){
      const up=scan(start-step),down=scan(start+step);
      if(!up&&!down)break;
    }
    return best<0?null:point(best);
  }
  function clear(a,b,limit=1,margin=null){
    const valid=i=>allowed(i,limit)&&(!margin||margin[i]);
    if(margin&&(!valid(index(a))||!valid(index(b))))return false;
    if(!walkable(a,limit)||!walkable(b,limit))return false;
    let x=Math.floor(a[0]*cols),y=Math.floor(a[1]*rows);
    const endX=Math.floor(b[0]*cols),endY=Math.floor(b[1]*rows),dx=(b[0]-a[0])*cols,dy=(b[1]-a[1])*rows;
    const sx=Math.sign(dx),sy=Math.sign(dy),tx=dx?1/Math.abs(dx):Infinity,ty=dy?1/Math.abs(dy):Infinity;
    let mx=dx?((sx>0?x+1:x)-a[0]*cols)/dx:Infinity,my=dy?((sy>0?y+1:y)-a[1]*rows)/dy:Infinity;
    while(x!==endX||y!==endY){
      if(x===endX)mx=Infinity;if(y===endY)my=Infinity;
      if(Math.abs(mx-my)<1e-12){
        if(!valid(y*cols+x+sx)||!valid((y+sy)*cols+x))return false;
        x+=sx;y+=sy;mx+=tx;my+=ty;
      }else if(mx<my){x+=sx;mx+=tx;}else{y+=sy;my+=ty;}
      if(x<0||y<0||x>=cols||y>=rows||!valid(y*cols+x))return false;
    }
    return true;
  }

  // A gate separates two adjacent floor pixels. A bank or disconnected
  // island (Infinity) is never an encounter, even at a corner.
  function gateEdge(p,limit,target=null){
    const i=index(p);
    if(!allowed(i,limit)||limit>=1)return false;
    let hit=false;
    neighbors(i,j=>{
      if((target===null||j===target)&&allowed(j,1)&&!allowed(j,limit))hit=true;
    });
    return hit;
  }
  function move(from,to,limit=1,contact=null){
    if(!Array.isArray(to)||to.length!==2||!to.every(Number.isFinite)||!walkable(from,limit))return from;
    if(clear(from,to,limit))return to;
    // Consume long input in subpixel steps; slide against either bank when blocked.
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(to[0]-from[0])*cols,Math.abs(to[1]-from[1])*rows)*2));
    const dx=(to[0]-from[0])/steps,dy=(to[1]-from[1])/steps;let p=from;
    for(let i=0;i<steps;i++){
      const next=[p[0]+dx,p[1]+dy];
      if(clear(p,next,limit))p=next;
      else {
        // Test the attempted substep before rail sliding changes its direction.
        if(contact&&!contact.bank&&limit<1){
          if(!clear(p,next,1))contact.bank=true;
          else {
            const j=index(next),i=index(p),dxCell=j%cols-i%cols;
            for(const target of [j,i+dxCell,j-dxCell]){
              if(gateEdge(p,limit,target)){contact.gateTarget=target;return p;}
            }
          }
        }
        const x=[p[0]+dx,p[1]],y=[p[0],p[1]+dy],before=p;if(clear(p,x,limit))p=x;const slideY=[p[0],y[1]];if(clear(p,slideY,limit))p=slideY;
        // N1 (owner 3 Dec, MP1): on a bridge that runs at a slant, "right" alone has no y part, so the axis slides above find nothing and the key sticks to the rail; a staircase edge (1-px notches)
        // blocks the small slide of a tilted bank too.  So: find which way the bank faces by looking 5 and 9 cells round (where it is blocked), take the part of the push that runs along it,
        // and try it whole, then its x and its y part alone (a notch lets only one of them through).
        if(p[0]===before[0]&&p[1]===before[1]){
          let nx=0,ny=0;
          for(const r of [5,9])for(let k=0;k<16;k++){const a=k*Math.PI/8,ox=Math.cos(a),oy=Math.sin(a);if(!walkable([p[0]+ox*r/cols,p[1]+oy*r/rows],limit)){nx+=ox;ny+=oy;}}
          const nl=Math.hypot(nx,ny);
          if(nl>1e-9){
            nx/=nl;ny/=nl;
            const px=dx*cols,py=dy*rows,into=px*nx+py*ny;
            if(into>0){
              const sx=(px-into*nx)/cols,sy=(py-into*ny)/rows;
              for(const q of [[p[0]+sx,p[1]+sy],[p[0]+sx,p[1]],[p[0],p[1]+sy]])if((q[0]!==p[0]||q[1]!==p[1])&&clear(p,q,limit)){p=q;break;}
            }
          }
        }
        // last resort: turn the push up to 75 degrees toward whichever side is open (the closer turn first), keeping the part of it that follows the bank (cos)
        if(p[0]===before[0]&&p[1]===before[1])for(const turn of [.35,.7,1.05,1.3]){
          let best=null,bestD=Infinity;
          for(const sign of [1,-1]){
            const c=Math.cos(turn*sign),sn=Math.sin(turn*sign),mx=(dx*cols*c-dy*rows*sn)/cols*c,my=(dx*cols*sn+dy*rows*c)/rows*c,q=[p[0]+mx,p[1]+my];
            if(clear(p,q,limit)){const d=Math.hypot((to[0]-q[0])*cols,(to[1]-q[1])*rows);if(d<bestD){bestD=d;best=q;}}
          }
          if(best){p=best;break;}
        }
      }
    }
    return p;
  }
  // When steering to a waypoint with two keys, the shorter axis can
  // finish first. Check that diagonal and the remaining straight run too.
  function shortcut(a,b,limit,margin){
    if(!clear(a,b,limit,margin))return false;
    if(!keyClearanceBounds)return true;
    const x0=Math.min(a[0],b[0])*cols,x1=Math.max(a[0],b[0])*cols;
    const y0=Math.min(a[1],b[1])*rows,y1=Math.max(a[1],b[1])*rows;
    if(!keyClearanceBounds.some(([l,t,r,bottom])=>x0<r&&x1>=l&&y0<bottom&&y1>=t))return true;
    const dx=(b[0]-a[0])*cols,dy=(b[1]-a[1])*rows;
    const length=Math.min(Math.abs(dx),Math.abs(dy));
    const turn=[a[0]+Math.sign(dx)*length/cols,a[1]+Math.sign(dy)*length/rows];
    return clear(a,turn,limit)&&clear(turn,b,limit);
  }
  function path(from,to,limit=1,approach=false){
    if(approach&&walkable(from,limit)&&walkable(to)&&!walkable(to,limit)){
      if(gateEdge(from,limit,index(to)))return Object.assign([from],{gateTarget:index(to)});
      return route(from,to,1,null,limit);
    }
    // Prefer full foot clearance. Some hand-painted bridges have a single
    // narrow span. A blocked inset must never make an exit unreachable.
    if(interior && interior[index(from)] && interior[index(to)]) {
      const safe=route(from,to,limit,interior);
      if(safe.length)return safe;
    }
    return route(from,to,limit,null);
  }
  function route(from,to,limit,margin,stopAt=null){
    if(!walkable(from,limit)||!walkable(to,limit))return [];
    if(stopAt===null&&shortcut(from,to,limit,margin))return [to];
    const start=index(from),end=index(to),parent=new Int32Array(cells.length);parent.fill(-1);
    queue??=new Int32Array(cells.length);
    let h=0,t=0;queue[t++]=start;parent[start]=start;
    while(h<t&&parent[end]<0){const i=queue[h++];neighbors(i,j=>{if(parent[j]<0&&allowed(j,limit)&&(!margin||margin[j])){parent[j]=i;queue[t++]=j;}});}
    if(parent[end]<0)return [];
    const raw=[to];for(let i=end;i!==start;){i=parent[i];raw.push(point(i));}raw.reverse();
    // A click beyond a gate follows real floor to the first closed edge.
    // Keep the intended crossing separate from the legal waypoints.
    const result=[];
    if(stopAt!==null){
      const first=raw.findIndex(p=>!walkable(p,stopAt));
      result.gateTarget=index(raw[first]);
      raw.length=first;
      limit=stopAt;
      if(first===1){result.push(from);return result;}
    }
    let at=from,k=0;
    while(k<raw.length){let last=k;for(let j=k+1;j<raw.length;j++){if(!shortcut(at,raw[j],limit,margin))break;last=j;}result.push(raw[last]);at=raw[last];k=last+1;}
    return result;
  }
  return {cols,rows,cells,cellProgress,index,point,walkable,progress,snap,clear,move,path,gateEdge};
}

