// GREYMAW v6a "THE RING SHRINKS" — main.js
// The game loop and the four staged shots. The game is a real playable
// loop (WASD move, E gather, F feed the fire, Q horn, Space spear, F/B
// fire-or-wall) on a live 3D camp; the four screenshots are the same run
// staged at its four moments — cover (20:00, the ring is 9m and the wall
// is intact), night (the ring shrinks to 7m, the wall cracks, GREYMAW
// lunges), ledger (the proof), dawn (day 8, the ring is 5m, the wall is
// broken, the pack retreats, the beacon is lit).
//
// ?shot=cover|night|ledger|dawn&seed=7 renders one staged shot and sets
// window.__shotReady. No shot param = the live game, window.__gameReady.
// The camera is RAISED (top-down): it looks down at ~49° so the two
// circles on the ground — the firelight ring and the red threat ring —
// read as shapes, not as lines. The HUD is drawn on a 2D canvas over
// the WebGL canvas, in the same gold-plaque skin as the world.
import { GAME, SAVE, WOLVES, FOX, recipeCount, creatureCount } from './config.js';
import { buildWorld } from './world.js';
import { buildPack, buildThreatRing, buildFox, buildTelegraph, buildAsh, buildDog } from './creatures.js';
import { drawCoverHUD, drawNightHUD, drawLedgerHUD, drawDawnHUD } from './render.js';
import { bindInput } from './input.js';

const THREE = window.THREE;
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot') || '';
const SEED = Number(params.get('seed') || GAME.seed);
const DAWN = SHOT === 'dawn';
const NIGHT = SHOT === 'night';

// The shot's ring state: the ring SHRINKS between shots (9m → 7m → 5m)
// and the wall AGES (0 intact → 1 cracked → 2 broken). The same save
// state, but the camp deteriorates — the world ages between shots.
const shotState = DAWN
  ? { firelight: SAVE.dawn.firelight, damage: SAVE.dawn.wall, foxTook: 2 }
  : NIGHT
    ? { firelight: SAVE.nightState.firelight, damage: SAVE.nightState.wall, foxTook: 2 }
    : { firelight: SAVE.cover.firelight, damage: SAVE.cover.wall, foxTook: 2 };

const glCanvas = document.getElementById('gl');
const hudCanvas = document.getElementById('hud');
const hud = hudCanvas.getContext('2d');

const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1280, 800, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 1280 / 800, 0.1, 500);

// RAISED top-down camera: high enough that the two circles on the
// ground read as shapes, low enough that the wolves, Ash and the fire
// still have height and the treeline looms. ~49° elevation. The wolves
// face the fire (toward the camera), so their glowing eyes still read.
camera.position.set(0, 16, 12);
camera.lookAt(0, 0, -2);

// ---- The world, the pack, Ash, the dog, the fox, the telegraph.
const world = buildWorld(scene, {
  seed: SEED,
  dusk: !DAWN,
  firelight: shotState.firelight,
  damage: shotState.damage,
  foxTook: shotState.foxTook,
  rain: true,
});
const pack = buildPack(scene, WOLVES, SEED);

// Night: the pack closes — each wolf 2m closer, GREYMAW lunging at 9m.
// Dawn: the pack retreats — each wolf 10m further out, facing away.
if (NIGHT) {
  for (let i = 0; i < WOLVES.length; i++) {
    const w = WOLVES[i];
    const wolf = pack.group.children[i];
    const d = Math.max(7, w.dist - 2);
    const x = Math.sin(w.angle) * d;
    const z = -Math.cos(w.angle) * d;
    wolf.position.set(x, 0, z);
    wolf.rotation.y = Math.atan2(-x, -z) + Math.PI / 2;
    pack.positions[w.id].set(x, 1.2 * w.size, z);
  }
} else if (DAWN) {
  for (let i = 0; i < WOLVES.length; i++) {
    const w = WOLVES[i];
    const wolf = pack.group.children[i];
    const a = w.angle;
    const d = w.dist + 10;
    const x = Math.sin(a) * d;
    const z = -Math.cos(a) * d;
    wolf.position.set(x, 0, z);
    wolf.rotation.y = Math.atan2(Math.sin(a), -Math.cos(a)) + Math.PI / 2;
    pack.positions[w.id].set(x, 1.2 * w.size, z);
  }
}

// The threat ring: a red circle on the ground around GREYMAW, at the
// boss's (final) position. Hidden at dawn — the boss has retreated.
let threatRing = null;
if (!DAWN) {
  const gp = pack.positions.greymaw;
  threatRing = buildThreatRing(scene, new THREE.Vector3(gp.x, 0, gp.z), 3.2);
  void threatRing;
}

// The fox: by the woodpile (angle 2.2, dist 4.5), facing the treeline,
// a stolen log in its jaws. Gone at dawn — it fled with the log.
let fox = null;
if (!DAWN) {
  fox = buildFox(FOX);
  const fx = Math.sin(FOX.angle) * FOX.dist;
  const fz = -Math.cos(FOX.angle) * FOX.dist;
  fox.position.set(fx, 0, fz);
  fox.rotation.y = Math.atan2(fx, fz) + Math.PI / 2;
  scene.add(fox);
}

// Ash: feeding the fire on the cover, throwing on the night, standing at dawn.
// Set right of the fire and closer to it, so he reads as the player
// without blocking the fire — never a black cone across the middle.
const ash = buildAsh({ feeding: SHOT === 'cover', throwing: SHOT === 'night' });
ash.position.set(3.8, 0, 2.8);
ash.scale.setScalar(1.0);
ash.rotation.y = Math.PI; // back to the camera, facing the fire
scene.add(ash);
world.ash = ash;

// BISCUIT by the fire.
const dog = buildDog();
dog.position.set(-2.6, 0, 3.2);
dog.rotation.y = 0.8;
scene.add(dog);

// The telegraph: one dashed path + one lunge cone from SABLE to the ring.
const sable = WOLVES.find((w) => w.id === 'sable');
const sablePos = pack.positions.sable.clone();
const telegraph = buildTelegraph(scene, sablePos, {
  spearArc: SHOT === 'night' ? { from: new THREE.Vector3(1.2, 2.2, 5.5), to: sablePos.clone().setY(1.2) } : null,
});
if (DAWN) { telegraph.path.visible = false; telegraph.cone.visible = false; }

// ---- Live state: the numbers the keys change.
const live = {
  wood: SAVE.pack.wood,
  firelight: SAVE.cover.firelight,
  steps: SAVE.totals.steps,
  packDist: 0,
  wall: 0,
  bossHits: SAVE.totals.bossHits,
  log: ['NIGHT 7 20:00: RING 9m — WOLVES AT 11m — DAWN IN 1:58'],
};
bindInput(live);
window.__game = { live, save: SAVE, recipes: recipeCount, creatures: creatureCount };

// ---- Project a 3D point to 2D screen coordinates (for the HUD labels).
function project(v) {
  const p = v.clone().project(camera);
  return { x: (p.x + 1) / 2 * 1280, y: (1 - p.y) / 2 * 800, behind: p.z > 1 };
}

// ---- Render one frame, then draw the HUD for the shot.
let frame = 0;
function renderFrame() {
  frame += 1;
  const t = frame * 0.016;
  // The fire breathes: light flickers, flames sway, embers rise.
  if (world.fireLight) world.fireLight.intensity = 55 + Math.sin(t * 7) * 6 + Math.sin(t * 13) * 4;
  if (world.flame) {
    world.flame.forEach((f, i) => {
      f.scale.y = 1 + Math.sin(t * 6 + i * 2.1) * 0.12;
      f.rotation.z = Math.sin(t * 3 + i) * 0.06;
    });
  }
  if (world.embers) {
    const pos = world.embers.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i) + 0.02;
      if (y > 3.2) y = 0.6;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;
  }
  renderer.render(scene, camera);
}

function drawHUD() {
  hud.clearRect(0, 0, 1280, 800);
  if (SHOT === 'ledger') { drawLedgerHUD(hud); return; }
  // Label anchors, projected from the 3D world. The GREYMAW label sits
  // BELOW the boss (not up-right — eye-check cycle 1 caught it covering
  // the boss-next panel) and LUNGE! sits left of SABLE, so the two never
  // collide over the fire. The gather popup sits left of the fire, clear
  // of Ash and the dog.
  const greymawPos = project(pack.positions.greymaw.clone().setY(2.6));
  greymawPos.x += 20; greymawPos.y += 85;
  const lungePos = project(sablePos.clone().setY(2.2));
  lungePos.x -= 60;
  const gatherPos = { x: 420, y: 480 };
  const p = { greymaw: greymawPos, lunge: lungePos, gather: gatherPos };
  if (SHOT === 'night') drawNightHUD(hud, p);
  else if (SHOT === 'dawn') drawDawnHUD(hud);
  else drawCoverHUD(hud, p);
}

// ---- Boot.
renderFrame();
drawHUD();
if (SHOT) {
  // Staged shot: one more frame so the HUD is settled, then signal ready.
  requestAnimationFrame(() => {
    renderFrame();
    drawHUD();
    window.__shotReady = true;
  });
} else {
  // Live game: keep rendering, keep the fire breathing.
  const loop = () => {
    renderFrame();
    drawHUD();
    requestAnimationFrame(loop);
  };
  document.title = `GREYMAW — ${GAME.quote} · DAY 7`;
  window.__gameReady = true;
  loop();
}
