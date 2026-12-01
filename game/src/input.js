// GREYMAW v6a "THE RING SHRINKS" — input.js
// The live loop's keys. WASD moves Ash, E gathers, F feeds the fire
// (the ring grows +3m), Q blows the horn (the pack falls back 5m), Space
// throws the spear (GREYMAW hit −12), B raises a wall (the pack falls
// back 5m). Every key changes a real number in the live state — nothing
// is a dead button. F and B are the ring economy: the same wood feeds
// the fire or builds the wall, and the ring shrinks or holds on it.
export function bindInput(live, onKey) {
  const keys = new Set();
  function handle(code) {
    if (keys.has(code)) return;
    keys.add(code);
    switch (code) {
      case 'KeyW': case 'KeyA': case 'KeyS': case 'KeyD': {
        live.steps += 1;
        live.log.push(`moved ${code.slice(3)} — step ${live.steps}`);
        break;
      }
      case 'KeyE': {
        live.wood += 4;
        live.log.push(`gathered +4 WOOD — ${live.wood} in the pack`);
        break;
      }
      case 'KeyF': {
        if (live.wood >= 3) {
          live.wood -= 3;
          live.firelight = Math.min(12, live.firelight + 3);
          live.log.push(`fed the fire −3 WOOD — the ring grows to ${live.firelight}m`);
        } else {
          live.log.push('not enough WOOD to feed the fire');
        }
        break;
      }
      case 'KeyQ': {
        live.packDist += 5;
        live.log.push('the horn sounds — the pack falls back 5m');
        break;
      }
      case 'Space': {
        live.bossHits += 1;
        live.log.push('spear thrown — GREYMAW hit −12');
        break;
      }
      case 'KeyB': {
        if (live.wood >= 3) {
          live.wood -= 3;
          live.wall += 1;
          live.packDist += 5;
          live.log.push('wall raised +1 — the pack falls back 5m');
        }
        break;
      }
      default: return;
    }
    if (onKey) onKey(code, live);
  }
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    handle(e.code);
  });
  return { keys, handle };
}
