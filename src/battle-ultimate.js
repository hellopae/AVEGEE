import {warmColorTasks,setMaster,glow,wash,flare,ring,beam,puff,embers,smoke,stamp,stampFrom,hash,hotOf,rgb,slashTex,waveTex,shardTex,batTex,pageTex,dragonHeadTex,featherTex,beamTex} from './fx-soft.js';
// Visuals only. Keys are lamp ids, enemy skill ids (including cardless moves), or training ids.
export const elements = {
  fire:['#ff491b','#ffcd56','orange'], water:['#098efa','#7fffff','blue'],
  lightning:['#4d63ff','#c5faff','blue'], shadow:['#8224dc','#fa95ff','violet'],
  light:['#ff9824','#fff597','gold'], orange:['#ff8a1f','#ffd27a','orange'], wind:['#00ba88','#bcffcf','green'],
  earth:['#be6131','#ffdf84','gold'], cyber:['#008bd6','#51fff5','green'],
  blade:['#387bfb','#ddffff','blue'], impact:['#ec2736','#ffb659','orange'],
  blood:['#a30944','#ff91ad','violet'], frost:['#2456fb','#7edbff','blue'],
  void:['#8a39ff','#ff85ff','violet']
};

const style = (theme, motif, count) => ({theme,motif,count});
export const ultimateStyles = Object.freeze({
  hanuman:style('fire','clouds',5),
  kumanthong:style('light','aegis',8),
  yomathat:style('fire','cleave',2),
  wukong:style('orange','mist',3),
  liangang:style('earth','chains',2),
  ryujin:style('water','dragon',1),
  musashi:style('blade','cross',2),
  eirlin:style('light','spears',1),
  jormungandr:style('water','coil',3),
  thor:style('lightning','storm',3),
  lucifer:style('light','wings',6),
  lupin:style('shadow','mask',2),

  karmaMirror:style('light','shards',8),
  armyCharge:style('impact','rush',5),
  gatekeeperBlow:style('impact','pillars',1),
  skyDash:style('wind','clouds',7),
  toweringPalm:style('impact','palm',5),
  greenDragonSweep:style('wind','dragon',2),
  oneCutNoRetreat:style('blade','cleave',1),
  wrathTide:style('water','dragon',3),
  cliffTail:style('earth','coil',1),
  simoCharge:style('wind','rush',3),
  faFuenSlash:style('lightning','cleave',1),
  blazeBlade:style('fire','cleave',3),
  noMoreHolding:style('fire','pillars',3),
  ledgerTide:style('shadow','pages',6),
  palmFromThrone:style('light','palm',5),
  featherGale:style('wind','wings',9),
  thornStorm:style('earth','spikes',11),
  shackleBreaker:style('impact','chains',1),
  hairClones:style('orange','mist',5),
  eightFang:style('blade','spikes',8),
  eightTailSweep:style('wind','coil',8),
  serpentDeluge:style('water','dragon',8),
  staffSweep:style('impact','orbit',10),
  gateSmash:style('earth','pillars',2),
  sealedWeight:style('earth','chains',3),
  lastLink:style('earth','orbit',6),
  sealPress:style('light','seal',4),
  lateVerdict:style('light','pillars',1),
  spearRain:style('light','spears',5),
  chosenSpear:style('blade','spears',1),
  threeShadows:style('shadow','mask',3),
  silverTongue:style('blade','coil',2),
  batStorm:style('shadow','bats',9),
  sipOfNight:style('blood','restore',5),
  triHowl:style('shadow','echo',3),
  triBite:style('shadow','spikes',6),
  tailTide:style('water','coil',2),
  worldCoil:style('shadow','coil',4),
  blueFlameClose:style('frost','pillars',4),
  overdueSeal:style('frost','seal',6),
  lanternNight:style('light','orbit',8),
  shortVerdict:style('blade','cross',1),
  scanBeam:style('cyber','scan',4),
  lockOn:style('cyber','seal',4),
  gateRush:style('cyber','rush',6),
  bellyHatch:style('cyber','pages',4),
  phishingFlood:style('cyber','chains',4),
  deleteRow:style('cyber','scan',1),
  revokeBolt:style('void','grid',3),
  restoreBackup:style('cyber','grid',6),
  logSweep:style('cyber','pages',7),
  systemRuling:style('cyber','seal',8),
  voiceLikeLove:style('blood','echo',4),
  stealBeat:style('cyber','mask',2),

  colMove1:style('blade','cleave',2),
  colMove2:style('shadow','cross',3),
  colMove3:style('impact','orbit',4),
  colMove4:style('earth','rush',8),
  colMove5:style('earth','shards',9),
  colMove6:style('water','rush',4),
  colMove7:style('cyber','beam',1),
  colMove8:style('impact','rush',7),
  colMove9:style('lightning','storm',2),
  colMove10:style('light','wings',8),

  copperInferno:style('fire','spikes',12),
  laborJudgment:style('earth','spikes',7),
  shadowCleaver:style('shadow','chains',2),
  karmaFracture:style('cyber','shards',6),
  teamJudgment:style('light','wave',12),
});

// TV6-V: every layer is soft light (outer glow, coloured body, hot core) stamped from the textures in fx-soft.js.
// Coordinates below are pixels in arena space; `h` is the target body height. Nothing here uses ctx.filter or shadowBlur.
const tau = Math.PI*2;
const unit = x => Math.min(1,Math.max(0,x));
const mix = (a,b,t) => a+(b-a)*t;
const polar = (a,r) => [r*Math.cos(a),r*Math.sin(a)];
const rg = (col,a) => { const k = rgb(col); return `rgba(${k[0]},${k[1]},${k[2]},${a})`; };
const dark = (col,k) => { const v = rgb(col); return '#'+v.map(x=>Math.round(x*k).toString(16).padStart(2,'0')).join(''); };
const smokeTone = { fire:'#6a3a20', earth:'#6a5238', impact:'#64383c', shadow:'#3a2458', blood:'#4a1c34', frost:'#4a6a8a', water:'#3f6a90', wind:'#4a7a68', light:'#a8905a', orange:'#d9893c', cyber:'#1d3a52', lightning:'#2c3560', blade:'#2c4468', void:'#3a1f62' };
const dust = { fire:1, earth:1, impact:1, shadow:1, blood:1 };

// ---- pre-hit paths -----------------------------------------------------------------------------
function dragon(c,s,t,h,p,n,base,edge,hot) {
  const dir = Math.sign(t.x-s.x)||1;
  const hx = mix(s.x,t.x,p), hy = mix(s.y,t.y,p)-h*Math.sin(p*Math.PI)*.85;
  // body: a chain of soft glows trailing the head along the same arc, thinning toward the tail
  const len = 26+n*8;
  for (let j=len;j>=0;j--) {
    const q = Math.max(0,p-j*.011), bx = mix(s.x,t.x,q), by = mix(s.y,t.y,q)-h*Math.sin(q*Math.PI)*.85+Math.sin(j*.55+p*9)*h*.14*(j/len);
    const k = 1-j/len, r = h*(.16+.34*k);
    c.globalAlpha = .55*k+.1; glow(c,bx,by,r*1.5,base,c.globalAlpha);
    if (j%2===0) glow(c,bx,by,r*.62,hot,.6*k);
  }
  glow(c,hx,hy,h*1.2,base,.65); glow(c,hx,hy,h*.55,hot,.7);
  c.save(); c.translate(hx,hy); c.scale(dir,1);
  const w = 256*(h/86), hh = 160*(h/86);
  stamp(c,dragonHeadTex(base,edge),-w*.12,-hh*.05,w,hh,0,.95);
  c.restore();
}
// fix 2 (owner 14 Dec): the lamp Ryujin breathes a beam of water light from its mouth at every enemy instead of throwing a wedge. Same layered recipe as the "beam" special
// (battle-special.js): wide soft blue edge, sea-green body, white-hot core, motes streaming along it; water tones.
const mouthOf = s => s.mouth ?? { x:s.r-s.h*.07, y:s.top+s.h*.33 };
function waterBeam(c,s,targets,h,age,ms) {
  const m = mouthOf(s), ext = unit(1+age/200), power = unit((330-age)/170)*unit((age+270)/90), pulse = .92+.08*Math.sin(ms*.06);
  targets.forEach((b,i) => {
    const ex = mix(m.x,b.x,ext), ey = mix(m.y,b.y,ext), w = h*(1-.12*(targets.length>1?1:0));
    beam(c,m.x,m.y,ex,ey,w*1.05*pulse,'#0a6dc0',power*.38);
    beam(c,m.x,m.y,ex,ey,w*.7*pulse,'#12b4ea',power*.55);
    beam(c,m.x,m.y,ex,ey,w*.38,'#3ff0cf',power*.6);
    beam(c,m.x,m.y,ex,ey,w*.13,'#ffffff',power*.85);
    for (let j=0;j<16;j++) {   // spray and sparks riding the beam
      const q = (ms*.0017+j/16+i*.13)%1, bx = mix(m.x,ex,q), by = mix(m.y,ey,q)+Math.sin(j*3+ms*.01+i)*w*.3;
      glow(c,bx,by,w*(.08+.07*hash(j,i+4)),j%3?'#e9ffff':'#7ffaf0',power*.75*Math.sin(q*Math.PI));
    }
    if (ext>.95) glow(c,ex,ey,h*.9,'#2fd0f0',power*.5);
  });
  glow(c,m.x,m.y,h*.75,'#12b4ea',power*.7); glow(c,m.x,m.y,h*.32,'#ffffff',power*.8);
}
function rush(c,s,last,h,u,n,base,edge,hot,scan,age) {
  const fx = mix(s.x,last.x,u), fy = mix(s.y,last.y,u);
  if (scan) {
    const wid = n===1 ? h*.7 : h*.4;
    beam(c,s.x,s.y,fx,fy,wid*1.3,base,.5);
    beam(c,s.x,s.y,fx,fy,wid*.55,edge,.85);
    glow(c,fx,fy,wid*1.1,hot,.8);
    for (let j=0;j<3;j++) { const q = unit(u-j*.12-age*.001); glow(c,mix(s.x,fx,q),mix(s.y,fy,q),h*.22,'#ffffff',.55); }
    return;
  }
  // charge: a few broad ribbons that taper and overlap into a bright wedge, with a hot front
  const k = Math.min(n,5);
  for (let i=0;i<k;i++) {
    const y = (i-(k-1)/2)*h*.23, tail = unit(u*1.15-.12-i*.02);
    beam(c,mix(s.x,fx,tail*.5),mix(s.y,fy,tail*.5)+y,fx,fy+y*.7,h*(.42-Math.abs(i-(k-1)/2)*.07),i%2?edge:base,.34,'trail');
  }
  beam(c,s.x,s.y,fx,fy,h*.2,hot,.5,'trail');
  glow(c,fx,fy,h*.95,edge,.6); glow(c,fx,fy,h*.45,'#ffffff',.65);
}
function grid(c,w,h,p,base,edge) {
  const step = w/14; c.save(); c.lineCap = 'round';
  c.beginPath();
  for (let j=0;j<h/step;j++) for (let i=0;i<14;i++) {
    const seed = Math.sin(i*41+j*73), x = (i+seed*p*2)*step, y = (j+Math.cos(i+j*3)*p*p*4)*step;
    c.moveTo(x+seed*p*step,y); c.lineTo(x+step,y+p*step*.33); c.lineTo(x+step,y+step);
  }
  const a0 = c.globalAlpha;
  for (const [m,al,ink] of [[3.4,.3,edge],[1.2,.8,'#ffffff']]) { c.globalAlpha = a0*al; c.lineWidth = m; c.strokeStyle = ink; c.stroke(); }
  c.restore();
  c.globalCompositeOperation = 'lighter';
}

// ---- per-motif emblem at one target --------------------------------------------------------------
function emblem(c,motif,o) {
  const {x,y,h,p,a,f,n,i,base,edge,hot,feet} = o, al = f*(o.reduced?.55:1);
  if (motif==='seal'||motif==='aegis') {
    ring(c,x,y,h*mix(.8,1.12,unit(a/250)),edge,al*.9,1,a*.0012,i+5);
    ring(c,x,y,h*.7,base,al*.75,1,-a*.0016,i+7);
    for (let j=0;j<n;j++) { const [px,py] = polar(tau*j/n+a*.0012,h*.92); glow(c,x+px,y+py,h*.13,hot,al*.9); }
    if (motif==='aegis') {
      c.save(); c.translate(x,y); c.scale(h,h);
      const path = () => { c.beginPath(); c.moveTo(0,-.66); c.lineTo(.54,-.43); c.quadraticCurveTo(.54,.38,0,.68); c.quadraticCurveTo(-.54,.38,-.54,-.43); c.closePath(); };
      const g = c.createRadialGradient(0,-.05,0,0,-.05,.72); g.addColorStop(0,'rgba(255,250,225,.6)'); g.addColorStop(.6,rg(base,.3)); g.addColorStop(1,rg(base,0));
      c.globalAlpha = al; c.fillStyle = g; path(); c.fill();
      c.lineJoin = 'round';
      for (const [w,k,ink] of [[.14,.1,base],[.06,.3,edge],[.018,.95,'#ffffff']]) { c.globalAlpha = al*k; c.lineWidth = w; c.strokeStyle = ink; path(); c.stroke(); }
      c.restore();
      flare(c,x,y,h*.8,'#fffedc',al);
    }
  } else if (motif==='chains') {
    for (let j=0;j<n;j++) {
      const ang = (j-(n-1)/2)*.55, ca = Math.cos(ang), sa = Math.sin(ang);
      beam(c,x-ca*h*1.7,y-sa*h*1.7,x+ca*h*1.7,y+sa*h*1.7,h*.1,edge,al*.35);
      for (let k=-6;k<=6;k++) {
        const d = h*(k*.245+Math.sign(k)*p*.72), px = x+ca*d, py = y+sa*d;
        ring(c,px,py,h*.19,k%2?edge:base,al*.9,k%2?.62:.3,ang+(k%2?Math.PI/2:0),k+j);
        glow(c,px,py,h*.12,hot,al*.4);
      }
    }
  } else if (motif==='spears'||motif==='pillars') {
    const spear = motif==='spears';
    c.save(); c.translate(x,y); if (spear) c.rotate(.42);
    for (let j=0;j<n;j++) {
      const px = (j-(n-1)/2)*h*.45, tipY = spear ? h*(.5-(1-p)*.72-Math.abs(px/h)*.23) : feet-y;
      const w = spear ? h*.34 : h*.7*(1-.35*unit(a/420));
      c.globalCompositeOperation = 'lighter';
      beam(c,px,-h*3.2,px,tipY,w*1.9,base,al*.6);
      beam(c,px,-h*3.2,px,tipY,w*.8,edge,al*.8);
      beam(c,px,-h*3.2,px,tipY,w*.24,'#ffffff',al*.8);
      glow(c,px,tipY,w*1.3,hot,al*.9); flare(c,px,tipY,w*1.7,edge,al*.7);
    }
    c.restore();
    if (!spear) embers(c,{x,y:feet,t:a,n:16,seed:i+3,col:hot,arc:[-2.1,-1.05],v:[260,640],g:-120,drag:1.4,life:[420,820],size:[14,3],spread:h*.9,delay:160,a:al});
  } else if (motif==='coil') {
    for (let j=0;j<n;j++) {
      const ang = .13*(j+1), cs = Math.cos(ang), sn = Math.sin(ang), rx = h*(1.27-.48*p), ry = rx*.32, oy = (j-(n-1)/2)*.33*h, th0 = p*4+j;
      for (let k=0;k<44;k++) {
        const u = k/44, t = th0+u*5.85, ex = Math.cos(t)*rx, ey = Math.sin(t)*ry+oy;
        const sz = h*.24*(.25+.75*Math.sin(u*Math.PI)**.7)*(.6+.4*u), px = x+ex*cs-ey*sn, py = y+ex*sn+ey*cs;
        glow(c,px,py,sz,j%2?edge:base,al*(.25+.7*u));
        if (k%3===0) glow(c,px,py,sz*.45,hot,al*.55*u);
      }
    }
  } else if (motif==='echo') {
    for (let j=0;j<n;j++) ring(c,x,y,h*(.25+p*1.55+j*.33),j%2?edge:base,al*(1-j/(n+1))*.85,1,j*.7,j+2);
  } else if (motif==='mist'||motif==='clouds') {
    for (let j=0;j<n;j++) {
      const [px,py] = polar(tau*j/n+(motif==='clouds'?a*.002:0),h*(.28+p*.86));
      puff(c,x+px,y+py,h*.62,j%2?edge:base,al*.7,j+a*.001,j);
      glow(c,x+px,y+py,h*.3,hot,al*.4);
    }
  } else if (motif==='palm') {
    c.save(); c.translate(x,y); c.rotate(-.42); c.translate(0,h*(.43-p*.55));
    for (let j=0;j<5;j++) {
      const sx = (j-2)*h*.17, tx = (j-2)*h*.34, ty = -h*(1.13-.16*(j-2)**2*.5)-h*.3;
      beam(c,sx,0,tx,ty,h*.4,base,al*.55,'ray'); beam(c,sx,0,tx,ty,h*.15,'#ffffff',al*.8,'ray');
    }
    glow(c,0,h*.17,h*.95,base,al*.8); glow(c,0,h*.17,h*.5,hot,al); c.restore();
  } else if (motif==='cross'||motif==='cleave') {
    const t = slashTex(edge);
    for (let j=0;j<n;j++) for (const sign of motif==='cross'?[-1,1]:[-1]) {
      const reveal = unit(a/120), ang = sign*(.77+j*.1), oy = (j-(n-1)/2)*.18*h;
      c.save(); c.translate(x,y+oy); c.rotate(ang); if (sign>0) c.scale(1,-1);
      if (t) { c.globalAlpha = al*.85; c.drawImage(t,-h*1.7*reveal,-h*.3,h*3.4*reveal+1,h*.62); }
      c.restore();
    }
    flare(c,x,y,h*1.05,edge,al*.85*unit(1-a/300));
  } else if (motif==='mask') {
    for (let j=0;j<(n===3?3:1);j++) {
      c.save();
      c.translate(x+(n===3?(j-1)*.95*h:0),y+(n===3&&j===1?-.55*h:0)); const sc = (n===3?.65:1)*h; c.scale(sc,sc);
      for (const sign of [-1,1]) {
        c.save(); c.scale(sign,1); c.translate(n===2?p*.56:0,0);
        const path = () => { c.beginPath(); c.moveTo(0,-.28); c.lineTo(.78,-.59); c.quadraticCurveTo(.8,-.2,.64,.21); c.quadraticCurveTo(.5,.34,.33,.32); c.lineTo(0,.12); c.closePath(); };
        c.globalCompositeOperation = 'source-over';
        const g = c.createLinearGradient(0,-.5,.7,.3); g.addColorStop(0,'#2a1650'); g.addColorStop(1,'#0e0820'); c.globalAlpha = al*.92; c.fillStyle = g; path(); c.fill();
        c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round';
        for (const [w,k,ink] of [[.12,.12,edge],[.05,.35,edge],[.016,.95,'#ffffff']]) { c.globalAlpha = al*k; c.lineWidth = w; c.strokeStyle = ink; path(); c.stroke(); }
        c.restore();
      }
      c.restore(); flare(c,x+(n===3?(j-1)*.95*h:0),y+(n===3&&j===1?-.55*h:0)-h*.05,h*.4*(n===3?.65:1),edge,al*.7);
    }
  } else if (motif==='shards') {
    const t = shardTex(edge);
    for (let j=0;j<n;j++) {
      const ang = tau*j/n+p, [px,py] = polar(ang,h*(.56+p*1.15)), sz = h*(.62+.2*hash(j,1));
      stamp(c,t,x+px,y+py,sz,sz,ang+1.2,al);
      flare(c,x+px,y+py,sz*.45,hot,al*.6*(.5+.5*Math.sin(a*.03+j)));
    }
  } else if (motif==='orbit') {
    for (let j=0;j<n;j++) {
      const ang = tau*j/n+p*1.6, rad = h*(.56+p*1.15);
      for (let k=9;k>=0;k--) { const [px,py] = polar(ang-k*.075,rad); glow(c,x+px,y+py,h*.16*(1-k/12),k?edge:hot,al*(1-k/10)*.8); }
      const [hx,hy] = polar(ang,rad); glow(c,x+hx,y+hy,h*.3,base,al); glow(c,x+hx,y+hy,h*.14,'#ffffff',al);
    }
  } else if (motif==='spikes') {
    const t = beamTex(edge,'ray'), t2 = beamTex('#ffffff','ray');
    for (let j=0;j<n;j++) {
      const ang = (n>1?j/(n-1)-.5:0)*2.7-Math.PI/2, len = h*(1.23+.68*Math.sin(j*7)**2)*(.6+.4*p)*1.15;
      stampFrom(c,t,x,y+h*.46,len,h*.34,ang,al*.9); stampFrom(c,t2,x,y+h*.46,len*.8,h*.12,ang,al*.8);
    }
    glow(c,x,y+h*.46,h*.7,base,al*.7);
  } else if (motif==='pages') {
    for (let j=0;j<n;j++) {
      const ang = tau*j/n+p, [px,py] = polar(ang,h*(.56+p*1.15));
      glow(c,x+px,y+py,h*.4,edge,al*.5);
      c.globalCompositeOperation = 'source-over';
      stamp(c,pageTex(edge),x+px,y+py,h*.5,h*.69,ang,al); c.globalCompositeOperation = 'lighter';
    }
  } else if (motif==='restore') {
    wash(c,x,y,h*.8,h*1.5,edge,al*.35);
    embers(c,{x,y:y+h*.45,t:a,n:n*5,seed:i+9,col:edge,arc:[-2.0,-1.1],v:[90,260],g:-90,drag:.8,life:[500,900],size:[22,6],spread:h*.6,delay:220,a:al,streak:.2});
    ring(c,x,feet,h*(.5+unit(a/300)*1.1),edge,al*.8,.26,0,i+11);
  } else if (motif==='bats') {
    for (let j=0;j<n;j++) {
      const ang = tau*j/n+p, [px,py] = polar(ang,h*(.56+p*1.15)); glow(c,x+px,y+py,h*.4,base,al*.35);
      c.globalCompositeOperation = 'source-over'; stamp(c,batTex(edge),x+px,y+py,h*.78,h*.39*(.7+.3*Math.sin(a*.04+j*2)),Math.sin(a*.03+j)*.2,al); c.globalCompositeOperation = 'lighter';
    }
  }
}

export function drawUltimate(c,style,s,targets,hits,ms,w,H,boss,reduced) {
  const {theme,motif,count:n} = style, [base,edge] = elements[theme], hot = hotOf(edge,.7);
  const age = ms-hits[0], t = targets[0], h = Math.min(H*.2,Math.max(H*.102,t.h));
  if (!reduced && age>=-440 && age<100) {
    const charge = unit((age+440)/280)*unit((100-age)/140), u = unit((age+440)/340);
    c.fillStyle = '#08051b'; c.globalAlpha = charge*.38; c.fillRect(0,0,w,H);
    c.globalCompositeOperation = 'lighter';
    wash(c,s.x,s.feet,h*1.8,h*.5,base,charge*.7);
    const cm = style===ultimateStyles.ryujin ? mouthOf(s) : s;   // fix 2: the dragon gathers its charge at the mouth, not on the chest
    if (motif==='mist') {   // blowing the fur: warm orange magic smoke curls around the caster and tufts of fur fly toward the enemies; no dome, no rings
      for (let j=0;j<6;j++) {
        const an = tau*j/6+ms*.004, r = h*(.2+.6*u*(.6+.4*hash(j,2)));
        puff(c,s.x+Math.cos(an)*r*1.1,s.y-h*.1+Math.sin(an)*r*.6,h*.5*(.5+u*.5),j%2?'#ff9a3c':'#ffb25a',charge*.5,j+ms*.001,j);
      }
      glow(c,s.x,s.y-h*.1,h*.7,'#ff9a3c',charge*.3);
      embers(c,{x:s.x,y:s.y-h*.1,t:Math.max(0,age+440),n:18,seed:3,col:'#ffd27a',v:[60,300],g:-30,drag:1.5,life:[320,640],size:[h*.12,h*.03],spread:h*.35,a:.85,streak:.2});
    } else
    if (motif==='wave') { glow(c,s.x,s.y,h*.9,base,charge*.4); glow(c,s.x,s.y,h*.4,edge,charge*.6); } else
    glow(c,cm.x,cm.y,h*(1.55+.15*Math.sin(ms*.02))*(cm===s?1:.6),base,charge*.6); glow(c,cm.x,cm.y,h*.8*(cm===s?1:.7),edge,charge*.85); glow(c,cm.x,cm.y,h*.34,'#ffffff',charge*.7);
    if (motif!=='wave'&&motif!=='mist') {   // the sword-wave gathers light at the blade only: no domes, no rings, no star of rays
      ring(c,s.x,s.y,h*(2.2-1.15*u),edge,charge*.8,1,ms*.0015,2);
      ring(c,s.x,s.feet,h*(2.7-1.4*u),base,charge*.7,.28,0,4);
      const rt = beamTex(edge,'ray');
      for (let j=0;j<8;j++) stampFrom(c,rt,cm.x,cm.y,h*(2.4-1.0*u)*(cm===s?1:.6),h*.5,ms*.0007+j*tau/8,charge*.3);
    }
    c.globalCompositeOperation = 'source-over';
  }
  c.globalCompositeOperation = 'lighter';
  if (!reduced && motif==='grid') {
    c.globalAlpha = unit((age+240)/260)*unit((500-age)/340)*.6;
    const shatter = unit((age+20)/410);
    grid(c,w,H,theme==='void'?shatter:1-shatter,base,edge);
  }
  if (!reduced && age>=-270 && age<330 && ['dragon','scan','rush'].includes(motif)) {
    const u = unit(1+age/270), last = targets.reduce((a,b)=>Math.abs(b.x-s.x)>Math.abs(a.x-s.x)?b:a);
    setMaster(unit(u*3)*unit((330-age)/220));
    // fix 2: the lamp Ryujin breathes a water beam from its mouth (waterBeam); other dragon moves keep the flying dragon
    if (motif==='dragon') { if (style===ultimateStyles.ryujin) waterBeam(c,s,targets,h,age,ms); else dragon(c,s,last,h,u,n,base,edge,hot); }
    else rush(c,s,last,h,u,n,base,edge,hot,motif==='scan',age);
    setMaster(1);
  }
  const tone = dark(base,.3), inten = (({light:.72,orange:.8,fire:.9,earth:.88})[theme]||.95)*((motif==='aegis'||motif==='restore')?.55:1);
  targets.forEach((b,i)=>{
    const a = ms-hits[i];
    if (a<0||a>640) return;
    // targets standing shoulder to shoulder would stack additive light into a white blob, so each one gives up some intensity
    setMaster(inten/(1+.45*targets.filter(o=>o!==b&&Math.abs(o.x-b.x)<h*1.8&&Math.abs(o.y-b.y)<h*1.2).length));
    const f = unit((640-a)/460), fast = unit((240-a)/240), grow = reduced ? .54 : 1-(1-unit(a/385))**3, k = boss?1.25:1;
    if (reduced) {
      setMaster(1);
      wash(c,b.x,b.feet,h*2,h*.55,base,f*.3);
      if (motif==='wave') glow(c,b.x,b.y,h*1.1,edge,f*.4); else { flare(c,b.x,b.y,h*1.1,edge,f*.3); ring(c,b.x,b.y,h*1.1,edge,f*.25,1,0,i+1); }
      emblem(c,motif==='grid'&&theme==='cyber'?'restore':motif,{x:b.x,y:b.y,h,feet:b.feet,p:.54,a,f,n,i,base,edge,hot,reduced:true});
      return;
    }
    // floor: the element lights the ground under the hit and the glow lingers
    wash(c,b.x,b.feet,h*(2.0+grow*1.1)*k,h*(.58+grow*.28)*k,base,f*.7);
    if (motif==='wave') {   // the slash marks themselves are drawn by drawSpecial (battle-special.js); here only light on the floor, sparks and a little dust
      const share = Math.max(1,targets.length);
      embers(c,{x:b.x,y:b.y,t:a,n:Math.floor(34/share),seed:i*13+1,col:edge,v:[160,700],drag:2.4,g:220,life:[380,760],size:[h*.16,h*.03],streak:.8,a:.85});
      embers(c,{x:b.x,y:b.y+h*.1,t:a,n:12,seed:i*7+5,col:'#ff5a2a',v:[40,240],drag:1.2,g:-40,life:[520,900],size:[h*.2,h*.05],streak:0,a:.8});
      c.globalCompositeOperation = 'lighter'; setMaster(1);
      return;
    }
        // flash / bloom
    glow(c,b.x,b.y,h*(.7+grow*.5)*k,'#ffffff',fast*.15);
    flare(c,b.x,b.y,h*(.8+grow*.95)*k,edge,fast*.3+f*.04);
    // shock rings: one standing, one on the floor
    if (motif!=='mist') ring(c,b.x,b.y,h*(.35+grow*1.45)*k,base,f*.9,1,.2*i,i+1);   // (the Wukong clones leave slash marks, not a dome of rings)
    ring(c,b.x,b.feet,h*(.5+grow*2.1)*k,edge,f*.8,.26,0,i+3);
    // radiant shafts (tapered, soft) instead of polygons
    const rays = boss?14:10, t1 = beamTex(edge,'ray'), t0 = beamTex(base,'ray');
    for (let j=0;j<rays;j++) {
      const len = h*(.6+grow*(boss?2.3:1.6))*(.62+.38*Math.sin(j*41)**2), ang = tau*j/rays+.2*grow+.013*i;
      stampFrom(c,j%3?t1:t0,b.x,b.y,len,h*(.26+.18*hash(j,8))*k,ang,f*(boss?.65:.55));
    }
    emblem(c,motif==='grid'&&theme==='cyber'?'restore':motif,{x:b.x,y:b.y,h,feet:b.feet,p:unit((a+56)/380),a,f:unit((600-a)/420),n,i,base,edge,hot,boss});
    // sparks that live: shrink, cool, streak along their motion
    const share = Math.max(1,targets.length);
    embers(c,{x:b.x,y:b.y,t:a,n:Math.floor((boss?40:28)/share*1.4),seed:i*13+1,col:edge,v:[160,640],drag:2.4,g:220,life:[380,760],size:[h*.16,h*.03],streak:.8,a:.85});
    embers(c,{x:b.x,y:b.y+h*.1,t:a,n:Math.floor(10/share+3),seed:i*7+5,col:base,v:[40,220],drag:1.2,g:-40,life:[520,900],size:[h*.2,h*.05],streak:0,a:.8});
    // rising smoke / dust
    smoke(c,{x:b.x,y:b.feet,t:a,n:dust[theme]?3:1,col:smokeTone[theme]||tone,r:h*.45,rise:h*.8,a:dust[theme]?.2:.12,spread:h*.7,delay:150,life:[520,900]});
    c.globalCompositeOperation = 'lighter';
    setMaster(1);
  });
  setMaster(1);
  c.globalCompositeOperation = 'source-over';
}

/** Idle-time texture warm-up for every theme (see prewarm in battle-fx.js): array of small functions, each builds one or a few cached textures. */
export function ultimateWarmTasks() {
  const tasks = [], seen = new Set();
  const add = (c,kind) => { const k = kind+c; if (!seen.has(k)) { seen.add(k); tasks.push(...warmColorTasks(c,kind)); } };
  add('#ffffff','full');
  for (const [theme,[base,edge]] of Object.entries(elements)) { add(base,'full'); add(edge,'full'); add(hotOf(edge,.7),'full'); add(smokeTone[theme]||dark(base,.3),'puff'); add(base,'puff'); add(edge,'puff'); }
  for (const c of ['#12b4ea','#0a6dc0','#51fff2','#8ffcf5','#ffab36','#ffd361','#fff6c8','#ffac2b','#ffb02e','#ff6a28','#ffd97a','#2fd0f0','#7ffaf0','#45ceff','#af45ff','#41cfff','#ff892c','#ffe3a0','#28eda5','#9fffe4','#ffaf29','#ffce62','#8aefff','#fff0b8','#e6ffff']) add(c,'lite');
  for (const c of ['#ff5921','#ffc530','#ffebbf']) add(c,'puff');
  for (const [,[base,edge]] of Object.entries(elements)) {
    tasks.push(() => slashTex(edge),() => shardTex(edge),() => batTex(edge),() => pageTex(edge),() => dragonHeadTex(base,edge));
  }
  for (const c of ['#1e90ff','#38dcff','#ae26ff','#9811ff','#ffb02e','#ff6a28','#ff5a2a','#fff1b8']) tasks.push(() => slashTex(c));
  tasks.push(() => waveTex('#ff4a1f','#ffb02e'));
  for (const [body,rim] of [['#160f27','#ffd361'],['#ffaf29','#ffd361'],['#160f27','#9fffe4'],['#28eda5','#9fffe4']]) tasks.push(() => featherTex(body,rim));
  return tasks;
}
