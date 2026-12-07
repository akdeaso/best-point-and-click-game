// The story data: every scene, hotspot, line of dialogue and item, and the puzzle chain
// that ties them together. Nothing here draws or runs anything; it is the script the rest
// of the game performs. All dialogue is in English: the game is an English-language adventure
// set on the Indonesian coast.
//
// The story: Sari, apprentice to the lighthouse keeper, wakes to a dark lamp on the night the
// supply ship arrives at dawn. Pak Darma, the old keeper, remembers what the player does for
// him — feed his cat, bring him tea — and only then trusts her with the brass key to the lamp
// room. Oil and matches from the cottage drawer, tea brewed at the hearth, the lamp filled and
// lit, and the beam sweeps the sea as the ship sounds its horn.
export const ITEMS = {
  oil: {
    id: 'oil',
    name: 'Oil Can',
    blurb: 'A dented tin of lamp oil, half full. It smells of kerosene and rain.',
  },
  matches: {
    id: 'matches',
    name: 'Matches',
    blurb: 'A box of long matches, waxed against the damp. Three left, maybe four.',
  },
  key: {
    id: 'key',
    name: 'Brass Key',
    blurb: 'The key to the lamp room, warm from Pak Darma’s pocket. Heavy for its size.',
  },
  cup: {
    id: 'cup',
    name: 'Empty Cup',
    blurb: 'A chipped enamel cup. It has held a thousand cups of tea, by the look of it.',
  },
  tea: {
    id: 'tea',
    name: 'Hot Tea',
    blurb: 'Jasmine tea, steaming. Pak Darma takes his with too much sugar, and no milk.',
  },
  fish: {
    id: 'fish',
    name: 'Dried Fish',
    blurb: 'A strip of dried fish from the market at Tanjung Karang. Kucing’s favourite.',
  },
};

/** Hotspot shapes are circles (x, y, r) on the 1280x800 stage, plus a walk-to point. */
export const SCENES = {
  cottage: {
    id: 'cottage',
    title: 'The Keeper’s Cottage',
    subtitle: 'Night — the lamp is dark, and the supply ship comes at dawn',
    groundY: 636,
    hotspots: [
      {
        id: 'drawer',
        label: 'Drawer',
        x: 1010, y: 520, r: 62,
        walkX: 960,
        look: 'The drawer sticks in the damp. Inside: a tin of lamp oil and a box of matches.',
        use: 'drawer',
      },
      {
        id: 'hearth',
        label: 'Hearth',
        x: 300, y: 500, r: 78,
        walkX: 360,
        look: 'The fire is banked low. The kettle hangs above it, humming to itself.',
        use: 'hearth',
      },
      {
        id: 'table',
        label: 'Table',
        x: 640, y: 560, r: 70,
        walkX: 640,
        look: 'A scarred wooden table. A cup, a strip of dried fish, and Darma’s logbook.',
        use: 'table',
      },
      {
        id: 'window',
        label: 'Window',
        x: 130, y: 300, r: 66,
        walkX: 200,
        look: 'Through the glass: the black sea, and the lighthouse standing dark against it.',
        use: 'window',
      },
      {
        id: 'door',
        label: 'Stair Door',
        x: 1160, y: 470, r: 64,
        walkX: 1100,
        look: 'The door to the lighthouse stairs. It is locked — the lamp room is Darma’s alone.',
        use: 'door',
      },
      {
        id: 'cat',
        label: 'Kucing the Cat',
        x: 470, y: 620, r: 42,
        walkX: 480,
        look: 'Kucing, Darma’s cat, curled by the hearth. She watches you with one amber eye.',
        use: 'cat',
      },
      {
        id: 'darma',
        label: 'Pak Darma',
        x: 820, y: 470, r: 72,
        walkX: 760,
        look: 'Pak Darma, keeper of this light for forty years. His shoulders carry the night.',
        use: 'darma',
        talk: true,
      },
    ],
  },
  lamp: {
    id: 'lamp',
    title: 'The Lamp Room',
    subtitle: 'High above the sea — the great lens waits in the dark',
    groundY: 636,
    hotspots: [
      {
        id: 'lens',
        label: 'The Great Lens',
        x: 640, y: 330, r: 150,
        walkX: 640,
        look: 'The Fresnel lens, taller than you, its prisms dull without the flame.',
        use: 'lens',
      },
      {
        id: 'lamp',
        label: 'Lamp Burner',
        x: 640, y: 560, r: 60,
        walkX: 640,
        look: 'The burner. Its wick is dry, and the oil reservoir is empty.',
        use: 'lamp',
      },
      {
        id: 'gauge',
        label: 'Oil Gauge',
        x: 930, y: 420, r: 52,
        walkX: 880,
        look: 'A brass gauge, its needle sunk at EMPTY. The lamp has not burned tonight.',
        use: 'gauge',
      },
      {
        id: 'stairs',
        label: 'Stairs Down',
        x: 150, y: 520, r: 58,
        walkX: 180,
        look: 'The iron stairs spiral down into the tower, and out to the shore.',
        use: 'stairs',
      },
      {
        id: 'railing',
        label: 'Gallery Rail',
        x: 1100, y: 470, r: 58,
        walkX: 1040,
        look: 'From the gallery rail the whole bay lies below: black water, and no ship yet.',
        use: 'railing',
      },
    ],
  },
  shore: {
    id: 'shore',
    title: 'The Rocky Shore',
    subtitle: 'Dawn breaks over Tanjung Karang — the supply ship is coming in',
    groundY: 640,
    hotspots: [
      {
        id: 'boat',
        label: 'Supply Boat',
        x: 880, y: 470, r: 86,
        walkX: 820,
        look: 'The supply boat, riding at anchor. Its crew watches the lighthouse, waiting.',
        use: 'boat',
      },
      {
        id: 'darma',
        label: 'Pak Darma',
        x: 420, y: 500, r: 70,
        walkX: 480,
        look: 'Pak Darma stands at the water’s edge, hat in his hands, looking up at the light.',
        use: 'darma',
        talk: true,
      },
      {
        id: 'rocks',
        label: 'Rock Pools',
        x: 150, y: 600, r: 60,
        walkX: 200,
        look: 'Rock pools left by the tide. Crabs, shells, and one very patient heron.',
        use: 'rocks',
      },
      {
        id: 'lantern',
        label: 'Signal Lantern',
        x: 1130, y: 560, r: 50,
        walkX: 1060,
        look: 'A hand lantern on a post. It is unlit — it has nothing left to say tonight.',
        use: 'lantern',
      },
      {
        id: 'sea',
        label: 'The Sea',
        x: 640, y: 300, r: 90,
        walkX: 640,
        look: 'The Java Sea at dawn, gold on the horizon. Somewhere out there, the ship.',
        use: 'sea',
      },
    ],
  },
};

/**
 * Dialogue lines, keyed so a screenshot can stage one. Each line names its speaker and the
 * text shown. Pak Darma's lines change with what the player has already done for him: he
 * remembers the tea, and he remembers the cat.
 */
export const DIALOGUE = {
  'intro': {
    speaker: 'Sari',
    text: 'The lamp is dark. The supply ship comes at dawn — if the light stays out, it will never find the bay.',
  },
  'darma-first': {
    speaker: 'Pak Darma',
    text: 'Forty years I have kept this light, and tonight my knees have given up. The key stays with me... unless you prove you can keep a light, girl.',
  },
  'darma-tea': {
    speaker: 'Pak Darma',
    text: 'Ah — jasmine tea, and you remembered the sugar. You brew it like my late wife did. Here. The brass key. The lamp room is yours now, Sari.',
  },
  'darma-cat': {
    speaker: 'Pak Darma',
    text: 'You fed Kucing? She never takes food from strangers. You have a keeper’s hands, girl. Take the key — and mind the wick.',
  },
  'darma-key': {
    speaker: 'Pak Darma',
    text: 'The key is yours. Fill the burner, light the wick, and do not rush the flame. A lighthouse is a promise, Sari.',
  },
  'darma-shore': {
    speaker: 'Pak Darma',
    text: 'Look at her burn, Sari. Forty years, and I never tire of it. The ship sees us. We did it — you did it.',
  },
  'cat-fed': {
    speaker: 'Sari',
    text: 'There you go, Kucing. Eat up. Even lighthouse cats deserve a warm supper.',
  },
  'lamp-lit': {
    speaker: 'Sari',
    text: 'It catches! The flame climbs the wick... and the beam is sweeping the sea!',
  },
  'ship-horn': {
    speaker: 'Ship’s Horn',
    text: 'HOOOOONK — the supply ship answers the light. She is coming in.',
  },
};

/** The closing card, summarising the player's choices. */
export const ENDING = {
  title: 'The Last Light of Tanjung Karang',
  lines: [
    'The beam sweeps the bay, and the supply ship answers with her horn.',
    'By dawn the crates are ashore, the village fed, the light kept.',
  ],
  memoryLine: {
    tea: 'Pak Darma still tells the village how Sari brewed his tea that night.',
    cat: 'Kucing slept by the hearth all winter, and never once stole the fish again.',
    both: 'Pak Darma still tells the village about the girl who fed his cat and brewed his tea.',
    none: 'Pak Darma kept the key that night — but the light was lit all the same.',
  },
};
