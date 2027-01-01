// One animation frame, in drawing order. A dash may start after the sprite
// loop or replace the stage at contact. In either case the light must see
// this frame's transform and this frame's actual pose, never last frame's.
let pending = null;
function draw(time) {
  const batch = pending;
  pending = null;
  for (const queue of batch) for (const job of queue) {
    if (!job.run) continue;
    try { job.run(time); }
    catch (error) {
      // Like independent browser callbacks, a failed layer cannot stop a turn.
      if (globalThis.reportError) globalThis.reportError(error);
      else console.error(error);
    }
  }
}
function enqueue(order, run) {
  if (!pending) {
    pending = [[], [], []];
    requestAnimationFrame(draw);
  }
  const job = {run};
  pending[order].push(job);
  return job;
}
export const nextMotion = run => enqueue(0, run);
export const nextWeapon = run => enqueue(1, run);
export const nextFormation = run => enqueue(2, run);
export function cancelMotion(job) { if (job) job.run = null; }
