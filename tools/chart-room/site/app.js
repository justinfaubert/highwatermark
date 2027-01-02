// High-Water Mark chart room. Plain script; data lives in bible.json beside it.
{
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const VIEWS = ['chart', 'arc', 'cast', 'gods', 'ledger', 'table', 'script'];
const COLS = [['open', 'Open'], ['leaning', 'Leaning'], ['decided', 'Decided'], ['cut', 'Cut']];
const TAGS = ['story', 'systems', 'world', 'art', 'music', 'tech'];
const ASPECT = { celia: .573, silvio: .633, inez: .617, nico: .4, alma: .547, mara: .42, watch: .85, captain: .87, addressee: .443, warden: .587, moth: .965, cantor: 1.68, regent: 1.41, pike: 2.08, ray: 1.41 };
const TIE = { kin: ['var(--gold)', 'Kin'], care: ['var(--cream)', 'Care'], work: ['var(--cold)', 'Work'], debt: ['var(--red)', 'Debt'], contract: ['var(--coral)', 'Contract'], letters: ['var(--lilac)', 'Letters'] };

let B = null;
const S = { view: 'chart', sel: null, lens: 'status', layers: { routes: true, people: true, mirror: true }, fates: {}, hero: 'both', show: { built: true, wip: true, proposal: true }, drafts: { note: '', ask: '' } };
let db = null, dbState = 'waiting', cards = [], notes = [], sample = null, askCtl = null, lastAnswer = '', desk = null;
let who = ''; try { who = localStorage.getItem('hwm-who') || ''; } catch (e) {}
const E = new Map();
const key = (kind, id) => kind + ':' + id;
const ent = k => k && k.startsWith('card:') ? cardEnt(k.slice(5)) : k && k.startsWith('scene:') ? desk?.sceneEnt(k.slice(6)) : E.get(k);
const statusLabel = s => B.status[s]?.label || s;
const stChip = (s, v) => `<span class="st s-${esc(s)}"><i></i>${esc(statusLabel(s))}${v ? ' · ' + esc(v) : ''}</span>`;

function cardEnt(id) {
  const c = cards.find(x => x.id === id);
  return c ? { kind: 'card', id, name: c.title, text: c.body, status: 'card', card: c } : null;
}
function nameOf(k) { const e = ent(k); return e ? e.name : k; }
function chip(k, label) { return `<button class="chip" data-k="${esc(k)}">${esc(label || nameOf(k))}</button>`; }

// ------------------------------------------------------------- index
function index() {
  E.clear();
  B.regions.forEach(r => E.set(key('region', r.id), r));
  B.regions.filter(r => r.my <= 4 && !r.shaft && !r.block).forEach(r => E.set(key('mirror', r.id), {
    kind: 'mirror', id: r.id, name: r.id === 'liria' ? 'The other Santa Liria' : 'Beneath ' + r.name.replace(/^The /, 'the '), status: r.id === 'liria' ? 'direction' : 'proposal', of: r.id,
    text: r.id === 'liria'
      ? 'The notebook asks for a walkable street on the far surface and homes on both shores, where the player can name someone who benefits and someone who pays on either path. People on either shore have claims on the same houses.'
      : 'Unbuilt. Proposal: the second half of the game is the same geography seen from the other side of the water, inhabited by people with claims on the houses you know. How it connects is decided by the bargain: violent coupling if Vesper dies, placed doorways if he is spared.'
  }));
  B.cast.forEach(c => E.set(key('cast', c.id), c));
  B.gods.forEach(g => E.set(key('god', g.id), g));
  B.foes.forEach(f => E.set(key('foe', f.id), f));
  B.ledger.forEach(m => E.set(key('mech', m.id), m));
  B.beats.forEach(b => E.set(key('beat', b.id), b));
  B.horizon.forEach(h => E.set(key('horizon', h.id), h));
}
// A person id in region lists can also be the god Vesper.
const personKey = id => E.has(key('cast', id)) ? key('cast', id) : E.has(key('god', id)) ? key('god', id) : key('foe', id);

// ------------------------------------------------------------- routing
function setView(v, push = true) {
  if (!VIEWS.includes(v)) v = 'chart';
  S.view = v;
  VIEWS.forEach(x => { $('#v-' + x).hidden = x !== v; });
  $$('#tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.view === v ? 'page' : 'false'));
  if (push && location.hash.slice(1) !== v) history.replaceState(null, '', '#' + v);
  draw();
}
function draw() {
  if (!B) return;
  if (S.view === 'chart') drawChart();
  if (S.view === 'arc') drawArc();
  if (S.view === 'cast') drawCast();
  if (S.view === 'gods') drawGods();
  if (S.view === 'ledger') drawLedger();
  if (S.view === 'table') drawTable();
  if (S.view === 'script') desk?.draw();
}
function fromHash() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (VIEWS.includes(h)) { setView(h, false); return; }
  const k = [...E.keys()].find(x => x.split(':')[1] === h);
  if (k) openDrawer(k);
}

// ------------------------------------------------------------- the chart
function drawChart() {
  const svg = $('#chartSvg');
  const W = Math.max(960, Math.round(svg.parentNode.clientWidth || 960));
  const pad = 14, X0 = -6.95, X1 = 13.25;
  const u = (W - pad * 2) / (X1 - X0);
  const R = Math.max(56, Math.min(78, u * 1.06));
  const H = 0.68, top = 0.5;
  const X = mx => pad + (mx - X0) * u;
  const Y = y => y * R;
  const s1 = top + 4 + H + 0.42, s2 = s1 + 1.45, mid = (s1 + s2) / 2;
  const totalRows = 2 * mid - top + 0.62;
  const rowTop = r => r.shaft ? top + r.my : r.my >= 5 ? s1 + 0.2 : top + r.my;
  const rect = r => {
    if (r.block) return { x0: X(r.mx), x1: X(r.mx + r.n), y0: Y(top), y1: Y(top + 2 + H) };
    const t = rowTop(r), h = r.shaft ? 0.5 : H;
    return { x0: X(r.mx) + 2, x1: X(r.mx + r.n) - 2, y0: Y(t), y1: Y(t + h) };
  };
  const mrect = r => { const a = rect(r); return { x0: a.x0, x1: a.x1, y0: Y(2 * mid) - a.y1, y1: Y(2 * mid) - a.y0 }; };
  const god = S.lens.startsWith('god:') ? E.get(S.lens) : null;
  const reach = god ? new Set(god.regions) : null;
  const dim = (id, mirror) => reach ? (mirror ? (god.id === 'vesper' ? '' : ' dimmed') : (reach.has(id) ? '' : ' dimmed')) : '';
  const totalH = Math.round(Y(totalRows));
  let o = `<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="6" fill="#ffffff10"/></pattern></defs>`;
  // the two halves and the sea between them
  o += `<rect x="0" y="0" width="${W}" height="${Y(s1)}" fill="#070b26"/>`;
  o += `<rect x="0" y="${Y(s1)}" width="${W}" height="${Y(s2 - s1)}" fill="#061632"/>`;
  o += `<rect x="0" y="${Y(s2)}" width="${W}" height="${totalH - Y(s2)}" fill="#050920"/>`;
  const wave = y => { let d = `M0,${y}`; for (let x = 0; x <= W; x += 24) d += ` Q${x + 6},${y - 3} ${x + 12},${y} T${x + 24},${y}`; return d; };
  o += `<path d="${wave(Y(s1))}" fill="none" stroke="var(--cold)" stroke-width="2" opacity=".8"/>`;
  o += `<path d="${wave(Y(s2))}" fill="none" stroke="var(--lilac)" stroke-width="2" opacity=".6"/>`;
  o += `<text x="${pad}" y="${Y(0.32)}" fill="var(--mute)">SANTA LIRIA’S SIDE</text>`;
  o += `<text x="${W - pad}" y="${Y(s1) + 26}" text-anchor="end" fill="var(--cold)" opacity=".8">THE SEA</text>`;
  o += `<text x="${W - pad}" y="${Y(s1) - 8}" text-anchor="end" class="sub" font-style="italic" fill="var(--dim)">its upper surface</text>`;
  o += `<text x="${W - pad}" y="${Y(s2) + 20}" text-anchor="end" class="sub" font-style="italic" fill="var(--dim)">its other surface</text>`;
  o += `<text x="${pad}" y="${totalH - 12}" fill="var(--mute)">THE OTHER SIDE</text>`;

  // Vesper rises above the upper surface; his reflection hangs below the other one.
  const vx0 = X(-6.85), vw = X(-4.3) - vx0, vh = vw / 1.87;
  o += `<g class="cell${reach && god.id !== 'vesper' ? ' dimmed' : ''}" data-k="god:vesper" tabindex="0" role="button" aria-label="Vesper"><title>Vesper · the god who holds the surfaces apart</title>`;
  o += `<image href="art/vesper-face.webp" x="${vx0}" y="${Y(s1) - vh}" width="${vw}" height="${vh}" preserveAspectRatio="xMidYMid slice"/>`;
  o += `<g transform="translate(0,${Y(s2) * 2 - 0}) scale(1,-1)" opacity=".42"><image href="art/vesper-face.webp" x="${vx0}" y="${Y(s2) - vh}" width="${vw}" height="${vh}" preserveAspectRatio="xMidYMid slice"/></g>`;
  o += `<rect class="frame" x="${vx0}" y="${Y(s1) - vh}" width="${vw}" height="${vh}" fill="none" stroke="var(--coral)" stroke-width="1" opacity=".6"/>`;
  o += `<text x="${vx0 + 7}" y="${Y(s1) - vh + 19}" fill="var(--coral)" stroke="#060a22" stroke-width="4" stroke-linejoin="round" style="paint-order:stroke">VESPER</text></g>`;

  // routes under the rooms
  if (S.layers.routes) o += routes(rect, X, Y, s1);

  // the other surface: every upper room, reflected
  if (S.layers.mirror) B.regions.filter(r => r.my <= 4 && !r.shaft && !r.block).forEach(r => {
    const a = mrect(r), w = a.x1 - a.x0, h = a.y1 - a.y0, id = 'm-' + r.id, k = key('mirror', r.id);
    const m = E.get(k);
    o += `<g class="cell${dim(r.id, true)}" data-k="${k}" tabindex="0" role="button" aria-label="${esc(m.name)}"><title>${esc(m.name)} · ${esc(statusLabel(m.status))}</title>`;
    o += `<clipPath id="cp-${id}"><rect x="${a.x0}" y="${a.y0}" width="${w}" height="${h}"/></clipPath>`;
    o += `<g clip-path="url(#cp-${id})" opacity=".34"><g transform="translate(0,${a.y0 + a.y1}) scale(1,-1)"><image href="art/${esc(r.art)}.webp" x="${a.x0}" y="${a.y0}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/></g></g>`;
    o += `<rect x="${a.x0}" y="${a.y0}" width="${w}" height="${h}" fill="#3b2f8a33"/>`;
    o += `<rect class="frame" x="${a.x0}" y="${a.y0}" width="${w}" height="${h}" fill="none" stroke="${r.id === 'liria' ? 'var(--coral)' : 'var(--lilac)'}" stroke-dasharray="5 4" stroke-width="1.5" opacity=".8"/>`;
    if (r.id === 'liria') o += `<text class="sub" x="${(a.x0 + a.x1) / 2}" y="${a.y1 + 18}" text-anchor="middle" fill="var(--coral)">The other Santa Liria</text>`;
    o += `</g>`;
  });

  // the rooms of the first surface, each drawn with its own art
  const residents = {};
  B.cast.forEach(c => { if (c.home && c.sprite) (residents[c.home] ||= []).push(c); });
  let labels = '';
  B.regions.forEach(r => {
    const a = rect(r), w = a.x1 - a.x0, h = a.y1 - a.y0, k = key('region', r.id);
    const stroke = r.status === 'built' ? 'var(--brass)' : r.status === 'wip' ? 'var(--cold)' : 'var(--lilac)';
    o += `<g class="cell${dim(r.id)}" data-k="${k}" tabindex="0" role="button" aria-label="${esc(r.name)}"><title>${esc(r.name)} · ${esc(statusLabel(r.status))} ${esc(r.v)}</title>`;
    o += `<clipPath id="cp-${r.id}"><rect x="${a.x0}" y="${a.y0}" width="${w}" height="${h}"/></clipPath>`;
    o += `<image href="art/${esc(r.art)}.webp" x="${a.x0}" y="${a.y0}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#cp-${r.id})"/>`;
    if (S.layers.people && residents[r.id] && !r.shaft) {
      let x = a.x1 - 4; const ph = Math.min(h - 4, 56);
      residents[r.id].forEach(c => {
        const pw = ph * (ASPECT[c.sprite] || .5); x -= pw;
        if (x > a.x0) o += `<image href="sprites/${esc(c.sprite)}.webp" x="${x}" y="${a.y1 - ph - 2}" width="${pw}" height="${ph}"/>`;
        x -= 2;
      });
    }
    o += `<rect class="frame" x="${a.x0}" y="${a.y0}" width="${w}" height="${h}" fill="none" stroke="${stroke}" stroke-width="1.5"/>`;
    if (/0\.7/.test(r.v) || r.status === 'wip') o += `<rect x="${a.x0 + 4}" y="${a.y0 + 4}" width="8" height="8" fill="var(--cold)" transform="rotate(45 ${a.x0 + 8} ${a.y0 + 8})"/>`;
    if (r.block) {
      labels += `<text x="${(a.x0 + a.x1) / 2}" y="${a.y1 + 22}" text-anchor="middle" class="lbl">MIRAMAR</text>`;
      labels += `<text class="sub" x="${(a.x0 + a.x1) / 2}" y="${a.y1 + 40}" text-anchor="middle" fill="var(--dim)">the Seventh Floor</text>`;
    } else if (r.shaft) {
      o += `<rect x="${a.x0}" y="${a.y1 - 17}" width="${w}" height="17" fill="#04061ad9"/><text class="sub" x="${(a.x0 + a.x1) / 2}" y="${a.y1 - 4}" text-anchor="middle" fill="var(--cream)" style="font-size:13px">${esc(r.short)}</text>`;
    } else if (r.id === 'fontaine') {
      labels += `<text class="sub" x="${a.x1 + 8}" y="${(a.y0 + a.y1) / 2 + 5}" fill="var(--cream)">${esc(r.short)}</text>`;
    } else {
      labels += `<text class="sub" x="${(a.x0 + a.x1) / 2}" y="${a.y1 + 17}" text-anchor="middle" fill="var(--cream)">${esc(r.short)}</text>`;
    }
    o += `</g>`;
  });
  o += `<g class="labels" pointer-events="none">${labels}</g>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${totalH}`);
  svg.setAttribute('height', totalH);
  svg.innerHTML = o;
  $('#chartStat').textContent = `${B.meta.cells} map cells built · target ${B.meta.target}`;
}

function routes(rect, X, Y, s1) {
  const R = Object.fromEntries(B.regions.map(r => [r.id, r]));
  const style = {
    door: 'stroke="var(--cold)" stroke-width="2" opacity=".55"', fork: 'stroke="var(--gold)" stroke-width="2" opacity=".8"',
    secret: 'stroke="var(--gold)" stroke-width="2" stroke-dasharray="2 5" opacity=".8"', ferry: 'stroke="var(--cream)" stroke-width="2" stroke-dasharray="7 5" opacity=".7"',
    boat: 'stroke="var(--cream)" stroke-width="2" stroke-dasharray="7 5" opacity=".7"', hatch: 'stroke="var(--cold)" stroke-width="2.5" opacity=".9"',
    freight: 'stroke="var(--gold)" stroke-width="2.5" opacity=".9"', sea: 'stroke="var(--cold)" stroke-width="2" stroke-dasharray="3 5" opacity=".9"',
    stair: 'stroke="var(--cold)" stroke-width="2.5" stroke-dasharray="6 3"', unknown: 'stroke="var(--lilac)" stroke-width="2" stroke-dasharray="4 4"'
  };
  let o = '<g fill="none">';
  B.routes.forEach(([a, b, kind, status, label]) => {
    const A = rect(R[a]), Bq = rect(R[b]);
    let d;
    if (kind === 'sea') {
      const y = Y(s1 + 0.6);
      d = `M${A.x0 + 8},${A.y1}V${y}H${Bq.x0}`;
    } else if (kind === 'hatch') {
      const y = Math.min(A.y1 - 6, Bq.y0 + 10);
      d = `M${A.x1},${y}H${Bq.x0}`;
    } else if (kind === 'freight') {
      d = `M${A.x0 - 6},${(A.y0 + A.y1) / 2}H${A.x0 - 8}V${Bq.y1}`;
    } else if (kind === 'boat' && a === 'saltPans' && b === 'atrium') {
      d = `M${A.x1 - 20},${A.y0}C${A.x1 + 60},${A.y0 - 70} ${Bq.x0 - 80},${Bq.y0 - 80} ${Bq.x0 + 18},${Bq.y0}`;
    } else if (kind === 'unknown') {
      d = `M${A.x1},${A.y1}L${Bq.x0 + 6},${Bq.y0}`;
    } else d = routePath(A, Bq, a, b);
    o += `<path d="${d}" ${style[kind] || style.door}><title>${esc(label || kind)}</title></path>`;
    if (kind === 'unknown') o += `<text x="${(A.x1 + Bq.x0) / 2 - 6}" y="${(A.y1 + Bq.y0) / 2 + 8}" fill="var(--lilac)">?</text>`;
  });
  return o + '</g>';
}
function routePath(A, B2, a, b) {
  const v0 = Math.max(A.y0, B2.y0), v1 = Math.min(A.y1, B2.y1);
  if (v1 - v0 > 4) { const y = (v0 + v1) / 2; const [L, Rr] = A.x1 <= B2.x0 ? [A, B2] : [B2, A]; return `M${L.x1},${y}H${Rr.x0}`; }
  const h0 = Math.max(A.x0, B2.x0), h1 = Math.min(A.x1, B2.x1);
  const pick = false;
  if (h1 - h0 > 4) {
    const x = a === 'emporium' && b === 'office' ? h0 + 8 : pick ? h0 + (h1 - h0) / 2 : h1 - Math.min(16, (h1 - h0) / 2);
    const [T, Bo] = A.y1 <= B2.y0 ? [A, B2] : [B2, A]; return `M${x},${T.y1}V${Bo.y0}`;
  }
  const ax = A.x1 < B2.x0 ? A.x1 - 10 : A.x0 + 10, ay = A.y0 > B2.y1 ? A.y0 : A.y1, by = (B2.y0 + B2.y1) / 2, bx = ax < B2.x0 ? B2.x0 : B2.x1;
  return `M${ax},${ay}V${by}H${bx}`;
}

// ------------------------------------------------------------- the arc
function heroOK(b) {
  if (S.hero === 'celia') return b.lane !== 'silvio';
  if (S.hero === 'silvio') return b.lane !== 'celia' && b.lane !== 'person';
  return true;
}
function drawArc() {
  const host = $('#arcBox');
  const trackW = Math.max(1030, (host.parentNode.clientWidth || 1180) - 152);
  const ph = trackW / 14;
  let h = `<div class="axis">` + Array.from({ length: 15 }, (_, i) => `<span class="px" style="left:${i * ph}px${i === 14 ? ';transform:translateX(-100%)' : i === 0 ? ';transform:none' : ''}">${i}h</span>`).join('') + `</div>`;
  B.lanes.forEach(([id, label]) => {
    const beats = B.beats.filter(b => b.lane === id && heroOK(b)).sort((a, b) => ((a.d >= 1 ? 0 : 1) - (b.d >= 1 ? 0 : 1)) || a.t - b.t);
    if (!beats.length) return;
    const rows = [];
    const placed = beats.map(b => {
      const x0 = b.t * ph + 2, w = b.d ? Math.max(b.d * ph - 4, 120) : 156, x1 = x0 + w;
      let r = rows.findIndex(row => row.every(([a, z]) => z <= x0 - 3 || a >= x1 + 3)); if (r < 0) { r = rows.length; rows.push([]); }
      rows[r].push([x0, x1]); return { b, x0, w, r };
    });
    const ht = rows.length * 48 + 10;
    h += `<div class="lane"><h3 class="px">${esc(label)}</h3><div class="track" style="height:${ht}px">` +
      placed.map(({ b, x0, w, r }) => `<button class="beat s-${esc(b.status)}${b.d ? ' range' : ''}" style="left:${x0}px;top:${6 + r * 48}px;width:${w}px" data-k="beat:${esc(b.id)}" title="${esc(statusLabel(b.status))}"><span>${esc(b.name)}</span></button>`).join('') + `</div></div>`;
  });
  h += `<div class="bargain" style="left:${152 + 7.5 * ph}px"></div>`;
  host.style.width = (152 + trackW) + 'px';
  host.innerHTML = h;
  $$('[data-hero]').forEach(b => b.setAttribute('aria-pressed', b.dataset.hero === S.hero));
}

// ------------------------------------------------------------- the cast
const POS = { person: [95, 78], celia: [95, 222], silvio: [95, 372], room506: [232, 410], correspondent: [232, 285], sardine: [318, 200],
  inez: [445, 95], alma: [425, 255], nico: [330, 380], mara: [555, 330], lio: [665, 150], paz: [780, 215], watch: [680, 345], captain: [800, 395],
  addressee: [915, 115], vesper: [915, 300] };
function drawCast() {
  const svg = $('#web'); const W = Math.max(900, svg.parentNode.clientWidth || 900), H = 470, sx = W / 1000;
  const P = id => [POS[id][0] * sx, POS[id][1]];
  let o = '';
  B.relations.forEach(([a, b, kind, label], i) => {
    if (!POS[a] || !POS[b]) return;
    const [x1, y1] = P(a), [x2, y2] = P(b);
    o += `<line data-a="${a}" data-b="${b}" x1="${x1}" y1="${y1 - 30}" x2="${x2}" y2="${y2 - 30}" stroke="${TIE[kind][0]}"><title>${esc(nameOf(personKey(a)))} → ${esc(nameOf(personKey(b)))}: ${esc(label)}</title></line>`;
  });
  Object.keys(POS).forEach(id => {
    const k = personKey(id), e = ent(k); if (!e) return;
    const [x, y] = P(id);
    o += `<g class="node" data-id="${id}" data-k="${k}" tabindex="0" role="button" aria-label="${esc(e.name)}">`;
    if (e.sprite) { const h = 84, w = h * (ASPECT[e.sprite] || .5); o += `<image href="sprites/${esc(e.sprite)}.webp" x="${x - w / 2}" y="${y - h + 8}" width="${w}" height="${h}"/>`; }
    else if (id === 'vesper') o += `<clipPath id="vclip"><circle cx="${x}" cy="${y - 32}" r="40"/></clipPath><image href="art/vesper-face.webp" x="${x - 104}" y="${y - 120}" width="360" height="192" clip-path="url(#vclip)"/><circle cx="${x}" cy="${y - 32}" r="40" fill="none" stroke="var(--coral)" stroke-width="2"/>`;
    else if (id === 'person') o += `<circle cx="${x}" cy="${y - 32}" r="34" fill="#0b1034" stroke="var(--coral)" stroke-width="2" stroke-dasharray="5 4"/><text x="${x}" y="${y - 20}" text-anchor="middle" style="font-family:var(--px);font-size:30px;fill:var(--coral)">?</text>`;
    else if (id === 'correspondent') o += `<rect x="${x - 28}" y="${y - 52}" width="56" height="38" fill="#0b1034" stroke="var(--lilac)" stroke-width="2" stroke-dasharray="5 4"/><path d="M${x - 28},${y - 52}L${x},${y - 30}L${x + 28},${y - 52}" fill="none" stroke="var(--lilac)" stroke-width="2"/>`;
    else if (id === 'room506') o += `<rect x="${x - 20}" y="${y - 66}" width="40" height="58" fill="#1a1440" stroke="var(--brass)" stroke-width="2"/><circle cx="${x + 11}" cy="${y - 36}" r="3" fill="var(--gold)"/><text x="${x}" y="${y - 46}" text-anchor="middle" style="font-family:var(--px);font-size:20px;fill:var(--gold)">506</text>`;
    else if (id === 'sardine') o += `<circle cx="${x}" cy="${y - 26}" r="16" fill="#1b1b2e" stroke="var(--cream)" stroke-width="2"/><path d="M${x - 14},${y - 34}L${x - 10},${y - 52}L${x - 2},${y - 40}M${x + 14},${y - 34}L${x + 10},${y - 52}L${x + 2},${y - 40}" fill="#1b1b2e" stroke="var(--cream)" stroke-width="2"/>`;
    o += `<text x="${x}" y="${y + 26}" text-anchor="middle">${esc(e.name)}</text></g>`;
  });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
  svg.innerHTML = o;
  $('#tieLegend').innerHTML = Object.values(TIE).map(([c, l]) => `<span class="st" style="--c:${c}"><i></i>${l}</span>`).join('');
  const order = ['celia', 'silvio', 'person', 'correspondent', 'alma', 'nico', 'inez', 'mara', 'sardine', 'lio', 'paz', 'watch', 'captain', 'addressee', 'room506'];
  $('#castCards').innerHTML = order.map(id => {
    const c = E.get(key('cast', id)); if (!c) return '';
    const pic = c.sprite ? `<img src="sprites/${esc(c.sprite)}.webp" alt="">` : `<div class="silhouette px">?</div>`;
    const line = (c.lines || [])[0];
    return `<button class="pcard box" data-k="cast:${esc(c.id)}">${pic}<div><h3 class="px">${esc(c.name)}</h3><p class="muted" style="font-style:italic">${esc(c.role)}</p><p>${stChip(c.status, c.v)}</p>${line ? `<q>${esc(line[1])}</q>` : ''}</div></button>`;
  }).join('');
  const tiers = [['Ordinary', ['foe:warden', 'foe:moth', 'foe:pike', 'foe:ray']], ['Lesser bosses', ['foe:cantor']], ['Lieutenants', ['cast:captain', 'cast:addressee', 'foe:regent']], ['Gods', ['god:vesper', 'god:tide', 'god:salt', 'god:glass']]];
  $('#tiers').innerHTML = tiers.map(([t, ks]) => `<div class="tier box"><h3 class="px">${t}</h3><div class="fig">` + ks.map(k => {
    const e = ent(k); const s = e.sprite ? `<img src="sprites/${esc(e.sprite)}.webp" alt="">` : k === 'god:vesper' ? `<img src="art/vesper-face.webp" alt="" style="height:64px;width:110px;object-fit:cover">` : `<span class="px" style="display:block;height:64px;line-height:64px;font-size:30px;color:var(--lilac)">?</span>`;
    return `<button data-k="${esc(k)}">${s}${esc(e.name.replace(/^A god of /, ''))}</button>`;
  }).join('') + `</div></div>`).join('');
}
function focusNode(id, on) {
  const svg = $('#web');
  svg.classList.toggle('focus', on);
  $$('#web .on').forEach(n => n.classList.remove('on'));
  if (!on) return;
  $$(`#web line`).forEach(l => { if (l.dataset.a === id || l.dataset.b === id) { l.classList.add('on'); [l.dataset.a, l.dataset.b].forEach(n => $(`#web .node[data-id="${n}"]`)?.classList.add('on')); } });
  $(`#web .node[data-id="${id}"]`)?.classList.add('on');
}

// ------------------------------------------------------------- the gods
function drawGods() {
  $('#godCards').innerHTML = B.gods.map(g => {
    const f = S.fates[g.id] || 'open';
    return `<div class="god box"><h3 class="px">${esc(g.name.replace(/^A god /, 'God '))}</h3><div class="param px">${esc(g.param)}</div><p style="margin-bottom:0">${stChip(g.status)}</p><p>${esc(g.what)}</p>
      <div class="seg" role="group" aria-label="Fate of ${esc(g.name)}">${['open', 'kill', 'spare'].map(x => `<button data-fate="${x}" data-god="${g.id}" aria-pressed="${f === x}">${x === 'open' ? 'Open' : x === 'kill' ? 'Kill' : 'Spare'}</button>`).join('')}</div>
      <p style="margin:10px 0 0"><button class="chip" data-k="god:${g.id}">Details</button> ${g.regions.length ? `<button class="chip" data-reach="${g.id}">Show reach on chart</button>` : ''}</p></div>`;
  }).join('');
  const rows = [['gift', 'Ability or gift'], ['cost', 'Cost'], ...B.systems];
  let t = `<thead><tr><th class="name">If…</th>${B.gods.map(g => `<th>${esc(g.name)}</th>`).join('')}</tr></thead><tbody>`;
  rows.forEach(([r, label]) => {
    t += `<tr><th class="name">${esc(label)}</th>` + B.gods.map(g => {
      const f = S.fates[g.id] || 'open';
      const get = side => r === 'gift' || r === 'cost' ? g[side][r] : (g[side].fx || {})[r];
      if (f === 'open') return `<td><small><b>Kill</b> ${esc(get('kill') || '—')}</small><small><b>Spare</b> ${esc(get('spare') || '—')}</small></td>`;
      return `<td class="${f}">${esc(get(f) || '—')}</td>`;
    }).join('') + `</tr>`;
  });
  $('#matrix').innerHTML = t + '</tbody>';
  const set = Object.values(S.fates).filter(x => x !== 'open');
  const k = set.filter(x => x === 'kill').length, s = set.length - k;
  $('#worldState').textContent = set.length === B.gods.length ? `ONE WORLD OF ${2 ** B.gods.length}` : `${k} KILLED · ${s} SPARED · ${B.gods.length - set.length} OPEN`;
}

// ------------------------------------------------------------- the ledger
function drawLedger() {
  const svg = $('#tri'); const W = Math.max(320, Math.round(svg.parentNode.clientWidth || 600)); const H = Math.round(W * .92);
  const padX = 40, padT = 44, padB = 54;
  const A = [W / 2, padT], M = [padX, H - padB], O = [W - padX, H - padB];
  const P = (m, a, o) => [m * M[0] + a * A[0] + o * O[0], m * M[1] + a * A[1] + o * O[1]];
  const poly = pts => pts.map(p => P(...p).join(',')).join(' ');
  let s = `<defs><pattern id="hatch2" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="7" fill="#ffffff1c"/></pattern></defs>`;
  s += `<polygon points="${poly([[1, 0, 0], [0, 1, 0], [0, 0, 1]])}" fill="#0a1036" stroke="var(--line)"/>`;
  [[[1, 0, 0], [.8, .2, 0], [.6, .2, .2], [.8, 0, .2]], [[0, 1, 0], [.2, .8, 0], [.2, .6, .2], [0, .8, .2]], [[0, 0, 1], [.2, 0, .8], [.2, .2, .6], [0, .2, .8]]].forEach(q => { s += `<polygon points="${poly(q)}" fill="url(#hatch2)" stroke="#ffffff22"/>`; });
  s += `<text x="${A[0]}" y="${A[1] - 14}" text-anchor="middle" fill="var(--gold)">ATTENTION</text>`;
  s += `<text x="${M[0]}" y="${M[1] + 34}" fill="var(--cold)">MATTER</text>`;
  s += `<text x="${O[0]}" y="${O[1] + 34}" text-anchor="end" fill="var(--coral)">OBLIGATION</text>`;
  const pts = B.ledger.filter(m => S.show[m.status === 'direction' ? 'proposal' : m.status]).map(m => ({ m, p: P(m.m, m.a, m.o) })).sort((a, b) => a.p[1] - b.p[1]);
  const boxes = pts.map(({ p }) => [p[0] - 8, p[1] - 8, p[0] + 8, p[1] + 8]);
  pts.forEach(({ m, p }) => {
    s += `<g class="pt" data-k="mech:${esc(m.id)}" data-id="${esc(m.id)}" tabindex="0" role="button" aria-label="${esc(m.name)}"><title>${esc(m.name)}</title><rect x="${p[0] - 6}" y="${p[1] - 6}" width="12" height="12" transform="rotate(45 ${p[0]} ${p[1]})" fill="${statusColor(m.status)}" stroke="#05061a" stroke-width="1.5"/></g>`;
    const w = m.name.length * 6.6 + 6, tryAt = [[p[0] + 10, p[1] + 5, 'start'], [p[0] - 10, p[1] + 5, 'end']];
    for (const [x, y, anchor] of tryAt) {
      const bx = anchor === 'start' ? x : x - w, b = [bx, y - 12, bx + w, y + 3];
      if (bx < 2 || bx + w > W - 2) continue;
      if (boxes.some(o => !(b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3]))) continue;
      boxes.push(b); s += `<text class="tl" x="${x}" y="${y}" text-anchor="${anchor}">${esc(m.name)}</text>`; break;
    }
  });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H); svg.innerHTML = s;
  const reachN = m => [m.m, m.a, m.o].filter(x => x >= .2).length;
  const list = B.ledger.filter(m => S.show[m.status === 'direction' ? 'proposal' : m.status]).sort((a, b) => reachN(b) - reachN(a) || Math.min(b.m, b.a, b.o) - Math.min(a.m, a.a, a.o));
  $('#mlist').innerHTML = list.map(m => `<button class="mrow" data-k="mech:${esc(m.id)}" data-id="${esc(m.id)}"><span><b>${esc(m.name)}</b> ${stChip(m.status, m.v)}</span><span class="bars"><i style="--w:${m.m * 100}%;--c:var(--cold)"></i><i style="--w:${m.a * 100}%;--c:var(--gold)"></i><i style="--w:${m.o * 100}%;--c:var(--coral)"></i></span></button>`).join('');
  $$('[data-show]').forEach(b => b.setAttribute('aria-pressed', !!S.show[b.dataset.show]));
}
const statusColor = s => ({ built: 'var(--gold)', wip: 'var(--cold)', direction: 'var(--coral)', proposal: 'var(--lilac)' }[s] || 'var(--dim)');

// ------------------------------------------------------------- the table
let editing = null, delAsk = null, lastDeleted = null;
function dbNote() {
  const n = $('#dbNote');
  n.textContent = {
    waiting: 'Reaching the table…', live: '', cache: 'Showing the table as it was last seen; waiting for the latest.',
    slow: 'The table can’t be reached yet. It will fill in when it answers.', none: 'Shared cards and notes aren’t available in this view. Open the page on claude.ai while signed in to use the table.',
    error: 'The table stopped answering. Reload the page to reconnect.', readonly: 'You can read this table, but your access doesn’t let you change it.'
  }[dbState] || '';
  $('#newCard').disabled = !db || ['none', 'readonly', 'error'].includes(dbState);
}
function drawTable() {
  dbNote();
  const q = ($('#cardSearch').value || '').toLowerCase();
  const show = cards.filter(c => !q || (c.title + ' ' + c.body + ' ' + (c.tags || []).join(' ')).toLowerCase().includes(q));
  $('#board').innerHTML = COLS.map(([col, label]) => {
    const list = show.filter(c => (c.col || 'open') === col).sort((a, b) => (a.order || a.at || 0) - (b.order || b.at || 0));
    return `<section class="col" aria-label="${label}"><h2 class="px">${label}<small>${list.length}</small></h2>${list.map(cardHTML).join('') || `<p class="muted" style="font-size:15px">${dbState === 'live' || dbState === 'cache' ? (col === 'open' ? 'No open questions. Add one with New card.' : 'Nothing here yet.') : ''}</p>`}</section>`;
  }).join('');
  $('#releases').innerHTML = B.releases.map(r => `<div class="rel"><b class="px">${esc(r.v)} ${esc(r.name)}</b>${stChip(r.status || 'built')}<p>${esc(r.text)}</p></div>`).join('');
  $('#roadmap').innerHTML = B.roadmap.map(r => `<div class="rel prop"><b class="px">${esc(r.name)}</b><p>${esc(r.build)}</p>${r.content ? `<p>${esc(r.content)}</p>` : ''}${r.gate ? `<p><span style="color:var(--gold)">Gate:</span> ${esc(r.gate)}</p>` : ''}</div>`).join('');
  const latest = [...notes].sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 15);
  $('#latestNotes').innerHTML = latest.length ? latest.map(n => `<li>${chip(n.entity)} <span class="muted">${esc(n.who || 'Unsigned')}, ${esc(when(n.at))}</span><br>${esc(n.text)}</li>`).join('') : `<li class="muted" style="list-style:none;margin-left:-18px">Notes pinned to anything in the room will show here.</li>`;
  if (document.activeElement !== $('#who')) $('#who').value = who;
  drawEditor();
}
function cardHTML(c) {
  const i = COLS.findIndex(x => x[0] === (c.col || 'open'));
  const acts = delAsk === c.id
    ? `<span class="muted" style="font-size:14px">Delete this card?</span><button data-act="del-yes" data-id="${esc(c.id)}">Delete</button><button data-act="del-no">Keep</button>`
    : `${i > 0 ? `<button data-act="left" data-id="${esc(c.id)}" aria-label="Move to ${COLS[i - 1][1]}">← ${COLS[i - 1][1]}</button>` : ''}${i < 3 ? `<button data-act="right" data-id="${esc(c.id)}" aria-label="Move to ${COLS[i + 1][1]}">${COLS[i + 1][1]} →</button>` : ''}<button data-act="edit" data-id="${esc(c.id)}">Edit</button><button data-k="card:${esc(c.id)}">Open</button><button data-act="del" data-id="${esc(c.id)}">Delete</button>`;
  return `<article class="card"><h3>${esc(c.title)}</h3>${c.body ? `<p>${esc(c.body)}</p>` : ''}<div class="meta">${(c.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}${(c.links || []).filter(k => ent(k)).map(k => chip(k)).join('')}${c.src ? `<span class="tag" style="color:var(--dim)">${esc(c.src)}</span>` : ''}</div><div class="meta muted" style="font-size:13px">${esc(c.who || 'Unsigned')} · ${esc(when(c.at))}</div><div class="acts">${acts}</div></article>`;
}
function when(t) { if (!t) return ''; const d = new Date(t); return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
function drawEditor() {
  const slot = $('#editorSlot');
  if (!editing) { slot.innerHTML = ''; return; }
  if (slot.dataset.for === editing.id && slot.firstChild) return;
  slot.dataset.for = editing.id;
  const c = editing;
  const options = [...E.entries()].filter(([k]) => !k.startsWith('mirror:')).map(([k, e]) => `<option value="${esc(k)}">${esc(e.name)} (${esc(k.split(':')[0])})</option>`).join('');
  slot.innerHTML = `<form class="editor box" id="cardForm"><label class="px" for="ct">${c.id === 'new' ? 'New card' : 'Edit card'}</label>
    <input id="ct" required placeholder="The question or decision, in a line" value="${esc(c.title)}">
    <textarea id="cb" placeholder="What’s at stake, what we know, what would settle it">${esc(c.body)}</textarea>
    <div class="row"><label for="cc" class="muted" style="font-size:15px">Column</label><select id="cc">${COLS.map(([v, l]) => `<option value="${v}"${(c.col || 'open') === v ? ' selected' : ''}>${l}</option>`).join('')}</select>
    ${TAGS.map(t => `<label class="chip"><input type="checkbox" value="${t}" ${(c.tags || []).includes(t) ? 'checked' : ''}> ${t}</label>`).join('')}</div>
    <div class="row"><label for="cl" class="muted" style="font-size:15px">Link to</label><select id="cl"><option value="">Choose a place, person, god, mechanic or beat</option>${options}</select></div>
    <div class="row" id="clinks">${(c.links || []).map(k => `<span class="chip">${esc(nameOf(k))}<button type="button" data-unlink="${esc(k)}" aria-label="Remove link" style="border:0;background:none;color:var(--dim)">×</button></span>`).join('')}</div>
    <p id="cerr" class="muted" aria-live="polite" style="margin:0;color:var(--red)"></p>
    <div class="row"><button class="btn" type="submit">Save card</button><button class="btn ghost" type="button" id="ccancel">Cancel</button></div></form>`;
  $('#ct').focus();
}
async function saveCard() {
  const c = editing; if (!c) return;
  const title = $('#ct').value.trim();
  if (!title) { $('#cerr').textContent = 'Give the card a title first.'; return; }
  const body = { title, body: $('#cb').value.trim(), col: $('#cc').value, tags: $$('#cardForm input[type=checkbox]:checked').map(i => i.value), links: c.links || [], who: c.id === 'new' ? who : (c.who || ''), at: c.at || Date.now(), order: c.order || Date.now(), src: c.src || 'room' };
  if (c.id !== 'new' && who && who !== c.who) body.editedBy = who;
  if (!db) { $('#cerr').textContent = 'The table isn’t reachable here, so the card can’t be saved.'; return; }
  try {
    if (c.id === 'new') await db.collection('cards').doc().set(body);
    else await db.doc('cards/' + c.id).set({ ...body, edited: Date.now() });
    editing = null; $('#editorSlot').dataset.for = ''; drawTable();
  } catch (e) { writeFail(e, $('#cerr')); }
}
function writeFail(e, el) {
  const msg = e?.code === 'invalid_argument' ? 'Your access lets you read this table but not change it.' : e?.code === 'quota_exceeded' ? 'The table is full. Delete some cards or notes first.' : 'That didn’t save. Try again in a moment.';
  if (e?.code === 'invalid_argument') dbState = 'readonly';
  if (el) el.textContent = msg; else toast(msg);
}
async function moveCard(id, dir) {
  const c = cards.find(x => x.id === id); if (!c || !db) return;
  const i = COLS.findIndex(x => x[0] === (c.col || 'open')) + dir; if (i < 0 || i > 3) return;
  try { await db.doc('cards/' + id).update({ col: COLS[i][0], order: Date.now() }); } catch (e) { writeFail(e); }
}
async function deleteCard(id) {
  const c = cards.find(x => x.id === id); if (!c || !db) return;
  delAsk = null;
  try {
    await db.doc('cards/' + id).delete();
    lastDeleted = c;
    toast('Card deleted.', 'Undo', async () => { const { id: cid, ...rest } = lastDeleted; try { await db.doc('cards/' + cid).set(rest); } catch (e) { writeFail(e); } });
  } catch (e) { writeFail(e); }
}

// ------------------------------------------------------------- the drawer
function openDrawer(k) {
  const e = ent(k); if (!e) return;
  S.sel = k; S.drafts.ask = ''; lastAnswer = '';
  const d = $('#drawer');
  d.innerHTML = `<button class="close" aria-label="Close">×</button>${drawerBody(k, e)}
    <h3 class="px">Notes</h3><div id="dNotes"></div>
    <div><label class="muted" for="noteText" style="font-size:15px">Pin a note here${who ? ' as ' + esc(who) : ''}</label><textarea id="noteText" placeholder="An idea, a doubt, a decision">${esc(S.drafts.note)}</textarea>
    <p class="row" style="margin-top:6px"><button class="btn" id="addNote">Add note</button><span id="noteErr" class="muted" aria-live="polite" style="font-size:14px"></span></p></div>
    <div id="askBox" ${sample ? '' : 'hidden'}><h3 class="px">Ask ${esc(window.HWMLocal?.status?.ask?.[0]?.label || 'Claude')}</h3>
      <p class="muted" style="font-size:15px">${window.HWMLocal ? esc((window.HWMLocal.status?.ask?.[0]?.label || 'The model') + ' (via ' + (window.HWMLocal.status?.ask?.[0]?.via || 'this computer') + ')') + ' reads' : 'Claude reads'} the room’s bible, this ${esc(kindWord(k))}, its notes and the open cards.${window.HWMLocal ? '' : ' It uses your own Claude account.'}</p>
      <div class="chips">${presets(k).map(([id, l]) => `<button class="chip" data-ask="${id}">${l}</button>`).join('')}</div>
      <textarea id="askText" placeholder="Or ask your own question" style="margin-top:8px"></textarea>
      <p class="row" style="margin-top:6px"><button class="btn" data-ask="free">Ask</button><button class="btn ghost" id="askStop" hidden>Stop</button><button class="btn ghost" id="askKeep" hidden>Keep as a note</button></p>
      <div id="askOut" class="answer" hidden aria-live="polite"></div></div>`;
  d.hidden = false;
  drawDrawerNotes();
  $('.close', d).focus();
  if (location.hash.slice(1) !== e.id && !k.startsWith('card:') && !k.startsWith('mirror:')) history.replaceState(null, '', '#' + e.id);
}
function closeDrawer() { $('#drawer').hidden = true; S.sel = null; if (VIEWS.includes(S.view)) history.replaceState(null, '', '#' + S.view); }
const kindWord = k => ({ region: 'place', mirror: 'place', cast: 'person', god: 'god', foe: 'enemy', mech: 'mechanic', beat: 'beat', horizon: 'place', card: 'card', scene: 'scene' }[k.split(':')[0]] || 'item');
function quotes(list) { return (list || []).map(([c, t]) => `<blockquote><cite>${esc(c)}</cite>${esc(t)}</blockquote>`).join(''); }
function drawerBody(k, e) {
  const kind = k.split(':')[0];
  let h = `<h2 id="dTitle" class="px px30">${esc(e.name)}</h2>`;
  const related = cards.filter(c => (c.links || []).includes(k));
  const rel = related.length ? `<h3 class="px">On the table</h3><div class="chips">${related.map(c => chip('card:' + c.id, c.title)).join('')}</div>` : '';
  if (kind === 'region') {
    h += `<p class="role">${stChip(e.status, e.v)}</p><img class="hero" src="art/${esc(e.art)}.webp" alt="${esc(e.name)}"><p>${esc(e.text)}</p>`;
    if (e.rooms) h += `<h3 class="px">Eight rooms</h3><div class="mini">${e.rooms.map(([n, s, a]) => `<figure><img src="art/${esc(a)}.webp" alt=""><figcaption>${esc(n)}<br><i>${esc(s)}</i></figcaption></figure>`).join('')}</div>`;
    const people = (e.people || []).map(personKey), foes = (e.foes || []).filter(f => !(e.people || []).includes(f)).map(personKey);
    if (people.length) h += `<h3 class="px">People</h3><div class="chips">${people.map(x => chip(x)).join('')}</div>`;
    if (foes.length) h += `<h3 class="px">Opposition</h3><div class="chips">${foes.map(x => chip(x)).join('')}</div>`;
    if (e.things?.length) h += `<h3 class="px">Mechanics here</h3><div class="chips">${e.things.map(t => chip('mech:' + t)).join('')}</div>`;
    h += quotes(e.quotes);
    const rt = B.routes.filter(r => r[0] === e.id || r[1] === e.id);
    if (rt.length) h += `<h3 class="px">Ways in and out</h3><div class="chips">${rt.map(([a, b, kd, st, l]) => chip('region:' + (a === e.id ? b : a), (a === e.id ? nameOf('region:' + b) : nameOf('region:' + a)) + (l ? ' · ' + l : ''))).join('')}</div>`;
    const gods = B.gods.filter(g => g.regions.includes(e.id));
    if (gods.length) h += `<h3 class="px">Changed by</h3><div class="chips">${gods.map(g => chip('god:' + g.id)).join('')}</div>`;
    const beats = B.beats.filter(b => b.region === e.id);
    if (beats.length) h += `<h3 class="px">In the arc</h3><div class="chips">${beats.map(b => chip('beat:' + b.id)).join('')}</div>`;
  } else if (kind === 'mirror') {
    const r = E.get('region:' + e.of);
    h += `<p class="role">${stChip(e.status)} · the other surface</p><img class="hero" src="art/${esc(r.art)}.webp" alt="" style="transform:scaleY(-1);opacity:.55;filter:hue-rotate(40deg)"><p>${esc(e.text)}</p><div class="chips">${chip('region:' + r.id, 'Above it: ' + r.name)}${chip('god:vesper')}</div>`;
    h += quotes([['The Outer Sea', 'In the black water below the pier, a second Santa Liria. The people in the streets look up.'], ['Mara', 'It’s two seas. They fit exactly.']]);
  } else if (kind === 'cast') {
    h += `<p class="role">${esc(e.role)}</p><p>${stChip(e.status, e.v)}</p>`;
    if (e.art) h += `<img class="hero" src="art/${esc(e.art)}.webp" alt="${esc(e.name)}">`; else if (e.sprite) h += `<img class="sprite" src="sprites/${esc(e.sprite)}.webp" alt="">`;
    h += `<p>${esc(e.text)}</p>`;
    if (e.voice) h += `<h3 class="px">Voice</h3><p>${esc(e.voice)}</p>`;
    if (e.wants) h += `<h3 class="px">Wants</h3><p>${esc(e.wants)}</p>`;
    if (e.knows) h += `<h3 class="px">Knows</h3><p>${esc(e.knows)}</p>`;
    if (e.needs) h += `<h3 class="px">Before writing the loss</h3><ul>${e.needs.map(n => `<li>${esc(n)}</li>`).join('')}</ul>`;
    if (e.arc) h += `<h3 class="px">Arc</h3><p>${esc(e.arc)}</p>`;
    h += quotes(e.lines);
    const ties = B.relations.filter(r => r[0] === e.id || r[1] === e.id);
    if (ties.length) h += `<h3 class="px">Ties</h3><div class="chips">${ties.map(([a, b, kd, l]) => chip(personKey(a === e.id ? b : a), nameOf(personKey(a === e.id ? b : a)) + ' · ' + l)).join('')}</div>`;
    if (e.home) h += `<h3 class="px">Found at</h3><div class="chips">${chip('region:' + e.home)}</div>`;
    const teaches = B.ledger.filter(m => m.teacher === e.id);
    if (teaches.length) h += `<h3 class="px">Teaches</h3><div class="chips">${teaches.map(m => chip('mech:' + m.id)).join('')}</div>`;
  } else if (kind === 'god') {
    h += `<p class="role">${esc(e.param)} · ${stChip(e.status)}</p>`;
    if (e.art) h += `<img class="hero" src="art/${esc(e.art)}.webp" alt="${esc(e.name)}">`;
    h += `<p>${esc(e.what)}</p>${e.text ? `<p>${esc(e.text)}</p>` : ''}${e.paramNote ? `<p class="muted">${esc(e.paramNote)}</p>` : ''}${quotes(e.lines)}`;
    h += `<h3 class="px">If killed</h3><p>${esc(e.kill.gift)}</p><p class="muted">${esc(e.kill.cost)}</p><h3 class="px">If spared</h3><p>${esc(e.spare.gift)}</p><p class="muted">${esc(e.spare.cost)}</p>`;
    if (e.regions.length) h += `<h3 class="px">Reach</h3><div class="chips">${e.regions.map(r => chip('region:' + r)).join('')}</div><p><button class="chip" data-reach="${e.id}">Show reach on chart</button></p>`;
  } else if (kind === 'foe') {
    h += `<p class="role">${esc(e.tier)} · ${stChip(e.status)}</p><img class="sprite" src="sprites/${esc(e.sprite)}.webp" alt=""><p>${esc(e.text)}</p>`;
    const where = B.regions.filter(r => (r.foes || []).includes(e.id));
    if (where.length) h += `<h3 class="px">Found in</h3><div class="chips">${where.map(r => chip('region:' + r.id)).join('')}</div>`;
  } else if (kind === 'mech') {
    h += `<p class="role">${stChip(e.status, e.v)}</p><div class="bars" style="margin:10px 0"><i style="--w:${e.m * 100}%;--c:var(--cold)"></i><i style="--w:${e.a * 100}%;--c:var(--gold)"></i><i style="--w:${e.o * 100}%;--c:var(--coral)"></i></div>
      <p class="muted" style="font-size:14px">Matter ${Math.round(e.m * 100)} · attention ${Math.round(e.a * 100)} · obligation ${Math.round(e.o * 100)}</p><p>${esc(e.text)}</p>`;
    if (e.where?.length) h += `<h3 class="px">Used in</h3><div class="chips">${e.where.map(r => chip('region:' + r)).join('')}</div>`;
    h += `<h3 class="px">Taught by</h3><p>${e.teacher ? chip('cast:' + e.teacher) : '<span class="muted">Nobody in the world yet. Who could?</span>'}</p>`;
    const n = (e.where || []).length;
    h += `<p class="muted" style="font-size:14px">${n >= 3 ? 'Used in three or more places.' : 'Ledger rule: name three later places it will matter.'}</p>`;
  } else if (kind === 'beat') {
    const lane = (B.lanes.find(l => l[0] === e.lane) || [])[1];
    h += `<p class="role">${esc(lane)} · around hour ${esc(e.t)}${e.d ? '–' + esc(+(e.t + e.d).toFixed(1)) : ''}</p><p>${stChip(e.status, e.v)}</p><p>${esc(e.text)}</p>`;
    if (e.region) h += `<div class="chips">${chip('region:' + e.region)}</div>`;
  } else if (kind === 'horizon') {
    h += `<p class="role">${stChip(e.status)} · deferred place</p><p>${esc(e.text)}</p>`;
  } else if (kind === 'card') {
    const c = e.card;
    h += `<p class="role">${esc((COLS.find(x => x[0] === (c.col || 'open')) || [])[1])} · ${esc(c.who || 'Unsigned')} · ${esc(when(c.at))}</p>${c.body ? `<p style="white-space:pre-wrap">${esc(c.body)}</p>` : ''}<div class="chips">${(c.links || []).filter(x => ent(x)).map(x => chip(x)).join('')}</div>`;
  }
  return h + rel + (desk?.scenesFor(k) || '');
}
function drawDrawerNotes() {
  const box = $('#dNotes'); if (!box || !S.sel) return;
  const list = notes.filter(n => n.entity === S.sel).sort((a, b) => (a.at || 0) - (b.at || 0));
  box.innerHTML = list.length ? list.map(n => `<blockquote style="font-style:normal"><cite>${esc(n.who || 'Unsigned')} · ${esc(when(n.at))} <button data-delnote="${esc(n.id)}" style="border:0;background:none;color:var(--mute);font-size:13px">remove</button></cite>${esc(n.text)}</blockquote>`).join('')
    : `<p class="muted" style="font-size:15px">${db ? 'No notes yet.' : 'Notes need the shared table, which isn’t reachable in this view.'}</p>`;
}
async function addNote(text, by) {
  const t = (text ?? $('#noteText').value).trim();
  if (!t) { $('#noteErr').textContent = 'Write the note first.'; return; }
  if (!db) { $('#noteErr').textContent = 'The table isn’t reachable here, so notes can’t be saved.'; return; }
  try {
    await db.collection('notes').doc().set({ entity: S.sel, text: t, who: by || who, at: Date.now() });
    if (text == null) { $('#noteText').value = ''; S.drafts.note = ''; }
    $('#noteErr').textContent = '';
  } catch (e) { writeFail(e, $('#noteErr')); }
}

// ------------------------------------------------------------- asking Claude
function presets(k) {
  const kind = k.split(':')[0];
  const p = [['ways', 'Three ways this could go'], ['ripple', 'What it changes elsewhere'], ['against', 'Argue against it']];
  if (kind === 'cast') p.push(['voice', 'Lines in their voice']);
  if (kind === 'region' || kind === 'mirror') p.push(['room', 'A room worth exploring here']);
  return p;
}
const ASK = {
  ways: 'Offer three distinct directions this could take. Give each two or three sentences and say what it would cost or change elsewhere in the game.',
  ripple: 'Trace what this touches elsewhere: which people, places, mechanics and later beats change because of it, and what a player would notice.',
  against: 'Make the strongest honest case against this as it stands, then say what would have to be true for it to work.',
  voice: 'Write five short lines this person might say at different moments of the game, in their own voice and the game’s understated register. Put the moment in brackets before each line.',
  room: 'Sketch one room for this place that would be worth exploring: its shape, what the player sees before they can reach it, who is there and on what schedule, and which existing mechanic it asks the player to use in a new way.'
};
function describe(k, e) {
  const kind = k.split(':')[0], out = [`${kindWord(k)}: ${e.name}`, `status: ${statusLabel(e.status)}${e.v ? ' ' + e.v : ''}`];
  ['role', 'param', 'what', 'text', 'voice', 'wants', 'knows', 'arc', 'tier'].forEach(f => { if (e[f]) out.push(`${f}: ${e[f]}`); });
  if (e.lines || e.quotes) out.push('lines from the game: ' + (e.lines || e.quotes).map(([c, t]) => `${c}: “${t}”`).join(' / '));
  if (kind === 'god') out.push(`if killed: ${e.kill.gift} Cost: ${e.kill.cost}`, `if spared: ${e.spare.gift} Cost: ${e.spare.cost}`);
  if (kind === 'card') out.push(`column: ${e.card.col}`, `body: ${e.card.body || ''}`);
  if (e.needs) out.push('the notebook asks for: ' + e.needs.join('; '));
  if (kind === 'region') out.push('people here: ' + (e.people || []).map(p => nameOf(personKey(p))).join(', '));
  if (kind === 'mech') out.push(`matter ${e.m}, attention ${e.a}, obligation ${e.o}`);
  return out.join('\n');
}
function prompt(k, request) {
  const e = ent(k);
  const open = cards.filter(c => (c.col || 'open') !== 'cut').slice(0, 14).map(c => `- [${c.col}] ${c.title}`).join('\n');
  const n = notes.filter(x => x.entity === k).slice(-8).map(x => `- ${x.who || 'Unsigned'}: ${x.text}`).join('\n');
  return [
    'You are a collaborator in the writers’ room and dev meetings for “The High-Water Mark”, an original Amiga-style pixel-art Metroidvania in development: Symphony of the Night length, hard by default with little hand-holding, and a living world where exploration, people, economy and combat are one system.',
    'Answer in plain prose without headings unless the request asks for a list. Be concrete and specific to this game; use its people, places and mechanics by name. About 200 words.',
    'Status words: Built means in a release; In progress means a feature worktree not yet merged; Direction means agreed intent with specifics possibly open; Proposal means suggested, not agreed. Never present a proposal or an open question as decided.',
    `Premise: ${B.meta.premise}\nWorld: ${B.meta.world}`,
    'Decided directions:\n- ' + B.decided.join('\n- '),
    'Releases: ' + B.releases.map(r => `${r.v} ${r.name}`).join('; '),
    'Cast: ' + B.cast.map(c => `${c.name} (${c.role})`).join('; '),
    'Gods: ' + B.gods.map(g => `${g.name}, ${g.param} [${statusLabel(g.status)}]`).join('; '),
    'THE SUBJECT\n' + describe(k, e),
    n ? 'Notes the room has pinned to it:\n' + n : '',
    open ? 'Cards on the room’s table:\n' + open : '',
    'REQUEST\n' + request
  ].filter(Boolean).join('\n\n');
}
async function ask(which) {
  if (!sample || !S.sel) return;
  const free = $('#askText').value.trim();
  if (which === 'free' && !free) { $('#askText').focus(); return; }
  askCtl?.abort(); askCtl = new AbortController();
  const out = $('#askOut'), stop = $('#askStop'), keep = $('#askKeep'), k = S.sel;
  out.hidden = false; out.textContent = 'Thinking…'; stop.hidden = false; keep.hidden = true; lastAnswer = '';
  try {
    const r = await sample(prompt(k, which === 'free' ? free : ASK[which]), { signal: askCtl.signal, modelTier: 'default', onText: ({ text }) => { if (S.sel === k) out.textContent = text; } });
    lastAnswer = r.text; if (S.sel === k) { out.textContent = r.text + (r.truncated ? '\n\n(Cut short.)' : ''); keep.hidden = false; }
  } catch (e) {
    if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(e?.code)) { sample = null; $('#askBox')?.setAttribute('hidden', ''); return; }
    if (e?.code === 'cancelled') { out.textContent = e.text || ''; if (!e.text) out.hidden = true; }
    else if (e?.code === 'rate_limited') out.textContent = (e.text ? e.text + '\n\n' : '') + 'Claude is busy for you right now. Try again in a little while.';
    else if (e?.code === 'refused') out.textContent = 'Claude didn’t answer that one. Try asking it differently.';
    else out.textContent = (e?.text ? e.text + '\n\n' : '') + 'That didn’t come through. Try again.';
  } finally { stop.hidden = true; }
}

// ------------------------------------------------------------- find
function openFind() {
  $('#palette').hidden = false; const q = $('#q'); q.value = ''; findResults(''); q.focus();
}
function findResults(q) {
  q = q.trim().toLowerCase();
  const all = [...E.entries()].map(([k, e]) => [k, e.name, kindWord(k), (e.text || '') + ' ' + (e.role || '')]).concat(cards.map(c => ['card:' + c.id, c.title, 'card', c.body || '']), q ? (desk?.findItems() || []) : (desk?.findItems() || []).filter(x => x[0].startsWith('scene:')));
  const hits = (q ? all.filter(([, n, , t]) => (n + ' ' + t).toLowerCase().includes(q)).sort((a, b) => (b[1].toLowerCase().includes(q) ? 1 : 0) - (a[1].toLowerCase().includes(q) ? 1 : 0)) : all.filter(x => !x[0].startsWith('beat:') && !x[0].startsWith('mirror:'))).slice(0, 40);
  $('#results').innerHTML = hits.map(([k, n, w], i) => `<li><button data-k="${esc(k)}" class="${i === 0 ? 'sel' : ''}"><span>${esc(n)}</span><small>${esc(w)}</small></button></li>`).join('') || `<li class="muted" style="padding:8px">Nothing matches.</li>`;
}

// ------------------------------------------------------------- toast
let toastT = null;
function toast(msg, act, fn) {
  const t = $('#toast'); clearTimeout(toastT);
  t.innerHTML = `<span>${esc(msg)}</span>${act ? `<button class="btn" id="toastAct">${esc(act)}</button>` : ''}`;
  t.hidden = false; if (act) $('#toastAct').onclick = () => { t.hidden = true; fn(); };
  toastT = setTimeout(() => { t.hidden = true; }, 8000);
}

// ------------------------------------------------------------- events
document.addEventListener('click', ev => {
  const t = ev.target;
  const tab = t.closest('#tabs button'); if (tab) { setView(tab.dataset.view); return; }
  if (t.closest('#findBtn')) { openFind(); return; }
  if (t.closest('#drawer .close')) { closeDrawer(); return; }
  if (t.id === 'palette') { $('#palette').hidden = true; return; }
  const reach = t.closest('[data-reach]'); if (reach) { S.lens = 'god:' + reach.dataset.reach; $('#lens').value = S.lens; closeDrawer(); setView('chart'); return; }
  const fate = t.closest('[data-fate]'); if (fate) { S.fates[fate.dataset.god] = fate.dataset.fate; drawGods(); return; }
  const hero = t.closest('[data-hero]'); if (hero) { S.hero = hero.dataset.hero; drawArc(); return; }
  const show = t.closest('[data-show]'); if (show) { S.show[show.dataset.show] = !S.show[show.dataset.show]; drawLedger(); return; }
  const lay = t.closest('[id^=lay-]'); if (lay) { const n = lay.id.slice(4); S.layers[n] = !S.layers[n]; lay.setAttribute('aria-pressed', S.layers[n]); drawChart(); return; }
  const askB = t.closest('[data-ask]'); if (askB) { ask(askB.dataset.ask); return; }
  if (t.closest('#askStop')) { askCtl?.abort(); return; }
  if (t.closest('#askKeep')) { if (lastAnswer) addNote(lastAnswer, (who || 'Unsigned') + ' via Claude'); $('#askKeep').hidden = true; return; }
  if (t.closest('#addNote')) { addNote(); return; }
  const dn = t.closest('[data-delnote]'); if (dn) { if (db) db.doc('notes/' + dn.dataset.delnote).delete().catch(e => writeFail(e)); return; }
  const un = t.closest('[data-unlink]'); if (un && editing) { editing.links = (editing.links || []).filter(x => x !== un.dataset.unlink); un.closest('.chip').remove(); return; }
  if (t.closest('#newCard')) { editing = { id: 'new', title: '', body: '', col: 'open', tags: [], links: S.sel && !S.sel.startsWith('card:') ? [S.sel] : [] }; $('#editorSlot').dataset.for = ''; drawEditor(); return; }
  if (t.closest('#ccancel')) { editing = null; drawEditor(); return; }
  const act = t.closest('[data-act]');
  if (act) {
    const id = act.dataset.id, a = act.dataset.act;
    if (a === 'left' || a === 'right') moveCard(id, a === 'left' ? -1 : 1);
    if (a === 'edit') { const c = cards.find(x => x.id === id); if (c) { editing = { ...c, tags: [...(c.tags || [])], links: [...(c.links || [])] }; $('#editorSlot').dataset.for = ''; drawEditor(); scrollTo({ top: $('#editorSlot').offsetTop - 60, behavior: 'smooth' }); } }
    if (a === 'del') { delAsk = id; drawTable(); }
    if (a === 'del-no') { delAsk = null; drawTable(); }
    if (a === 'del-yes') deleteCard(id);
    return;
  }
  const k = t.closest('[data-k]'); if (k) { $('#palette').hidden = true; go(k.dataset.k); }
});
function go(k) {
  if (/^(scene|line):/.test(k)) { closeDrawer(); setView('script'); desk?.open(k); return; }
  openDrawer(k);
}
document.addEventListener('keydown', ev => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
  if (ev.key === 'Escape') { if (!$('#palette').hidden) $('#palette').hidden = true; else if (!$('#drawer').hidden) closeDrawer(); return; }
  if (ev.key === '/' && !typing) { ev.preventDefault(); openFind(); return; }
  if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches?.('g[role=button]')) { ev.preventDefault(); openDrawer(ev.target.dataset.k); return; }
  if (!$('#palette').hidden && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp' || ev.key === 'Enter')) {
    const items = $$('#results button'); let i = items.findIndex(b => b.classList.contains('sel'));
    if (ev.key === 'Enter') { if (items[i]) { $('#palette').hidden = true; go(items[i].dataset.k); } ev.preventDefault(); return; }
    i = Math.max(0, Math.min(items.length - 1, i + (ev.key === 'ArrowDown' ? 1 : -1))); items.forEach((b, j) => b.classList.toggle('sel', j === i)); items[i]?.scrollIntoView({ block: 'nearest' }); ev.preventDefault();
  }
});
document.addEventListener('input', ev => {
  const id = ev.target.id;
  if (id === 'q') findResults(ev.target.value);
  if (id === 'noteText') S.drafts.note = ev.target.value;
  if (id === 'cardSearch') drawTable();
  if (id === 'who') { who = ev.target.value.trim(); try { localStorage.setItem('hwm-who', who); } catch (e) {} }
});
document.addEventListener('change', ev => {
  if (ev.target.id === 'lens') { S.lens = ev.target.value; drawChart(); }
  if (ev.target.id === 'cl' && editing && ev.target.value) { const k = ev.target.value; if (!(editing.links ||= []).includes(k)) { editing.links.push(k); $('#clinks').insertAdjacentHTML('beforeend', `<span class="chip">${esc(nameOf(k))}<button type="button" data-unlink="${esc(k)}" aria-label="Remove link" style="border:0;background:none;color:var(--dim)">×</button></span>`); } ev.target.value = ''; }
});
document.addEventListener('submit', ev => { if (ev.target.id === 'cardForm') { ev.preventDefault(); saveCard(); } });
document.addEventListener('mouseover', ev => { const n = ev.target.closest?.('#web .node'); if (n) focusNode(n.dataset.id, true); const p = ev.target.closest?.('#mlist .mrow, #tri .pt'); if (p) { $$('#tri .pt.on, #mlist .mrow.on').forEach(x => x.classList.remove('on')); $$(`[data-id="${p.dataset.id}"]`).forEach(x => x.classList.add('on')); } });
document.addEventListener('mouseout', ev => { if (ev.target.closest?.('#web .node')) focusNode(null, false); });
addEventListener('hashchange', fromHash);
let lastW = 0;
const mainRO = new ResizeObserver(entries => { const w = entries[0].contentRect.width; if (Math.abs(w - lastW) > 2) { lastW = w; draw(); } });
mainRO.observe($('main'));

// ------------------------------------------------------------- start
async function connect() {
  const L = window.HWMLocal;
  if (L) {
    await L.ready;
    deskApi.local = L;
    db = L.db;
    sample = L.status?.ask?.length ? L.sample : null;
    if (sample && S.sel) $('#askBox')?.removeAttribute('hidden');
    desk?.refreshAsk();
  } else {
    Promise.resolve(window.claude?.use?.('sample')).then(s => { sample = s || null; if (sample && S.sel) $('#askBox')?.removeAttribute('hidden'); desk?.refreshAsk(); }).catch(() => { sample = null; });
    try { db = await window.claude?.use?.('db'); } catch (e) { db = null; }
  }
  desk?.connect(db);
  if (!db) { dbState = 'none'; if (S.view === 'table') drawTable(); drawDrawerNotes(); return; }
  const timer = setTimeout(() => { if (dbState === 'waiting') { dbState = 'slow'; dbNote(); } }, 10000);
  const settle = snap => { if (!snap.metadata.fromCache) { clearTimeout(timer); if (dbState !== 'readonly') dbState = 'live'; } else if (dbState === 'waiting' || dbState === 'slow') dbState = 'cache'; };
  db.collection('cards').onSnapshot(snap => {
    settle(snap); cards = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    if (S.view === 'table') drawTable(); else dbNote();
  }, () => { clearTimeout(timer); dbState = 'error'; dbNote(); });
  db.collection('notes').onSnapshot(snap => {
    settle(snap); notes = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    drawDrawerNotes(); if (S.view === 'table') drawTable();
  }, () => { clearTimeout(timer); dbState = 'error'; dbNote(); });
}
async function start(saved) {
  Object.assign(S, saved && typeof saved === 'object' ? saved : {});
  window.claude?.hot?.snapshot?.(() => ({ view: S.view, sel: S.sel, lens: S.lens, layers: S.layers, fates: S.fates, hero: S.hero, show: S.show, drafts: S.drafts, desk: S.desk }));
  try {
    const res = await fetch('bible.json'); B = await res.json();
  } catch (e) { $('main').insertAdjacentHTML('afterbegin', '<p class="muted">The room’s bible didn’t load. Reload the page.</p>'); return; }
  index();
  desk = window.HWMDesk ? window.HWMDesk(deskApi) : null;
  $('#lens').innerHTML = `<option value="status">Build status</option>` + B.gods.filter(g => g.regions.length).map(g => `<option value="god:${g.id}">Reach of ${esc(g.name.replace(/^A /, 'a '))}</option>`).join('');
  $('#lens').value = S.lens;
  $('#chartLegend').innerHTML = Object.keys(B.status).map(s => `<span class="st s-${s}" title="${esc(B.status[s].note)}"><i></i>${esc(B.status[s].label)}</span>`).join('') + `<span class="st" style="--c:var(--cold)"><i></i>New in 0.7</span>`;
  $('#horizon').insertAdjacentHTML('beforeend', B.horizon.map(h => chip('horizon:' + h.id, h.name)).join(''));
  Object.entries(S.layers).forEach(([n, v]) => $('#lay-' + n)?.setAttribute('aria-pressed', v));
  const h = decodeURIComponent(location.hash.slice(1));
  setView(VIEWS.includes(h) ? h : S.view, false);
  if (!VIEWS.includes(h) && h) fromHash(); else if (S.sel && ent(S.sel)) openDrawer(S.sel);
  if (window.HWMLocal) {
    const p = $('#v-table .vhead p');
    if (p) p.textContent = 'Open questions and decisions, kept as plain files in room/cards/ at the top of the repo, so they diff and commit like everything else. Notes added anywhere in the room are listed under the board.';
    document.title = 'High-Water Mark chart room · local';
  }
  connect();
}
const deskApi = {
  $, $$, esc, B: () => B, statusLabel, nameOf, personKey, toast, local: null,
  getSample: () => sample, dropSample: () => { sample = null; }, getWho: () => who, view: () => S.view,
  remember: o => { S.desk = { ...(S.desk || {}), ...o }; }, recall: () => S.desk, indexScenes: () => {},
  show: () => { closeDrawer(); setView('script'); }
};
const hot = window.claude?.hot;
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
}
