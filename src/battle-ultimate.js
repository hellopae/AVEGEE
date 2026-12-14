// Visuals only. Keys are lamp ids, enemy skill ids (including cardless moves), or training ids.
export const elements = {
  fire:['#ff491b','#ffcd56','orange'], water:['#098efa','#7fffff','blue'],
  lightning:['#4d63ff','#c5faff','blue'], shadow:['#8224dc','#fa95ff','violet'],
  light:['#ff9824','#fff597','gold'], wind:['#00ba88','#bcffcf','green'],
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
  wukong:style('light','mist',3),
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
  hairClones:style('light','mist',5),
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
  teamJudgment:style('light','seal',12),
});

const tau = Math.PI*2;
const unit = x => Math.min(1,Math.max(0,x));
const mix = (a,b,t) => a+(b-a)*t;
const polar = (a,r) => [r*Math.cos(a),r*Math.sin(a)];
function ring(c,x,y,r,ratio=1,from=0,to=tau) {
  c.beginPath(); c.ellipse(x,y,r,r*ratio,0,from,to); c.stroke();
}
function shape(c,points,ink) {
  c.beginPath();
  for (const [x,y] of points) c.lineTo(x,y);
  c.closePath(); c.fillStyle=ink; c.fill();
}
function seal(c,n,r,color) {
  ring(c,0,0,r); ring(c,0,0,r*.92);
  c.beginPath();
  for(let i=0;i<n;i++) c.lineTo(...polar(tau*i/n,r*.92));
  c.closePath(); c.stroke();
  for(let i=0;i<n;i++) {
    c.rotate(tau/n);
    shape(c,[[r*.84,0],[r,-.045],[r+.15,0],[r,.045]],color);
  }
}

// The leading head and the trailing crests share a path in the attacker's direction.
function dragon(c,s,t,h,p,n,base,edge) {
  const dir=Math.sign(t.x-s.x)||1;
  c.save();
  c.translate(mix(s.x,t.x,p),mix(s.y,t.y,p)-h*Math.sin(p*Math.PI)*.85);
  c.scale(dir*h,h);
  c.lineJoin='round';
  for(let j=n-1;j>=0;j--) {
    const y=j*.23;
    c.beginPath(); c.moveTo(-.3,y-.28);
    c.bezierCurveTo(-1.1,y-1.55,-2.2,y+1.4,-3.9,y-.65);
    c.bezierCurveTo(-2.1,y+.6,-1.4,y-1.55,-.3,y-.64);
    c.fillStyle=base; c.fill(); c.strokeStyle=edge; c.lineWidth=.034; c.stroke();
  }
  shape(c,[[-1.3,-.87],[-.5,-.54],[-.27,-.75],[.08,-.4],[.55,-.22],[.59,-.04],[.04,-.08],[.43,.18],[.25,.29],[-.5,.08],[-1.08,.38],[-.78,-.14],[-1.24,-.15],[-.73,-.31]],base);
  c.stroke();
  shape(c,[[-.53,-.48],[-1.3,-1.06],[-.72,-.81],[-.87,-1.2],[-.28,-.6]],edge);
  shape(c,[[-.39,-.41],[.04,-.23],[-.18,-.22]],'white');
  shape(c,[[.17,-.06],[.29,-.06],[.21,.08]],'white');
  c.beginPath();c.moveTo(.4,-.18);c.bezierCurveTo(.9,-.8,1.3,.1,1.5,-.74);c.stroke();
  for(let i=0;i<7;i++) ring(c,-.3-i*.42,.12+.28*Math.sin(i),.25+i*.035,1,-3.2,1);
  c.restore();
}

function grid(c,w,h,p,base,edge) {
  const step=w/18;
  c.save(); c.lineWidth=1.6; c.strokeStyle=edge;
  for(let j=0;j<h/step;j++) {
    c.beginPath();
    for(let i=0;i<18;i++) {
      const seed=Math.sin(i*41+j*73);
      const x=(i+seed*p*2)*step, y=(j+Math.cos(i+j*3)*p*p*4)*step;
      c.moveTo(x+seed*p*step,y); c.lineTo(x+step,y+p*step*.33); c.lineTo(x+step,y+step);
      if(seed>.68) {
        c.fillStyle=base;
        c.fillRect(x,y+step*.2,step*(1-p*.6),step*.12);
        c.fillRect(x+step*.3,y+step*.39,step*.35,step*.05);
      }
    }
    c.stroke();
  }
  c.restore();
}

// Coordinates below are relative to the visible body, in body heights.
function emblem(c,motif,n,p,base,edge) {
  c.lineWidth=.024; c.strokeStyle=edge;
  if(motif==='seal'||motif==='aegis') {
    c.rotate(-Math.PI/2); seal(c,n,.93,edge);
    if(motif==='aegis') {
      c.rotate(Math.PI/2);
      c.beginPath();c.moveTo(0,-.66);c.lineTo(.54,-.43);c.quadraticCurveTo(.54,.38,0,.68);
      c.quadraticCurveTo(-.54,.38,-.54,-.43);c.closePath();
      c.fillStyle=base+'55';c.fill();c.lineWidth=.055;c.stroke();
      shape(c,[[0,-.5],[.08,-.06],[.34,0],[.08,.06],[0,.46],[-.08,.06],[-.34,0],[-.08,-.06]],'#fffedc');
    }
  } else if(motif==='chains') {
    for(let j=0;j<n;j++) {
      c.save();c.rotate((j-(n-1)/2)*.55);c.lineWidth=.044;
      for(let i=-6;i<=6;i++) {
        const x=i*.245+Math.sign(i)*p*.72;
        c.strokeStyle=base;ring(c,x,0,.18,i%2?.58:.23);
        c.strokeStyle=edge;ring(c,x,-.024,.16,i%2?.52:.16,3.1,5.9);
      }
      c.restore();
    }
  } else if(motif==='spears'||motif==='pillars') {
    const spear=motif==='spears';
    if(spear)c.rotate(.42);
    for(let i=0;i<n;i++) {
      const x=(i-(n-1)/2)*.45, y=.5-(1-p)*.72-Math.abs(x)*.23;
      const w=spear ? .053 : .19;
      c.fillStyle=base;c.fillRect(x-w,-3,w*2,3+y);
      c.fillStyle='#fff9da';c.fillRect(x-w*.48,-3,w*.96,3+y);
      if(spear) shape(c,[[x,y+.24],[x-.17,y-.32],[x,y-.21],[x+.17,y-.32]],edge);
    }
  } else if(motif==='coil'||motif==='echo'||motif==='mist'||motif==='clouds') {
    for(let i=0;i<n;i++) {
      if(motif==='coil') {
        c.rotate(.13); c.lineWidth=.07;
        ring(c,0,(i-(n-1)/2)*.33,1.27-.48*p,.32,p*4+i,p*4+i+5.85);
      } else if(motif==='echo') ring(c,0,0,.25+p*1.55+i*.33);
      else {
        const [x,y]=polar(tau*i/n,.28+p*.86);
        c.fillStyle=base+'66';ring(c,x,y,.44,.87,i,i+5.4);c.fill();ring(c,x,y,.24,.87,i+2,i+6);
      }
    }
  } else if(motif==='palm') {
    c.rotate(-.42);c.translate(0,.43-p*.55);c.lineCap='round';c.lineWidth=.17;
    for(let i=0;i<n;i++) {
      c.beginPath();c.moveTo((i-2)*.17,0);c.lineTo((i-2)*.31,-1.13+.16*(i-2)**2);c.stroke();
    }
    c.fillStyle=base;ring(c,0,.17,.48,1.11);c.fill();c.lineWidth=.04;ring(c,0,.17,.32);
  } else if(motif==='cross'||motif==='cleave') {
    for(let i=0;i<n;i++) for(const sign of motif==='cross'?[-1,1]:[-1]) {
      c.save();c.rotate(sign*(.77+i*.1));c.translate(0,(i-(n-1)/2)*.18);
      shape(c,[[-1.9,0],[.34,-.105],[1.9,0],[-.3,.082]],base);
      shape(c,[[-1.75,0],[0,-.04],[1.8,0],[0,.025]],'white');c.restore();
    }
  } else if(motif==='mask') {
    for(let i=0;i<(n===3?3:1);i++) {
      c.save();
      if(n===3){c.translate((i-1)*.95,i===1 ? -.55 : 0);c.scale(.65,.65);}
      for(const sign of [-1,1]) {
        c.save();c.scale(sign,1);c.translate(n===2?p*.56:0,0);
        shape(c,[[0,-.28],[.78,-.59],[.64,.21],[.33,.32],[0,.12]],'#180f39');c.stroke();
        shape(c,[[.08,.07],[.61,-.22],[.37,.09]],edge);c.restore();
      }
      c.restore();
    }
  } else if(['shards','orbit','spikes','pages','restore','bats'].includes(motif)) {
    for(let i=0;i<n;i++) {
      c.save();
      const a=tau*i/n+p;
      if(motif==='spikes') {
        c.translate(0,.46);c.rotate((i/(n-1)-.5)*2.7-Math.PI/2);c.scale(.6+.4*p,.8);
      } else if(motif==='restore') c.translate(Math.sin(a)*.83,1-p*2);
      else {c.translate(...polar(a,.56+p*1.15));if(motif!=='bats')c.rotate(a);}
      if(motif==='pages') {
        c.fillStyle=base;c.fillRect(-.22,-.31,.44,.62);c.strokeRect(-.22,-.31,.44,.62);
        c.fillStyle=edge;for(let j=0;j<4;j++)c.fillRect(-.15,j*.1-.19,.26,.028);
      } else if(motif==='bats') {
        shape(c,[[-.48,-.23],[-.08,-.08],[0,-.17],[.08,-.08],[.48,-.23],[.28,.09],[.1,.06],[0,.22],[-.1,.06],[-.28,.09]],'#150927');c.stroke();
      } else if(motif==='orbit') {
        ring(c,0,0,.98,.98,.1,2);c.fillStyle=base;ring(c,0,0,.135);c.fill();
      } else {
        const size=motif==='spikes'?1.23+.68*Math.sin(i*7)**2:.41;
        shape(c,[[-.22,0],[.12,-.13],[size,0],[.02,.12]],base);
        shape(c,[[.02,0],[.12,-.13],[size,0]],edge);
      }
      c.restore();
    }
  }
}

export function drawUltimate(c,style,s,targets,hits,ms,w,H,boss,reduced) {
  const {theme,motif,count:n}=style, [base,edge]=elements[theme];
  const age=ms-hits[0], t=targets[0], h=Math.min(H*.2,Math.max(H*.102,t.h));
  if (!reduced && age>=-440 && age<100) {
    const charge=unit((age+440)/280)*unit((100-age)/140);
    c.fillStyle='#08051b';c.globalAlpha=charge*.38;c.fillRect(0,0,w,H);
    c.save();c.translate(s.x,s.y);c.scale(h,h);c.rotate(ms*.003);
    const aura=c.createRadialGradient(0,0,.26,0,0,1.21);
    aura.addColorStop(0,base+'00');aura.addColorStop(.45,base+'96');aura.addColorStop(1,base+'00');
    c.globalAlpha=charge;c.fillStyle=aura;c.fillRect(-1.21,-1.21,2.42,2.42);
    c.globalAlpha=charge*.86;c.lineWidth=.023;c.strokeStyle=edge;seal(c,8,1.25-.56*charge,base);c.restore();
  }
  if (!reduced && motif==='grid') {
    c.globalAlpha=unit((age+240)/260)*unit((500-age)/340)*.52;
    const shatter=unit((age+20)/410);
    grid(c,w,H,theme==='void'?shatter:1-shatter,base,edge);
  }
  if (!reduced && age>=-270 && age<330 && ['dragon','scan','rush'].includes(motif)) {
    const u=unit(1+age/270), last=targets.reduce((a,b)=>Math.abs(b.x-s.x)>Math.abs(a.x-s.x)?b:a);
    c.globalAlpha=unit(u*3)*unit((330-age)/220);
    if(motif==='dragon') dragon(c,s,last,h,u,n,base,edge);
    if(motif==='scan'||motif==='rush') {
      c.lineWidth=n===1?h*.23:h*.032;
      for(let i=0;i<n;i++) {
        const y=(i-(n-1)/2)*h*.19;
        c.strokeStyle=i%2?edge:base;c.beginPath();c.moveTo(s.x,s.y+y);
        c.lineTo(mix(s.x,last.x,u),mix(s.y,last.y,u)+y);c.stroke();
      }
    }
  }
  targets.forEach((b,i)=>{
    const a=ms-hits[i];
    if(a<0||a>555)return;
    const f=unit((555-a)/390), grow=reduced ? .54 : 1-(1-unit(a/385))**3;
    c.save();c.translate(b.x,b.y);c.scale(h,h);
    // Tapered radial streaks, a white inner lip, then a fading elemental ground print.
    c.globalAlpha=f*(reduced ? .25 : boss ? .83 : .68);
    c.save();c.rotate(.013*i+.2*grow);
    const rays=reduced?6:boss?23:16;
    for(let j=0;j<rays;j++) {
      c.rotate(tau/rays);
      const r=(.56+grow*(boss?1.86:1.36))*(.66+.34*Math.sin(j*41)**2);
      shape(c,[[r*.31,0],[r*.54,.034],[r,0],[r*.54,-.018]],j%3?edge:base);
    }
    c.restore();
    c.lineWidth=.045;c.strokeStyle=base;ring(c,0,0,.4+grow*1.31);
    c.lineWidth=.016;c.strokeStyle='#fffada';ring(c,0,0,.36+grow*1.31);
    c.strokeStyle=edge;ring(c,0,(b.feet-b.y)/h,.45+grow*1.26,.24);
    c.globalAlpha=f*(reduced ? .53 : .96);
    emblem(c,motif==='grid'&&theme==='cyber'?'restore':motif,n,reduced ? .54 : unit((a+56)/380),base,edge);
    c.restore();
  });
}
