import {bolt,beam,glow,wash,flare,ring,slashTex,waveTex,featherTex,stamp,embers,hash} from './fx-soft.js';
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

// TV6-V: soft light versions of the per-move paths. Same timings as before; every shape is a pre-rendered soft texture or a
// stack of glows (see fx-soft.js), never a thin hard stroke.
function blade(c,t,h,sign,age,color) {
  if (age<0 || age>350) return;
  const p=clamp(age/105), a=clamp((350-age)/215);
  c.save(); c.translate(t.x,t.y); c.rotate(sign*.78);
  const tx=slashTex(color); c.globalAlpha=a*.9; if(tx) c.drawImage(tx,-h*1.15,-h*.3,h*2.3*p+1,h*.6);
  c.restore();
  flare(c,t.x,t.y,h*.85,color,a*.7*clamp((age+20)/90));
}

function lightning(c,x,y,endX,endY,width,seed,a,color) {
  bolt(c,x,y,endX,endY,width*.62,color||'#45ceff',a,seed,2);
  glow(c,x,y,width*2.2,color||'#45ceff',a*.3);
}

function curtain(c,t,h,age,pairs,base,plume) {
  const a=clamp((age+500)/180)*clamp((550-age)/350);
  const bottom=mix(0,t.feet,clamp((age+400)/400));
  const edge=h*(.48+1.45*(1-clamp((age+390)/450)));
  for (const sign of [-1,1]) {
    // soft shafts falling away from the edge, then one bright core at the edge
    for (let i=0;i<7;i++) {
      const x=t.x+sign*(edge+i*h*.3);
      beam(c,x,0,x,Math.max(2,bottom*(.94+.06*Math.sin(i))),h*(.5+.1*(i%2)),base,a*(1-i/8)*(.2+.3*Math.cos(i*.9+age*.004)**2));
    }
    beam(c,t.x+sign*edge,0,t.x+sign*edge,Math.max(2,bottom),h*1.5,base,a*.42);
    beam(c,t.x+sign*edge,0,t.x+sign*edge,Math.max(2,bottom),h*.8,plume,a*.55);
    beam(c,t.x+sign*edge,0,t.x+sign*edge,Math.max(2,bottom),h*.2,'#fff6c8',a*.4);
    glow(c,t.x+sign*edge,Math.max(2,bottom),h*.8,plume,a*.7);
  }
  wash(c,t.x,t.feet,h*2.6,h*.7,base,a*.55);
  // Falling pinions, with a lit rim.
  c.globalCompositeOperation='source-over';
  const tex=featherTex('#160f27',plume), tex2=featherTex(base,plume);
  for(let i=0;i<pairs*2;i++) {
    const p=clamp((age+460-i%5*54)/950), al=a*Math.sin(p*Math.PI);
    const x=t.x+h*(Math.sin(i*19)*2.9+.4*Math.sin(p*6+i)), y=t.feet*p*(.65+i%6*.1), sz=h*(.45+.12*(i%3));
    stamp(c,i%2?tex2:tex,x,y,sz*.6,sz*1.2,i+2*p,al);
  }
  c.globalCompositeOperation='lighter';
  for(let i=0;i<pairs*2;i+=2) {
    const p=clamp((age+460-i%5*54)/950);
    glow(c,t.x+h*(Math.sin(i*19)*2.9+.4*Math.sin(p*6+i)),t.feet*p*(.65+i%6*.1),h*.28,plume,a*Math.sin(p*Math.PI)*.45);
  }
}

export function drawSpecial(c,key,s,targets,hits,ms,style) {
  const t=targets[0], age=ms-hits[0], h=Math.max(36,Math.min(145,t.h));
  const a=clamp((330-age)/230);
  c.globalCompositeOperation='lighter';
  if (key==='shadowCleaver') {
    blade(c,t,h*1.18,-1,age+120,'#ae26ff');
    blade(c,t,h,1,age-20,'#9811ff');
  } else if (key==='musashi') {
    blade(c,t,h*1.1,1,age+225,'#1e90ff');
    blade(c,t,h*1.1,-1,age+55,'#38dcff');
  } else if (key==='judgment' && age>=-300 && age<420) {
    // fix 1 (owner 14 Dec): Yama's finishing cut is a crescent sword-wave thrown from the blade to the target, not a star. It flies, trails light and sparks,
    // then bursts into slash marks across the target. Contact time (age 0) is unchanged.
    const q=clamp(1+age/300), p=Math.pow(q,1.35), sx=s.r-s.h*.05, sy=s.y-s.h*.12;
    const ang=Math.atan2(t.y-sy,t.x-sx), px=mix(sx,t.x,p), py=mix(sy,t.y,p);
    const size=h*(1.25+1.55*p), fly=age<0?clamp((age+300)/70):1, out=age<0?1:clamp((160-age)/160);
    const wt=waveTex('#ff4a1f','#ffb02e');
    if (age<160) {
      const al=fly*out;
      // light trail along the whole path, then fading sparks left behind
      beam(c,sx,sy,px,py,size*.34,'#ffcf70',.55*al,'trail');
      beam(c,sx,sy,px,py,size*.13,'#fff6d2',.7*al,'trail');
      for (let j=0;j<14;j++) {
        const pq=p-(j+1)*.045; if (pq<0) break;
        const k=1-j/14, off=(hash(j,5)-.5)*size*.9*(j/14+.25);
        glow(c,mix(sx,t.x,pq)-Math.sin(ang)*off,mix(sy,t.y,pq)+Math.cos(ang)*off,h*(.07+.05*hash(j,3))*(.4+k),j%3?'#ffd97a':'#ff7a2a',al*k*.9);
      }
      glow(c,px,py,size*.6,'#ff9a2e',al*.5);
      stamp(c,wt,px,py,size,size,ang,al*.95*(1+Math.max(0,age)/400));
      glow(c,px+Math.cos(ang)*size*.22,py+Math.sin(ang)*size*.22,size*.2,'#ffffff',al*.6);
    }
    if (age>=0) {
      // burst: three near-parallel slash marks rake across the target (parallel on purpose: crossing marks read as a star), widen and fade
      const e=clamp(age/110), grow=1-Math.pow(1-e,3), f=clamp((420-age)/300);
      [['#ffb02e',-.52,3.1,.46,0],['#ff5a2a',-.4,2.5,.32,.3],['#fff1b8',-.64,2.1,.24,-.3]].forEach(([col,rot,len,thick,off],j)=>{
        const tx=slashTex(col), L=h*len*(.4+.6*grow), W=h*thick*(.7+.3*grow);
        stamp(c,tx,t.x-Math.sin(rot)*h*off+h*.1*(1-grow)*(-1),t.y+Math.cos(rot)*h*off,L,W*(j?1:1.2),rot,f*(1-j*.12));
      });
      glow(c,t.x,t.y,h*(.5+grow*.7),'#ffd97a',f*.4); glow(c,t.x,t.y,h*.35*(1-e*.4),'#ffffff',clamp((160-age)/160)*.4);
    }
  } else if (key==='beam' && age>=-160 && age<420) {
    const x=s.x-s.h*.13, y=s.top+s.h*.23;
    const left=Math.min(...targets.map(b=>b.l))-h*.65;
    const mid=targets.reduce((sum,b)=>sum+b.y,0)/targets.length;
    const p=clamp(1+age/160), end=mix(x,left,p), ey=mix(y,mid,p);
    const power=clamp((420-age)/170), pulse=.91+.09*Math.sin(ms*.06);
    beam(c,x,y,end,ey,h*1.4*pulse,'#0a6dc0',power*.4);
    beam(c,x,y,end,ey,h*.95*pulse,'#12b4ea',power*.55);
    beam(c,x,y,end,ey,h*.42,'#51fff2',power*.6);
    beam(c,x,y,end,ey,h*.14,'#ffffff',power*.75);
    for(let j=0;j<2;j++) {
      const dy=Math.sin(ms*.027+j*3.1)*h*.3;
      beam(c,x,y,end,ey+dy,h*.14,'#51fff2',power*.5);
    }
    glow(c,x,y,h*1.0,'#2fd0f0',power*.7); glow(c,x,y,h*.4,'#ffffff',power*.6); flare(c,end,ey,h*.8,'#51fff2',power*.6*p);
    // motes streaming down the beam, and light spilling on the floor along it
    for(let j=0;j<18;j++) {
      const q=((ms*.0016+j/18)%1), bx=mix(x,end,q), by=mix(y,ey,q)+Math.sin(j*3+ms*.01)*h*.25;
      glow(c,bx,by,h*.13,'#ffffff',power*.7*Math.sin(q*Math.PI));
    }
    wash(c,(x+end)/2,(t.feet+s.feet)/2,Math.abs(x-end)/2,h*.5,'#12b4ea',power*.3);
  } else if ((style?.motif==='storm'||key==='revokeBolt'||key==='thunder') && age>=-200 && age<330) {
    const seed=Math.floor(ms/65), vio=key==='revokeBolt', ink=vio?'#af45ff':'#45ceff';
    if (age<95) lightning(c,s.x-s.h*.31,0,s.x-s.h*.3,s.top+s.h*.06,h*.081,seed,clamp((95-age)/110));
    if (age>=-95) targets.forEach((b,i)=>{
      // The full-arena grid already covers every target. Share its bolts
      // across the formation, keeping at least one strike on each recipient.
      const n=key==='revokeBolt' ? Math.ceil(style.count/targets.length) : style?.count||2;
      const pw=clamp(1+age/95);
      for(let j=0;j<n;j++) lightning(c,b.x+h*(j-(n-1)/2)*1.6,0,b.x+h*(j-(n-1)/2)*.2,b.y*pw,
        h*(j ? .09 : .17),seed+i*3+j,Math.max(a,.0)*1.0+ (age<40?.25:0),ink);
      // sky flash above and charred light where it lands
      if (age>-60) { glow(c,b.x,0,h*2.2,ink,a*.3); wash(c,b.x,b.feet,h*2,h*.5,ink,a*.35); flare(c,b.x,b.y,h*.9,ink,a*.35); }
    });
  } else if (style?.motif==='wings'||key==='curtain') {
    const wind=key==='featherGale';
    curtain(c,t,h,age,style?.count||8,wind?'#28eda5':'#ffaf29',wind?'#9fffe4':'#ffd361');
  } else if ((key==='charge'||key==='punch') && age>-320 && age<100) {
    const p=clamp((age+320)/320), col=key==='charge'?'#ff892c':'#41cfff', fx=mix(s.x,t.x+h*.55,p), al=Math.sin(p*Math.PI);
    for(let i=0;i<4;i++) {
      const y=mix(s.feet,t.feet,p)-s.h*(.18+i*.2);
      beam(c,mix(s.x,fx,.12),y,fx,y,s.h*.34,i%2?'#ffe3a0':col,.45*al,'trail');
    }
    glow(c,fx,mix(s.feet,t.feet,p)-s.h*.45,s.h*.8,col,.7*al);
    embers(c,{x:fx,y:mix(s.feet,t.feet,p),t:ms-(hits[0]-320),n:14,seed:9,col,arc:[-3.4,-2.5],v:[60,220],g:-40,drag:2,life:[300,520],size:[18,4],spread:s.h*.3,a:.8*al,streak:.2});
  }
  c.globalAlpha=1;
}
