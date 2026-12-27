const sources={
  "th-yama": "img/hero-yama.webp",
  "th-nira": "img/crew-nira.webp",
  "th-taan": "img/crew-taan.webp",
  "th-kan": "img/crew-kan.webp",
  "th-boon": "img/crew-boon.webp",
  "th-plerng": "img/crew-plerng.webp",
  "th-dam": "img/crew-dam.webp",
  "th-guard": "img/crew-guard-v2.webp",
  "asia-yama": "img/Asia/hero-yama-asia.webp",
  "asia-nira": "img/Asia/crew-nira-asia.webp",
  "asia-taan": "img/Asia/crew-taan-asia.webp",
  "asia-kan": "img/Asia/crew-kan-asia.webp",
  "asia-boon": "img/Asia/crew-boon-asia.webp",
  "asia-plerng": "img/Asia/crew-plerng-asia.webp",
  "asia-dam": "img/Asia/crew-dam-asia.webp",
  "asia-guard": "img/Asia/crew-guard-asia-v2.webp",
  "west-yama": "img/West/hero-yama-west.webp",
  "west-nira": "img/West/crew-nira-west.webp",
  "west-taan": "img/West/crew-taan-west.webp",
  "west-kan": "img/West/crew-kan-west.webp",
  "west-boon": "img/West/crew-boon-west-f.webp",
  "west-plerng": "img/West/crew-plerng-west.webp",
  "west-dam": "img/West/crew-dam-west.webp",
  "west-guard": "img/z3-events/guard-vanhelsing-west.webp",
  "cyberhell-yama": "img/CyberHell/hero-yama-cyberhell.webp",
  "cyberhell-nira": "img/CyberHell/crew-nira-cyberhell.webp",
  "cyberhell-taan": "img/CyberHell/crew-taan-cyberhell.webp",
  "cyberhell-kan": "img/CyberHell/crew-kan-cyberhell.webp",
  "cyberhell-boon": "img/CyberHell/crew-boon-cyberhell.webp",
  "cyberhell-plerng": "img/CyberHell/crew-plerng-cyberhell.webp",
  "cyberhell-dam": "img/CyberHell/crew-dam-cyberhell.webp",
  "cyberhell-guard": "img/z4-events/guard-watson03.webp"
};
// Pivot at chin, height, skin, coat, piping and head silhouette in 160px costume space.
// Keep the original face and headdress, leaving weapons and work props behind.
const costumes={
 th:[
 [78,86,80,'c33832','411f45','ffca58','M35 0H123V84L91 82L79 88L51 84Z'],
 [84,78,75,'ae91bb','49374e','f3bf62','M48 0H135V90L101 74L80 79L62 68L52 47Z'],
 [86,74,72,'a3433c','772834','ce8951','M55 39L64 4L107 0L112 24L120 38L112 54L95 76L65 68L64 51Z'],
 [73,81,75,'514978','292c5c','eab160','M35 0H130V96L90 76L67 83L39 74Z'],
 [77,72,69,'96caae','b65529','ffc264','M30 0H130V64L89 74L43 71Z'],
 [76,85,81,'ef5a19','852329','ffac25','M33 0H129V82L90 84L64 89L43 81Z'],
 [76,83,72,'514553','322935','b26e4a','M7 0H149V62L106 68L89 85L51 80L42 64L8 61Z'],
 [89,82,80,'539444','a12228','ffd05c','M62 0H133V83L78 82L59 68Z']],
 asia:[
 [80,78,77,'c84038','a02739','ffc966','M39 0H134V78L96 75L79 81L54 75Z'],
 [84,78,75,'ae91bb','472343','e8ae5c','M48 0H135V85L101 74L80 79L62 68L52 47Z'],
 [80,70,68,'75463a','693729','eda945','M44 0H110L111 24L116 36L102 38L96 55L82 70L64 70L56 56L59 47L43 40Z'],
 [84,70,74,'e0a581','3f365d','b69474','M50 0H133V68L113 57L96 62L81 73L70 66L62 51Z'],
 [85,65,65,'91b7df','7287a1','eee1c4','M57 0H135V55L89 68L64 60Z'],
 [80,72,66,'c62921','912124','ffaf38','M45 1H103L114 40L106 58L85 74L62 68L52 47Z'],
 [88,63,61,'80836c','4d493a','bb8d57','M46 0H132V44L111 42L97 59L78 63L60 56Z'],
 [88,97,65,'d94b24','164232','ffce4b','M37 43H110V87L103 86L105 98L91 94L85 85L68 81L49 90L37 82Z']],
 west:[
 [75,80,78,'c13d39','374527','bd7640','M41 0H115V75L83 82L49 75Z'],
 [78,74,72,'ae91bb','4a3047','cd8943','M42 0H127V67L86 76L60 68L51 54Z'],
 [87,45,52,'58606e','303340','9e805c','M61 0H115V40L93 48L76 42L69 29Z'],
 [85,50,57,'46477a','322833','ae8351','M48 0H118V50L82 52L62 36Z'],
 [81,49,56,'b0ccde','752837','d5ae76','M43 0H116V47L80 52L60 43Z'],
 [79,56,60,'d3462a','63242a','ce7549','M47 0H118V53L85 59L64 52Z'],
 [92,70,63,'747378','433039','a58c67','M25 0H141V54L114 49L106 66L89 72L73 67L62 49L30 46Z'],
 [97,57,57,'d48d61','51282c','d29551','M57 0H139V56L100 60L65 51Z']],
 cyberhell:[
 [77,79,76,'b03b39','342144','47ecff','M31 0H128V74L85 82L47 75Z'],
 [84,78,74,'aa91bd','352e45','eba050','M48 0H135V85L101 74L80 79L62 68L52 47Z'],
 [102,82,57,'963f3c','442834','ff673b','M75 15H138L128 50L119 67L108 78L88 79L85 60Z'],
 [75,82,76,'494b87','252647','4bdafa','M32 0H130V89L91 78L65 84L39 75Z'],
 [80,72,70,'8ec7b3','115e72','5affff','M38 0H132V63L89 74L49 69Z'],
 [77,84,80,'e74018','412049','ff6a27','M30 0H128V78L90 85L60 87L43 80Z'],
 [76,86,70,'484149','28212e','dd7153','M7 0H149V60L108 68L89 86L51 83L40 65L9 60Z'],
 [78,55,54,'bec3de','302947','76eeff','M40 0H105L94 55L68 58L44 50Z']]
};
const roles=['yama','nira','taan','kan','boon','plerng','dam','guard'];
export function trainee(zone,kind='yama'){
  if(kind && typeof kind==='object'){
    if(kind.homeZone && kind.homeZone!=='global')zone=kind.homeZone;
    kind=kind.k;
  }
  if(!roles.includes(kind))kind='yama';
  if(!sources[zone+'-'+kind]) zone='th';
  const [cx,cy,height,skin,cloth,trim,path]=costumes[zone][roles.indexOf(kind)];
  const face=new Image();
  face.src=sources[zone+'-'+kind];
  const reverse=kind==='guard'||(zone==='west'&&['kan','boon','dam'].includes(kind));
  return {face,cx,cy,height,skin:'#'+skin,cloth:'#'+cloth,trim:'#'+trim,
    mask:new Path2D(path),reverse,kind,zone};
}
const ink='#220f21', mix=(a,b,t)=>a+(b-a)*t;
function ease(t){
  t=Math.max(0,Math.min(1,t));
  return t*t*(3-2*t);
}
function shape(g,color,points,width=1.6){
  g.beginPath();
  for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
  g.closePath();paint(g,color,width);
}
function oval(g,color,x,y,w,h,width=1.5){
  g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);paint(g,color,width);
}
function paint(g,color,width){
  g.fillStyle=color;g.fill();
  if(width){g.strokeStyle=ink;g.lineWidth=width;g.stroke();}
}
function shade(g,c,x,w){
  const l=g.createLinearGradient(x,0,x+w,0);
  l.addColorStop(0,c);l.addColorStop(.27,c);
  l.addColorStop(.67,c);l.addColorStop(1,'#271625');
  return l;
}
export function boulder(g,x,y,r){
  g.save();g.translate(x,y);g.scale(r/18,r/18);g.lineJoin='round';
  shape(g,'#534551',[-18,5,-16,-7,-9,-15,4,-18,15,-11,18,4,11,15,-5,18,-15,14],2);
  shape(g,'#897678',[-17,4,-15,-7,-9,-14,4,-17,14,-11,12,1,3,10,-8,9],0);
  shape(g,'#ccb39b',[-15,-7,-9,-14,4,-17,7,-12,-6,-7,-10,0],0);
  shape(g,'#aa9691',[-10,0,-5,-7,7,-12,5,-4,-2,3],0);
  shape(g,'#665765',[5,-4,14,-10,12,0,2,10,-2,3],0);
  shape(g,'#403644',[-7,10,3,10,16,3,10,14,-4,17],0);
  shape(g,'#ffe7cc',[-11,-11,-7,-15,2,-16,-6,-13],0);
  g.restore();
}
// Tapered, articulated cloth and a contrasting cuff at the wrist.
function limb(g,a,b,r,c,trim){
  g.save();g.translate(...a);
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
  g.rotate(Math.atan2(-dx,dy));
  shape(g,shade(g,c,-r,2*r),[-r,0,0,-r*.6,r,0,r*.85,d,-r*.85,d]);
  shape(g,'#ffffff28',[-r*.72,1,-r*.32,0,-r*.55,d-3],0);
  if(trim)shape(g,trim,[-r,d-7,r,d-7,r,d-2,-r,d-2],1);
  g.restore();
}
function hand(g,c,x,y,side){
  g.save();g.translate(x,y);g.scale(side,1);
  oval(g,shade(g,c,-7,14),0,0,7,7);
  for(let i=-1;i<=1;i++)oval(g,c,-3,i*3,4,2,.65);
  oval(g,c,1,-4,4,2.8,.9);
  g.restore();
}
export function handle(angle){
  return [-54-9*Math.sin(angle),-69+30*Math.cos(angle)];
}
export function drawTrainee(g,a,x,y,size,p={}){
  if(!a.face.naturalWidth)return;
  g.save();g.translate(x,y);g.scale((p.flip?-1:1)*size/160,size/160);
  g.lineJoin='round';
  const {kind,zone,skin,cloth,trim}=a;
  const wide=kind==='taan'||kind==='guard', w=wide?26:20;
  const carry=p.lift!=null, turning=p.angle!=null;
  const load=p.lift||0, reach=ease(load/.42), pull=ease((load-.42)/.58);
  const stride=2*(p.stride||0);
  const walk=Math.abs(Math.sin(Math.PI*stride)), side=stride<1?-1:1;
  const miss=Math.sin(Math.PI*(p.miss||0)), air=p.air||0;
  const bend=31*(reach-pull)+18*miss+(p.bend||0)+4*walk+(turning?3+3*Math.cos(p.angle):0);
  const lean=-14*(reach-pull)-18*miss-4*walk;
  const hip=-36+bend*.67, shoulder=-77+bend;
  const rx=mix(-36,-20,pull),ry=mix(-18,-60,pull)+4*walk;
  if(kind==='dam'&&zone!=='asia'){
    for(const d of [-1,1]){
      g.save();g.translate(lean,shoulder);g.scale(d,1);
      shape(g,cloth,[10,8,39,-12,52,-5,62,16,45,10,38,21,24,20,15,33]);
      shape(g,'#af444777',[18,8,38,-8,47,4,36,16,35,-1],0);g.restore();
    }
  }
  for(const d of [-1,1]){
    const forward=side===d, up=walk*(forward?15:0)+air*(d===1?14:7)+miss*(d===1?24:0);
    const fx=d*13+(forward?-19:12)*walk+miss*(d===1?18:-8)+air*6;
    const knee=[d*14-bend*.54-air*10+(forward?-15:7)*walk,hip*.5-6-up*.8];
    limb(g,[d*10,hip],knee,10,cloth);
    limb(g,knee,[fx,-6-up],8,'#362338',trim);
    g.save();g.translate(fx,-6-up);g.rotate((up*.03)*-1);
    shape(g,shade(g,'#633638',-13,21),[-13,1,-6,-5,6,-6,8,5,-13,5]);
    shape(g,trim,[-13,1,-7,2,7,1,7,4,-13,4],.7);g.restore();
  }
  function arm(d){
    const start=[lean+d*(w-3),shoulder+5];
    let hx=lean+28*d,hy=shoulder+36;
    if(carry){
      hx=mix(hx,rx+d*15,reach);hy=mix(hy,ry+6,reach);
    }else if(turning){
      if(d<0)[hx,hy]=handle(p.angle);
      else {hx+=10+6*Math.cos(p.angle);hy-=7+9*Math.sin(p.angle);}
    }else{
      hx+=d*(air*16+miss*23);hy-=air*30+miss*(d<0?57:30);
    }
    const elbow=[(start[0]+hx)/2+d*(8+pull*5),(start[1]+hy)/2+14*pull+9*(turning?1:miss+air)];
    limb(g,start,elbow,wide?13:10,cloth);
    oval(g,shade(g,cloth,start[0]-12,24),...start,wide?13:10,9);
    shape(g,trim,[start[0]-10,start[1],start[0]+10,start[1]-2,start[0]+8,start[1]+2,start[0]-9,start[1]+4],.8);
    limb(g,elbow,[hx,hy],10,cloth,trim);
    if(zone==='asia' && ['nira','yama'].includes(kind)){
      const x=mix(elbow[0],hx,.3),y=mix(elbow[1],hy,.3);
      for(let i=0;i<5;i++){
        const t=i*2*Math.PI/5;
        oval(g,'#ffb690',x+3*Math.cos(t),y+3*Math.sin(t),1.8,1.8,0);
      }
      oval(g,trim,x,y,1.5,1.5,.6);
    }
    if(turning&&d<0)limb(g,[hx+7,hy],[hx-9,hy],4,'#c77537',trim);
    hand(g,skin,hx,hy,d);
  }
  arm(-1);
  g.save();g.translate(lean,shoulder);
  const h=hip-shoulder,tail=(kind==='nira'||kind==='kan'?18:10)-bend*.37;
  g.transform(1,0,-lean*.68/h,1,0,0);
  shape(g,shade(g,cloth,-w,2*w),[-w,2,0,-10,w,1,w-4,h-9,w+4,h+tail,0,h+tail+3,-w-4,h+tail,-w+3,h-9]);
  shape(g,trim,[-w,1,-w+5,-1,4,24,0,28,-w+2,5],.9);
  shape(g,trim,[w-4,-2,w,2,-11,h,-16,h],.9);
  shape(g,'#32192b',[-w,h-12,w,h-12,w,h-3,-w,h-3]);
  oval(g,trim,-4,h-8,6,6);oval(g,'#a93137',-4,h-8,2.5,2.5,.8);
  shape(g,trim,[-w-2,h+tail-5,0,h+tail-2,w+2,h+tail-5,w+3,h+tail-1,0,h+tail+2,-w-3,h+tail-1],.8);
  for(const d of [-1,1]){
    const u=d*(w-8);
    shape(g,trim,[u,h,u+3,h+4,u,h+8,u-3,h+4],.7);
    if(zone==='west')for(let i=0;i<4;i++)oval(g,'#cfb798',d*(9+i*4),7-i*3,5,5,.6);
  }
  g.restore();
  g.save();g.translate(lean-4,shoulder-3);g.rotate(-.24*(reach-pull)-.46*miss+.1*air);
  const s=zone==='asia'&&kind==='guard'?1.16:
    zone==='cyberhell'&&kind==='taan'?1.04:a.height/a.cy;
  g.scale(a.reverse?-s:s,s);g.translate(-a.cx,-a.cy);g.clip(a.mask);
  g.drawImage(a.face,0,0,160,160);g.restore();
  // The front knee folds out from under the tunic during the squat.
  if(reach-pull>.2){
    const k=reach-pull;
    oval(g,shade(g,cloth,-12,23),3,hip+4,11*k,10*k);
    shape(g,trim,[-4,hip+1,9,hip+5,8,hip+8,-5,hip+4],.7);
  }
  if(carry){
    boulder(g,rx,ry,18);
    if(reach===1)hand(g,skin,rx-15,ry+6,-1);
  }
  arm(1);
  if(miss>.15){
    for(const d of [-1,0,1]){
      g.save();g.translate(lean-45,shoulder-46);g.rotate(-.65+d*.57);
      shape(g,'#ffce45',[-2,-9,0,-9,3,-21,-4,-21],1);g.restore();
    }
  }
  g.restore();
}
