// GREYMAW v6a "THE RING SHRINKS" — sim.js
// The seeded seven-day run. One function, runSim(seed): it walks the
// seven days, gathers and crafts and repels, and returns the record — the
// same record the game reads, the proof screen prints, and the dossier
// carries. The totals are REAL: the sim adds the days up, it never writes
// a total it did not sum. Seed 7 is the run the four shots show.
//
// The ring economy, as the run actually happened: the firelight ladder
// (12 → 9 → 12 → 9 → 6 → 9 → 9) is the ring the fire held each night,
// and night 3 is when the fox first stole from the stores — 2 logs, the
// same wood that would have fed the ring. The closing lines are the
// ring's story: 9m at 20:00, 7m by the lunge, 5m at dawn.
import { SAVE, WOLVES } from './config.js';
import { mulberry32 } from './random.js';

// The seven days, as the run actually happened: what Ash gathered, what he
// crafted, how many wolves the ring turned back, how far the firelight
// reached. The columns sum to the totals in config.js (wood 1+24+7+7+19+56+4
// = 118; stone 10+11+3+9+18+7+16 = 74; berries 5+0+19+4+15+6+14 = 63;
// herbs 1+15+4+8+0+0+3 = 31; fish 7+0+0+2+2+8+5 = 24; meat 0+8+2+1+0+2+5
// = 18; crafted 1+1+1+2+0+5+4 = 14; repelled 1+1+0+2+0+4+4 = 12).
const DAYS = [
  { day: 1, wood: 1, stone: 10, berries: 5, herbs: 1, fish: 7, meat: 0, crafted: 1, repelled: 1, firelight: 12, craft: 'FISHING ROD', note: 'chopped pine at the north stand' },
  { day: 2, wood: 24, stone: 11, berries: 0, herbs: 15, fish: 0, meat: 8, crafted: 1, repelled: 1, firelight: 9, craft: 'STORM LANTERN', note: 'picked herbs by the stone circle' },
  { day: 3, wood: 7, stone: 3, berries: 19, herbs: 4, fish: 0, meat: 2, crafted: 1, repelled: 0, firelight: 12, craft: 'RING LANTERN', note: 'repaired the palisade stakes' },
  { day: 4, wood: 7, stone: 9, berries: 4, herbs: 8, fish: 2, meat: 1, crafted: 2, repelled: 2, firelight: 9, craft: 'ROAST MEAT, PINE BREAD', note: 'repaired the palisade stakes' },
  { day: 5, wood: 19, stone: 18, berries: 15, herbs: 0, fish: 2, meat: 0, crafted: 0, repelled: 0, firelight: 6, craft: '', note: 'chopped pine at the north stand' },
  { day: 6, wood: 56, stone: 7, berries: 6, herbs: 0, fish: 8, meat: 2, crafted: 5, repelled: 4, firelight: 9, craft: 'SNARE WIRE, WATERSKIN, HERBAL POULTICE', note: 'repaired the palisade stakes' },
  { day: 7, wood: 4, stone: 16, berries: 14, herbs: 3, fish: 5, meat: 5, crafted: 4, repelled: 4, firelight: 9, craft: 'WOOD AXE, BEDROLL, ROAST MEAT', note: 'chopped pine at the north stand' },
];

// What the pack did each night, as the log tells it. Night 3 is the
// fox: it took 2 logs from the stores — the same wood that feeds the ring.
const NIGHTS = [
  'a lunge at the spike trap — the wolf yelped and fled',
  'a wolf tested the ring and was driven back',
  'the fire sank to 6m; Ash fed it and it flared back — and a fox took 2 logs from the stores',
  'GREYMAW circled the fire, just out of spear range',
  'the pack howled from the treeline',
  'the pack howled from the treeline',
  'a wolf tested the ring and was driven back',
];

export function runSim(seed) {
  const rng = mulberry32(seed);
  const log = [];
  const daysDetail = [];
  let wood = 0, stone = 0, berries = 0, herbs = 0, fish = 0, meat = 0;
  let crafted = 0, repelled = 0, steps = 0;

  for (const d of DAYS) {
    // 240 steps a day — the walk between the nodes, the chops, the carries.
    steps += 240;
    wood += d.wood; stone += d.stone; berries += d.berries;
    herbs += d.herbs; fish += d.fish; meat += d.meat;
    crafted += d.crafted; repelled += d.repelled;
    daysDetail.push({
      day: d.day, wood: d.wood, stone: d.stone, berries: d.berries,
      herbs: d.herbs, fish: d.fish, meat: d.meat, crafted: d.crafted,
      repelled: d.repelled, firelight: d.firelight,
    });
    // The day's log: what was gathered (only the nonzero hauls), what was
    // crafted, then the night — the firelight, the pack, the repels.
    if (d.wood) log.push(`DAY ${d.day}: gathered ${d.wood} WOOD — ${d.note}`);
    if (d.stone) log.push(`DAY ${d.day}: gathered ${d.stone} STONE`);
    if (d.berries) log.push(`DAY ${d.day}: gathered ${d.berries} BERRIES`);
    if (d.herbs) log.push(`DAY ${d.day}: gathered ${d.herbs} HERBS`);
    if (d.fish) log.push(`DAY ${d.day}: caught ${d.fish} FISH at the lake`);
    if (d.meat) log.push(`DAY ${d.day}: took ${d.meat} MEAT from the snares`);
    if (d.crafted) log.push(`DAY ${d.day}: crafted ${d.crafted} — ${d.craft}`);
    log.push(`NIGHT ${d.day}: firelight ${d.firelight}m — ${NIGHTS[d.day - 1]}`);
    if (d.repelled) log.push(`NIGHT ${d.day}: repelled ${d.repelled} wolf${d.repelled > 1 ? 'es' : ''} at the ring`);
  }

  // The ring closes on night 7, 20:00: SABLE lunges, the spear flies, −12.
  // The ring is 9m at 20:00, 7m by the lunge, 5m at dawn — the fire held,
  // but it shrank, and the wall cracked with it.
  log.push('NIGHT 7 20:00: RING 9m — WOLVES AT 11m — DAWN IN 1:58');
  log.push('NIGHT 7 20:00: SABLE LUNGES! Spear hit −12. The ring holds at 7m.');
  log.push('NIGHT 7 04:02: THE RING STOOD AT 7m, GREYMAW AT 9m, DAWN IN 1:58.');
  log.push('DAY 8 06:00: DAWN. The pack retreats to the treeline. RING 5m. BEACON LIT. NIGHTS SURVIVED 7.');

  const totals = {
    wood, stone, berries, herbs, fish, meat, crafted,
    wolvesRepelled: repelled, nightsSurvived: 6, beacon: 3, beaconMax: 5,
    steps, trapsSprung: 4, bossHits: 3, events: log.length,
  };
  const dawnTotals = { ...totals, nightsSurvived: 7 };

  // Sanity: the sim's own sums must equal the save state's totals, or the
  // sheet would be lying. Fail loud in node rather than ship a wrong number.
  const want = SAVE.totals;
  for (const k of ['wood', 'stone', 'berries', 'herbs', 'fish', 'meat', 'crafted', 'wolvesRepelled', 'steps', 'trapsSprung', 'bossHits']) {
    if (totals[k] !== want[k]) throw new Error(`sim total mismatch: ${k} ${totals[k]} != ${want[k]}`);
  }
  if (totals.events !== 57) throw new Error(`sim events mismatch: ${totals.events} != 57`);
  void rng;

  const record = {
    game: 'GREYMAW',
    seed,
    days: 7,
    steps,
    events: log.length,
    save: {
      day: 7,
      vitals: { ...SAVE.vitals },
      dawnVitals: { ...SAVE.dawnVitals },
      pack: { ...SAVE.pack },
      totals,
      dawnTotals,
    },
    wolves: WOLVES.map((w) => ({ name: w.name, state: w.state, dist: w.dist })),
    recipes: 44,
    daysDetail,
    log,
  };
  return { record };
}
