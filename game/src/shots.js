// The screenshot scenes behind ?shot=cottage|lamp|shore|end. Each one sets the real game
// state — the scene, the flags, the inventory and an open dialogue line — from the URL, so
// the frame is the game itself, played to that point, and the same query always gives the
// same frame. Time is frozen, so the fire and the sea hold still for the camera.
//
//   ?shot=cottage&inv=oil,matches&dlg=darma-tea   the cover: cottage, dialogue, two items
//   ?shot=lamp&inv=oil,matches,key                the lamp room, beam sweeping
//   ?shot=shore&inv=key&dlg=darma-shore          the shore at dawn, Darma remembering
//   ?shot=end                                     the closing card
import { DIALOGUE } from './story.js';
import { enterScene, showDialogue } from './state.js';
import { giveItem } from './inventory.js';

const FROZEN_TIME = 2.5;

/**
 * Set `state` to the named scene (cottage, lamp, shore or end; any other name is cottage)
 * from the URL's inv and dlg parameters, and freeze the clock.
 */
export function stageShot(name, state, params) {
  state.shotMode = true;
  state.time = FROZEN_TIME;
  const inv = (params.get('inv') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const dlg = params.get('dlg');

  if (name === 'lamp') {
    enterScene(state, 'lamp', 640);
    state.flags.lampFilled = true;
    state.flags.lampLit = true;
    state.flags.keyGiven = true;
    state.flags.drawerOpened = true;
    if (inv.length === 0) inv.push('oil', 'matches', 'key');
  } else if (name === 'shore') {
    enterScene(state, 'shore', 700);
    state.flags.lampFilled = true;
    state.flags.lampLit = true;
    state.flags.keyGiven = true;
    state.flags.teaGiven = true;
    state.flags.catFed = true;
    if (inv.length === 0) inv.push('key');
  } else if (name === 'end') {
    enterScene(state, 'shore', 700);
    state.flags.lampFilled = true;
    state.flags.lampLit = true;
    state.flags.keyGiven = true;
    state.flags.teaGiven = true;
    state.flags.catFed = true;
    state.flags.shipHailed = true;
    state.ended = true;
    if (inv.length === 0) inv.push('key');
  } else {
    enterScene(state, 'cottage', 540);
    state.flags.drawerOpened = true;
    if (inv.length === 0) inv.push('oil', 'matches');
    if (inv.includes('key')) state.flags.keyGiven = true;
    if (inv.includes('tea')) state.flags.teaBrewed = true;
  }

  for (const id of inv) giveItem(state, id);
  const line = DIALOGUE[dlg ?? ''] ?? (name === 'cottage' ? DIALOGUE['darma-tea'] : name === 'shore' ? DIALOGUE['darma-shore'] : null);
  if (line && name !== 'end') showDialogue(state, line);
  state.sari.facing = name === 'lamp' ? -1 : 1;
}
