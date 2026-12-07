// Every tuning number and colour in one place. The game paints a fixed 1280x800 logical
// stage; the renderer scales it to the window, so no rule depends on the screen size.
export const FIELD = { width: 1280, height: 800, groundY: 636 };

export const STEP = 1 / 60;

/** The strip at the bottom that holds the inventory and the verb buttons. */
export const STRIP = { y: 700, height: 100 };

/** The dialogue box that floats above the strip while someone is speaking. */
export const DIALOG = { x: 90, y: 560, width: 1100, height: 128 };

export const WALK = { speed: 240, arrive: 6 };

export const PALETTE = {
  // Cottage interior: warm lamplight against cool night blue through the window.
  cottageWall: '#7a5238',
  cottageWallDark: '#5d3c28',
  cottageFloor: '#8a5f3d',
  cottageFloorDark: '#6e4527',
  fireGlow: '#ff9a3c',
  fireCore: '#ffd23c',
  // Lamp room: cold steel and glass, the beam warm gold.
  lampSteel: '#3d4a58',
  lampSteelDark: '#2b3540',
  lampGlass: '#cfe8ef',
  beam: 'rgba(255, 214, 110, 0.55)',
  // Shore at dusk: violet sky, ember horizon, dark rocks and sea.
  duskTop: '#2b2350',
  duskMid: '#7a4a7d',
  duskHorizon: '#ff9a5c',
  sea: '#274b63',
  seaDark: '#1b3547',
  sand: '#8a6f52',
  rock: '#4a4450',
  rockDark: '#35303c',
  // Shared ink and paper.
  ink: '#f4ead8',
  inkDim: '#c9bda6',
  panel: 'rgba(24, 18, 28, 0.92)',
  panelEdge: '#d8b25c',
  hotspot: '#ffd76a',
  // Sari, the lighthouse keeper's apprentice: deep teal tunic, ochre sash, dark hair.
  sariTunic: '#1f7a6e',
  sariTunicDark: '#14604f',
  sariSash: '#e0a83c',
  sariSkin: '#e8b88a',
  sariHair: '#2a1c14',
  // Pak Darma, the old keeper: faded navy coat, grey beard, brass buttons.
  darmaCoat: '#2e4057',
  darmaCoatDark: '#22303f',
  darmaBeard: '#d8d2c4',
  darmaSkin: '#c99a6b',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Verbs the player picks with keys 1/2/3 or a right-click cycle, or the strip buttons. */
export const VERBS = ['look', 'use', 'talk'];
export const VERB_LABEL = { look: 'Look', use: 'Use', talk: 'Talk' };
export const VERB_KEY = { look: '1', use: '2', talk: '3' };
