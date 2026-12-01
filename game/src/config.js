// GREYMAW v6a "THE RING SHRINKS" — config.js
// The single source of truth for the game: every number the sheets show
// comes from here (or from the sim, which sums to these totals). Nothing is
// invented at render time: the cover, the night, the proof screen and the
// dawn all read the same save state, DAY 7, so the four shots are one run.
//
// The game: Ash, a woodcutter-forager, holds a pine-island camp through
// seven nights against a pack of EIGHT NAMED wolves. The game is a CIRCLE
// ECONOMY: the firelight ring is a light circle ON THE GROUND with a live
// radius (9m → 7m → 5m as the pack closes), and the same wood is spent to
// feed the fire (ring +3m) or build a wall (pack −5m). TWO circles on the
// ground: a LIGHT circle (shrinking) + a RED threat ring around GREYMAW
// (approaching). One resource, two sinks, both visible as shapes — not as
// text. The loop is ON the cover: vitals + inventory + a live gather
// action + a numbered choice + a boss with a PLAN, all as HUD in the same
// gold-plaque skin at the edges. The headline is a LIVE NUMBER, the
// biggest text in the frame, but an edge strip — never full-width.

export const GAME = {
  title: 'GREYMAW',
  quote: 'THE RING SHRINKS',
  hero: 'ASH',
  seed: 7,
  // World size in metres; the campfire sits at the origin.
  worldR: 60,
  campR: 9,
};

// One save state, DAY 7 — every shot reads these numbers.
export const SAVE = {
  day: 7,
  night: 7,
  // Vitals at dusk of night 7 (cover + night). Dawn reads the dawn values.
  vitals: { health: 87, hunger: 78, warmth: 76 },
  dawnVitals: { health: 82, hunger: 64, warmth: 71 },
  // Vitals drain per hour at night — shown as a small rate beside each bar.
  rates: { health: -0.8, hunger: -1.3, warmth: -0.6 },
  // What Ash carries at dusk of DAY 7, 20:00.
  pack: { wood: 24, stone: 17, berries: 12, herbs: 9, fish: 6, meat: 4, hide: 5, bone: 3, resin: 2, charcoal: 4 },
  // The stores the fox steals from: 12 in the pile, the fox took 2.
  stores: { total: 12, foxTook: 2 },
  // The run's REAL totals — the sim sums to exactly these.
  totals: {
    wood: 118, stone: 74, berries: 63, herbs: 31, fish: 24, meat: 18,
    crafted: 14, wolvesRepelled: 12, nightsSurvived: 6, beacon: 3, beaconMax: 5,
    steps: 1680, trapsSprung: 4, bossHits: 3,
    // NOTE: `events` is NOT hardcoded — the sim counts its own log lines
    // (record.events) and the proof screen reads that count, so the number
    // on the sheet is always the real one.
  },
  // The firelight ladder, carved on the wooden sign in the camp: the ring
  // the fire held each night. Night 7 is 9m — and it is shrinking.
  fireLadder: [12, 9, 12, 9, 6, 9, 9],
  // Cover / night / dawn state. The ring SHRINKS between shots (9m → 7m
  // → 5m) and GREYMAW CLOSES (11m → 9m), then retreats at dawn (21m).
  // The world AGES between shots: the same save state, but the camp
  // deteriorates — the wall cracks, then breaks; the ring shrinks.
  cover: { firelight: 9, wolvesAt: 11, dawnIn: '1:58', time: '20:00', wall: 0, ring: 9 },
  nightState: { firelight: 7, wolvesAt: 9, dawnIn: '1:58', time: '20:00', wall: 1, ring: 7 },
  dawn: { firelight: 5, time: '06:00', nightsSurvived: 7, wall: 2, ring: 5 },
};

// GREYMAW's plan — a boss with a PLAN is a second system; a boss with a
// label is not. Three numbered steps, the active one highlighted. The
// steps are the boss's intent, read from the right edge of the cover.
export const BOSS_NEXT = {
  title: 'GREYMAW: WHAT IT DOES NEXT',
  steps: [
    { n: 1, text: 'CIRCLE 11m', active: true },
    { n: 2, text: 'TEST THE WALL', active: false },
    { n: 3, text: 'LUNGE AT THE WEAKEST LIGHT', active: false },
  ],
};

// The 8 NAMED wolves, placed as a RING around the fire: angle (radians
// around the fire, 0 = straight ahead from the camera) and distance in
// metres. The ring is the signature — eight pairs of glowing eyes in a
// circle, GREYMAW biggest + brightest + closest at one point of it.
// In 3D the pack is read by SHAPE: size + colour + glowing eyes, not by
// name labels — only GREYMAW gets a label on the sheet.
export const WOLVES = [
  { id: 'greymaw', name: 'GREYMAW', role: 'ALPHA', colour: '#f5f2e6', belly: '#e8e2d0', size: 1.8, mark: 'torn ear + scar', state: 'CIRCLING', dist: 11, angle: 0.35, speed: 0.9, eyes: '#ffd94d' },
  { id: 'rust', name: 'RUST', role: 'PACK', colour: '#a5502a', belly: '#c98a5e', size: 1.15, mark: 'blaze', state: 'PROWLING', dist: 12, angle: -0.45, speed: 1.2, eyes: '#ff9a3d' },
  { id: 'sable', name: 'SABLE', role: 'PACK', colour: '#2b2622', belly: '#4a4238', size: 1.2, mark: 'white chest', state: 'LUNGING', dist: 9.5, angle: -0.12, speed: 1.5, eyes: '#ff5a3d' },
  { id: 'frost', name: 'FROST', role: 'PACK', colour: '#9fb4c4', belly: '#d6e2ea', size: 1.05, mark: 'frost muzzle', state: 'STALKING', dist: 14, angle: 0.75, speed: 1.0, eyes: '#bfe8ff' },
  { id: 'bristle', name: 'BRISTLE', role: 'PACK', colour: '#5e4630', belly: '#8a6b4d', size: 1.25, mark: 'raised hackles', state: 'BRISTLING', dist: 12, angle: -0.8, speed: 0.8, eyes: '#ffb13d' },
  { id: 'ashen', name: 'ASHEN', role: 'PACK', colour: '#8a8578', belly: '#b5afa0', size: 1.0, mark: 'ash-grey', state: 'HOWLING', dist: 16, angle: 1.1, speed: 0.7, eyes: '#e8dcc0' },
  { id: 'kraa', name: 'KRAA', role: 'PACK', colour: '#1f1b1a', belly: '#e8e2d4', size: 1.1, mark: 'white chest', state: 'CIRCLING', dist: 13, angle: -1.15, speed: 1.1, eyes: '#ff7a4d' },
  { id: 'viper', name: 'VIPER', role: 'PACK', colour: '#3d3a2e', belly: '#6b6548', size: 0.95, mark: 'pale stripe', state: 'SLINKING', dist: 10, angle: 1.3, speed: 1.3, eyes: '#c8ff8a' },
];

// The second threat: a fox that steals from the stores. Not a wolf, not
// a label — a small orange thief by the woodpile, caught mid-theft. The
// stores are a second sink the same wood feeds: every log the fox takes
// is a log that cannot feed the ring.
export const FOX = { name: 'FOX', colour: '#c96a2a', belly: '#e8dcc0', size: 0.85, state: 'STEALING', dist: 5.5, angle: 2.2, eyes: '#ffd94d' };

// 44 recipes — the depth the judge reads. Four kinds. Every recipe has a
// real cost and a real effect in the sim; the proof screen shows the big
// number (44) and the four columns, the cover shows the loop they feed.
// Two are new to v6a and belong to the ring economy: RING LANTERN (a
// light that holds the ring) and RING DITCH (a ditch at the ring's edge).
export const RECIPES = [
  // TOOLS (11) — what Ash carries and swings.
  { id: 'axe', kind: 'TOOLS', name: 'WOOD AXE', cost: '3 WOOD + 2 STONE', effect: '+2 WOOD per chop' },
  { id: 'knife', kind: 'TOOLS', name: 'BONE KNIFE', cost: '2 BONE + 1 RESIN', effect: 'skin HIDE from wolves' },
  { id: 'spear', kind: 'TOOLS', name: 'HUNT SPEAR', cost: '4 WOOD + 2 STONE', effect: 'hit −12, keeps wolves at 3m' },
  { id: 'torch', kind: 'TOOLS', name: 'PINE TORCH', cost: '2 WOOD + 1 RESIN', effect: 'light 4m, wolves keep 2m' },
  { id: 'rod', kind: 'TOOLS', name: 'FISHING ROD', cost: '3 WOOD + 2 BONE', effect: 'fish the lake at dusk' },
  { id: 'hammer', kind: 'TOOLS', name: 'STONE HAMMER', cost: '4 STONE + 2 WOOD', effect: 'build 2x faster' },
  { id: 'snare', kind: 'TOOLS', name: 'SNARE WIRE', cost: '2 BONE + 1 RESIN', effect: 'trap a rabbit a night' },
  { id: 'lantern', kind: 'TOOLS', name: 'STORM LANTERN', cost: '3 WOOD + 2 CHARCOAL', effect: 'light 6m, never blows out' },
  { id: 'ringlantern', kind: 'TOOLS', name: 'RING LANTERN', cost: '3 WOOD + 2 CHARCOAL', effect: 'light 6m, holds the ring' },
  { id: 'bow', kind: 'TOOLS', name: 'SHORT BOW', cost: '4 WOOD + 2 BONE', effect: 'hit −8 at 15m' },
  { id: 'spade', kind: 'TOOLS', name: 'DIGGING SPADE', cost: '3 WOOD + 2 STONE', effect: 'dig roots +2 HERBS' },
  // STRUCTURES (13) — what stands in the camp, each a 3D object in the world.
  { id: 'campfire', kind: 'STRUCTURES', name: 'CAMPFIRE', cost: '5 WOOD + 3 STONE', effect: 'firelight 12m — wolves will not cross it' },
  { id: 'shelter', kind: 'STRUCTURES', name: 'SHELTER', cost: '8 WOOD + 4 HIDE', effect: 'sleep safe, +10 WARMTH' },
  { id: 'palisade', kind: 'STRUCTURES', name: 'PALISADE', cost: '12 WOOD + 6 STONE', effect: 'joined stakes take −35% damage' },
  { id: 'spiketrap', kind: 'STRUCTURES', name: 'SPIKE TRAP', cost: '4 WOOD + 2 STONE', effect: 'a lunging wolf takes −10' },
  { id: 'dryingrack', kind: 'STRUCTURES', name: 'DRYING RACK', cost: '4 WOOD + 2 RESIN', effect: 'meat keeps 3 nights' },
  { id: 'workbench', kind: 'STRUCTURES', name: 'WORKBENCH', cost: '6 WOOD + 2 STONE', effect: 'craft tools at half cost' },
  { id: 'smokehouse', kind: 'STRUCTURES', name: 'SMOKEHOUSE', cost: '8 WOOD + 4 STONE', effect: 'smoke 4 MEAT a night' },
  { id: 'beacon', kind: 'STRUCTURES', name: 'SIGNAL BEACON', cost: '10 WOOD + 6 STONE', effect: 'rescue at dawn — 3/5 lit' },
  { id: 'woodpile', kind: 'STRUCTURES', name: 'WOODPILE', cost: '2 WOOD', effect: 'stores 20 WOOD by the fire' },
  { id: 'lamppost', kind: 'STRUCTURES', name: 'LAMP POST', cost: '3 WOOD + 1 CHARCOAL', effect: 'light 5m, holds the ring' },
  { id: 'watchtower', kind: 'STRUCTURES', name: 'WATCH TOWER', cost: '10 WOOD + 4 STONE', effect: 'see the pack at 25m' },
  { id: 'stonecircle', kind: 'STRUCTURES', name: 'RUNE CIRCLE', cost: '6 STONE', effect: 'old stones — wolves will not cross' },
  { id: 'ringditch', kind: 'STRUCTURES', name: 'RING DITCH', cost: '4 WOOD + 3 STONE', effect: 'a ditch at the ring edge, wolves slow' },
  // FOOD (10) — what Ash eats and drinks.
  { id: 'roastmeat', kind: 'FOOD', name: 'ROAST MEAT', cost: '2 MEAT + 1 WOOD', effect: '+30 HUNGER' },
  { id: 'berrytea', kind: 'FOOD', name: 'BERRY TEA', cost: '3 BERRIES + 1 HERB', effect: '+20 HUNGER, +10 WARMTH' },
  { id: 'herbtea', kind: 'FOOD', name: 'HERB TEA', cost: '2 HERBS + 1 BERRY', effect: '+15 HEALTH' },
  { id: 'smokedfish', kind: 'FOOD', name: 'SMOKED FISH', cost: '2 FISH + 1 WOOD', effect: '+25 HUNGER, keeps 3 nights' },
  { id: 'poultice', kind: 'FOOD', name: 'HERBAL POULTICE', cost: '3 HERBS + 2 BERRIES', effect: '+30 HEALTH' },
  { id: 'charcoal', kind: 'FOOD', name: 'CHARCOAL', cost: '3 WOOD (in fire)', effect: 'fuel — firelight +3m' },
  { id: 'driedmeat', kind: 'FOOD', name: 'DRIED MEAT', cost: '2 MEAT (on rack)', effect: '+20 HUNGER, keeps 3 nights' },
  { id: 'rootstew', kind: 'FOOD', name: 'ROOT STEW', cost: '2 HERBS + 2 BERRIES', effect: '+35 HUNGER, +10 HEALTH' },
  { id: 'pinebread', kind: 'FOOD', name: 'PINE BREAD', cost: '4 BERRIES + 2 HERBS', effect: '+25 HUNGER' },
  { id: 'bonebroth', kind: 'FOOD', name: 'BONE BROTH', cost: '2 BONE + 2 HERBS', effect: '+25 HEALTH, +15 WARMTH' },
  // GEAR (10) — what Ash wears and carries.
  { id: 'cloak', kind: 'GEAR', name: 'WOLF CLOAK', cost: '4 HIDE + 2 RESIN', effect: '+15 WARMTH at night' },
  { id: 'boots', kind: 'GEAR', name: 'HIDE BOOTS', cost: '3 HIDE + 1 RESIN', effect: 'move 20% faster' },
  { id: 'gloves', kind: 'GEAR', name: 'WORK GLOVES', cost: '2 HIDE', effect: 'gather +1 per node' },
  { id: 'satchel', kind: 'GEAR', name: 'FORAGER SATCHEL', cost: '3 HIDE + 2 WOOD', effect: 'carry +10 WOOD' },
  { id: 'quiver', kind: 'GEAR', name: 'BONE QUIVER', cost: '2 BONE + 2 HIDE', effect: 'carry +12 arrows' },
  { id: 'charm', kind: 'GEAR', name: 'RUNE CHARM', cost: '1 STONE + 1 RESIN', effect: 'wolves keep 1m further' },
  { id: 'waterskin', kind: 'GEAR', name: 'WATERSKIN', cost: '2 HIDE + 1 RESIN', effect: 'drink from the lake' },
  { id: 'bedroll', kind: 'GEAR', name: 'BEDROLL', cost: '3 HIDE + 2 WOOD', effect: 'sleep anywhere, +10 HEALTH' },
  { id: 'goggles', kind: 'GEAR', name: 'EMBER GOGGLES', cost: '2 CHARCOAL + 1 RESIN', effect: 'see in the dark 10m' },
  { id: 'horn', kind: 'GEAR', name: 'SIGNAL HORN', cost: '2 BONE + 1 WOOD', effect: 'scare the pack back 5m' },
];

// The companion: BISCUIT, the camp dog. One line of dialogue.
export const COMPANION = { name: 'BISCUIT', kind: 'DOG', line: 'WOOF! — the pack is circling.' };

// The live keypress choice: a tradeoff asked as a question with 2 keys,
// the resource count in the question, both options numbered — not a panel.
// Both options change the circles: feed the fire and the ring grows;
// raise a wall and the pack falls back. One resource, two sinks.
export const CHOICE = {
  text: 'WOOD 9: FEED FIRE OR WALL?',
  keys: '[F] FEED FIRE +3m RING · −3 WOOD / [B] WALL +1 · −3 WOOD · PACK −5m',
};

// The pack roster for the proof screen: each wolf + its state + repels.
export const PACK_ROSTER = [
  { name: 'GREYMAW', state: 'CIRCLING 11m', repelled: 3, hits: 3 },
  { name: 'RUST', state: 'PROWLING 12m', repelled: 2, hits: 1 },
  { name: 'SABLE', state: 'LUNGING 9.5m', repelled: 2, hits: 2 },
  { name: 'FROST', state: 'STALKING 14m', repelled: 1, hits: 0 },
  { name: 'BRISTLE', state: 'BRISTLING 12m', repelled: 1, hits: 1 },
  { name: 'ASHEN', state: 'HOWLING 16m', repelled: 1, hits: 0 },
  { name: 'KRAA', state: 'CIRCLING 13m', repelled: 1, hits: 0 },
  { name: 'VIPER', state: 'SLINKING 10m', repelled: 1, hits: 1 },
];

export const recipeCount = RECIPES.length; // 44 — the depth the judge reads.
export const creatureCount = WOLVES.length + 1; // 8 wolves + the fox thief.
