// Boot and the one loop: input is read every frame, Sari walks in fixed 1/60 s steps,
// and the renderer paints what is there. Clicking a hotspot walks Sari to it first, then
// the interaction happens when she arrives — walking and using answer at once.
//
// ?shot=cottage|lamp|shore|end stages a deterministic scene for a screenshot instead of
// running the loop (see shots.js): it paints twice and sets window.__shotReady.
import { STEP, VERBS } from './config.js';
import { DIALOGUE, ITEMS, SCENES } from './story.js';
import { closeDialogue, createState, enterScene, showDialogue } from './state.js';
import { giveItem, hasItem, hotspotAt, slotAt, takeItem, verbButtonAt } from './inventory.js';
import { face, stepWalk, walkTo } from './character.js';
import { createRenderer } from './render.js';
import { playClick, playHorn, playSuccess, silence, startAmbience } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState();
// Exposed for debugging and play-testing (read-only use in the console).
window.__game = { state };
const renderer = createRenderer(canvas);
renderer.resize();
window.addEventListener('resize', () => renderer.resize());

window.addEventListener('error', (event) => {
  window.__gameError = String(event.message || event.error || 'unknown error');
  document.body.dataset.gameError = window.__gameError;
});

function announce(message) {
  status.textContent = message;
}

function narrate(message) {
  state.narration = message;
  announce(message);
}

/** Sari has arrived at a hotspot: run what the verb and the held item mean there. */
function interact(hotspot) {
  const verb = state.verb;
  const held = state.selected;
  face(state, hotspot.x);

  // Using a held item on a hotspot comes first — but only when the pair means
  // something; an item that does not apply never blocks the hotspot's own action.
  if (verb === 'look') {
    narrate(hotspot.look);
    return;
  }
  if (held && useItemOn(state, held, hotspot)) return;

  if (verb === 'talk' && !hotspot.talk) {
    narrate(`The ${hotspot.label} has nothing to say.`);
    return;
  }

  switch (hotspot.id) {
    case 'drawer': {
      if (!state.flags.drawerOpened) {
        state.flags.drawerOpened = true;
        giveItem(state, 'oil');
        giveItem(state, 'matches');
        playSuccess();
        narrate('Inside: a dented tin of lamp oil and a box of waxed matches. Taken.');
      } else {
        narrate('The drawer is open and empty now, smelling of kerosene.');
      }
      return;
    }
    case 'hearth': {
      if (hasItem(state, 'cup')) {
        takeItem(state, 'cup');
        giveItem(state, 'tea');
        state.flags.teaBrewed = true;
        playSuccess();
        narrate('The kettle sings. Jasmine tea, brewed dark and sweet — just how Darma likes it.');
      } else if (hasItem(state, 'tea')) {
        narrate('The tea is brewed and steaming. It will not stay hot forever.');
      } else {
        narrate('The fire is banked low. The kettle hangs above it, waiting for a cup.');
      }
      return;
    }
    case 'table': {
      if (!hasItem(state, 'cup') && !hasItem(state, 'tea') && !state.flags.teaBrewed) {
        giveItem(state, 'cup');
        playClick();
        narrate('Taken: the chipped enamel cup. It has held a thousand cups of tea.');
      } else if (!hasItem(state, 'fish')) {
        giveItem(state, 'fish');
        playClick();
        narrate('Taken: a strip of dried fish. Kucing’s favourite — she can smell it from the hearth.');
      } else {
        narrate('Darma’s logbook lies open: “Wind NE. Lamp dark. Ship due at dawn. God help us.”');
      }
      return;
    }
    case 'window': {
      narrate('Through the glass: the black sea, and the lighthouse standing dark against it.');
      return;
    }
    case 'door': {
      if (hasItem(state, 'key') || state.flags.keyGiven) {
        playClick();
        enterScene(state, 'lamp', 200);
        narrate('The brass key turns. Up the iron stairs, into the lamp room.');
      } else {
        narrate('Locked. The lamp room is Darma’s alone — and the key is in his pocket.');
      }
      return;
    }
    case 'cat': {
      if (state.flags.catFed) {
        narrate('Kucing purrs by the hearth, tail curled around her paws. Content at last.');
      } else {
        narrate('Kucing watches you with one amber eye. She is hungry — and she knows it.');
      }
      return;
    }
    case 'darma': {
      talkToDarma();
      return;
    }
    case 'lens': {
      narrate(state.flags.lampLit
        ? 'The lens is alive now, throwing its light in a slow sweep across the sea.'
        : 'The Fresnel lens, taller than you, its prisms dull without the flame.');
      return;
    }
    case 'lamp': {
      if (state.flags.lampLit) {
        narrate('The burner roars softly, the flame steady. The light is lit.');
      } else if (!state.flags.lampFilled) {
        narrate('The burner is dry, the reservoir empty. It needs oil before anything else.');
      } else {
        narrate('The burner is full of oil. It only needs a flame.');
      }
      return;
    }
    case 'gauge': {
      narrate(state.flags.lampFilled
        ? 'The brass needle rests at FULL. The lamp is ready.'
        : 'A brass gauge, its needle sunk at EMPTY. The lamp has not burned tonight.');
      return;
    }
    case 'stairs': {
      if (state.flags.lampLit) {
        playClick();
        enterScene(state, 'shore', 700);
        narrate('The light is lit — down to the shore, to watch the ship come in.');
      } else {
        playClick();
        enterScene(state, 'cottage', 1100);
        narrate('Back down the iron stairs, into the warm cottage.');
      }
      return;
    }
    case 'railing': {
      narrate('From the gallery rail the whole bay lies below: black water, and no ship yet.');
      return;
    }
    case 'boat': {
      if (state.flags.lampLit) {
        state.flags.shipHailed = true;
        playHorn();
        showDialogue(state, DIALOGUE['ship-horn']);
      } else {
        narrate('The supply boat rides at anchor, its crew watching the dark lighthouse. Waiting.');
      }
      return;
    }
    case 'rocks': {
      narrate('Rock pools left by the tide. Crabs, shells, and one very patient heron.');
      return;
    }
    case 'lantern': {
      narrate('A hand lantern on a post. It is unlit — it has nothing left to say tonight.');
      return;
    }
    case 'sea': {
      narrate('The Java Sea at dawn, gold on the horizon. Somewhere out there, the ship.');
      return;
    }
    default: {
      narrate(hotspot.look);
    }
  }
}

/** Pak Darma remembers: his lines change with the tea and the cat. */
function talkToDarma() {
  if (state.scene === 'shore') {
    showDialogue(state, DIALOGUE['darma-shore']);
    return;
  }
  if (hasItem(state, 'tea')) {
    takeItem(state, 'tea');
    state.flags.teaGiven = true;
    state.flags.keyGiven = true;
    giveItem(state, 'key');
    playSuccess();
    showDialogue(state, state.flags.catFed ? DIALOGUE['darma-cat'] : DIALOGUE['darma-tea']);
    return;
  }
  if (state.flags.catFed && !state.flags.keyGiven) {
    state.flags.keyGiven = true;
    giveItem(state, 'key');
    playSuccess();
    showDialogue(state, DIALOGUE['darma-cat']);
    return;
  }
  if (state.flags.keyGiven) {
    showDialogue(state, DIALOGUE['darma-key']);
    return;
  }
  showDialogue(state, DIALOGUE['darma-first']);
}

/** Use a held inventory item on a hotspot. Returns true when the pair meant something. */
function useItemOn(state, item, hotspot) {
  if (item === 'fish' && hotspot.id === 'cat') {
    takeItem(state, 'fish');
    state.flags.catFed = true;
    playSuccess();
    showDialogue(state, DIALOGUE['cat-fed']);
    return true;
  }
  if (item === 'tea' && hotspot.id === 'darma' && state.scene === 'cottage') {
    talkToDarma();
    return true;
  }
  if (item === 'oil' && hotspot.id === 'lamp') {
    if (state.flags.lampFilled) {
      narrate('The reservoir is already full.');
      return true;
    }
    takeItem(state, 'oil');
    state.flags.lampFilled = true;
    playSuccess();
    narrate('Oil glugs into the reservoir. The wick drinks it up, dark and ready.');
    return true;
  }
  if (item === 'matches' && hotspot.id === 'lamp') {
    if (!state.flags.lampFilled) {
      narrate('No use striking a match for a dry burner. It needs oil first.');
      return true;
    }
    if (state.flags.lampLit) {
      narrate('The lamp is already burning.');
      return true;
    }
    state.flags.lampLit = true;
    playSuccess();
    showDialogue(state, DIALOGUE['lamp-lit']);
    return true;
  }
  if (item === 'key' && hotspot.id === 'door') {
    playClick();
    enterScene(state, 'lamp', 200);
    narrate('The brass key turns. Up the iron stairs, into the lamp room.');
    return true;
  }
  return false;
}

// ---- input ----

let hover = null;
let mouse = null;

function stagePoint(event) {
  return renderer.toStage(event.clientX, event.clientY);
}

function updateHover(point) {
  mouse = point;
  if (point.y >= 700) {
    const button = verbButtonAt(point.x, point.y);
    hover = button ? { verb: button.verb } : null;
    return;
  }
  const hotspot = hotspotAt(state, point.x, point.y);
  hover = hotspot ?? null;
}

canvas.addEventListener('mousemove', (event) => {
  updateHover(stagePoint(event));
});

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  const index = VERBS.indexOf(state.verb);
  state.verb = VERBS[(index + 1) % VERBS.length];
  state.selected = null;
  playClick();
});

canvas.addEventListener('click', (event) => {
  startAmbience();
  const point = stagePoint(event);
  if (state.ended) return;
  if (state.dialogue) {
    const wasHorn = state.flags.shipHailed && state.dialogue === DIALOGUE['ship-horn'];
    closeDialogue(state);
    if (wasHorn) {
      state.ended = true;
      announce('The End.');
    }
    return;
  }
  // The strip: verb buttons and inventory slots.
  if (point.y >= 700) {
    const button = verbButtonAt(point.x, point.y);
    if (button) {
      state.verb = button.verb;
      state.selected = null;
      playClick();
      return;
    }
    const slot = slotAt(state, point.x, point.y);
    if (slot && slot.item) {
      state.selected = state.selected === slot.item ? null : slot.item;
      playClick();
      if (state.selected) {
        state.narration = `Holding: ${ITEMS[state.selected].name}. Click a hotspot to use it.`;
        announce(state.narration);
      } else {
        narrate('Put away.');
      }
    }
    return;
  }
  // The scene: a hotspot, or open ground to walk to.
  const hotspot = hotspotAt(state, point.x, point.y);
  if (hotspot) {
    state.pending = hotspot.id;
    // Already standing there: use it at once, instead of waiting for a walk that
    // will never start.
    if (walkTo(state, hotspot.walkX)) {
      state.pending = null;
      interact(hotspot);
    }
    playClick();
  } else {
    state.pending = null;
    walkTo(state, Math.max(60, Math.min(1220, point.x)));
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key === '1' || event.key === '2' || event.key === '3') {
    state.verb = VERBS[Number(event.key) - 1];
    state.selected = null;
  } else if (event.key === 'Escape') {
    if (state.dialogue) closeDialogue(state);
    state.selected = null;
  }
});

// ---- the loop ----

function frame(now) {
  const dt = Math.min(0.25, (now - last) / 1000 || 0);
  last = now;
  state.time += dt;
  if (state.sari.moving) {
    const arrived = stepWalk(state, dt);
    if (arrived && state.pending) {
      const scene = SCENES[state.scene];
      const hotspot = scene.hotspots.find((h) => h.id === state.pending);
      state.pending = null;
      if (hotspot) interact(hotspot);
    }
  }
  renderer.draw(state, hover, mouse);
  requestAnimationFrame(frame);
}

let last = performance.now();

if (shot) {
  silence();
  stageShot(shot, state, params);
  let painted = 0;
  (function paint() {
    renderer.draw(state, null, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else {
      window.__shotReady = true;
      document.body.dataset.shotReady = 'true';
    }
  })();
} else {
  showDialogue(state, DIALOGUE.intro);
  requestAnimationFrame(frame);
}
