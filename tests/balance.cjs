// Run after python3 build.py --web. Example: node tests/balance.cjs --web
// Repeatable comparisons, including against an older checkout. See notes/balance.md.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright-core');

const args = process.argv.slice(2);
const build = args.find(s => s.startsWith('--build='));
const root = build ? path.resolve(build.slice(8)) : path.resolve(__dirname, '..');
const seeds = [120, 503, 978, 709, 88, 950];
const tactics = ['stationary', 'tap', 'charge', 'hold', 'mix', 'return', 'counter'];

// The test copy runs this function inside the game's closure. Restore a clean
// title between trials, fix the seed at start, then use keyboard inputs only.
function trial({room, silvio, seed, tactic}) {
  let random = seed;
  Math.random = () => ((random = Math.imul(random,1664525) + 1013904223 >>> 0) / 4294967296);
  flush();
  mode = 'title'; place = 'title'; route = 4; selected = 0; arc = {}; hero = null;
  let down = '';
  function send(k, pressed) {
    const code = k === 'j' ? 'Space' : k === 'r' ? 'Enter' : 'Key' + k.toUpperCase();
    window.dispatchEvent(new KeyboardEvent(pressed ? 'keydown' : 'keyup', {code}));
  }
  function change(next) {
    for (const k of down) if (!next.includes(k)) send(k, false);
    for (const k of next) if (!down.includes(k)) send(k, true);
    down = next;
  }
  function tap(k) {
    change(k); update(STEP); change(''); update(STEP);
  }
  const originalSeed = seedRun;
  seedRun = () => originalSeed(seed);
  try {
    if (silvio) tap('d');
    if (typeof visitMenu === 'undefined') {
      // This comparison harness can also be pointed at an older checkout.
      if (room === 'viaduct') { tap('s'); tap('r'); }
      else tap('g');
    } else {
      tap('v'); tap('d'); // Visits, Archive
      if (room === 'viaduct') { tap('r'); tap('r'); }
      else { for (let i=0;i<4;i++) tap('s'); tap('r'); }
    }
  } finally { seedRun = originalSeed; }
  if (mode !== 'play' || place !== room || which !== (silvio ? 'silvio' : 'celia'))
    throw Error('Unexpected trial start ' + [mode, place, which].join(' / '));

  function decide(turn) {
    const charge = turn % 7 < 6 ? 'z' : '';
    if (tactic === 'stationary') return charge;
    const p = hero;
    const range = e => dist(e.x - p.x, e.y - p.y + 75);
    const e = live().sort((a,b) => range(a) - range(b))[0];
    const dx = e.x - p.x, dy = e.y - p.y + 75, x = abs(dx), face = dx >= 0 ? 'd' : 'a';
    const approach = r => x > r || p.face * dx < 0 ? face : '';
    if (tactic === 'hold') return approach(117) + 'x';
    if (tactic === 'tap') return approach(510) + (turn % 2 ? '' : 'z');
    if (tactic === 'charge') return approach(510) + charge;

    const jump = dy < -124 && x < 278 && (p.ground || down.includes('j') && p.vy < -40);
    const drop = dy > 120 && p.ground;
    const close = x < 143 && abs(dy) < 122;
    if (tactic === 'mix') {
      const swing = e.phase === 'wind' && !e.volley && e.cool < .19 && x < 275;
      if (swing && !p.cool && p.x > 240 && p.x < span() - 240) return face + 'c';
      let keys = approach(116) + (jump ? 'j' : drop ? 'sj' : '');
      if (p.charging && p.hold < .99) keys += 'z';
      else if (close || shots.some(b => !b.friend && dist(p.x-b.x,p.y-76-b.y) < 153)) keys += 'x';
      else if (!p.charging && !down.includes('z')) keys += 'z';
      return keys;
    }
    const reach = tactic === 'return' ? 204 : 190;
    const bolt = shots.filter(b => !b.friend && (b.x-p.x)*b.vx < 0 && dist(p.x-b.x,p.y-76-b.y) < reach)
      .sort((a,b) => abs(a.x-p.x) - abs(b.x-p.x))[0];
    const shoot = p.charging && p.hold > .995 ? '' : 'z';
    const reflect = bolt && (bolt.x > p.x ? 'dx' : 'ax');
    if (tactic === 'return') return reflect || (p.attack > 0 || p.lag > .05 ? '' : approach(395) + shoot);

    // The counter pilot can read the exact height and time left in a windup.
    const fence = (e.type === 'salt' || e.type === 'warden') && abs(dy) < 89;
    const dir = approach(127);
    if (fence && !e.volley && e.phase === 'wind' && x < 297) {
      if (e.cool > .184 || x >= 190) return dir;
      return dir + (e.lineHeight < 0 ? 'w' : e.lineHeight > 0 ? 's' : '') + 'x';
    }
    if (fence && e.openUntil > T) return dir + 'x';
    if (reflect) return reflect;
    if (fence && x < 250) return dir + (e.phase === 'idle' && e.cool <= .15 ? '' : 'x');
    return dir + (jump ? 'jx' : drop ? 'sj' : close ? 'x' : shoot);
  }

  let ticks = 0, hurt = 0, counters = 0, defeated = 0, outside = 0;
  const limit = (tactic === 'stationary' ? 5 : 30) * 120;
  while (ticks < limit && mode === 'play' && room === place && countLeft()) {
    if (ticks % 15 === 0) change(decide(ticks / 15));
    const hp = hero.hp, answered = hero.counter, foes = live();
    update(STEP);
    ticks++;
    hurt += Math.max(0, hp - hero.hp);
    if (hero.counter && !answered) counters++;
    for (const e of foes) if (e.dead) {
      defeated++;
      if (e.x + e.w / 2 < cam || e.x - e.w / 2 > cam + W) outside++;
    }
  }
  change('');
  if (room !== place || !['dead','play'].includes(mode)) throw Error('Left encounter ' + room);
  const result = mode === 'dead' ? 'died' : countLeft() ? 'timeout' : 'clear';
  return {room, which, seed, tactic, result, ticks, hurt, defeated, outside, counters};
}

function summarize(rows) {
  const wins = rows.filter(r => r.result === 'clear');
  const mean = (set, fn) => set.length ? (set.reduce((n,r) => n + fn(r), 0) / set.length).toFixed(2) : '-';
  return {
    room: rows[0].room, tactic: rows[0].tactic, runs: rows.length, clears: wins.length,
    unhurt: wins.filter(r => !r.hurt).length, deaths: rows.filter(r => r.result === 'died').length,
    seconds: mean(wins, r => r.ticks / 120), hurt: mean(rows, r => r.hurt),
    down: mean(rows, r => r.defeated), outside: mean(rows, r => r.outside), counters: mean(rows, r => r.counters)
  };
}

(async () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert(html.includes('\nboot();'), 'Expected the --web build');
  const body = html.replace('\nboot();', () => '\nwindow.trial = ' + trial.toString() + ';\nboot();');
  const browser = await chromium.launch({headless:true, executablePath:process.env.CHROME});
  try {
    const page = await browser.newPage(), errors = [], results = [], report = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 1; });
    // Fulfill every request locally, including the temporary instrumented page.
    await require('./support/serve-game.cjs')(page,root,body);
    await page.waitForFunction(() => document.body.dataset.mode === 'title', null, {polling:50});
    for (const room of ['viaduct', 'saltPans']) for (const tactic of tactics) {
      const rows = [];
      for (const silvio of [false, true]) for (const seed of seeds) {
        rows.push(await page.evaluate(config => window.trial(config), {room,silvio,seed,tactic}));
      }
      report.push(summarize(rows));
      results.push(...rows);
    }
    assert.deepEqual(errors, []);
    if (args.includes('--json')) console.log(JSON.stringify({report,results},null,2));
    else console.table(report);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
