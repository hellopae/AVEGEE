from pathlib import Path
import re
def edit(path,*changes):
 p=Path(path);s=p.read_text()
 for a,b in changes:
  assert a in s,a
  s=s.replace(a,b)
 p.write_text(s)
folder='src/route-blockout/'
edit(folder+'rooms.js',('// Keep the original survey','export const westRooms={\n};\n\n// Keep the original survey'),("zone==='asia'?asiaRooms:allRooms","zone==='west'?westRooms:zone==='asia'?asiaRooms:allRooms"))
edit('scripts/build-route-blockout.py',('in2Rooms,asiaRooms,roomCuts','in2Rooms,asiaRooms,westRooms,roomCuts'),('th:allRooms,asia:asiaRooms','th:allRooms,asia:asiaRooms,west:westRooms'),("trimLayers:zone==='asia'||key in in2Rooms","trimLayers:zone!=='th'||key in in2Rooms"),('zones = {"th": {}, "asia": {}}','zones = {"th": {}, "asia": {}, "west": {}}'),('if scene["zone"] == "asia":','if scene["zone"] != "th":'),('json.dumps(zones["asia"], indent=2) + ";\\n")','json.dumps(zones["asia"], indent=2) + ";\\nexport const westRoomFloors = " +\n        json.dumps(zones["west"], indent=2) + ";\\n")'))
with open(folder+'rooms-baked.js','a') as f:f.write('export const westRoomFloors = {};\n')
edit(folder+'room-floor.js',('roomFloors,asiaRoomFloors','roomFloors,asiaRoomFloors,westRoomFloors'),("asiaRoomFloors[key]:null","asiaRoomFloors[key]:zone==='west'?westRoomFloors[key]:null"),('Zone 2 rooms stay a preview','Zones 2 and 3 stay previews'),("if(zone==='asia'){","if(zone!=='th'){"),("if(plan.zone==='asia'){","if(plan.zone==='asia'||plan.zone==='west'){"))
edit('src/room.js',("const stamps = plan?.zone === 'asia' ?", "const bakedCuts = plan?.zone === 'asia' || plan?.zone === 'west';\n  const stamps = bakedCuts ?"),("backdropCtx && lighting && plan.zone === 'asia' &&\n    ['dab','lan','krajok','sawan','tea','canteen'].includes(def.k)", "backdropCtx && lighting && (plan.zone === 'west' ||\n    (plan.zone === 'asia' && ['dab','lan','krajok','sawan','tea','canteen'].includes(def.k)))"),("plan?.zone === 'asia' ? []","bakedCuts ? []"),("plan?.zone === 'asia' ? motionTime","bakedCuts ? motionTime"),("plan?.zone === 'asia' && backdropCtx","bakedCuts && backdropCtx"),("if (plan?.zone === 'asia') {","if (bakedCuts) {"),("flames.backdrop(target,box,sheet)","flames.backdrop(target,box,sheet,patches)"))
edit(folder+'room-light.js',('const asiaFixtures={','const westFixtures={\n};\n\nconst asiaFixtures={'),('export function roomLighting','''// Cool reflections stay local to ice and skylights. Keep firelight
// red-orange so the overlapping pools leave the snow blue-white.
const westRoomLight={...asiaRoomLight,
  colors:{...asiaRoomLight.colors,ice:'56,173,255',sky:'108,185,255',fire:'255,103,24'},
  strength:{...asiaRoomLight.strength,ice:.45,sky:.21,lamp:.39,fire:.62}};

export function roomLighting'''),("const asia=zone==='asia';","const asia=zone==='asia',west=zone==='west';"),("(asia?asiaFixtures:fixtures)","(west?westFixtures:asia?asiaFixtures:fixtures)"),("!asia&&kind","!asia&&!west&&kind"),("veil=(asia?","veil=(west?'rgba(4,14,49,':asia?"),("gain,asia?asiaRoomLight","gain,west?westRoomLight:asia?asiaRoomLight"))
edit(folder+'room-flames.js',('export function roomFlames(plan){','''// Rim x/y in original pixels, size in survey units, mesh layer or depth.
// Clear the painted tongues on the backdrop, so the replacement never
// stamps a rectangle of scenery over an actor behind an open bowl.
const westHearths={
};

export function roomFlames(plan){'''),('  const list=(asia?asiaSurvey:survey)[key];',"""  const west=plan.zone==='west';
  const hearth=west&&westHearths[key];
  const list=west?hearth?.points.map(([x,y,...args],i)=>[i,x*width/1716,y*height/hearth.h,...args])
    :(asia?asiaSurvey:survey)[key];"""),('const atlas=asia&&hearths[key];',"""const atlas=west?{...hearth,w:1716,centres:hearth.points,src:'img/rooms-wide/west-'+key+'-hearths-v1.webp'}
    :asia&&hearths[key];"""),('if(layer&&!asia){','if(layer&&!asia&&!west){'),('backdrop(ctx,box,sheet){','''backdrop(ctx,box,sheet,patches){
      if(west){
        const [w,h,anchor]=atlas.tile,dx=box.w/atlas.w,dy=box.h/atlas.h;
        atlas.centres.forEach(([x,y],i)=>ctx.drawImage(patches,i*w,0,w,h,
          box.ox+(x-w/2)*dx,box.oy+(y-anchor)*dy,w*dx,h*dy));
        return;
      }'''),('if(patches)patch(slot,0);','if(patches&&!west)patch(slot,0);'),('if(hearth&&!asia){','if(hearth&&!asia&&!west){'),('if(!asia)ctx.restore();','if(!asia&&!west)ctx.restore();'),("else if(asia&&(key==='canteen'||(key==='dab'&&slot>0)))","else if(west||(asia&&(key==='canteen'||(key==='dab'&&slot>0))))"))
p=Path('index.html')
s,n=re.subn(r'("\./src/(?:route-blockout/room(?:-floor|-light|-flames|s|s-baked)|room)\.js\?v=\d+-[^"-]+)-',r'\1-iz3a-',p.read_text())
assert n==7,n
p.write_text(s)
