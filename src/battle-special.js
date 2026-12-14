// Stage-local paths. The battle FX engine owns the clock, sprites, particles and damage labels.
export const arenaMoves = {
  colMove4:'charge', colMove7:'beam', colMove8:'punch', colMove9:'thunder', colMove10:'curtain'
};
export const contactMs = {
  charge:390, punch:390, beam:560, thunder:620, curtain:510,
  copperInferno:530, karmaFracture:490, judgment:520
};
const clamp = x => Math.min(1,Math.max(0,x));
const mix = (a,b,p) => a+(b-a)*p;

// Stroke a luminous core and a wider, translucent corona without a blur filter.
function light(c, points, color, width, alpha=1) {
  c.save();
  c.lineJoin='round'; c.lineCap='round';
  c.beginPath();
  for (const [x,y] of points) c.lineTo(x,y);
  for (const [scale,a] of [[1.9,.16],[1,.7],[.44,1]]) {
    c.globalAlpha=alpha*a;
    c.strokeStyle=scale<1?'#fffef1':color;
    c.lineWidth=width*scale;
    c.stroke();
  }
  c.restore();
}

function blade(c,t,h,sign,age,color) {
  if (age<0 || age>350) return;
  const p=clamp(age/105), a=clamp((350-age)/215);
  c.save(); c.translate(t.x,t.y); c.rotate(sign*.78);
  for (const [w,ink] of [[.14,color],[.046,'white']]) {
    c.globalAlpha=a;
    c.fillStyle=ink;
    c.beginPath(); c.moveTo(-h*1.35,0); c.lineTo(0,-w*h);
    c.lineTo(h*(2.7*p-1.35),0); c.lineTo(0,w*h*.42); c.fill();
  }
  c.restore();
}

function lightning(c,x,y,endX,endY,width,seed,a,color) {
  const pts=[[x,y]];
  for (let i=1;i<16;i++) {
    const r=Math.sin(i*17+seed*31)*Math.cos(i*5+seed);
    const px=mix(x,endX,i/16)+r*width*2.4, py=mix(y,endY,i/16);
    pts.push([px,py]);
    if (i%4===0) light(c,[[px,py],[px+r*width*6,py+width*2],[px+r*width*5,py+width*3],[px+r*width*9,py+width*6]],'#648eff',width*.24,a);
  }
  light(c,[...pts,[endX,endY]],color||'#45ceff',width,a);
}

function curtain(c,t,h,age,pairs,base,plume) {
  const a=clamp((age+500)/180)*clamp((550-age)/350);
  const bottom=mix(0,t.feet,clamp((age+400)/400));
  const edge=h*(.48+1.45*(1-clamp((age+390)/450)));
  const gold=c.createLinearGradient(0,0,0,t.feet);
  gold.addColorStop(0,'#ff9e39'); gold.addColorStop(.68,'#fff99e'); gold.addColorStop(1,'#ffb331');
  c.save();
  for (const sign of [-1,1]) {
    for (let i=0;i<36;i++) {
      const x=t.x+sign*(edge+i*h*.045);
      c.globalAlpha=a*(1-i/36)*(.2+.43*Math.cos(i*.57+age*.004)**2);
      c.fillStyle=gold;
      c.fillRect(x,0,sign*h*.047,bottom*(.94+.06*Math.sin(i)));
    }
    light(c,[[t.x+sign*edge,0],[t.x+sign*edge,Math.max(1,bottom)]],'#ffab36',h*.06,a);
  }
  // Falling pinions, with a cut in each vane and a fine gold quill.
  c.globalCompositeOperation='source-over';
  for(let i=0;i<pairs*2;i++) {
    const p=clamp((age+460-i%5*54)/950);
    c.save(); c.globalAlpha=a*Math.sin(p*Math.PI);
    c.translate(t.x+h*(Math.sin(i*19)*2.9+.4*Math.sin(p*6+i)),t.feet*p*(.65+i%6*.1));
    c.rotate(i+2*p); c.scale(h*(.45+.12*(i%3)),h*(.45+.12*(i%3)));
    c.fillStyle=i%2?'#160f27':plume; c.beginPath();
    c.moveTo(0,.4); c.quadraticCurveTo(-.35,-.1,.1,-.6); c.quadraticCurveTo(.23,-.28,.12,0);
    c.lineTo(.04,.14); c.lineTo(.11,.09); c.lineTo(0,.4); c.fill();
    c.strokeStyle=base;c.lineWidth=.023; c.stroke(); c.beginPath(); c.moveTo(-.05,.55); c.quadraticCurveTo(0,.16,.06,-.36); c.stroke();
    c.restore();
  }
  c.restore();
}

export function drawSpecial(c,key,s,targets,hits,ms,style) {
  const t=targets[0], age=ms-hits[0], h=Math.max(36,Math.min(145,t.h));
  const a=clamp((330-age)/230);
  c.globalCompositeOperation='lighter';
  if (key==='shadowCleaver') {
    blade(c,t,h*1.18,-1,age+120,'#ae26ff');
    blade(c,t,h,1,age-20,'#9811ff');
  } else if (key==='musashi') {
    blade(c,t,h,1,age+225,'#008cff');
    blade(c,t,h,-1,age+55,'#38dcff');
  } else if (key==='judgment' && age>=-280 && age<165) {
    const p=clamp(1+age/280), r=h*(.52+.9*p);
    c.save();
    c.translate(mix(s.r,t.x,p),mix(s.y,t.y,p)); c.rotate(-.22);
    c.globalAlpha=clamp((165-age)/165);
    for(let j=0;j<9;j++) {
      const y=r*(j-4)/5, x=-.65*y*y/r;
      light(c,[[x-r*(.41+.23*Math.sin(j*5)),y],[x,y]],'#ffac2b',h*.022,.75*c.globalAlpha);
    }
    for (const [offset,ink,w] of [[-.33,'#b93418',.22],[-.14,'#ff9225',.26],[0,'#ffe478',.21],[.02,'white',.105]]) {
      const x=r*offset;
      c.fillStyle=ink; c.beginPath(); c.moveTo(x-r*.66,-r);
      c.quadraticCurveTo(x+r*.7,0,x-r*.66,r);
      c.quadraticCurveTo(x+r*(.7-w*2),0,x-r*.66,-r); c.fill();
    }
    c.restore();
  } else if (key==='beam' && age>=-160 && age<420) {
    const x=s.x-s.h*.13, y=s.top+s.h*.23;
    const left=Math.min(...targets.map(b=>b.l))-h*.65;
    const mid=targets.reduce((sum,b)=>sum+b.y,0)/targets.length;
    const p=clamp(1+age/160), end=mix(x,left,p), ey=mix(y,mid,p);
    const power=clamp((420-age)/170);
    light(c,[[x,y],[end,ey]],'#12b4ea',h*(.91+.09*Math.sin(ms*.06)),power);
    for(let j=0;j<4;j++) {
      const dy=Math.sin(ms*.027+j*1.6)*h*.36;
      light(c,[[x,y],[end,ey+dy]],'#51fff2',h*.036,power);
    }
  } else if ((style?.motif==='storm'||key==='revokeBolt'||key==='thunder') && age>=-200 && age<330) {
    const seed=Math.floor(ms/65);
    if (age<95) lightning(c,s.x-s.h*.31,0,s.x-s.h*.3,s.top+s.h*.06,h*.081,seed,clamp((95-age)/110));
    if (age>=-95) targets.forEach((b,i)=>{
      // The full-arena grid already covers every target. Share its bolts
      // across the formation, keeping at least one strike on each recipient.
      const n=key==='revokeBolt' ? Math.ceil(style.count/targets.length) : style?.count||2;
      for(let j=0;j<n;j++) lightning(c,b.x+h*(j-(n-1)/2)*1.6,0,b.x,b.y*clamp(1+age/95),
        h*(j ? .066 : .128),seed+i*3+j,a,key==='revokeBolt'?'#af45ff':'#45ceff');
    });
  } else if (style?.motif==='wings'||key==='curtain') {
    const wind=key==='featherGale';
    curtain(c,t,h,age,style?.count||8,wind?'#28eda5':'#ffaf29',wind?'#9fffe4':'#ffd361');
  } else if ((key==='charge'||key==='punch') && age>-320 && age<100) {
    const p=clamp((age+320)/320);
    for(let i=0;i<12;i++) {
      const y=mix(s.feet,t.feet,p)-s.h*(.12+i*.047);
      light(c,[[s.x,y],[mix(s.x,t.x+h*.55,p),y]],key==='charge'?'#ff892c':'#41cfff',h*.026,.6*Math.sin(p*Math.PI));
    }
  }
}
