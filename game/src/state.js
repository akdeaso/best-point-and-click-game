// The game state: where Sari is, what she carries, what she has done, and what the
// player is doing right now. Every puzzle step is a flag here, so a screenshot can set
// the whole scene deterministically with a URL.
import { SCENES } from './story.js';

export function createState() {
  return {
    scene: 'cottage',
    /** Sari's position on the stage and where she is walking to (null when standing). */
    sari: { x: 620, y: SCENES.cottage.groundY, targetX: null, facing: 1, moving: false },
    inventory: [],
    selected: null,
    verb: 'use',
    /** Puzzle flags, in story order. */
    flags: {
      drawerOpened: false,
      teaBrewed: false,
      teaGiven: false,
      catFed: false,
      keyGiven: false,
      lampFilled: false,
      lampLit: false,
      shipHailed: false,
    },
    /** The open dialogue line, or null. {speaker, text, kind} */
    dialogue: null,
    /** A short narration line shown above the strip, or null. */
    narration: null,
    /** True once the closing card is up. */
    ended: false,
    /** What Sari will do when she arrives (a hotspot id), or null. */
    pending: null,
    /** Seconds since the scene opened, for idle animation. */
    time: 0,
  };
}

/** Move Sari into a scene, standing at its doorway, facing the room. */
export function enterScene(state, sceneId, x) {
  state.scene = sceneId;
  state.sari.x = x ?? 200;
  state.sari.y = SCENES[sceneId].groundY;
  state.sari.targetX = null;
  state.sari.moving = false;
  state.sari.facing = 1;
  state.pending = null;
  state.dialogue = null;
  state.narration = null;
  state.time = 0;
}

export function showDialogue(state, line) {
  state.dialogue = line;
}

export function closeDialogue(state) {
  state.dialogue = null;
}

/** The ending card's memory line depends on what the player did for Pak Darma. */
export function endingMemory(state) {
  const { teaGiven, catFed } = state.flags;
  if (teaGiven && catFed) return 'both';
  if (teaGiven) return 'tea';
  if (catFed) return 'cat';
  return 'none';
}
