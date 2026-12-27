import { drawPlantedSwords } from './asipatta-swords.js?v=l4a';
// Zone 1: brown wood (owner 22 Dec). The other zones keep their violet thorns.
const thornImages={};
function loadedThorns(zone) {
  if(typeof Image==='undefined')return null;
  let thornImage=thornImages[zone];
  if(!thornImage){
    thornImage=thornImages[zone]=new Image();
    thornImage.src=new URL(zone==='th'?'../img/minigames/thorn-platform-v3.webp?v=rm0b':'../img/minigames/thorn-platform-v2.webp?v=j2',import.meta.url).href;
  }
  return thornImage.complete && thornImage.naturalWidth>0 ? thornImage : null;
}
// Props share the room foot anchors; ngiw is raised and sorted in front of souls.
export function drawSchoolProps(ctx,kind,x,y,u,zone='th') {
  if(kind==='ngiw' && zone!=='th'){y+=u*.053;zone='th';}
  if(kind==='dab'){drawPlantedSwords(ctx,x,y,u,zone);return;}
  if(!['dab','ngiw'].includes(kind))return;
  const thorns=kind==='ngiw' ? loadedThorns(zone) : null;
  if(thorns){ctx.drawImage(thorns,x-u*.09,y-u*.15,u*.18,u*.12);return;}
  ctx.save();ctx.translate(x,kind==='ngiw' ? y-u*.035 : y);ctx.scale(1.25,1.25);ctx.lineJoin='round';
  if(kind==='ngiw') {
    const [dark,vine,light,shadow,low,tip]=zone==='th'?['#2c140c','#9c5432','#eeba86','#562a1a','#7a4027','#d08654']:['#211629','#6f3b92','#bd75e0','#30203f','#593078','#a85cd3'];
    ctx.fillStyle='#17101fe0';ctx.beginPath();ctx.ellipse(0,u*.002,u*.062,u*.016,0,0,Math.PI*2);ctx.fill();
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);
      const points=[[.021,.004],[.049,-.012],[.057,-.042],[.044,-.066],[.061,-.09]];
      ctx.beginPath();points.forEach(([a,b],i)=>i?ctx.lineTo(a*u,b*u):ctx.moveTo(a*u,b*u));
      ctx.strokeStyle=dark;ctx.lineWidth=u*.009;ctx.stroke();ctx.strokeStyle=vine;ctx.lineWidth=u*.004;ctx.stroke();
      for(let j=1;j<points.length;j++){const [a,b]=points[j];ctx.fillStyle=j%2?light:shadow;ctx.beginPath();ctx.moveTo((a-.004)*u,b*u);ctx.lineTo((a+.017)*u,(b-.014)*u);ctx.lineTo((a+.003)*u,(b+.005)*u);ctx.closePath();ctx.fill();}
      ctx.restore();
    }
    ctx.strokeStyle=low;ctx.lineWidth=u*.006;ctx.beginPath();ctx.moveTo(-u*.055,-u*.018);ctx.quadraticCurveTo(0,-u*.043,u*.055,-u*.018);ctx.stroke();
    for(let j=-3;j<=3;j++){const x=j*u*.016;ctx.fillStyle=tip;ctx.beginPath();ctx.moveTo(x,-u*.022);ctx.lineTo(x+u*.006,-u*.043);ctx.lineTo(x+u*.009,-u*.021);ctx.fill();}
  }
  ctx.restore();
}
