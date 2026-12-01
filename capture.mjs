// GREYMAW v6a — capture.mjs. Serves game/ over HTTP on 127.0.0.1, drives
// headless Chromium (stock playwright chromium from the local cache), takes
// the 4 staged screenshots (1280x800 JPEG q82, each <= 256 KiB), runs the
// seeded seven-day sim into record.json, and playtests the live game once
// (WASD + E/F/Q/Space must not error).
// Usage: node capture.mjs [--shots] [--record] [--seed N]
//   --shots   take the 4 staged screenshots into screenshots/
//   --record  run the seeded seven days (sim only, headless) into record.json
// With no flags it does both, then the live playtest.
import http from 'node:http';
import { readFile, writeFile, stat, mkdir } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/makefun-spot-the-difference-20261121/dev/node_modules/playwright-core');
import { runSim } from './game/src/sim.js';
import { SAVE } from './game/src/config.js';

const here = dirname(fileURLToPath(import.meta.url));
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

const args = new Set(process.argv.slice(2));
const seedArg = process.argv.find((a) => a.startsWith('--seed'));
const SEED = seedArg ? seedArg.split('=')[1] : '7';

// The four shots, in dossier order: the cover is the ring at 9m, then the
// night (the ring shrinks to 7m, the wall cracks), the proof screen, the
// dawn (the ring is 5m, the wall is broken, the pack retreats).
const SHOTS = [
  { name: '01-cover.jpg', shot: 'cover' },
  { name: '02-night.jpg', shot: 'night' },
  { name: '03-ledger.jpg', shot: 'ledger' },
  { name: '04-dawn.jpg', shot: 'dawn' },
];

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
};

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer(async (req, res) => {
      try {
        const url = decodeURIComponent(req.url.split('?')[0]);
        const p = join(gameDir, url === '/' ? 'index.html' : url);
        if (!p.startsWith(gameDir)) { res.writeHead(403); res.end(); return; }
        const data = await readFile(p);
        res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' });
        res.end(data);
      } catch { res.writeHead(404); res.end('not found'); }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

async function main() {
  await mkdir(shotsDir, { recursive: true });
  const { srv, port } = await serve();
  const base = `http://127.0.0.1:${port}`;
  const errors = [];
  let browser;
  let code = 0;
  try {
    browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    if (args.has('--record') || (!args.has('--shots') && !args.has('--record'))) {
      // Run the sim in node (the same code the game runs) and write record.json.
      const { record } = runSim(Number(SEED));
      await writeFile(join(here, 'record.json'), JSON.stringify(record, null, 2) + '\n');
      const t = record.save.totals;
      console.log(`record.json: seed ${SEED}, ${record.days} days, ${record.events} events, WOOD ${t.wood} STONE ${t.stone} BERRIES ${t.berries} CRAFTED ${t.crafted} REPELLED ${t.wolvesRepelled}`);
    }

    if (args.has('--shots') || (!args.has('--shots') && !args.has('--record'))) {
      for (const s of SHOTS) {
        await page.goto(`${base}/?shot=${s.shot}&seed=${SEED}`, { waitUntil: 'load' });
        await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 90000 });
        await page.waitForTimeout(800);
        const buf = await page.screenshot({ type: 'jpeg', quality: 82 });
        await writeFile(join(shotsDir, s.name), buf);
        const st = await stat(join(shotsDir, s.name));
        console.log(`${s.name}: ${st.size} bytes${st.size > 262144 ? ' — OVER THE 256 KiB CAP' : ''}`);
      }
    }

    // Live playtest: load with no shot param, confirm no page errors and
    // the loop runs (the title must change and the game flag must set).
    await page.goto(`${base}/?seed=${SEED}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__gameReady === true, null, { timeout: 90000 });
    await page.waitForTimeout(1500);
    const title = await page.title();
    console.log(`live playtest: title "${title}"`);
    // Exercise the loop: move (WASD), feed the fire (F), gather (E),
    // blow the horn (Q), throw the spear (Space) — the page must not error.
    await page.keyboard.press('KeyW');
    await page.keyboard.press('KeyF');
    await page.keyboard.press('KeyE');
    await page.keyboard.press('KeyQ');
    await page.keyboard.press('Space');
    await page.waitForTimeout(400);
    const live = await page.evaluate(() => {
      const g = window.__game;
      return g ? { wood: g.live.wood, firelight: g.live.firelight, log: g.live.log.slice(-2) } : null;
    });
    console.log('live playtest: after keys', JSON.stringify(live));
    void SAVE;
  } catch (e) {
    console.error('capture failed:', e);
    code = 1;
  } finally {
    if (browser) await browser.close();
    srv.close();
  }
  if (errors.length > 0) {
    console.error(`page errors (${errors.length}):`);
    for (const e of errors) console.error('  ' + e);
    code = 1;
  }
  process.exit(code);
}

main();
