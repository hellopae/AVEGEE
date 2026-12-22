// Parallel projection in BP3 artwork units. A vertical face at foot depth d
// has z = d - v in the reference picture. The floor (z = 0) is invariant.
// Moving the eye right/up moves raised points left/down, distant points
// the other way. Keep the full range reachable inside the playable court.
export function courtyardTilt({x,y}){
  const clamp=v=>Math.max(-1,Math.min(1,v));
  const dx=-.055*clamp((x-.5)/.31),dy=-.032*clamp((y-.5)/.26);
  return dx||dy?{dx,dy}:null;
}

// Painted outlines include narrow halos and daylight between leaves that
// are deliberately absent from the collision/actor masks. A row of pickets
// shares a plane with the openings onto the paving a few pixels behind it.
export function courtyardFaces({layers}){
  const feet=new Map(layers.map(p=>[p.id,p.depth]));
  const faces=[];
  function face(id,outline,also=[]){
    const depth=feet.get(id);
    faces.push({id,depth,outline,ids:[id,...also]});
  }
  // The arch opening looks out onto a second mountain range. Split it at
  // the threshold so the road joins the floor without a horizontal seam.
  face('arch',[
    183,22,225,20,225,-8,263,-8,263,21,398,21,398,-8,438,-8,438,21,
    582,21,594,5,606,20,663,21,663,-8,700,-8,700,21,714,20,728,8,743,19,
    747,-8,900,-8,904,16,913,8,930,21,940,21,940,-8,978,-8,978,21,1034,21,1046,5,1058,21,
    1180,21,1180,-8,1219,-8,1219,21,1356,21,1368,4,1382,20,
    1432,21,1432,-8,1472,-8,1472,20,1502,21,1502,104,
    925,104,925,146,887,146,887,135,872,135,870,56,862,51,
    847,44,831,39,823,43,815,39,798,44,784,51,773,59,773,135,
    756,135,756,146,719,146,719,104,195,104
  ],['north-west-wall','north-east-wall','east-jamb','gate-west','gate-east','inner-west','inner-east']);
  face('west-crags',[494,114,545,93,559,108,582,54,603,52,616,96,
    630,66,647,65,669,149,568,150]);
  face('east-crags',[973,148,993,65,1008,65,1020,96,1035,51,1054,50,
    1075,105,1091,94,1123,115,1070,148]);
  for(const [row,l,t,r] of [['nw-short',327,104,431],['nw-long',451,110,637],
    ['ne-short',1004,116,1130],['ne-long',1140,108,1312]]){
    const ids=layers.filter(p=>p.id.startsWith(row+'-')).map(p=>p.id);
    face(ids[0],[l,t,r,t,r,173,l,173],ids.slice(1));
  }
  face('west-grove',[
    29,127,53,90,46,78,80,64,88,40,118,36,146,20,177,26,181,42,
    211,54,231,82,211,92,220,121,187,144,165,139,153,162,204,199,
    181,210,117,215,62,190
  ]);
  face('east-grove',[
    1429,113,1466,92,1466,68,1496,57,1513,37,1559,39,1582,59,1600,62,
    1609,92,1639,119,1611,178,1580,203,1557,259,1481,260,1464,234,
    1508,204,1499,176,1459,154
  ]);
  face('west-maple',[66,230,93,203,124,191,160,203,196,237,176,248,198,268,
    156,285,131,282,128,305,155,337,175,352,160,363,85,368]);
  face('sw-tree',[154,686,175,656,207,641,234,642,241,617,277,595,299,602,
    320,626,343,632,376,665,344,680,314,678,273,700,272,724,306,751,
    230,755,253,711,245,690,201,703]);
  face('se-maple',[1334,694,1366,671,1353,656,1390,630,1423,620,1474,643,
    1440,693,1468,745,1435,753,1416,694,1368,709]);
  face('se-tree',[1442,698,1467,658,1510,627,1563,642,1594,669,1615,709,
    1557,709,1546,735,1579,771,1480,779,1522,731,1511,699,1473,716]);

  face('shrine',[242,242,261,246,269,229,265,216,277,223,301,215,311,205,
    311,225,325,244,337,239,330,262,326,292,334,298,332,334,312,331,
    283,345,245,334,249,295,257,288,257,262]);
  face('west-0',[251,363,259,351,269,368,303,370,315,352,326,366,324,425,250,425],
    ['west-post-0','west-post-1']);
  face('east-0',[1248,364,1257,351,1271,373,1300,373,1312,352,1321,363,1321,420,1248,420],
    ['east-post-0','east-post-1']);
  face('southeast-0',[1133,615,1142,605,1155,615,1188,615,1200,605,1212,616,
    1245,616,1257,605,1267,615,1266,662,1133,662],
    ['southeast-1','southeast-post-0','southeast-post-1','southeast-post-2']);
  face('south-0',[1093,714,1154,712,1175,705,1182,717,1219,718,1219,758,1093,758],
    ['south-1','south-2','south-post-0','south-post-1','south-post-2','south-post-3']);
  face('wood-gate',[428,705,465,690,502,705,502,770,428,770]);
  for(const p of layers){
    if(!/^(outer-|ruin-)|-(lamp|stair-fire|landing-fire)$/.test(p.id))continue;
    const l=p.x-3,r=p.x+p.w+3,t=p.y-4,b=p.depth+2;
    face(p.id,[l,t,r,t,r,b,l,b]);
  }
  for(const side of ['west','east']){
    const west=side==='west',l=west?103:1075,r=west?588:1560,x=west?305:1386;
    face(side+'-parapet',[l,788,x-18,788,x,754,x+19,788,r,788,r,858,l,858],
      [side+'-parapet-cap']);
    const post=[574,773,583,763,580,697,594,700,608,679,621,699,634,697,
      632,767,641,767,648,742,676,713,699,742,700,767,711,767,711,805,
      728,805,728,887,574,887];
    face(side+'-flag',west?post:post.map((v,i)=>i%2?v:1671-v),[side+'-altar',side+'-bridge-post']);
  }
  return faces;
}

// The reference camera's (x,v) are also the artwork UVs. Each vertex
// keeps that UV when displaced, with a signed height relative to the court.
const vertex=`
attribute vec3 point;
attribute vec2 texel;
uniform vec2 tilt, size;
varying vec2 uv;
void main(){
  vec2 p=(point.xy+tilt*point.z)/size;
  gl_Position=vec4(2.0*p.x-1.0,1.0-2.0*p.y,0,1);
  uv=texel;
}`;
const fragment=`
precision highp float;
uniform sampler2D paint;
uniform vec2 tilt, size;
uniform bool ground;
varying vec2 uv;
void main(){
  vec2 p=uv;
  if(ground){
    // Recessed planes seen through the arch, above the battlements and
    // below the parapet. Taper the offsets at the road, rocks and frame.
    float edge=min(p.x,size.x-p.x);
    float arch=(1.0-smoothstep(56.0,68.0,abs(p.x-822.0)))*
               (1.0-smoothstep(76.0,123.0,p.y));
    float peaks=1.0-smoothstep(20.0,46.0,p.y);
    float lava=(1.0-smoothstep(22.0,63.0,edge))*(1.0-smoothstep(153.0,210.0,p.y));
    float water=smoothstep(847.0,890.0,p.y)*smoothstep(129.0,217.0,edge)*
                (1.0-smoothstep(514.0,581.0,edge));
    float recess=max(152.0*arch,max(92.0*max(peaks,lava),63.0*water));
    vec2 margin=min(p,size-p);
    p+=tilt*recess*smoothstep(vec2(0),vec2(19,12),margin);
  }
  gl_FragColor=texture2D(paint,p/size);
}`;

function shaderProgram(gl){
  const program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  return program;
}

// Each face is a textured quad. Keep its alpha separate from neighbouring
// surfaces so texture filtering cannot drag a second outline into the sky.
function prepare(gl,art,fill,paintCutouts,faces){
  const {width:w,height:h}=gl.canvas;
  const program=shaderProgram(gl);
  const tilt=gl.getUniformLocation(program,'tilt');
  const ground=gl.getUniformLocation(program,'ground');
  gl.uniform2f(gl.getUniformLocation(program,'size'),w,h);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  function texture(canvas){
    const tex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
    return tex;
  }
  const vertices=[];
  function quad(l,t,r,b,u,v,depth){
    for(const [x,y] of [[l,t],[r,t],[r,b],[l,t],[r,b],[l,b]])
      vertices.push(x,y,depth==null?0:depth-y,u+x-l,v+y-t);
  }
  quad(0,0,w,h,0,0);
  const source=document.createElement('canvas');
  source.width=w;source.height=h;
  const c=source.getContext('2d');
  c.drawImage(art,0,0);
  paintCutouts(c,{x:0,y:0,w,h});
  const atlas=document.createElement('canvas');
  atlas.width=w;atlas.height=h;
  const a=atlas.getContext('2d');
  const tiles=faces.map(({outline,depth})=>{
    const path=new Path2D(),xs=[],ys=[];
    for(let i=0;i<outline.length;i+=2){
      xs.push(outline[i]);ys.push(outline[i+1]);
      path.lineTo(outline[i],outline[i+1]);
    }
    path.closePath();
    return {path,depth,l:Math.min(...xs)-1,r:Math.max(...xs)+1,t:Math.min(...ys)-1,b:Math.max(...ys)+1};
  });
  let u=0,v=0,row=0;
  for(const tile of [...tiles].sort((a,b)=>(b.b-b.t)-(a.b-a.t))){
    const {l,t,r,b,path}=tile;
    if(u+r-l>w){v+=row;u=row=0;}
    if(v+b-t>h)throw Error('Courtyard atlas full');
    tile.u=u;tile.v=v;
    a.save();
    a.translate(u-l,v-t);
    a.clip(path);
    a.drawImage(source,0,0);
    if(t<0){
      // Mirror the few rows beyond the cropped tops of the banners.
      a.scale(1,-1);
      a.drawImage(source,0,0);
      a.scale(1,-1);
    }
    a.globalCompositeOperation='destination-out';
    for(let j=tiles.indexOf(tile)+1;j<tiles.length;j++){
      const other=tiles[j];
      if(other.l<r&&other.r>l&&other.t<b&&other.b>t)a.fill(other.path);
    }
    a.restore();
    u+=r-l;row=Math.max(row,b-t);
  }
  for(const tile of tiles)quad(tile.l,tile.t,tile.r,tile.b,tile.u,tile.v,tile.depth);
  c.drawImage(fill,0,0);
  const floor=texture(source),uprights=texture(atlas);
  source.width=atlas.width=1;
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  for(const [name,n,offset] of [['point',3,0],['texel',2,12]]){
    const i=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,n,gl.FLOAT,false,20,offset);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  return ({dx,dy})=>{
    gl.uniform2f(tilt,dx,dy);
    gl.uniform1i(ground,1);
    gl.bindTexture(gl.TEXTURE_2D,floor);
    gl.drawArrays(gl.TRIANGLES,0,6);
    gl.uniform1i(ground,0);
    gl.bindTexture(gl.TEXTURE_2D,uprights);
    gl.drawArrays(gl.TRIANGLES,6,vertices.length/5-6);
  };
}

export function courtyardDepth(blockout,loadImg){
  const fill=loadImg('img/frontier-courtyards/th/px1-fill.webp?v=20261222-px1');
  const faces=courtyardFaces(blockout);
  const feet=new Map(faces.flatMap(f=>f.ids.map(id=>[id,f.depth])));
  let gl,render,frame,failed=false;
  function destroy(){
    failed=true;
    if(gl&&!gl.isContextLost())gl.getExtension('WEBGL_lose_context')?.loseContext();
    gl=render=frame=null;
  }
  function project(player,art,paintCutouts){
    const angle=courtyardTilt(player);
    if(!angle||failed||!fill.ok)return null;
    if(gl?.isContextLost()){destroy();return null;}
    if(frame?.dx===angle.dx&&frame.dy===angle.dy)return frame;
    try{
      if(!render){
        const canvas=document.createElement('canvas');
        [,,canvas.width,canvas.height]=blockout.bounds;
        gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false});
        if(!gl){failed=true;return null;}
        render=prepare(gl,art,fill.el,paintCutouts,faces);
        if(gl.getError()!==gl.NO_ERROR)throw Error('Courtyard projection unavailable');
      }
      render(angle);
      frame={...angle,feet,canvas:gl.canvas};
      return frame;
    }catch(error){
      console.warn('Using original courtyard',error);
      destroy();
      return null;
    }
  }
  return {project,destroy};
}
