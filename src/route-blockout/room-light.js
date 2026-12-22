import {gpuLossEpoch} from '../gpu-budget.js';
import {castShadow,openHeroLight,paintLightMaps} from './town-light.js';
import {drawContactShadow} from '../scene-style.js';

// Flame / lantern centre, radius, ground y. Lava beyond the rails gives
// colour but doesn't compete with local fixtures for a floor shadow.
const fixtures={
  krata:{dusk:.27,gain:.11,
    lamp:[[11,211,57,270],[50,204,58,261],[115,182,65,243],[138,83,55],[215,86,48],
      ...[281,434,567,720].map(x=>[x,118,62,231]),[856,256,56,316],[947,292,73,393],
      [368,460,79,478],[632,460,79,478]],
    fire:[[364,190,111,236],[500,174,137,236],[634,190,111,236],[782,341,106,379],
      [161,374,79,402],[236,410,92,438],[764,410,92,438]],
    lava:[[86,55,118],[484,8,158],[886,114,156],[55,498,113],[274,531,110],[848,514,154]]},
  sala:{dusk:.27,gain:.1,
    lamp:[[103,227,74,277],[115,184,57],[190,162,57,234],[215,159,48],
      [352,171,68,210],[425,164,81,222],[575,164,81,222],[648,171,68,210],
      ...[356,438,449,551,562,644].map(x=>[x,107,52]),
      [785,159,54],[810,162,58,234],[885,184,57],[898,227,74,277],[841,281,86,356],
      [296,442,40],[704,442,40]],
    fire:[[69,448,127,462],[931,448,127,462]],
    lava:[[115,45,145],[911,46,151],[33,533,102],[968,533,102]]},
  canteen:{dusk:.2,gain:.1,
    lamp:[[236,90,76,180],[331,84,76,196],[434,108,90,224],[551,128,91,255],
      [730,181,87,283],[823,166,72],[334,156,47,194],[564,214,62,262],
      [591,437,104,394],[809,397,72,425]],
    fire:[[490,181,86,235]],lava:[[21,55,101],[132,453,137],[367,472,96],[818,446,100]]},
};

export function roomLighting({key,width,height}) {
  const {dusk,gain,lamp,fire,lava}=fixtures[key];
  const lights=Object.entries({lamp,fire,lava}).flatMap(([kind,points])=>
    // Lanterns spill the same orange as the fires: a yellow veil turns the violet stone green and flattens the dark woodwork.
    points.map(([x,y,r,base=y])=>({kind:kind==='lamp'?'fire':kind,x,y,r,base,phase:(x*.179+y*.367)%(2*Math.PI)})));
  const local=lights.filter(f=>f.kind!=='lava');
  const veil='rgba(5,2,30,'+dusk+')';
  const surface=()=>{
    const tile=document.createElement('canvas');
    tile.width=Math.ceil(width/6);tile.height=Math.ceil(height/6);
    return tile.getContext('2d');
  };
  // Keep UI on the ground below the actors. Punch a feathered, fully
  // clear centre in both small maps over the ring and exit chevrons.
  function clearMarker(c,x,y,rx,ry){
    c.save();
    c.globalCompositeOperation='destination-out';c.globalAlpha=1;
    c.translate(x,y);c.scale(rx+8,ry+8);
    const fade=c.createRadialGradient(0,0,1,0,0,2);
    fade.addColorStop(0,'white');fade.addColorStop(1,'rgba(255,255,255,0)');
    c.fillStyle=fade;c.fillRect(-2,-2,4,4);
    c.restore();
  }
  // Flicker is slower than movement. Restore the two tiny fixture maps
  // before opening the moving pool, so walking costs just two stamps.
  function restore(target,source){
    target.resetTransform();target.globalAlpha=1;
    target.globalCompositeOperation='copy';
    target.drawImage(source.canvas,0,0);
    target.globalCompositeOperation='destination-out';
    target.setTransform(target.canvas.width/width,0,0,target.canvas.height/height,0,0);
  }
  let shade,spill,staticShade,staticSpill,epoch,lastX,lastY,lastTime,lastExit;
  return {
    shadow(ctx,box,u,v,h){
      ctx.save();
      ctx.translate(box.ox,box.oy);ctx.scale(box.w/width,box.h/height);
      castShadow(ctx,local,u*width,v*height,h*height,(c,x,y,size)=>
        drawContactShadow(c,x+size*.21,y,size));
      ctx.restore();
    },
    finish(ctx,box,hero,h,time,act,exit){
      const now=Math.floor(time/60)*60;
      if(epoch!==gpuLossEpoch()){
        epoch=gpuLossEpoch();lastTime=null;
        shade=surface();spill=surface();staticShade=surface();staticSpill=surface();
      }
      const refresh=lastTime!==now||lastExit!==exit;
      if(refresh){
        paintLightMaps(staticShade,staticSpill,{a:1,d:1,e:0,f:0},width,height,lights,null,0,now,veil,gain);
        for(const c of [staticShade,staticSpill]){
          if(act)clearMarker(c,act[0]*width,act[1]*height,.075*height,.028*height);
          if(exit)clearMarker(c,exit.x*width,exit.y*height,(exit.reach??.1)*width,(exit.reach??.1)*height);
        }
        lastExit=exit;lastTime=now;
      }
      if(refresh||lastX!==hero.x||lastY!==hero.y){
        restore(shade,staticShade);restore(spill,staticSpill);
        openHeroLight(shade,spill,{x:hero.x*width,y:hero.y*height},h*height);
        lastX=hero.x;lastY=hero.y;
      }
      ctx.save();
      ctx.imageSmoothingEnabled=true;
      ctx.globalCompositeOperation='source-over';
      ctx.drawImage(shade.canvas,box.ox,box.oy,box.w,box.h);
      ctx.globalCompositeOperation='screen';
      ctx.drawImage(spill.canvas,box.ox,box.oy,box.w,box.h);
      ctx.restore();
    },
  };
}
