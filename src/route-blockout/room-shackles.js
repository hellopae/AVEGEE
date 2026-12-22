export const shackleSheet='img/rooms-wide/th-shackles-v1.webp';

// Three rows behind the soul, three in front. The two strands and belt
// share the 24-pose cycle of the torso. Both floor anchors stay fixed.
export function drawShackles(ctx,sheet,x,y,h,time,back){
  const phase=(time/520+x)/(2*Math.PI); // match drawSoul's bob
  const frame=((Math.round(phase*24)%24)+24)%24;
  const row=Math.floor(frame/8)+(back?0:3);
  ctx.save();
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(sheet,frame%8*180,row*80,180,80,x-h*.9,y-h*.6,h*1.8,h*.8);
  ctx.restore();
}
