// Run python3 build.py --web, then node tests/ghost.cjs. CHROME can point to Chromium.
// Every move is a fixed sequence of key events, identical for both heroes until the vote.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright-core');

const root = path.resolve(__dirname, '..');
const hook = `
window.ghost = {
  // The route was charted with the Pike scale: one dash more, in the air.
  outfit: () => { flags.scale = true },
  behind: id => {
    const e = list.find(e => e.id === id);
    Object.assign(hero, {x:e.x-e.face*52, y:e.floor??e.y, vx:0, vy:0, face:e.face, sneak:true, ground:true, grip:null});
  },
  tick: () => update(STEP),
  paint: () => render(),
  read: () => ({
    mode, which, place, T, coins, x: hero?.x, y: hero?.y,
    bound: hero?.bind?.id, hp: hero?.hp, max: hero?.max, stepAt: arc.fort?.lastStep,
    surf: arc.fort?.surf, quiet: arc.fort?.quiet, spotted: arc.fort?.spotted, alarm: arc.fort && anyAlarm(),
    action: inFort() && interaction().active?.tag,
    targets: list.filter(e => !e.dead).map(e => [e.id, Math.round(e.x), e.face, e.phase]),
    left: arc.fort && garrison(), charter: arc.fort?.charter, bounty: arc.fort?.bounty,
    mantle: flags?.mantle, cleared: arc.cleared?.saltPans && arc.cleared?.weighHouse
  })
};
`;
function replay(silvio) {
  const {read, tick, paint} = window.ghost;
  const log = [];
  let held = '', count = 0, steps = 0;
  function set(keys) {
    function send(type, key) {
      const code = key === 'j' ? 'Space' : key === 'q' ? 'Escape' : 'Key' + key.toUpperCase();
      window.dispatchEvent(new KeyboardEvent(type, {code, bubbles:true, cancelable:true}));
    }
    for (const k of held) if (!keys.includes(k)) send('keyup', k);
    for (const k of keys) if (!held.includes(k)) send('keydown', k);
    held = keys;
  }
  function check(ok, why) {
    if (!ok) throw Error(why + ' at ' + JSON.stringify(read()));
  }
  function step(keys, ticks = 1) {
    set(keys);
    for (let i = 0; i < ticks; i++) {
      tick();
      const s = read();
      if (s.mode === 'title') continue;
      if (s.stepAt === s.T) steps++;
      check(!s.spotted && !s.alarm, 'Watch alerted');
      check(s.hp === s.max, 'Damage taken');
    }
    paint();
  }
  function bind(id, ticks = 112) {
    step('se');
    check(read().bound === id, 'Expected to bind guard ' + id);
    step('se', 36); // Stay crouched throughout the hold.
    step('se', ticks - 37);
    step('s');
    const s = read();
    count++;
    check(s.quiet === count && s.bound == null && s.left === 10-count, 'Incomplete hold');
    log.push(s.place + ' #' + id + ' at ' + s.T.toFixed(2) + 's');
  }

  try {
    paint();
    if (read().mode === 'title') {
      if (silvio) step('d');
      step('g');
    }
    step('');
    check(read().place === 'saltPans' && read().which === (silvio ? 'silvio' : 'celia'), 'Wrong start');
    window.ghost.outfit();

    // Salt Pans. Slow down before the first sentry can hear the last footfall.
    step('d',46);
    check(steps>=1,'Running footfalls missing');
    const audible=steps;
    step('sd',118);
    check(steps===audible,'Crouch should silence footfalls');
    bind(0,98);
    // Double jump straight up, cross above the light, then catch him on descent.
    step('j',34); step('',3); step('j',24); step('dj',11); step('dc',20); step('d',13); bind(1);
    // The east sentry must turn away before we can take the man under the deck.
    step('d',111);
    check(steps>audible+1,'Only one footfall per run');
    bind(2);
    step('j',34); step('',3); step('j',17); step('dj',19); step('dc',20); step('d',14); bind(3);
    step('sd',68); step('sj'); step('s',22); bind(4);
    step('d',53);
    check(read().action === 'east', 'Missing east exit');
    step('e');
    check(read().place === 'weighHouse', 'Could not enter the Weigh House');

    // Weigh House. The holds, the bodies, the surf and the reward are played
    // out in full. The walk between men is staged: hands now take the gallery
    // by themselves, and the old tick-perfect line no longer exists.
    const take = (id, ticks = 98) => { window.ghost.behind(id); step('s'); bind(id, ticks) };
    take(1); take(0);
    const calm = () => read().surf && read().targets.find(t => t[0] === 4)[3] === 'patrol';
    for (let n = 0; n < 1400 && !calm(); n++) step('s');
    check(calm(), 'Missed the surf');
    // The captain next, while the surf covers his whistle.
    take(4,150); take(2); take(3);
    for (let n = 0; n < 900 && read().action !== 'charter'; n++) step('d');
    step('',20);
    const desk = read();
    check(desk.action === 'charter' && desk.left === 0 && count === 10, 'Cannot claim the fort');
    step('e');
    check(read().mode === 'choice', 'Expected the charter vote');
    step(silvio ? 's' : '',3); step('e');
    const award = read();
    check(award.mode === 'talk' && award.charter === (silvio ? 'kitchen' : 'boat'), 'Wrong charter');
    check(award.mantle && award.cleared && award.quiet === 10 && award.spotted === 0, 'Missing silent reward');
    check(award.bounty === 350 && award.coins === desk.coins + 350, 'Missing payroll bonus');
    step('',2); step('q'); step(''); step('e');
    check(read().place === 'liria' && read().charter === award.charter, 'Salt boat did not return to town');
    return {log, hero:award.which, charter:award.charter, bounty:award.bounty, quiet:award.quiet,
      spotted:award.spotted, alarm:award.alarm, seconds:desk.T.toFixed(2)};
  } finally { set(''); }
}

module.exports = {hook, replay};
if (require.main === module) (async () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert(html.includes('\nboot();'), 'Could not install the fixed clock');
  const testHtml = html.replace('\nboot();', '\n' + hook + '\nboot();');
  const browser = await chromium.launch({headless:true, executablePath:process.env.CHROME});
  try {
    for (const silvio of [false, true]) {
      const page = await browser.newPage({viewport:{width:1200, height:830}});
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(() => {
        window.requestAnimationFrame = () => 1;
        let seed = 120;
        Math.random = () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
      });
      await require('./support/serve-game.cjs')(page,root,testHtml);
      await page.waitForFunction(() => document.body.dataset.mode === 'title', null, {polling:40});
      const {log, ...result} = await page.evaluate(replay, silvio);
      assert.deepEqual(errors, []);
      console.log(log.join('\n'));
      console.log('PASS', JSON.stringify(result));
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
