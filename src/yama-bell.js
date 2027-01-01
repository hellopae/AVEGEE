import {bellHook,BELL_SCALE} from './boatman.js';

// Far sleeve, cuff and gripping hand. Draw behind the book pose so the
// near arm keeps cradling the ledger. Artwork uses ten units per map unit.
const fabrics = {
  th: ['#211623','#392b39','#574054','#af5416','#f5b22c','#ffe28a'],
  asia: ['#501926','#9b3040','#d35957','#983b1b','#f1ad48','#ffdd94'],
  west: ['#172321','#354631','#607044','#9b481b','#e99a39','#ffdb84'],
  cyberhell: ['#15182b','#333049','#5e587b','#613599','#9f75e2','#7df5ff'],
};
const ink = '#230e19';
const shapes = new Map();
function paint(c, path, fill, edge = null, width = 7) {
  if (!shapes.has(path)) shapes.set(path,new Path2D(path));
  const shape = shapes.get(path);
  c.fillStyle = fill;
  c.fill(shape);
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = width;
    c.stroke(shape);
  }
}

function sleeve(c, ex, ey, hx, hy, palette) {
  const [shade,cloth,light,bronze,gold,shine] = palette;
  // Local Y points down the forearm from the cuff towards the elbow.
  c.save();
  c.translate(hx,hy);
  c.rotate(Math.atan2(hx-ex,ey-hy));
  c.scale(.46,Math.hypot(ex-hx,ey-hy)/120);
  paint(c,'M-32 29 Q-9 18 31 30 C28 68 53 102 31 133 Q10 159 -23 145 C-50 136 -46 104 -37 82 Z',shade,ink);
  paint(c,'M-29 36 Q-8 29 24 39 C20 64 38 95 27 117 Q13 140 -15 129 Q-37 119 -32 94 Z',cloth);
  paint(c,'M-25 46 L-7 55 Q-24 78 -22 113 Q-39 100 -25 46 M-4 81 Q1 67 18 62 L7 65Z',light);
  paint(c,'M-36 20 Q-6 9 33 22 L36 53 Q6 62 -37 51Z',bronze,ink,6);
  paint(c,'M-33 22 Q-7 16 29 24 L29 44 Q4 51 -33 45Z',gold);
  paint(c,'M-30 24 L-8 21 L-13 44 L-29 41 Z M4 21 L11 22 L8 45 L2 45Z',shine);
  paint(c,'M-35 61 Q-4 73 34 61 L34 65 Q-5 77 -36 65Z',gold);
  c.restore();
}

function grip(c, x, y, closed) {
  c.save();
  c.translate(x,y);
  c.rotate(-.24); c.scale(.44,.55);
  // Burgundy palm with a turned wrist and a shaded edge below the little finger.
  paint(c,'M-22 21 L-26 0 Q-34 -21 -16 -28 Q-4 -35 15 -28 Q34 -24 32 -3 L30 10 Q26 21 10 22 L8 29 L-21 27Z','#8c1c30',ink,6);
  paint(c,'M-20 15 Q-26 -15 -13 -24 Q6 -30 19 -19 L20 5 Q10 19 -20 15Z','#d33c3e');
  for (let i=0; i<3; i++) {
    c.save();
    c.translate((closed ? 0 : 7) - i*i, i*13);
    paint(c,'M5 -26 Q11 -32 25 -28 C38 -24 35 -13 25 -12 L10 -12 Q0 -13 5 -26Z','#b82c38','#5d1423',4);
    paint(c,'M8 -24 Q14 -30 24 -25 L28 -21 Q14 -23 9 -19Z','#fb7054');
    c.restore();
  }
  paint(c,'M-24 0 Q-33 -12 -23 -22 L-9 -29 Q4 -34 9 -23 Q12 -15 -3 -10 L-8 0 Q-15 7 -24 0Z','#d63b3f','#681123',4);
  paint(c,'M-24 -13 Q-20 -23 -6 -26 Q-1 -27 2 -23 Q-14 -20 -24 -13Z','#ff8461');
  c.restore();
}

// Match the book arm at map scale. Rotate both segments around their
// joints and let the cord bridge the gap to the moving clapper.
export function bellArmPose(phase,swing,reduced,blend) {
  const upper = 41, lower = 60, sx = 40, sy = -150;
  const pull = reduced || phase < 0 ? 0 : Math.sin(Math.min(2*Math.PI,phase/225*Math.PI))**2;
  const hx = 47 + (80 - 18*Math.sin(swing))*blend;
  const hy = -104 + (-95 + 20*pull)*blend;
  const dx = hx-sx, dy = hy-sy;
  const distance = Math.hypot(dx,dy);
  const along = (upper*upper-lower*lower+distance*distance)/(2*distance);
  const bend = Math.sqrt(Math.max(0,upper*upper-along*along));
  const ex = sx + (dx*along-dy*bend)/distance;
  const ey = sy + (dy*along+dx*bend)/distance;
  return {sx,sy,ex,ey,hx,hy};
}

// The chime sheet includes its own cord and weight. Part it just below
// the lip, aim the braided section at the hand, then hang the weight from
// the grip. The unheld sprite needs only one draw call.
export function drawBellChime(c,image,bell,swing,p,phase,reduced) {
  const s=BELL_SCALE, [x,y]=bellHook(bell);
  const holding=p && phase>=0 && phase<=460;
  c.save();
  c.translate(x,y);
  c.rotate(swing);
  if (!holding) {
    c.drawImage(image,-128*s,0,256*s,256*s);
    c.restore();
    return;
  }
  const cut=142,tail=183;
  c.drawImage(image,0,0,256,cut,-128*s,0,256*s,cut*s);
  c.translate(0,(cut-1)*s);
  c.rotate(-swing);
  const {hx,hy}=bellArmPose(phase,swing,reduced,1);
  const dx=p.x-x+hx*.1+(cut-1)*s*Math.sin(swing);
  const dy=p.y-y+hy*.1-(cut-1)*s*Math.cos(swing);
  c.save();
  c.rotate(Math.atan2(-dx,dy));
  c.drawImage(image,0,cut,256,tail-cut,-128*s,0,256*s,Math.hypot(dx,dy)+.35);
  c.restore();
  c.drawImage(image,0,tail,256,256-tail,dx-128*s,dy,256*s,(256-tail)*s);
  c.restore();
}

export function drawBellReach(c,p,bell,phase,swing,reduced,blend,style) {
  if (blend <= 0) return;
  const palette = fabrics[style] || fabrics.th;
  const closed = phase >= 0 && phase <= 460;
  const {sx,sy,ex,ey,hx,hy} = bellArmPose(phase,swing,reduced,blend);
  c.save();
  c.translate(p.x,p.y);
  c.scale(.1,.1);
  c.lineJoin = 'round';
  drawBellArm(c,{sx,sy,ex,ey,hx,hy},palette,closed);
  c.restore();
}

// The preview and the live pier use the same articulated sleeve and hand.
function drawBellArm(c,{sx,sy,ex,ey,hx,hy},palette,closed) {
  c.save();
  c.translate(sx,sy);
  c.rotate(Math.atan2(ey-sy,ex-sx));
  c.scale(Math.hypot(ey-sy,ex-sx)/100,.51);
  paint(c,'M0 -31 Q38 -39 98 -35 C146 -34 148 30 100 36 Q37 40 -5 30Z',palette[0],ink);
  paint(c,'M0 -28 Q33 -35 100 -30 L102 14 Q40 28 0 16Z',palette[1]);
  c.restore();
  sleeve(c,ex,ey,hx,hy,palette);
  grip(c,hx,hy,closed);
}
