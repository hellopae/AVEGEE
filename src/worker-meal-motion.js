import {WORKER_REGION_RIGS} from './worker-region-rig-assets.js';

// The meal state is visual only. Stock and recovery still settle through canteen.js.
export const WORKER_HANDOFF_MS = 360;
const SERVE_MS = 650;
const EAT_MS = 1540;

const animatedWorker = actor => actor?.stamina != null &&
  (actor.homeZone==='th'||Object.hasOwn(WORKER_REGION_RIGS,actor.homeZone));
function setMotion(actor, role, event) {
  Object.defineProperty(actor, 'mealMotion', { value:{role,event}, writable:true, configurable:true });
}
export function startWorkerMealMotion(actor) {
  if (animatedWorker(actor) && actor.job?.kind !== 'escort') setMotion(actor, 'eat', { elapsed:0 });
}
export function startWorkerHandoff(server, receiver) {
  if (!animatedWorker(server) || !receiver) return;
  const x=receiver.x??receiver.hx, y=receiver.y??receiver.hy;
  if (![x,y,server.x,server.y].every(Number.isFinite)) return;
  const face=x===server.x?(server.face||1):Math.sign(x-server.x);
  const receiveWorker=animatedWorker(receiver)&&receiver.job?.kind!=='escort';
  const event={elapsed:0, paired:true, from:[server.x,server.y], to:[x,y], server:server.id,
    receiver:receiver.id, face};
  setMotion(server,'serve',event);
  setMotion(receiver,receiveWorker?'receive':'wait',event);
}
export function advanceWorkerMealMotions(workers, dt) {
  const events=new Set();
  for (const actor of workers) if (actor.mealMotion) events.add(actor.mealMotion.event);
  for (const event of events) event.elapsed += Math.min(120,dt);
  for (const actor of workers) {
    const motion=actor.mealMotion;
    if (motion && !workerMealBusy(actor)) delete actor.mealMotion;
  }
}
export function workerMealBusy(actor) {
  const m=actor?.mealMotion;
  if (!m || m.role==='wait' || actor.teaRest || actor.eatOrder) return false;
  return m.event.elapsed<(m.role==='serve'?SERVE_MS:EAT_MS+(m.event.paired?WORKER_HANDOFF_MS:0));
}
export const awaitingWorkerHandoff = actor => actor?.mealMotion?.role === 'wait' &&
  actor.mealSeq?.phase === 'receive' && actor.mealSeq.ms < WORKER_HANDOFF_MS &&
  actor.mealMotion.event.elapsed < WORKER_HANDOFF_MS;

export function projectWorkerMealMotion(actor, positions) {
  const motion=actor.mealMotion;
  if (!motion?.event.paired) return motion;
  const from=positions.get(motion.event.server),to=positions.get(motion.event.receiver);
  if (!from || !to) return motion;
  const face=Math.sign(to[0]-from[0])||motion.event.face;
  return {...motion,event:{...motion.event,from,to,face}};
}
