// Sari on foot: click-to-walk with a small walk cycle, and the way she turns to face
// what she is about to use. The character is drawn by render.js; this file only moves her.
import { WALK } from './config.js';

/** Point Sari at a stage x and start her walking. Returns true when she is already there. */
export function walkTo(state, x) {
  const sari = state.sari;
  if (Math.abs(sari.x - x) <= WALK.arrive) {
    sari.targetX = null;
    sari.moving = false;
    return true;
  }
  sari.targetX = x;
  sari.moving = true;
  sari.facing = x > sari.x ? 1 : -1;
  return false;
}

/** Advance Sari one fixed step. Returns true the moment she arrives. */
export function stepWalk(state, dt) {
  const sari = state.sari;
  if (sari.targetX === null) {
    sari.moving = false;
    return false;
  }
  const dx = sari.targetX - sari.x;
  const step = WALK.speed * dt;
  if (Math.abs(dx) <= Math.max(step, WALK.arrive)) {
    sari.x = sari.targetX;
    sari.targetX = null;
    sari.moving = false;
    return true;
  }
  sari.x += Math.sign(dx) * step;
  sari.facing = dx > 0 ? 1 : -1;
  sari.moving = true;
  return false;
}

/** Turn Sari toward a stage x without moving her. */
export function face(state, x) {
  if (x !== state.sari.x) state.sari.facing = x > state.sari.x ? 1 : -1;
}

/** The walk cycle phase: 0 while standing, advancing with distance while walking. */
export function walkPhase(state, dt) {
  if (!state.sari.moving) return 0;
  return (state.time * 9) % (Math.PI * 2);
}

/** Where Sari's feet are, for the renderer's ground shadow. */
export function feet(state) {
  return { x: state.sari.x, y: state.sari.y };
}
