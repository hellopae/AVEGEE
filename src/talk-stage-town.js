// talk-stage-town.js — FB9-T4: the talk scene on the town map. Display only: nobody's real position, job, queue or save is touched; scene.js simply
// does not draw the ordinary body of somebody who is standing in the scene, and draws this one instead.
import { talkStage, figureFor, stagePlaces, whoLooksWhere, DAIS_HERO, DAIS_NIRA, DAIS_FIGURE_SCALE, TALK_YAMA_SCALE } from './talk-stage.js';
import { drawFigure, cloudPose, CLOUD, figureUrl } from './talk-stage-view.js';
import { artUrl, drawHeroWalk, drawStandee } from './art.js';
import { drawAnimatedSprite } from './combat-sprites.js?v=night-v1';
import { FRONTIER, CREW, SPOTS, crewName } from './data.js';
import { daisFloorAt } from './town-dais-geometry.js';
import { TOWN_DAIS } from './town-layout.js?v=k1d';


/** Where the scene is on this map. */
function anchorOf(g, place) {
  if (place === 'harbor') { const p = g.harbourPoint(); return { x:p.x, y:p.y }; }
  if (place === 'gate') return { x:FRONTIER.x, y:FRONTIER.y - 86 };   // the court in front of the arch (south of it the arch covers the feet)
  return { ...DAIS_HERO };
}

export function layoutTownStage(g, stage, canWalk) {
  const dais = stage.place === 'dais';
  const nira = g.crew?.find(c => c.k === 'nira');
  // the ferryman already sits painted in his boat at the pier: no second one - the camera takes the boat in instead
  const boat = stage.place === 'harbor' && stage.ids.includes('boatman') ? { x:SPOTS.ferry.from[0], y:SPOTS.ferry.from[1] + 120 } : null;
  const fallen = stage.sceneId === 'asia';
  const ids = stage.ids.filter(id => (id !== 'nira' || fallen || !g.niraRest) && !(boat && id === 'boatman'));
  // Nira stands with him on the map whether she has a line or not - unless the scene keeps her off, or she is resting at the tea house
  if (!ids.includes('nira') && !stage.absent.includes('nira') && !g.niraRest) ids.push('nira');
  const hero = anchorOf(g, stage.place);
  // on the dais: the floor traced on that zone's own drawing (not the throne, not a rail); elsewhere the map's walk mask
  const canStand = dais ? (x, y) => daisFloorAt(x, y, g.zone, TOWN_DAIS) && y < 1000 : (x, y) => canWalk(x, y);
  if (!dais && !canStand(hero.x, hero.y)) {   // the pier / gate point itself may be water or a wall: the nearest floor
    search: for (let r = 12; r <= 200; r += 12) for (let a = 0; a < 16; a++) {
      const x = hero.x + Math.cos(a * Math.PI / 8) * r, y = hero.y + Math.sin(a * Math.PI / 8) * r;
      if (canStand(x, y)) { hero.x = x; hero.y = y; break search; }
    }
  }
  const figures = new Map(ids.map(id => [id, figureFor(id, { zone:g.zone, soulArt:stage.soulArt })]).filter(([, fig]) => fig));
  const niraSpot = dais ? { ...DAIS_NIRA } : null;
  const places = stagePlaces({ ids:[...figures.keys()], hero, nira:niraSpot, canStand, wide:id => !!figures.get(id)?.wide, dais, zone:g.zone });
  if (fallen) {
    const n = places.find(p => p.id === 'nira'), general = places.find(p => p.id === 'liangang');
    if (n && general) {
      n.x = (places.hero.x + general.x) / 2;
      n.y = Math.max(places.hero.y, general.y) + 9;
      figures.set('nira', {url:'img/z2-events/nira-fallen.webp', unit:.72, face:'R', fallen:true});
    }
  }
  return { zone:g.zone, hero:places.hero, framed:places.framed, boat, size:dais ? DAIS_FIGURE_SCALE : 1, people:places.map(p => ({ ...p, fig:figures.get(p.id) })) };
}

let lastCloud = null;

/** The stage for this frame of the town map, or null. Laid out once per scene; also answers "whose ordinary body must not be drawn". */
export function townStage(g, canWalk) {
  const stage = talkStage('map');
  if (!stage) return null;
  if (stage.town?.zone !== g.zone) stage.town = layoutTownStage(g, stage, canWalk);
  const { hero, people } = stage.town;
  const urls = new Set(people.map(p => figureUrl(p.fig)));
  const has = key => people.some(p => p.id === key || p.fig.crew === key);
  return {
    stage, hero, people, boatman:!!stage.town.boat,
    hides:key => key === 'lupin' ? has('lupin') || has('lupin-worker') : has(key),
    hidesSoul:id => stage.soulId != null && stage.soulId === id && has('soul'),
    hidesArt:(art, zone) => !!art && (urls.has(artUrl(art, 'png', zone || g.zone)) || has('yomathat') && art === 'zone-boss'),
  };
}

/** scene.js calls this inside its actor pass: everybody is put into the y-sorted layer with the same shade and floor shadow as any actor. */
export function drawStagePeople(on, { g, ctx, t, at, depth, shade, spot_, overlay, HERO_H, CREW_H, reduced, mapName }) {
  const { stage, hero, people } = on;
  const size = stage.town.size, fullHero = HERO_H, fullUnit = CREW_H * .95;   // full = what the camera frames; drawn = times size
  HERO_H *= size; CREW_H *= size;
  const unit = CREW_H * .95, time = reduced ? 0 : t;
  const looks = whoLooksWhere([{ id:'yama', x:hero.x }, ...people], stage);   // FB10: people who talk face each other
  // FB12B-X5 (owner 25 Dec, u3): talking with the ferryman at the pier he looks straight out (towards the boat below), not sideways at Nira
  const front = !!stage.town.boat;
  const heroLooks = !front && looks.get('yama') === 'L' ? -1 : 1;
  const lit = (c, draw) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= .2; draw(); c.restore(); };
  const yamaTalks = stage.speaker === 'yama';
  const heroHeight = stage.place === 'dais' ? HERO_H * TALK_YAMA_SCALE : HERO_H;
  spot_(hero.x, hero.y, heroHeight);
  at(depth(hero.x, hero.y), () => shade(hero.x, hero.y, heroHeight, c => {
    const draw = shadow => {
      if (!drawHeroWalk(c, hero.x, hero.y, heroHeight, 0, heroLooks, front ? 'down' : heroLooks < 0 ? 'left' : 'right', false, reduced ? undefined : t, shadow))
        drawStandee(c, 'hero-yama', hero.x, hero.y, heroHeight, time, '👑', heroLooks, false, null, shadow);
    };
    draw(true);
    if (yamaTalks) lit(c, () => draw(false));
  }));
  const framed = stage.town.framed;
  let minY = framed.y - fullHero, minX = framed.x - fullHero * .6, maxX = framed.x + fullHero * .6, maxY = framed.y + 8;
  for (const p of people) {
    const talking = p.id === stage.speaker, face = looks.get(p.id);
    const tall = p.fig.unit * fullUnit * (p.fig.cloud ? 1.4 : 1), half = tall * (p.fig.wide ? .75 : .4);
    minY = Math.min(minY, p.y - tall); maxY = Math.max(maxY, p.y + 12); minX = Math.min(minX, p.x - half); maxX = Math.max(maxX, p.x + half);
    spot_(p.x, p.y, p.fig.unit * unit);
    at(depth(p.x, p.y), () => {
      if (p.fig.cloud) {
        const pose = cloudPose({ t, age:Date.now() - stage.openedAt, heroPx:HERO_H, screenScale:stage.screenScale || 2, reduced });
        const drawn = drawFigure(ctx, p.fig, p.x, p.y, unit, { t:time, speaking:talking, face, lift:pose.lift, alpha:pose.alpha, breathe:false });
        lastCloud = drawn ? { person:{ ...p, face }, unit, heroPx:HERO_H, stage, since:0 } : null;
        return;
      }
      shade(p.x, p.y, p.fig.unit * unit, c => {
        if (p.fig.fallen) { drawFigure(c,p.fig,p.x,p.y,unit,{t:time,face:'R',speaking:talking,breathe:false}); return; }
        if (p.id === 'nira') {
          const h = CREW_H * .95, look = face === 'R' ? -1 : 1;
          if (drawAnimatedSprite(c, 'nira:' + g.zone, 'idle', p.x, p.y, h, time, look)) {
            if (talking) lit(c, () => drawAnimatedSprite(c, 'nira:' + g.zone, 'idle', p.x, p.y, h, time, look));
            return;
          }
        }
        drawFigure(c, p.fig, p.x, p.y, unit, { t:time, speaking:talking, face, breathe:!reduced,
          veiled:p.id === 'phantom404' && !!stage.veiled });
      });
    });
    if (p.id === 'nira') overlay(() => mapName(ctx, g.crewOf?.('nira')?.name || crewName(CREW.find(c => c.k === 'nira'), g.zone), p.x, p.y + 10, 'rgba(255,225,195,.72)'));
  }
  const boat = stage.town.boat;
  if (boat) { minX = Math.min(minX, boat.x - 70); maxX = Math.max(maxX, boat.x + 70); minY = Math.min(minY, boat.y - 80); maxY = Math.max(maxY, boat.y + 14); }
  stage.frame = { x0:minX, y0:minY, x1:maxX, y1:maxY };
}

/** SA4: after the scene the cloud rises and fades where it hung. */
export function drawDeparture(ctx, t, at) {
  if (!lastCloud || talkStage('map') === lastCloud.stage) return;
  const now = Date.now();
  lastCloud.since ||= now;
  const gone = now - lastCloud.since, reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (gone >= CLOUD.leaveMs || reduced) { lastCloud = null; return; }
  const { person, unit, heroPx, stage } = lastCloud;
  const pose = cloudPose({ t, leaving:Math.max(1, gone), heroPx, screenScale:stage.screenScale || 2 });
  at(person.y, () => drawFigure(ctx, person.fig, person.x, person.y, unit, { face:person.face, lift:pose.lift, alpha:pose.alpha, breathe:false }));
}
