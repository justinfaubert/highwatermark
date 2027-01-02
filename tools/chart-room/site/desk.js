// The Script desk. Scenes are plain Fountain with a few game directives;
// everything here is checked against the game's own text, state and boxes,
// read from its source by gamescan.py. app.js calls HWMDesk(api) at start.
'use strict';
window.HWMDesk = function (api) {
  const { $, $$, esc } = api;
  const B = () => api.B();
  const D = {
    scenes: [], cur: null, text: '', saved: '', dirty: false, saving: false, savedAt: 0, err: '',
    parsed: null, checks: [], idx: null, idxErr: '', played: null, by: 'place', pick: {}, step: 0,
    pstate: { hero: 'celia', vals: {} }, box: 'auto', remote: null, timer: null, ac: null, acSel: 0,
    askCtl: null, answer: '', built: false, db: null, filter: '', mode: 'edit', fonts: false
  };

  // ------------------------------------------------------------ helpers
  const words = s => (String(s).match(/\S+/g) || []).length;
  const rid = () => Math.random().toString(36).slice(2, 6);
  const slug = s => (s || 'scene').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'scene';
  const camel = s => slug(s).replace(/-(\w)/g, (_, c) => c.toUpperCase()).replace(/^\d/, '_$&');
  const q = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'";
  const stripNotes = s => String(s).replace(/\[\[[\s\S]*?\]\]/g, '').replace(/\s{2,}/g, ' ').trim();
  const curl = s => String(s)
    .replace(/(^|[\s(\[\u201c—–-])"/g, '$1\u201c').replace(/"/g, '\u201d')
    .replace(/(\w)'(\w)/g, '$1\u2019$2').replace(/(^|[\s(\[\u201c—–-])'/g, '$1\u2018').replace(/'/g, '\u2019');
  const sentence = s => s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : s;
  const plural = (n, w, many) => n + ' ' + (n === 1 ? w : many || (/(x|s|ch|sh)$/.test(w) ? w + 'es' : w + 's'));
  const ago = t => { if (!t) return ''; const s = (Date.now() - t) / 1000; if (s < 50) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago'; return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };
  function lev(a, b) {
    a = a.toLowerCase(); b = b.toLowerCase();
    const m = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  }
  const IDX = () => D.idx || { say: [], choices: [], barks: [], hints: [], prizes: [], state: {}, speakers: {}, rooms: [], files: {}, git: {}, counts: {} };

  // ------------------------------------------------------------ the format
  // One table drives the toolbar, the autocomplete hints and the reference card.
  const FORMAT = [
    ['Title: …', 'The first lines name the scene: Title, Room, Hero, Beat, Status, Writer.', 'Title: \nRoom: liria\nHero: both\nStatus: draft\n'],
    ['.SANTA LIRIA — THE QUAY', 'A heading. Starts with a full stop; naming a place moves the preview there.', '\n.SANTA LIRIA\n'],
    ['ALMA', 'A cue in capitals, then what they say. Each line under it is one press of E.', '\nALMA\n'],
    ['(not looking up)', 'Direction under a cue. Shown to writers, never to players.', '(…)\n'],
    ['@The drying rack', '@ keeps a speaker’s exact casing: objects and places speak like this in the game.', '\n@The drying rack\n'],
    ['HERO', 'Whoever is playing: Celia or Silvio.', '\nHERO\n'],
    ['[[if redTin]] … [[else]] … [[end]]', 'Conditions. Use celia, silvio, any flag, liria.cup = 4, fort.charter, and, or, not. [[elif …]] chains them.', '[[if ]]\n\n[[end]]\n'],
    ['[[set redTin = home]]', 'Changes state. [[set knot]] means true; [[unset knot]] clears it.', '[[set ]]\n'],
    ['+ Ask about the tin -> tin', 'A choice. The line just above it becomes the question. Without -> it carries on below the menu. Leave is added for you.', '+  -> \n'],
    ['== tin', 'A label a choice can jump to. Its section ends at the next label.', '\n== \n'],
    ['-> end', 'Jump to a label, or end the conversation.', '-> end\n'],
    ['[[prize Felt soles   +40 G]]', 'Also [[hint …]], [[sfx name]], [[music name]] and [[js: code]] for Astra.', '[[prize ]]\n'],
    ['[[note: …]]', 'A note for the room. Anything else in double brackets is a note too.', '[[note: ]]\n']
  ];

  const CUE_RE = /^(?=.*\p{Lu})[\p{Lu}\d \t.'\u2019\-&,!?#]+(\s*\([^)]*\))?\s*\^?$/u;
  function parse(text) {
    const L = text.split('\n'), els = [], meta = {}, metaLine = {};
    let i = 0;
    if (/^[A-Za-z][A-Za-z ]{0,20}:/.test(L[0] || '')) {
      let last = null;
      for (; i < L.length && L[i].trim() !== ''; i++) {
        const m = L[i].match(/^([A-Za-z][A-Za-z ]{0,20}):\s*(.*)$/);
        if (m) { last = m[1].trim().toLowerCase(); meta[last] = m[2].trim(); metaLine[last] = i; els.push({ t: 'meta', key: last, value: m[2].trim(), line: i }); }
        else if (last && /^\s/.test(L[i])) { meta[last] = (meta[last] + ' ' + L[i].trim()).trim(); els.push({ t: 'meta', key: last, value: L[i].trim(), line: i, cont: true }); }
        else els.push({ t: 'action', text: L[i].trim(), line: i });
      }
    }
    let cue = null, blank = true, bone = false, afterDir = false;
    const looksCue = (s, j) => (s.startsWith('@') || (CUE_RE.test(s) && !/TO:$/.test(s))) && j + 1 < L.length && L[j + 1].trim() !== '' && !/^\[\[/.test(L[j + 1].trim());
    for (; i < L.length; i++) {
      const s = L[i].trim();
      if (bone) { els.push({ t: 'bone', line: i }); if (s.includes('*/')) bone = false; continue; }
      if (s.startsWith('/*')) { els.push({ t: 'bone', line: i }); bone = !s.includes('*/'); continue; }
      if (!s) { cue = null; blank = true; els.push({ t: 'blank', line: i }); continue; }
      let el;
      const dm = s.match(/^\[\[\s*([\s\S]*?)\s*\]\]$/);
      if (dm && !dm[1].includes(']]')) el = directive(dm[1], i);
      else if (/^#{1,6}(\s|$)/.test(s)) el = { t: 'section', depth: s.match(/^#+/)[0].length, text: s.replace(/^#+\s*/, ''), line: i };
      else if (/^==(?!=)\s*\S/.test(s)) el = { t: 'label', name: s.replace(/^==\s*/, '').trim(), line: i };
      else if (/^===+$/.test(s)) el = { t: 'break', line: i };
      else if (/^=(?!=)/.test(s)) el = { t: 'synopsis', text: s.slice(1).trim(), line: i };
      else if (/^\+/.test(s)) { const m = s.slice(1).trim().match(/^(.*?)(?:\s*->\s*(\S+))?$/); el = { t: 'choice', label: m[1].trim(), target: m[2] || null, line: i }; }
      else if (/^->/.test(s)) el = { t: 'goto', target: s.replace(/^->\s*/, '').trim() || 'end', line: i };
      else if (/^\.(?![.\d])/.test(s) || /^(INT|EXT|EST|INT\.?\/EXT|I\/E)[.\s]/i.test(s)) el = { t: 'heading', text: s.replace(/^\./, '').trim(), line: i };
      else if (cue && !(afterDir && looksCue(s, i))) el = /^\(.*\)$/.test(s) ? { t: 'paren', text: s, line: i, cue } : { t: 'line', text: s, line: i, cue };
      else if ((blank || afterDir) && looksCue(s, i)) {
        const m = s.replace(/^@/, '').replace(/\^$/, '').trim().match(/^(.*?)\s*(?:\(([^)]*)\))?$/);
        el = { t: 'cue', name: m[1].trim(), ext: (m[2] || '').trim().toUpperCase(), forced: s.startsWith('@'), line: i };
        cue = el;
      } else el = { t: 'action', text: s, line: i };
      // a directive, label, choice or heading on its own line counts as a break before a cue
      afterDir = ['if', 'elif', 'else', 'end', 'set', 'do', 'note', 'label', 'choice', 'goto', 'heading', 'section', 'synopsis'].includes(el.t);
      if (afterDir && !['if', 'elif', 'else', 'end', 'set', 'do', 'note'].includes(el.t)) cue = null;
      blank = false;
      els.push(el);
    }
    return { meta, metaLine, els, lines: L };
  }
  function directive(body, line) {
    const m = body.match(/^([A-Za-z]+)\b\s*:?\s*([\s\S]*)$/);
    const kw = (m?.[1] || '').toLowerCase(), arg = (m?.[2] || '').trim();
    switch (kw) {
      case 'if': return { t: 'if', src: arg, cond: parseCond(arg), line };
      case 'elif': case 'elseif': return { t: 'elif', src: arg, cond: parseCond(arg), line };
      case 'else': return arg.toLowerCase().startsWith('if ') ? { t: 'elif', src: arg.slice(3), cond: parseCond(arg.slice(3)), line } : { t: 'else', line };
      case 'end': case 'endif': return { t: 'end', line };
      case 'set': case 'unset': case 'clear': {
        const sm = arg.match(/^([\w.]+)\s*(?:(?:=|to|:)\s*([\s\S]+))?$/i);
        if (!sm) return { t: 'note', text: body, line, bad: 'Write [[set name]] or [[set name = value]].' };
        return { t: 'set', name: sm[1], value: kw === 'set' ? (sm[2] != null ? val(sm[2].trim()) : true) : false, unset: kw !== 'set', line };
      }
      case 'label': return { t: 'label', name: arg, line };
      case 'goto': return { t: 'goto', target: arg || 'end', line };
      case 'sfx': case 'music': case 'prize': case 'hint': case 'banner': case 'heal': case 'js': return { t: 'do', kind: kw, arg, line };
      default: return { t: 'note', text: body.replace(/^note\s*:\s*/i, ''), line };
    }
  }
  function val(v) {
    if (v == null) return null;
    if (/^(['"\u201c\u2018]).*(['"\u201d\u2019])$/.test(v)) return v.slice(1, -1);
    if (/^-?\d+(\.\d+)?$/.test(v)) return +v;
    if (v === 'true' || v === 'yes' || v === 'on') return true;
    if (v === 'false' || v === 'no' || v === 'off') return false;
    if (v === 'null') return null;
    return v;
  }
  function parseCond(src) {
    src = (src || '').trim();
    if (/^js\s*:/i.test(src)) return { op: 'js', src: src.replace(/^js\s*:/i, '').trim() };
    if (!src) return { op: 'bad' };
    const toks = src.match(/'[^']*'|"[^"]*"|[<>!=]=?=?|\(|\)|[^\s()<>!=]+/g) || [];
    let k = 0;
    const peek = () => toks[k], next = () => toks[k++];
    const isW = (w) => (peek() || '').toLowerCase() === w;
    function or() { let a = and(); while (isW('or') || peek() === '||') { next(); a = { op: 'or', a, b: and() }; } return a; }
    function and() { let a = not(); while (isW('and') || peek() === '&&') { next(); a = { op: 'and', a, b: not() }; } return a; }
    function not() { if (isW('not') || peek() === '!') { next(); return { op: 'not', a: not() }; } return atom(); }
    function atom() {
      if (peek() === '(') { next(); const e = or(); if (peek() === ')') next(); return e; }
      const name = next();
      if (!name) return { op: 'bad' };
      if (isW('is')) { next(); let cmp = '==='; if (isW('not')) { next(); cmp = '!=='; } return { op: 'cmp', name, cmp, value: val(next()) }; }
      const c = peek();
      if (['=', '==', '===', '!=', '!==', '<', '>', '<=', '>='].includes(c)) {
        next();
        return { op: 'cmp', name, cmp: c === '=' || c === '==' || c === '===' ? '===' : c === '!=' || c === '!==' ? '!==' : c, value: val(next()) };
      }
      return { op: 'name', name };
    }
    const e = or();
    if (k < toks.length) return { op: 'bad', src };
    return e;
  }
  function condNames(c, out = []) {
    if (!c) return out;
    if (c.op === 'name' || c.op === 'cmp') out.push(c);
    if (c.a) condNames(c.a, out);
    if (c.b) condNames(c.b, out);
    return out;
  }

  // ------------------------------------------------------------ state, people and places
  function resolveState(name) {
    if (/^(celia|silvio)$/i.test(name)) return { kind: 'hero', key: 'hero', hero: name.toLowerCase(), js: `which==='${name.toLowerCase()}'`, label: sentence(name) };
    let key;
    if (/^flags\./.test(name)) key = name;
    else if (/^(liria|fort)\./.test(name)) key = name;
    else if (/^arc\./.test(name)) { const r = name.slice(4); key = /^(liria|fort)\./.test(r) ? r : 'arc.' + r; }
    else key = 'flags.' + name;
    const st = IDX().state[key];
    const js = key.startsWith('flags.') || key.startsWith('arc.') ? key : 'arc.' + key.replace(/^(liria|fort)\./, '$1?.');
    const inScenes = sceneSets().has(key);
    return { kind: st ? 'game' : 'new', key, js, sites: st, inScenes, label: key.replace(/^flags\./, '') };
  }
  let _sets = null, _setsFor = '';
  function sceneSets() {
    const sig = D.scenes.map(s => s.id + ':' + (s.text || '').length).join('|') + '|' + D.text.length;
    if (_sets && _setsFor === sig) return _sets;
    const out = new Set();
    for (const t of [D.text, ...D.scenes.filter(s => s.id !== D.cur).map(s => s.text || '')]) {
      for (const m of t.matchAll(/\[\[\s*set\s+([\w.]+)/gi)) out.add(resolveKey(m[1]));
    }
    _sets = out; _setsFor = sig;
    return out;
  }
  function resolveKey(name) {
    if (/^flags\./.test(name) || /^(liria|fort)\./.test(name)) return name;
    if (/^arc\./.test(name)) { const r = name.slice(4); return /^(liria|fort)\./.test(r) ? r : 'arc.' + r; }
    return 'flags.' + name;
  }
  function condJS(c) {
    if (!c) return 'true';
    switch (c.op) {
      case 'js': return c.src;
      case 'and': return `${wrapJS(c.a, 'and')}&&${wrapJS(c.b, 'and')}`;
      case 'or': return `${wrapJS(c.a, 'or')}||${wrapJS(c.b, 'or')}`;
      case 'not': return c.a.op === 'name' ? '!' + condJS(c.a) : `!(${condJS(c.a)})`;
      case 'name': return resolveState(c.name).js;
      case 'cmp': { const r = resolveState(c.name); return `${r.kind === 'hero' ? 'which' : r.js}${c.cmp}${typeof c.value === 'string' ? q(c.value) : JSON.stringify(c.value)}`; }
      default: return 'false';
    }
  }
  const wrapJS = (c, ctx) => (c.op === 'or' && ctx === 'and') ? `(${condJS(c)})` : condJS(c);
  function condText(c) {
    if (!c) return '';
    switch (c.op) {
      case 'js': return 'js: ' + c.src;
      case 'and': return `${condText(c.a)} and ${condText(c.b)}`;
      case 'or': return `${condText(c.a)} or ${condText(c.b)}`;
      case 'not': return 'not ' + condText(c.a);
      case 'name': return c.name;
      case 'cmp': return `${c.name} ${c.cmp === '===' ? '=' : c.cmp === '!==' ? '!=' : c.cmp} ${c.value}`;
      default: return '?';
    }
  }
  function evalCond(c, st) {
    if (!c) return true;
    switch (c.op) {
      case 'and': return evalCond(c.a, st) && evalCond(c.b, st);
      case 'or': return evalCond(c.a, st) || evalCond(c.b, st);
      case 'not': return !evalCond(c.a, st);
      case 'name': { const r = resolveState(c.name); return r.kind === 'hero' ? st.hero === r.hero : !!st.vals[r.key]; }
      case 'cmp': {
        const r = resolveState(c.name);
        const v = r.kind === 'hero' ? st.hero : st.vals[r.key];
        const w = c.value;
        switch (c.cmp) {
          case '===': return v == w || (v == null && w === false);
          case '!==': return !(v == w);
          case '<': return +v < +w; case '>': return +v > +w; case '<=': return +v <= +w; case '>=': return +v >= +w;
        }
        return false;
      }
      case 'js': return !!st.vals['js:' + c.src];
      default: return false;
    }
  }

  function regionList() { return B().regions; }
  function regionOf(name) {
    if (!name) return null;
    const n = name.toLowerCase().trim();
    return regionList().find(r => r.id.toLowerCase() === n || r.name.toLowerCase() === n || (r.short || '').toLowerCase() === n)
      || regionList().find(r => n.includes(r.name.toLowerCase().replace(/^the /, '')) || (r.short && n.includes(r.short.toLowerCase())))
      || null;
  }
  const HERO = { celia: 'Celia', silvio: 'Silvio' };
  function resolveWho(cue) {
    if (!cue) return { kind: 'none', name: '', js: "''" };
    const raw = cue.name, n = raw.toLowerCase().replace(/[’']/g, "'").trim();
    if (n === 'hero' || n === '(hero)') return { kind: 'hero', name: 'HERO', js: 'localHero()' };
    const cast = B().cast.find(c => c.name.toLowerCase() === n || c.id === n || c.name.toLowerCase().replace(/^the /, '') === n);
    if (cast) return { kind: 'cast', id: cast.id, name: cast.name, js: q(cast.name), ent: cast };
    const god = B().gods.find(g => g.name.toLowerCase() === n || g.id === n);
    if (god) return { kind: 'god', id: god.id, name: god.name, js: q(god.name), ent: god };
    const game = Object.keys(IDX().speakers || {}).find(s => s.toLowerCase() === n);
    if (game) return { kind: 'game', name: game, js: q(game) };
    if (cue.forced) return { kind: 'object', name: raw, js: q(raw) };
    return { kind: 'unknown', name: sentence(raw), js: q(sentence(raw)) };
  }
  function whoSuggest(name) {
    const pool = [...B().cast.map(c => c.name), ...B().gods.map(g => g.name), ...Object.keys(IDX().speakers || {}).filter(s => !s.startsWith('{') && s !== '(hero)')];
    return [...new Set(pool)].map(p => [p, lev(name, p)]).filter(([, d]) => d <= Math.max(2, Math.floor(name.length / 4))).sort((a, b) => a[1] - b[1]).slice(0, 2).map(x => x[0]);
  }
  function displayWho(w, st) { return w.kind === 'hero' ? HERO[st.hero] : w.name; }

  // ------------------------------------------------------------ the game's boxes
  const GEOM = {
    standard: { box: [45, 484, 870, 200], fill: '#060c23f5', stroke: '#c49859', name: [82, 514], text: [83, 579, 789, 27], prompt: [866, 650], max: 3, src: '06-render.js · drawMenu' },
    town: { box: [53, 103, 854, 189], fill: '#070e2afa', stroke: '#89bdd2', name: [83, 130], text: [83, 189, 791, 25], prompt: [876, 262], max: 3, src: '23-town-menu.js · liriaTalkBox' },
    choice: { box: [53, 100, 854, 185], fill: '#070e2afa', stroke: '#89bdd2', name: [83, 126], text: [83, 186, 791, 25], btn: [480, 310, 58, 492, 46], src: '23-town-menu.js · liriaChoiceBox' }
  };
  const TOWN = new Set(['liria', 'lowerBell', 'shore']);
  const COL = { gold: '#ffd275', cream: '#fff4cb', cold: '#8cf7ff', dim: '#acbada', ink: '#080c24', red: '#ff7077' };
  const SERIF = 'Georgia,"Liberation Serif","Noto Serif",serif';
  const mctx = document.createElement('canvas').getContext('2d');
  function wrap(text, width, size) {
    mctx.font = `bold ${size}px ${SERIF}`;
    const out = []; let line = '';
    for (const wd of String(text).split(' ')) {
      if (mctx.measureText(line + ' ' + wd).width > width) { out.push(line); line = ''; }
      line += (line ? ' ' : '') + wd;
    }
    out.push(line);
    return out;
  }
  function layoutFor(room) { return D.box !== 'auto' ? D.box : TOWN.has(room) ? 'town' : 'standard'; }
  function fit(text, layout) {
    const g = GEOM[layout] || GEOM.standard;
    const shown = curl(stripNotes(text));
    const lines = wrap(shown, g.text[2], g.text[3]);
    let over = 0;
    if (lines.length > g.max) {
      // how many words would have to go to fit
      const ws = shown.split(' ');
      for (let cut = 1; cut < ws.length; cut++) { if (wrap(ws.slice(0, ws.length - cut).join(' '), g.text[2], g.text[3]).length <= g.max) { over = cut; break; } }
    }
    return { lines, n: lines.length, max: g.max, over, blankFirst: lines[0] === '' };
  }

  // ------------------------------------------------------------ checks
  function sceneRoom(p) { const r = regionOf(p.meta.room); return r ? r.id : null; }
  function check(p) {
    const out = [], add = (line, level, msg, extra) => out.push({ line, level, msg, ...extra });
    const labels = {}; let room = sceneRoom(p), stack = [], straight = false, boxes = 0;
    p.els.forEach(e => { if (e.t === 'label') { if (labels[e.name] != null) add(e.line, 'error', `The label “${e.name}” is defined twice.`); labels[e.name] = e.line; } });
    const hero = (p.meta.hero || '').toLowerCase();
    let lastBox = null;
    p.els.forEach((e, i) => {
      if (e.t === 'heading') { const r = regionOf(e.text); if (r) room = r.id; }
      if (e.t === 'if') stack.push(e);
      if (e.t === 'elif' || e.t === 'else') { if (!stack.length) add(e.line, 'error', `[[${e.t}]] has no [[if]] above it.`); }
      if (e.t === 'end') { if (!stack.length) add(e.line, 'error', '[[end]] has no [[if]] to close.'); else stack.pop(); }
      if (e.t === 'label' && stack.length) add(e.line, 'error', 'A label can’t sit inside an [[if]]. Close it with [[end]] first.');
      if ((e.t === 'choice' && e.target) || e.t === 'goto') { const t = e.target; if (t !== 'end' && labels[t] == null) add(e.line, 'error', `There’s no label “${t}”. Add “== ${t}” where that branch starts.`); }
      if (e.t === 'note' && e.bad) add(e.line, 'error', e.bad);
      if (e.t === 'if' || e.t === 'elif') {
        if (e.cond.op === 'bad') add(e.line, 'error', `Can’t read “${e.src}”. Try names like redTin, celia, liria.cup = 4, joined by and, or, not.`);
        condNames(e.cond).forEach(c => {
          const r = resolveState(c.name);
          if (r.kind === 'hero') { if (hero && hero !== 'both' && hero !== r.hero) add(e.line, 'warn', `This is a ${sentence(hero)} scene, so “${c.name}” is ${hero === r.hero ? 'always' : 'never'} true here.`); return; }
          if (r.kind === 'new' && !r.inScenes) add(e.line, 'warn', `Nothing in the game or the scenes sets “${r.label}” yet, so this reads as off until something does.`, { state: r.key });
          else if (r.kind === 'game' && !r.sites.set.length && !r.inScenes) add(e.line, 'info', `The game reads ${r.key} but never sets it.`, { state: r.key });
        });
      }
      if (e.t === 'set') {
        const r = resolveState(e.name);
        if (r.kind === 'hero') add(e.line, 'error', 'The hero can’t be set from a scene.');
        else if (r.kind === 'game' && r.sites.set.length) add(e.line, 'info', `The game already sets ${r.key} (${r.sites.set.slice(0, 2).map(s => s.join(':')).join(', ')}). This scene sets it too.`, { state: r.key });
        else if (r.kind === 'new') add(e.line, 'info', `New state: ${r.key}. The handoff lists it for Astra.`, { state: r.key });
      }
      if (e.t === 'cue') {
        const w = resolveWho(e);
        if (w.kind === 'unknown') {
          const sug = whoSuggest(e.name);
          add(e.line, 'warn', `${e.name} isn’t in the cast or the game’s text.${sug.length ? ' Did you mean ' + sug.map(s => s.toUpperCase()).join(' or ') + '?' : ' Write @Name to keep exact casing for an object or place.'}`, { fix: sug[0] ? { line: e.line, text: sug[0].toUpperCase() } : null });
        }
        if (w.kind === 'god' && w.id === 'vesper') add(e.line, 'info', 'Project memory: the Vesper decision is deliberately deferred; the death and the bargain are not part of the current chapter.');
        if (w.ent && ['proposal', 'direction'].includes(w.ent.status) && w.kind === 'cast') add(e.line, 'info', `${w.name} isn’t cast yet (${api.statusLabel(w.ent.status).toLowerCase()}): ${w.ent.role || ''}`.trim());
        if (hero && hero !== 'both' && w.kind === 'cast' && HERO[w.id] && w.id !== hero) add(e.line, 'info', `${w.name} speaks in a ${sentence(hero)} scene. Fine if they’ve met; HERO is whoever is playing.`);
        if (e.ext && e.ext !== 'BARK' && !/^(V\.O\.|O\.S\.|CONT’D|CONT'D|O\.C\.)$/.test(e.ext)) add(e.line, 'info', `(${e.ext}) is kept as a direction.`);
      }
      if (e.t === 'line') {
        boxes++;
        if (/["']/.test(e.text)) straight = true;
        const w = resolveWho(e.cue);
        if (e.cue.ext === 'BARK') {
          const n = curl(stripNotes(e.text)).length;
          if (n > 30) add(e.line, 'warn', `Barks float over the speaker in pixel lettering, 12 px a letter. This one is ${n} letters (${n * 12 + 30} px wide).`);
        } else {
          const lay = layoutFor(room), f = fit(e.text, lay);
          if (f.blankFirst) add(e.line, 'warn', 'The first word is wider than the box, so the game leaves the first row empty.');
          if (f.n > f.max) add(e.line, 'warn', `Wraps to ${f.n} lines in the ${lay === 'town' ? 'town' : 'dialogue'} box, which shows ${f.max}. Cut ${plural(f.over, 'word')} or split it into two lines.`, { box: true });
          const st = IDX().speakers?.[w.name];
          const n = words(stripNotes(e.text));
          if (st && st.lines >= 3 && n > Math.max(st.max * 1.35, (st.words / st.lines) * 2.2)) add(e.line, 'info', `Longer than anything ${w.name} says in the game (${st.max} words at most, ${Math.round(st.words / st.lines)} on average). This is ${n}.`);
        }
        lastBox = e;
      }
      if (e.t === 'choice') {
        const len = curl(e.label).length;
        if (len > 36) add(e.line, 'warn', `Choice labels are drawn in pixel lettering on a 492 px button; ${len} letters won’t fit (36 at most).`);
        const prev = p.els.slice(0, i).reverse().find(x => !['blank', 'note', 'paren', 'bone'].includes(x.t));
        if (prev && prev.t !== 'choice' && prev.t !== 'line') add(e.line, 'info', 'There’s no line just above this menu, so the question box will be empty.');
        let n = 0; for (let j = i; j < p.els.length && ['choice', 'blank', 'note'].includes(p.els[j].t); j++) if (p.els[j].t === 'choice') n++;
        if (prev && prev.t !== 'choice' && n > 4) add(e.line, 'warn', `${n} options plus Leave run to the bottom of the screen. Four at most.`);
      }
    });
    stack.forEach(e => add(e.line, 'error', 'This [[if]] is never closed with [[end]].'));
    const targeted = new Set(p.els.filter(e => e.target).map(e => e.target));
    Object.entries(labels).forEach(([n, l]) => { if (!targeted.has(n)) add(l, 'info', `Nothing leads to “${n}” yet.`); });
    if (!p.meta.title) add(0, 'info', 'Start with a line “Title: …” so the scene has a name.');
    if (p.meta.room && !regionOf(p.meta.room)) add(p.metaLine.room ?? 0, 'warn', `“${p.meta.room}” isn’t a place on the chart. Try ${regionList().slice(0, 4).map(r => r.id).join(', ')}…`);
    if (p.meta.beat) {
      const b = B().beats.find(x => x.id === p.meta.beat || x.name.toLowerCase() === p.meta.beat.toLowerCase());
      if (!b) add(p.metaLine.beat ?? 0, 'warn', `There’s no beat “${p.meta.beat}” on the arc.`);
      else if (['direction', 'proposal'].includes(b.status)) add(p.metaLine.beat ?? 0, 'info', `Writing ahead of the build: “${b.name}” is a ${api.statusLabel(b.status).toLowerCase()}.`);
    }
    if (straight) add(-1, 'info', 'Straight quotes become ’ “ ” on export, the way the game writes them.');
    if (!boxes && p.els.some(e => e.t === 'cue')) add(-1, 'info', 'A cue needs a line under it, with no blank line between.');
    const rank = { error: 0, warn: 1, info: 2 };
    return out.sort((a, b) => (a.line - b.line) || rank[a.level] - rank[b.level]);
  }

  // ------------------------------------------------------------ running a scene
  // Turn the elements into statements: boxes, menus, ifs, sets, jumps.
  function statements(p) {
    const els = p.els;
    const labels = {}, order = [];
    let i = els.findIndex(e => e.t !== 'meta');
    if (i < 0) i = els.length;
    function block(stop) {
      const out = [];
      let pending = [];
      while (i < els.length) {
        const e = els[i];
        if (stop(e)) break;
        i++;
        if (e.t === 'line') {
          const w = resolveWho(e.cue);
          out.push({ k: e.cue.ext === 'BARK' ? 'bark' : 'box', who: w, text: e.text, line: e.line, notes: pending, cueLine: e.cue.line });
          pending = [];
        } else if (e.t === 'paren' || e.t === 'action' || e.t === 'note' || e.t === 'heading' || e.t === 'synopsis' || e.t === 'section') {
          if (e.t === 'heading') out.push({ k: 'heading', text: e.text, room: regionOf(e.text)?.id || null, line: e.line });
          else if (e.t !== 'section') pending.push((e.t === 'note' ? 'Note: ' : '') + (e.text || ''));
        } else if (e.t === 'choice') {
          const menu = { k: 'menu', options: [e], line: e.line, notes: pending }; pending = [];
          while (i < els.length && ['choice', 'blank', 'note'].includes(els[i].t)) { if (els[i].t === 'choice') menu.options.push(els[i]); i++; }
          const prev = out[out.length - 1];
          if (prev && prev.k === 'box') { out.pop(); menu.title = prev.who; menu.text = prev.text; menu.promptLine = prev.line; }
          out.push(menu);
        } else if (e.t === 'if') {
          const node = { k: 'if', branches: [], line: e.line };
          let cond = e.cond, src = e.src;
          for (;;) {
            const body = block(x => ['elif', 'else', 'end', 'label'].includes(x.t));
            node.branches.push({ cond, src, body });
            const x = els[i];
            if (!x || x.t === 'label') break;
            i++;
            if (x.t === 'end') break;
            if (x.t === 'elif') { cond = x.cond; src = x.src; continue; }
            if (x.t === 'else') { node.else = block(y => ['end', 'label'].includes(y.t)); if (els[i]?.t === 'end') i++; break; }
          }
          out.push(node);
        } else if (e.t === 'set') out.push({ k: 'set', name: e.name, value: e.value, unset: e.unset, line: e.line });
        else if (e.t === 'do') out.push({ k: 'do', kind: e.kind, arg: e.arg, line: e.line });
        else if (e.t === 'goto') { out.push({ k: 'goto', target: e.target, line: e.line }); }
      }
      return out;
    }
    const start = block(e => e.t === 'label');
    while (i < els.length) {
      const e = els[i++];
      if (e.t !== 'label') continue;
      labels[e.name] = block(x => x.t === 'label');
      order.push(e.name);
    }
    return { start, labels, order };
  }
  // Play it through against a state, picking the options chosen in the preview.
  function run(p, st) {
    const T = statements(p), frames = [], vals = { ...st.vals };
    let room = sceneRoom(p), steps = 0, ended = false;
    const s2 = { hero: st.hero, vals };
    function exec(list) {
      for (const s of list) {
        if (ended || steps++ > 400) { ended = true; return 'end'; }
        if (s.k === 'heading') { if (s.room) room = s.room; continue; }
        if (s.k === 'box') { frames.push({ kind: 'say', who: displayWho(s.who, s2), whoObj: s.who, text: curl(stripNotes(s.text)), raw: s.text, line: s.line, room }); continue; }
        if (s.k === 'bark') { frames.push({ kind: 'bark', who: displayWho(s.who, s2), text: curl(stripNotes(s.text)), line: s.line, room }); continue; }
        if (s.k === 'set') { const r = resolveState(s.name); if (r.kind !== 'hero') vals[r.key] = s.unset ? false : s.value; continue; }
        if (s.k === 'do') { if (['prize', 'banner', 'hint'].includes(s.kind)) frames.push({ kind: s.kind, text: s.arg, line: s.line, room }); continue; }
        if (s.k === 'if') {
          const b = s.branches.find(x => evalCond(x.cond, s2));
          const r = exec(b ? b.body : (s.else || []));
          if (r) return r;
          continue;
        }
        if (s.k === 'goto') return s.target === 'end' ? 'end' : jump(s.target);
        if (s.k === 'menu') {
          const opts = [...s.options.map(o => ({ label: curl(o.label), target: o.target, line: o.line })), { label: 'Leave', target: 'end', leave: true }];
          const sel = Math.min(D.pick[s.line] ?? 0, opts.length - 1);
          frames.push({ kind: 'choice', title: s.title ? displayWho(s.title, s2) : '', text: s.text ? curl(stripNotes(s.text)) : '', options: opts, sel, line: s.line, promptLine: s.promptLine, room });
          const o = opts[sel];
          if (o.target === 'end') return 'end';
          if (o.target) return jump(o.target);
          continue;
        }
      }
      return null;
    }
    function jump(name) { const L = T.labels[name]; if (!L) return 'end'; exec(L); return 'end'; }
    exec(T.start);
    frames.push({ kind: 'end', room });
    return frames;
  }

  // ------------------------------------------------------------ export to the game's own calls
  function compile(p, id) {
    const T = statements(p);
    let nextN = 0;
    const isDia = s => s.k === 'box' || (s.k === 'if' && s.branches.every(b => b.body.every(isDia)) && (s.else || []).every(isDia) && s.branches.some(b => b.body.length) );
    const boxJS = s => `[${s.who.js},${q(curl(stripNotes(s.text)))}]${s.notes?.length ? ' /* ' + s.notes.join(' / ').replace(/\*\//g, '* /') + ' */' : ''}`;
    function items(list, ind) {
      return list.map(s => {
        if (s.k === 'box') return boxJS(s);
        // dialogue-only conditions fold into the list, the way the game writes them
        const one = b => b.length === 1 && b[0].k === 'box';
        if (s.branches.length === 1 && s.else && one(s.branches[0].body) && one(s.else)) return `${condJS(s.branches[0].cond)}?${boxJS(s.branches[0].body[0])}:${boxJS(s.else[0])}`;
        let expr = s.else ? `[${items(s.else, ind)}]` : '[]';
        for (let j = s.branches.length - 1; j >= 0; j--) expr = `${condJS(s.branches[j].cond)}?[${items(s.branches[j].body, ind)}]:${expr}`;
        return `...(${expr})`;
      }).join(',\n' + ind + '     ');
    }
    function stmt(s) {
      if (s.k === 'set') { const r = resolveState(s.name); return `${r.js.replace(/\?\./g, '.')}=${s.unset ? 'false' : typeof s.value === 'string' ? q(s.value) : JSON.stringify(s.value)};`; }
      if (s.k === 'do') {
        if (s.kind === 'js') return s.arg + (/[;}]$/.test(s.arg) ? '' : ';');
        if (s.kind === 'prize') return `prize(${q(curl(s.arg))});`;
        if (s.kind === 'banner') return `banner(${q(curl(s.arg))});`;
        if (s.kind === 'hint') return `hint(${q(curl(s.arg))},4);`;
        if (s.kind === 'heal') return 'heal();';
        if (s.kind === 'sfx') return `SFX.play?.(${q(s.arg)}); // sound: ${s.arg}`;
        if (s.kind === 'music') return `// music: ${s.arg}`;
      }
      if (s.k === 'bark') return `// bark, ${s.who.name}: watchLine(d,<post>,${q(curl(stripNotes(s.text)))})`;
      if (s.k === 'heading') return `// ${s.text}`;
      return '';
    }
    const fn = n => 'L_' + n.replace(/[^\w$]/g, '_');
    function emit(list, k, ind) {
      let out = '';
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        if (isDia(s)) {
          let j = i; while (j < list.length && isDia(list[j])) j++;
          const rest = list.slice(j), cont = rest.length ? emit(rest, k, ind + '  ') : k;
          out += `${ind}say([${items(list.slice(i, j), ind)}]${cont.trim() ? `,()=>{\n${cont}${ind}}` : ''});\n`;
          return out;
        }
        if (s.k === 'goto') { out += ind + (s.target === 'end' ? 'return;' : `${fn(s.target)}();`) + '\n'; return out; }
        if (s.k === 'menu') {
          const rest = list.slice(i + 1), cont = rest.length ? emit(rest, k, ind + '  ') : k;
          const need = s.options.some(o => !o.target) && cont.trim();
          let nm = '';
          if (need) { nm = 'next' + (++nextN); out += `${ind}const ${nm}=()=>{\n${cont}${ind}};\n`; }
          const opts = s.options.map(o => `[${q(curl(o.label))},${o.target ? (o.target === 'end' ? '()=>{}' : fn(o.target)) : (need ? nm : '()=>{}')}]`);
          out += `${ind}askLiria(${s.title ? s.title.js : "''"},${q(s.text ? curl(stripNotes(s.text)) : '')},[\n${ind}  ${opts.join(',\n' + ind + '  ')}\n${ind}]);\n`;
          return out;
        }
        if (s.k === 'if') {
          const bodies = [...s.branches.map(b => b.body), s.else || []];
          if (bodies.every(b => !b.length)) continue;
          const rest = list.slice(i + 1);
          const async = bodies.some(b => b.some(x => ['box', 'menu', 'goto', 'if', 'bark'].includes(x.k)));
          if (!async) {
            s.branches.forEach((b, bi) => { out += `${bi ? ' else if' : ind + 'if'}(${condJS(b.cond)}){\n${emit(b.body, '', ind + '  ')}${ind}}`; });
            if (s.else?.length) out += ` else{\n${emit(s.else, '', ind + '  ')}${ind}}`;
            out += '\n';
            return out + emit(rest, k, ind);
          }
          const cont = rest.length ? emit(rest, k, ind + '  ') : k;
          let kk = '';
          if (cont.trim()) { const nm = 'next' + (++nextN); out += `${ind}const ${nm}=()=>{\n${cont}${ind}};\n`; kk = `${ind}  ${nm}();\n`; }
          const inner = (b) => (emit(b, kk.replace(/^\s*/, ind + '    '), ind + '  ') || kk);
          s.branches.forEach((b, bi) => { out += `${bi ? ' else if' : ind + 'if'}(${condJS(b.cond)}){\n${inner(b.body)}${ind}}`; });
          if (s.else || kk) out += ` else{\n${inner(s.else || [])}${ind}}`;
          return out + '\n';
        }
        const line = stmt(s);
        if (line) out += ind + line + '\n';
      }
      return out + k;
    }
    const name = 'scene_' + camel(p.meta.title || id);
    let js = `// ${p.meta.title || id} · from room/scenes/${id}.fountain\n// Written in the chart room against ${IDX().git?.short || 'the current game'}. Names and placement are Astra’s call.\nfunction ${name}(){\n`;
    T.order.forEach(n => { js += `  function ${fn(n)}(){\n${emit(T.labels[n], '', '    ')}  }\n`; });
    js += emit(T.start, '', '  ');
    js += '}\n';
    return js;
  }
  function transcript(p) {
    const T = statements(p), out = [];
    function walk(list, ind) {
      for (const s of list) {
        if (s.k === 'heading') out.push(`${ind}*${s.text}*`);
        if (s.k === 'box') out.push(`${ind}**${s.who.kind === 'hero' ? 'Hero' : s.who.name}:** ${curl(stripNotes(s.text))}${s.notes.length ? ' _(' + s.notes.join('; ') + ')_' : ''}`);
        if (s.k === 'bark') out.push(`${ind}**${s.who.name}** (bark): ${curl(stripNotes(s.text))}`);
        if (s.k === 'set') out.push(`${ind}_${s.unset ? 'Clears' : 'Sets'} ${resolveState(s.name).key}${s.unset ? '' : ' = ' + JSON.stringify(s.value)}._`);
        if (s.k === 'do') out.push(`${ind}_${s.kind}: ${s.arg}_`);
        if (s.k === 'goto') out.push(`${ind}→ ${s.target === 'end' ? 'the conversation ends' : s.target}`);
        if (s.k === 'menu') {
          out.push(`${ind}**${s.title ? (s.title.kind === 'hero' ? 'Hero' : s.title.name) : 'Choice'}:** ${s.text ? curl(stripNotes(s.text)) : ''}`);
          s.options.forEach(o => out.push(`${ind}- ${curl(o.label)}${o.target ? ' → ' + o.target : ''}`));
          out.push(`${ind}- Leave`);
        }
        if (s.k === 'if') {
          s.branches.forEach((b, i) => { out.push(`${ind}${i ? 'Otherwise, if' : 'If'} ${condText(b.cond)}:`); walk(b.body, ind + '    '); });
          if (s.else) { out.push(`${ind}Otherwise:`); walk(s.else, ind + '    '); }
        }
      }
    }
    walk(T.start, '');
    T.order.forEach(n => { out.push('', `**${n}**`, ''); walk(T.labels[n], ''); });
    return out.join('\n');
  }
  function handoff(p, id, checks) {
    const m = p.meta, r = regionOf(m.room), g = IDX().git || {};
    const reads = new Map(), sets = new Map();
    p.els.forEach(e => {
      if (e.t === 'if' || e.t === 'elif') condNames(e.cond).forEach(c => { const s = resolveState(c.name); if (s.kind !== 'hero') reads.set(s.key, s); });
      if (e.t === 'set') { const s = resolveState(e.name); sets.set(s.key, s); }
    });
    const site = s => s.sites ? [...(s.sites.set.length ? ['set in ' + s.sites.set.slice(0, 2).map(x => x.join(':')).join(', ')] : []), ...(s.sites.read.length ? ['read in ' + s.sites.read.slice(0, 2).map(x => x.join(':')).join(', ')] : [])].join('; ') : 'new';
    const lines = [
      `# ${m.title || id}`, '',
      [r ? `Room: ${r.name} (${r.id})` : m.room ? `Room: ${m.room}` : '', m.hero ? `Hero: ${m.hero}` : '', m.beat ? `Beat: ${m.beat}` : '', m.status ? `Status: ${m.status}` : '', m.writer ? `Writer: ${m.writer}` : ''].filter(Boolean).join(' · '), '',
      `Source: \`room/scenes/${id}.fountain\`. Written against ${g.short ? '`' + g.short + '` on ' + (g.branch || 'main') : 'the current game'}${g.subject ? ' (' + g.subject + ')' : ''}.`, '',
      '## How it plays', '', transcript(p), '',
      '## State it touches', '',
      ...(reads.size || sets.size ? [...[...reads.values()].map(s => `- Reads \`${s.key}\` (${site(s)})`), ...[...sets.values()].map(s => `- Sets \`${s.key}\` (${site(s)})`)] : ['- None.']), '',
      '## Checks', '',
      ...(checks.length ? checks.map(c => `- ${c.level === 'error' ? 'Problem' : c.level === 'warn' ? 'Warning' : 'Note'}${c.line >= 0 ? ' (line ' + (c.line + 1) + ')' : ''}: ${c.msg}`) : ['- Clean.']), '',
      '## Code', '', '```js', compile(p, id).trimEnd(), '```', '',
      'The code follows the game’s own calls: `say()` for boxes, `askLiria()` for menus (it adds Leave itself), `localHero()` for the player, ternaries and spread lists for conditional lines.', ''
    ];
    return lines.join('\n');
  }

  // ------------------------------------------------------------ the game's own text, as played
  function jsToCond(src, file) {
    const al = IDX().aliases?.[file] || {};
    let s = src.trim();
    const bare = x => { x = x.trim(); while (/^\(.*\)$/.test(x) && balanced(x.slice(1, -1))) x = x.slice(1, -1).trim(); return x; };
    const balanced = x => { let d = 0; for (const ch of x) { if (ch === '(') d++; else if (ch === ')' && --d < 0) return false; } return d === 0; };
    const one = x => {
      x = bare(x);
      let m;
      if (/^!\(.*\)$/.test(x) && balanced(x.slice(2, -1))) { const inner = one(x.slice(2, -1)); return inner && !/ and | or /.test(inner) ? (inner.startsWith('not ') ? inner.slice(4) : 'not ' + inner) : null; }
      if ((m = x.match(/^which\s*===?\s*'(celia|silvio)'$/))) return m[1];
      if ((m = x.match(/^which\s*!==?\s*'(celia|silvio)'$/))) return m[1] === 'celia' ? 'silvio' : 'celia';
      if (x === 'cel') return 'celia';
      if ((m = x.match(/^(!?)([\w$]+)(?:\??\.)([\w$]+)(?:\s*(===?|!==?|>=|<=|>|<)\s*('[^']*'|-?[\d.]+|true|false|null))?$/))) {
        let [, neg, base, field, op, v] = m;
        let name;
        if (base === 'flags') name = field;
        else if (al[base]) name = al[base] + '.' + field;
        else if (base === 'arc') name = field === 'liria' || field === 'fort' ? null : 'arc.' + field;
        if (!name) return null;
        if (op) { const o = op.startsWith('!') ? '!=' : op.startsWith('=') ? '=' : op; return `${neg ? 'not ' : ''}${name} ${o} ${v.replace(/^'|'$/g, '')}`; }
        return (neg ? 'not ' : '') + name;
      }
      if ((m = x.match(/^(!?)arc\??\.(liria|fort)\??\.([\w$]+)(?:\s*(===?|!==?|>=|<=|>|<)\s*('[^']*'|-?[\d.]+))?$/))) {
        const [, neg, b, f, op, v] = m; const name = b + '.' + f;
        if (op) return `${neg ? 'not ' : ''}${name} ${op.startsWith('!') ? '!=' : op.startsWith('=') ? '=' : op} ${v.replace(/^'|'$/g, '')}`;
        return (neg ? 'not ' : '') + name;
      }
      return null;
    };
    s = bare(s);
    const parts = balanced(s) ? s.split(/&&/) : [s];
    const conv = parts.map(one);
    if (parts.every(balanced) && conv.every(Boolean)) return conv.join(' and ');
    return 'js: ' + s;
  }
  const playedKey = r => r.id;
  function variantsText(v, file) { return v.when.map(([c, b]) => (b ? '' : 'not ') + c); }
  function playedScript(recs, title) {
    const out = [`Title: ${title}`, 'Status: as played', '', '/* Read from the game’s source. Start a scene from this to rework it; the original stays in the code. */', ''];
    for (const r of recs) {
      const ctx = [r.file + ':' + r.line, r.fn ? r.fn + '()' : '', r.near ? 'at “' + r.near + '”' : '', r.option ? 'after “' + r.option + '”' : '', ...(r.when || []).map(w => 'when ' + w)].filter(Boolean).join(' · ');
      out.push(`[[note: ${ctx}]]`);
      if (r.kind === 'choice') {
        const opts = r.options.filter(o => o !== 'Leave').map(o => '+ ' + o);
        const who = r.title?.[0]?.text || '';
        if (r.text.length <= 1) { out.push('', ...cueBlock(who, [r.text[0]?.text || '']), ...opts, ''); continue; }
        // the question changes with the state: one branch per version, each with its menu
        const tv = r.text;
        tv.forEach((t, i) => {
          const own = t.when.filter(([c, b]) => !tv.every(o => o.when.some(([oc, ob]) => oc === c && ob === b)));
          const cond = own.length ? jsToCond(own.map(([c, b]) => (b ? '' : '!') + (/^[\w$.?]+$/.test(c) ? c : '(' + c + ')')).join('&&'), r.file) : 'js: true';
          out.push(i === 0 ? '' : '', i === 0 ? `[[if ${cond}]]` : i === tv.length - 1 && own.length && own.every(([, b]) => !b) ? '[[else]]' : `[[elif ${cond}]]`, ...cueBlock(who, [t.text]).slice(1), ...opts);
        });
        out.push('[[end]]', '');
        continue;
      }
      if (r.kind === 'bark') { out.push('', `@Sentry ${r.who} (BARK)`, ...r.text.map(t => t.text), ''); continue; }
      if (r.kind === 'hint' || r.kind === 'prize' || r.kind === 'banner') { r.text.forEach(t => out.push(`[[${r.kind === 'banner' ? 'prize' : r.kind} ${t.text}]]`)); out.push(''); continue; }
      const term = ([c, b]) => (b ? '' : '!') + (/^[\w$.?]+$/.test(c) ? c : '(' + c + ')');
      const condOf = when => jsToCond(when.map(term).join('&&'), r.file);
      const key = when => JSON.stringify(when);
      let open = null; // the condition of the [[if]] block now open, for runs of plain boxes
      const close = () => { if (open) { out.push('[[end]]', ''); open = null; } };
      for (const it of r.items) {
        const vs = it.v;
        if (vs.length === 1) {
          const w = vs[0].when;
          if (!w.length) { close(); out.push(...cueBlock(vs[0].who, [vs[0].text])); continue; }
          if (open && key(open) === key(w)) { out.push(...cueBlock(vs[0].who, [vs[0].text])); continue; }
          // the other side of the same single condition becomes an else
          if (open && open.length === 1 && w.length === 1 && open[0][0] === w[0][0] && open[0][1] !== w[0][1] && !open.elsed) {
            out.push('[[else]]'); open = Object.assign([...w], { elsed: true }); out.push(...cueBlock(vs[0].who, [vs[0].text]).slice(1)); continue;
          }
          close();
          out.push('', `[[if ${condOf(w)}]]`, ...cueBlock(vs[0].who, [vs[0].text]).slice(1));
          open = w;
          continue;
        }
        close();
        // one box, several versions: an if / elif / else ladder on what differs
        const shared = vs[0].when.filter(([c, b]) => vs.every(o => o.when.some(([oc, ob]) => oc === c && ob === b)));
        if (shared.length) out.push('', `[[if ${condOf(shared)}]]`);
        vs.forEach((v, i) => {
          const own = v.when.filter(([c, b]) => !shared.some(([sc, sb]) => sc === c && sb === b));
          if (i === 0) out.push('', `[[if ${own.length ? condOf(own) : 'js: true'}]]`);
          else if (i === vs.length - 1 && own.length === 1 && !own[0][1]) out.push('[[else]]');
          else out.push(`[[elif ${own.length ? condOf(own) : 'js: true'}]]`);
          out.push(...cueBlock(v.who, [v.text]).slice(1));
        });
        out.push('[[end]]', '');
        if (shared.length) out.push('[[end]]', '');
      }
      close();
      out.push('');
    }
    return out.join('\n').replace(/\n{3,}/g, '\n\n');
  }
  function cueBlock(who, texts, lastWho) {
    const w = String(who || '');
    const cue = w === '(hero)' ? 'HERO' : /^[A-Z0-9 .’'&-]+$/.test(w.toUpperCase()) && B().cast.concat(B().gods).some(c => c.name === w) ? w.toUpperCase() : '@' + w;
    return ['', cue, ...texts];
  }
  function playedGroups() {
    const I = IDX(), groups = new Map();
    const add = (key, label, rec) => { if (!groups.has(key)) groups.set(key, { key, label, recs: [] }); groups.get(key).recs.push(rec); };
    const recs = [...I.say.map(r => ({ ...r, kind: 'say' })), ...I.choices.map(r => ({ ...r, kind: 'choice' })), ...I.barks.map(r => ({ ...r, kind: 'bark' }))]
      .sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
    if (D.by === 'place') {
      recs.forEach(r => { const reg = regionList().find(x => x.id === r.room); add(r.room || 'unplaced', reg ? reg.name : r.room === 'arcade' ? 'The Long Arcade' : r.room === 'miramar' ? 'Hotel Miramar' : 'Not on the chart yet', r); });
    } else if (D.by === 'speaker') {
      recs.forEach(r => {
        const ws = new Set();
        (r.items || []).forEach(it => it.v.forEach(v => ws.add(v.who)));
        if (r.kind === 'choice') (r.title || []).forEach(t => ws.add(t.text));
        if (r.kind === 'bark') ws.add('The Salt Watch');
        ws.forEach(w => add('who:' + w, w === '(hero)' ? 'The hero' : w, r));
      });
    } else {
      I.hints.forEach(h => add('hints', 'Hints', { ...h, kind: 'hint' }));
      I.prizes.forEach(h => add('prizes', 'Prizes and banners', { ...h, kind: h.kind === 'banner' ? 'banner' : 'prize' }));
    }
    return [...groups.values()].sort((a, b) => b.recs.length - a.recs.length);
  }

  // ------------------------------------------------------------ drawing the box, the game's way
  let FONT = null, images = {};
  function art(room) {
    const r = regionList().find(x => x.id === room);
    const name = r?.art || (room === 'arcade' ? 'viaduct' : room === 'miramar' ? 'hotel' : 'liria');
    if (!images[name]) { const im = new Image(); im.onload = () => drawPreview(); im.src = 'art/' + name + '.webp'; images[name] = im; }
    return images[name];
  }
  function pix(g, s, x, y, k = 3, col = COL.cream, align = 'center', shadow = true) {
    s = String(s).toUpperCase().replaceAll('’', "'");
    const w = (s.length * 6 - 1) * k;
    x = Math.round(x - (align === 'center' ? w / 2 : align === 'right' ? w : 0)); y = Math.round(y);
    if (shadow) pix(g, s, x + Math.max(1, k * .45), y + Math.max(1, k * .75), k, '#070822', 'left', false);
    g.fillStyle = col;
    if (!FONT) { g.save(); g.font = `${k * 10}px "HWM Tile"`; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillText(s, x, y + 7 * k); g.restore(); return; }
    for (const ch of s) {
      const f = FONT[ch];
      if (f) for (let j = 0; j < 7; j++) { const bits = parseInt(f.slice(j * 2, j * 2 + 2), 16); for (let n = 0; n < 5; n++) if (bits & (16 >> n)) g.fillRect(x + n * k, y + j * k, k, k); }
      x += 6 * k;
    }
  }
  function box(g, x, y, w, h, fill = '#060c23f5', stroke = '#c49859') {
    g.fillStyle = '#060616ed'; g.fillRect(x - 4, y - 4, w + 8, h + 8);
    g.fillStyle = stroke; g.fillRect(x, y, w, h);
    g.fillStyle = fill; g.fillRect(x + 2, y + 2, w - 4, h - 4);
    for (const u of [x, x + w - 5]) for (const v of [y, y + h - 5]) { g.fillStyle = '#ffdf92'; g.fillRect(u, v, 5, 5); }
  }
  function write(g, s, x, y, size = 24, col = COL.cream, align = 'center', width = 890) {
    g.save(); g.textAlign = align; g.textBaseline = 'middle'; g.font = `bold ${size}px ${SERIF}`;
    g.fillStyle = '#00051b'; g.fillText(s, x + 1, y + 2, width); g.fillStyle = col; g.fillText(s, x, y, width); g.restore();
  }
  function prose(g, s, x, y, width, size, maxLines) {
    const lines = wrap(s, width, size);
    lines.forEach((ln, i) => write(g, ln, x, y + i * size * 1.28, size, i >= maxLines ? COL.red : COL.cream, 'left', width));
    return lines.length;
  }
  function btn(g, s, x, y, w, h, active, k = 2) {
    const left = x - w / 2;
    box(g, left, y, w, h, active ? '#222750' : '#0a1029', active ? COL.gold : '#665375');
    pix(g, s, x, y + h / 2 - k * 3.5, k, active ? COL.cream : COL.dim);
    if (active) { pix(g, '>', left + 14, y + h / 2 - 7, 2, COL.gold); pix(g, '<', x + w / 2 - 14, y + h / 2 - 7, 2, COL.gold); }
  }
  function frames() { return D.parsed ? run(D.parsed, D.pstate) : [{ kind: 'end' }]; }
  function drawPreview() {
    const cv = $('#dCanvas'); if (!cv) return;
    const g = cv.getContext('2d'), F = frames();
    D.step = Math.max(0, Math.min(D.step, F.length - 1));
    const f = F[D.step], room = f.room || (D.parsed && sceneRoom(D.parsed)) || 'liria';
    const im = art(room);
    g.fillStyle = COL.ink; g.fillRect(0, 0, 960, 720);
    if (im.complete && im.naturalWidth) {
      const s = Math.max(960 / im.naturalWidth, 720 / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
      g.imageSmoothingEnabled = false; g.drawImage(im, (960 - w) / 2, (720 - h) / 2, w, h);
    }
    let over = false;
    if (f.kind === 'say') {
      const lay = layoutFor(f.room), G = GEOM[lay];
      box(g, ...G.box, G.fill, G.stroke);
      pix(g, f.who, G.name[0], G.name[1], 3, COL.gold, 'left');
      const n = prose(g, f.text, G.text[0], G.text[1], G.text[2], G.text[3], G.max);
      over = n > G.max;
      pix(g, 'E >', G.prompt[0], G.prompt[1], 2, COL.cold, 'right');
      if (over) { g.strokeStyle = COL.red; g.lineWidth = 3; g.setLineDash([10, 8]); g.strokeRect(G.box[0] - 8, G.box[1] - 8, G.box[2] + 16, G.box[3] + 16); g.setLineDash([]); }
    } else if (f.kind === 'choice') {
      const G = GEOM.choice;
      box(g, ...G.box, G.fill, G.stroke);
      pix(g, f.title, G.name[0], G.name[1], 3, COL.gold, 'left');
      prose(g, f.text, G.text[0], G.text[1], G.text[2], G.text[3], 3);
      f.options.forEach((o, i) => btn(g, o.label, G.btn[0], G.btn[1] + i * G.btn[2], G.btn[3], G.btn[4], i === f.sel, 2));
    } else if (f.kind === 'bark') {
      const w = f.text.length * 12 + 30, x = 480, y = 411;
      box(g, x - w / 2, y, w, 31, '#05112cf2', '#efc583'); pix(g, f.text, x, y + 8, 2, COL.cream);
      g.fillStyle = COL.gold; g.beginPath(); g.moveTo(x - 6, y + 30); g.lineTo(x + 6, y + 30); g.lineTo(x, y + 39); g.fill();
    } else if (f.kind === 'prize' || f.kind === 'banner') {
      write(g, curl(f.text), 480, 92, 30, COL.gold, 'center', 880);
    } else if (f.kind === 'hint') {
      write(g, curl(f.text), 480, 686, 22, COL.cold, 'center', 880);
    } else {
      g.fillStyle = 'rgba(1,3,19,.62)'; g.fillRect(0, 0, 960, 720);
      pix(g, F.length > 1 ? 'The conversation ends' : 'Nothing to play yet', 480, 330, 3, COL.dim);
      if (F.length <= 1) pix(g, 'Write a cue and a line', 480, 380, 2, COL.dim);
    }
    const info = $('#dStep');
    if (info) {
      info.innerHTML = `<button class="chip" data-desk="prev" aria-label="Previous box">◀</button><span class="px">${D.step + 1} / ${F.length}</span><button class="chip" data-desk="next" aria-label="Next box">▶</button>`
        + (f.line != null ? `<button class="chip" data-desk="goto" data-line="${f.line}">line ${f.line + 1}</button>` : '')
        + (over ? '<span class="warn">over the box</span>' : '')
        + (f.kind === 'choice' ? `<span class="opts">${f.options.map((o, i) => `<button class="chip${i === f.sel ? ' on' : ''}" data-desk="pick" data-line="${f.line}" data-i="${i}">${esc(o.label)}</button>`).join('')}</span>` : '');
    }
  }

  // ------------------------------------------------------------ the page
  function shell() {
    const v = $('#v-script');
    v.innerHTML = `
      <div class="vhead"><div><h1 class="px px40">The script desk</h1>
        <p>Write scenes the way the game says them. Each line under a cue is one box, measured against the game’s own dialogue box and drawn in its own lettering. Speakers, conditions and flags are checked against what the game’s code actually holds.</p></div>
        <div class="seg d-boxseg" role="group" aria-label="Which box to measure against" id="dBoxSeg">${['auto', 'standard', 'town'].map(b => `<button data-desk="box" data-box="${b}" aria-pressed="${D.box === b}">${b === 'auto' ? 'Box by room' : b === 'standard' ? 'Dialogue box' : 'Town box'}</button>`).join('')}</div></div>
      <div class="desk">
        <aside class="d-rail">
          <div class="row"><button class="btn" data-desk="new">New scene</button><input id="dFind" placeholder="Filter" aria-label="Filter scenes and the game’s text" value="${esc(D.filter)}"></div>
          <h2 class="px">Scenes <small id="dCount"></small></h2>
          <ul id="dScenes" class="d-list"></ul>
          <h2 class="px">As played</h2>
          <div class="seg" role="group" aria-label="Group the game’s text">${[['place', 'Place'], ['speaker', 'Speaker'], ['help', 'Hints']].map(([k, l]) => `<button data-desk="by" data-by="${k}" aria-pressed="${D.by === k}">${l}</button>`).join('')}</div>
          <ul id="dPlayed" class="d-list"></ul>
          <h2 class="px">The game, read live</h2>
          <div id="dAware" class="d-aware"></div>
        </aside>
        <section class="d-main">
          <div class="d-bar" id="dBar"></div>
          <div class="d-tools" id="dTools">${FORMAT.slice(1, 12).map((f, i) => `<button class="chip" data-desk="ins" data-i="${i + 1}" title="${esc(f[1])}">${esc(f[0].length > 22 ? f[0].split(' …')[0].split(' ->')[0] : f[0])}</button>`).join('')}<button class="chip" data-desk="ref" aria-expanded="false">How to write here</button></div>
          <div class="d-ref box" id="dRef" hidden>${FORMAT.map(f => `<div><code>${esc(f[0])}</code><span>${esc(f[1])}</span></div>`).join('')}</div>
          <div class="d-ed" id="dEd"><pre id="dHL" aria-hidden="true"></pre><textarea id="dText" spellcheck="true" aria-label="Scene text" autocomplete="off" autocapitalize="sentences"></textarea><div class="d-ac" id="dAC" role="listbox" hidden></div></div>
          <div class="d-banner" id="dBanner" hidden></div>
          <h2 class="px">Checks <small id="dCheckCount"></small></h2>
          <ul class="d-checks" id="dChecks"></ul>
        </section>
        <aside class="d-side">
          <div class="d-prev"><canvas id="dCanvas" width="960" height="720" tabindex="0" aria-label="Preview of the current box in the game’s own dialogue box"></canvas>
            <div class="d-step" id="dStep"></div>
            <div class="d-state" id="dState"></div></div>
          <div id="dVoice" class="d-voice"></div>
          <div id="dAsk" class="d-ask"></div>
        </aside>
      </div>`;
    D.built = true;
    const ta = $('#dText');
    ta.addEventListener('input', onInput);
    ta.addEventListener('scroll', () => { $('#dHL').scrollTop = ta.scrollTop; $('#dHL').scrollLeft = ta.scrollLeft; hideAC(); });
    ta.addEventListener('keydown', onKey);
    ta.addEventListener('keyup', ev => { if (!['ArrowDown', 'ArrowUp', 'Enter', 'Tab', 'Escape'].includes(ev.key) || !D.ac) caretMoved(); });
    ta.addEventListener('click', caretMoved);
    ta.addEventListener('blur', () => setTimeout(hideAC, 150));
    $('#dCanvas').addEventListener('keydown', ev => {
      if (ev.key === 'ArrowRight' || ev.key === ' ') { D.step++; drawPreview(); ev.preventDefault(); }
      if (ev.key === 'ArrowLeft') { D.step--; drawPreview(); ev.preventDefault(); }
      const F = frames(), f = F[D.step];
      if (f?.kind === 'choice' && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) { D.pick[f.line] = (f.sel + (ev.key === 'ArrowDown' ? 1 : -1) + f.options.length) % f.options.length; drawPreview(); ev.preventDefault(); }
      if (f?.kind === 'choice' && ev.key === 'Enter') { D.step++; drawPreview(); ev.preventDefault(); }
    });
    $('#dCanvas').addEventListener('click', ev => {
      const F = frames(), f = F[D.step], r = ev.target.getBoundingClientRect();
      const x = (ev.clientX - r.left) * 960 / r.width, y = (ev.clientY - r.top) * 720 / r.height;
      if (f?.kind === 'choice') {
        const G = GEOM.choice.btn;
        const i = f.options.findIndex((o, j) => Math.abs(x - G[0]) < G[3] / 2 && y >= G[1] + j * G[2] && y <= G[1] + j * G[2] + G[4]);
        if (i >= 0) { D.pick[f.line] = i; D.step++; drawPreview(); return; }
      }
      D.step++; drawPreview();
    });
    $('#dFind').addEventListener('input', ev => { D.filter = ev.target.value; drawLists(); });
  }

  function current() { return D.scenes.find(s => s.id === D.cur) || null; }
  function setText(t, keepCaret) {
    const ta = $('#dText');
    const pos = ta.selectionStart;
    D.text = t; ta.value = t;
    if (keepCaret) ta.selectionStart = ta.selectionEnd = Math.min(pos, t.length);
    analyse();
  }
  function analyse() {
    D.parsed = parse(D.text);
    D.checks = check(D.parsed);
    highlight();
    drawChecks(); drawBar(); drawStateControls(); drawPreview(); drawVoice();
  }
  const HL = { meta: 'h-meta', heading: 'h-head', section: 'h-sec', synopsis: 'h-syn', cue: 'h-cue', paren: 'h-paren', line: 'h-line', action: 'h-act', choice: 'h-choice', goto: 'h-choice', label: 'h-label', if: 'h-dir', elif: 'h-dir', else: 'h-dir', end: 'h-dir', set: 'h-dir', do: 'h-dir', note: 'h-note', bone: 'h-note', break: 'h-note' };
  function highlight() {
    const p = D.parsed, cls = new Array(p.lines.length).fill('');
    p.els.forEach(e => { if (e.line >= 0) cls[e.line] = HL[e.t] || ''; });
    const lvl = {};
    D.checks.forEach(c => { if (c.line >= 0 && (!lvl[c.line] || c.level === 'error')) lvl[c.line] = c.level; });
    $('#dHL').innerHTML = p.lines.map((ln, i) => {
      let h = esc(ln) || ' ';
      if (cls[i] === 'h-line' || cls[i] === 'h-act') h = h.replace(/\[\[[\s\S]*?\]\]/g, m => `<span class="h-note">${m}</span>`);
      return `<span class="${cls[i]}${lvl[i] === 'error' ? ' e-err' : lvl[i] === 'warn' ? ' e-warn' : ''}">${h}</span>`;
    }).join('\n') + '\n';
  }
  function drawChecks() {
    const c = D.checks, ul = $('#dChecks');
    const n = { error: 0, warn: 0, info: 0 }; c.forEach(x => n[x.level]++);
    $('#dCheckCount').textContent = c.length ? [n.error && plural(n.error, 'problem'), n.warn && plural(n.warn, 'warning'), n.info && plural(n.info, 'note')].filter(Boolean).join(' · ') : 'clean';
    ul.innerHTML = c.length ? c.map(x => `<li class="ck-${x.level}"><button data-desk="goto" data-line="${x.line}"${x.line < 0 ? ' disabled' : ''}>${x.line >= 0 ? `<b class="px">${x.line + 1}</b>` : '<b class="px">·</b>'}<span>${esc(x.msg)}</span></button>${x.fix ? `<button class="chip" data-desk="fix" data-line="${x.fix.line}" data-text="${esc(x.fix.text)}">Use ${esc(x.fix.text)}</button>` : ''}</li>`).join('')
      : '<li class="ck-ok"><span>Nothing to flag. Every speaker, condition and box checks out against the game.</span></li>';
  }
  function drawBar() {
    const s = current(), m = D.parsed?.meta || {};
    const bar = $('#dBar');
    if (D.mode === 'played') {
      bar.innerHTML = `<div class="t"><b>${esc(m.title || 'The game’s text')}</b><span class="muted">Read-only, from the game’s source</span></div><div class="row"><button class="btn" data-desk="adopt">Start a scene from this</button><button class="btn ghost" data-desk="close-played">Back to my scene</button></div>`;
      return;
    }
    if (!s) { bar.innerHTML = `<div class="t"><b>No scene open</b><span class="muted">Start one, or open the game’s own text on the left.</span></div>`; return; }
    const errs = D.checks.filter(c => c.level === 'error').length;
    const st = D.saving ? 'Saving…' : D.err ? D.err : D.dirty ? 'Unsaved' : D.savedAt ? 'Saved ' + ago(D.savedAt) : '';
    bar.innerHTML = `<div class="t"><b>${esc(m.title || s.id)}</b><span class="muted">${esc([regionOf(m.room)?.name, m.hero && m.hero !== 'both' ? sentence(m.hero) : '', m.status].filter(Boolean).join(' · '))}</span><span class="d-save${D.err ? ' bad' : ''}" aria-live="polite">${esc(st)}</span></div>
      <div class="row"><button class="btn" data-desk="handoff"${errs ? ' title="There are problems to fix first, but you can still hand it off."' : ''}>Hand off to Astra</button><button class="btn ghost" data-desk="copyjs">Copy the code</button><button class="btn ghost" data-desk="download">Download .fountain</button><button class="btn ghost" data-desk="del">Delete</button></div>`;
  }
  function drawLists() {
    const f = D.filter.toLowerCase();
    const list = D.scenes.filter(s => !f || (s.text || '').toLowerCase().includes(f)).sort((a, b) => (b.at || 0) - (a.at || 0));
    $('#dCount').textContent = D.scenes.length || '';
    $('#dScenes').innerHTML = list.length ? list.map(s => { const m = parse(s.text || '').meta; return `<li><button data-desk="open" data-id="${esc(s.id)}" class="${s.id === D.cur && D.mode === 'edit' ? 'on' : ''}"><b>${esc(m.title || s.id)}</b><small>${esc([regionOf(m.room)?.short || m.room, m.status, m.writer || s.who, ago(s.at)].filter(Boolean).join(' · '))}</small></button></li>`; }).join('')
      : `<li class="muted">${D.db ? (f ? 'No scene mentions that.' : 'No scenes yet. Start one, or rework a scene from the game’s text below.') : 'Scenes are saved with the shared table, which isn’t reachable in this view.'}</li>`;
    const gs = playedGroups();
    $('#dPlayed').innerHTML = D.idx ? gs.filter(g => !f || g.label.toLowerCase().includes(f) || g.recs.some(r => JSON.stringify(r.items || r.text || '').toLowerCase().includes(f))).map(g => `<li><button data-desk="played" data-key="${esc(g.key)}" class="${D.played === g.key && D.mode === 'played' ? 'on' : ''}"><b>${esc(g.label)}</b><small>${plural(g.recs.length, D.by === 'help' ? 'call' : 'exchange')}</small></button></li>`).join('')
      : `<li class="muted">${esc(D.idxErr || 'Reading the game…')}</li>`;
    drawAware();
  }
  function drawAware() {
    const I = D.idx, el = $('#dAware'); if (!el) return;
    if (!I) { el.innerHTML = `<p class="muted">${esc(D.idxErr || 'Reading the game…')}</p>`; return; }
    const g = I.git || {}, c = I.counts || {}, L = api.local;
    const castNames = new Set([...B().cast.map(x => x.name.toLowerCase()), ...B().gods.map(x => x.name.toLowerCase())]);
    const objectish = s => /^(the|a|an|his|her|their|our|my) /i.test(s) || /[+{]/.test(s) || s === '(hero)';
    const sp = I.speakers || {};
    const newPeople = Object.keys(sp).filter(s => !castNames.has(s.toLowerCase()) && !objectish(s) && sp[s].lines >= 2);
    const things = Object.keys(sp).filter(s => !castNames.has(s.toLowerCase()) && s !== '(hero)' && !newPeople.includes(s)).length;
    const silent = B().cast.filter(x => x.status === 'built' && !Object.keys(I.speakers || {}).some(s => s.toLowerCase() === x.name.toLowerCase()) && !['watch', 'captain', 'addressee'].includes(x.id));
    const chartRooms = new Set(regionList().map(r => r.id));
    const newRooms = (I.rooms || []).filter(r => !chartRooms.has(r.id));
    const live = L ? (L.status?.source ? `Reading <b>${esc(L.status.source.name)}</b>${L.status.source.branch ? ' on ' + esc(L.status.source.branch) : ''}. It reads the game again whenever a file in game/ changes.` : 'Reading the game from this checkout.') : 'A snapshot taken when this page was made. The copy in the repo reads the game live.';
    el.innerHTML = `<p>${live}</p>
      <p class="muted">${g.short ? `<code>${esc(g.short)}</code> ${esc(g.subject || '')}` : ''}${I.scanned ? ` · read ${esc(ago(Date.parse(I.scanned)))}` : ''}</p>
      ${L?.status?.sources?.length > 1 ? `<label class="muted" for="dSource">Checkout</label> <select id="dSource">${L.status.sources.map(s => `<option value="${esc(s.path)}"${s.path === L.status.source.path ? ' selected' : ''}>${esc(s.name)}${s.branch ? ' · ' + esc(s.branch) : ''}${s.newest ? ' · ' + esc(ago(s.newest * 1000)) : ''}</option>`).join('')}</select>` : ''}
      <p>${plural(c.boxes || 0, 'box', 'boxes')} in ${plural(c.say || 0, 'say() call')}, ${plural(c.choices || 0, 'menu')}, ${plural(c.barks || 0, 'bark')}, ${plural(c.hints || 0, 'hint')}, ${plural(Object.keys(I.state || {}).filter(k => k.startsWith('flags.')).length, 'flag')}.</p>
      ${newPeople.length ? `<p><span class="warn">The game has voices the chart doesn’t:</span> ${newPeople.map(n => `<span class="chip">${esc(n)}</span>`).join(' ')}</p>` : `<p class="muted">Every voice in the code is on the chart${things ? `, plus ${plural(things, 'object or place', 'objects and places')} that speak in the boxes` : ''}.</p>`}
      ${silent.length ? `<p class="muted">On the chart as built, with no lines in the code: ${silent.map(x => esc(x.name)).join(', ')}.</p>` : ''}
      ${newRooms.length ? `<p><span class="warn">Rooms in the code that aren’t on the chart:</span> ${newRooms.map(r => esc(r.name)).join(', ')}</p>` : ''}
      ${I.unplaced?.length ? `<p><span class="warn">Files with text the chart can’t place yet:</span> ${I.unplaced.map(esc).join(', ')}</p>` : ''}
      ${I.problems?.length ? `<p class="warn">${plural(I.problems.length, 'call')} the reader couldn’t follow.</p>` : ''}
      ${I.git?.dirty?.length ? `<p class="muted">Includes uncommitted changes to ${I.git.dirty.map(esc).join(', ')}.</p>` : ''}
      ${L?.status?.uncommitted?.length ? `<p class="muted">${plural(L.status.uncommitted.length, 'file')} in room/ not committed yet.</p>` : ''}
      <p class="muted">The preview draws boxes with the game’s own glyph table${FONT ? ' (read from 05-paint.js)' : ''} and the geometry of ${GEOM.standard.src} and ${GEOM.town.src}.</p>`;
  }
  function drawStateControls() {
    const el = $('#dState'); if (!el || !D.parsed) return;
    const names = new Map();
    D.parsed.els.forEach(e => { if (e.t === 'if' || e.t === 'elif') condNames(e.cond).forEach(c => { const r = resolveState(c.name); if (r.kind !== 'hero') { const cur = names.get(r.key) || { r, values: new Set() }; if (c.op === 'cmp' && c.value != null) cur.values.add(c.value); names.set(r.key, cur); } }); });
    const st = D.pstate;
    el.innerHTML = `<div class="seg" role="group" aria-label="Playing as">${['celia', 'silvio'].map(h => `<button data-desk="hero" data-hero="${h}" aria-pressed="${st.hero === h}">${HERO[h]}</button>`).join('')}</div>`
      + [...names.values()].map(({ r, values }) => {
        const v = st.vals[r.key];
        if (values.size && [...values].some(x => typeof x !== 'boolean')) {
          const opts = [...new Set([false, ...values])];
          return `<label class="chip">${esc(r.label)} <select data-desk-state="${esc(r.key)}">${opts.map(o => `<option value="${esc(JSON.stringify(o))}"${JSON.stringify(v ?? false) === JSON.stringify(o) ? ' selected' : ''}>${o === false ? 'unset' : esc(o)}</option>`).join('')}</select></label>`;
        }
        return `<button class="chip${v ? ' on' : ''}" data-desk="flag" data-key="${esc(r.key)}" aria-pressed="${!!v}" title="${esc(r.kind === 'game' ? 'In the game' : 'New state')}">${esc(r.label)}</button>`;
      }).join('');
  }
  function cueAt(line) {
    if (!D.parsed) return null;
    let cue = null;
    for (const e of D.parsed.els) { if (e.line > line) break; if (e.t === 'cue') cue = e; if (e.t === 'blank' && cue && e.line < line) cue = cue; }
    return cue;
  }
  function caretLine() { const ta = $('#dText'); return ta ? ta.value.slice(0, ta.selectionStart).split('\n').length - 1 : 0; }
  function caretMoved() {
    if (!D.parsed) return;
    const line = caretLine();
    const F = frames();
    let best = -1;
    F.forEach((f, i) => { if (f.line != null && (f.line === line || f.promptLine === line)) best = i; });
    if (best < 0) F.forEach((f, i) => { if (f.line != null && f.line <= line) best = i; });
    if (best >= 0 && best !== D.step) { D.step = best; drawPreview(); }
    drawVoice();
    autocomplete();
  }
  function drawVoice() {
    const el = $('#dVoice'); if (!el) return;
    const cue = cueAt(caretLine());
    if (!cue) { el.innerHTML = `<h2 class="px">Voice</h2><p class="muted">Put the cursor under a cue to see how that person talks in the game.</p>`; return; }
    const w = resolveWho(cue), I = IDX();
    const st = I.speakers?.[w.kind === 'hero' ? '(hero)' : w.name];
    const theirs = [];
    I.say.forEach(r => r.items.forEach(it => it.v.forEach(v => { if (v.who === (w.kind === 'hero' ? '(hero)' : w.name) && theirs.length < 40) theirs.push({ text: v.text, at: r.file + ':' + r.line, room: r.room, when: v.when }); })));
    const room = D.parsed && sceneRoom(D.parsed);
    theirs.sort((a, b) => (b.room === room) - (a.room === room));
    const inScene = D.parsed.els.filter(e => e.t === 'line' && e.cue && resolveWho(e.cue).name === w.name).length;
    const e = w.ent;
    const TIES = { kin: 'kin', care: 'care', work: 'work', debt: 'debt', contract: 'a contract', letters: 'letters' };
    const rel = e ? B().relations.filter(r => r[0] === e.id || r[1] === e.id).slice(0, 7).map(r => `${esc(api.nameOf(api.personKey(r[0] === e.id ? r[1] : r[0])))} <span class="muted">(${esc(TIES[r[2]] || r[2])})</span>`).join(', ') : '';
    el.innerHTML = `<h2 class="px">${esc(w.kind === 'hero' ? 'The hero' : w.name)}</h2>
      ${e ? `<p class="muted">${esc(e.role || e.param || '')}</p>` : w.kind === 'unknown' ? '<p class="warn">Not in the cast or the game.</p>' : w.kind === 'game' || w.kind === 'object' ? '<p class="muted">An object or place that speaks in the game’s boxes.</p>' : ''}
      ${e?.voice ? `<p><b>Voice.</b> ${esc(e.voice)}</p>` : ''}${e?.wants ? `<p><b>Wants.</b> ${esc(e.wants)}</p>` : ''}${e?.knows ? `<p><b>Knows.</b> ${esc(e.knows)}</p>` : ''}
      ${rel ? `<p><b>Ties.</b> ${rel}</p>` : ''}
      <p class="muted">${st ? `${plural(st.lines, 'line')} in the game, ${Math.round(st.words / st.lines)} words on average, ${st.max} at most.` : 'No lines in the game yet.'}${inScene ? ` ${plural(inScene, 'line')} in this scene.` : ''}</p>
      ${theirs.slice(0, 4).map(t => `<blockquote>${esc(t.text)}<cite>${esc(t.at)}${t.when.length ? ' · when ' + esc(t.when.map(([c, b]) => (b ? '' : 'not ') + c).join(', ')) : ''}</cite></blockquote>`).join('')}`;
  }
  function drawAsk() {
    const el = $('#dAsk'); if (!el) return;
    const sample = api.getSample();
    if (!sample) { el.innerHTML = api.local ? `<h2 class="px">Ask</h2><p class="muted">${esc(api.local.status?.askNote || 'No model is reachable from this computer.')}</p>` : ''; return; }
    el.innerHTML = `<h2 class="px">Ask ${esc(api.local?.status?.ask?.[0]?.label || 'Claude')}</h2>
      <div class="row">${[['player', 'Read it as a player'], ['voice', 'Tune it to their voices'], ['cut', 'Fit every box'], ['cost', 'What does it cost them?'], ['alts', 'Three takes on this line']].map(([k, l]) => `<button class="chip" data-desk="ask" data-ask="${k}">${l}</button>`).join('')}</div>
      <div class="row"><input id="dAskText" placeholder="Or ask about this scene" aria-label="Ask about this scene"><button class="btn" data-desk="ask" data-ask="free">Ask</button></div>
      <div class="ans" id="dAns" aria-live="polite" hidden></div>
      <div class="row"><button class="btn ghost" id="dAskStop" data-desk="askstop" hidden>Stop</button><button class="btn ghost" id="dAskKeep" data-desk="askkeep" hidden>Keep as a note on this scene</button></div>`;
  }
  const ASKS = {
    player: 'Read this scene as a player meeting it in the game. Say what they would understand, what they would feel, what they would want to do next, and where they would lose the thread. Point to specific lines.',
    voice: 'Go through the lines and say where someone sounds unlike themselves, judged against their voice notes and their lines from the game. Offer a replacement for each line you flag, in the same register and no longer than the original.',
    cut: 'Some boxes run over the game’s three-line box. For each line flagged as over, offer a tighter version that keeps the subtext, or a clean split into two boxes.',
    cost: 'Say what this exchange costs each person in it: obligation, money, pride, time or memory. Say where that cost could be made physical or visible in the room instead of spoken.',
    alts: 'Offer three different versions of the line at the cursor, each with a different intent behind it. Keep each one inside the game’s box and in the speaker’s voice.'
  };
  function askPrompt(which, free) {
    const p = D.parsed, I = IDX(), room = sceneRoom(p);
    const people = new Map();
    p.els.forEach(e => { if (e.t === 'cue') { const w = resolveWho(e); if (w.ent) people.set(w.ent.id, w.ent); } });
    const local = [];
    I.say.filter(r => r.room === room).slice(0, 10).forEach(r => r.items.forEach(it => { const v = it.v[0]; if (v && local.length < 24) local.push(`${v.who}: ${v.text}`); }));
    const cur = $('#dText'), line = caretLine();
    const over = D.checks.filter(c => c.box).map(c => `line ${c.line + 1}: ${p.lines[c.line]}`);
    return [
      'You are working in the writers’ room for “The High-Water Mark”, an original Amiga-style pixel-art Metroidvania: hard by default with little hand-holding, a living world where people keep appointments, trade and remember, and gods whose deaths remake everyday life. The writing is understated, specific and physical; people are allowed to be funny, petty and practical.',
      'Answer in plain prose, about 250 words unless the request needs a list. Quote lines exactly when you refer to them. Never present a proposal or an open question as decided.',
      `Premise: ${B().meta.premise}\nWorld: ${B().meta.world}`,
      'Project memory: the Vesper decision is deliberately deferred; the death and the bargain are not part of the current playable chapter. Protect the time it takes to love the person who will be lost.',
      'The game shows each line as one box of at most three wrapped lines; choices appear as a menu under the line that asks the question.',
      people.size ? 'People in the scene:\n' + [...people.values()].map(e => `- ${e.name}, ${e.role}. ${e.voice ? 'Voice: ' + e.voice + '. ' : ''}${e.wants ? 'Wants: ' + e.wants + '. ' : ''}${e.knows ? 'Knows: ' + e.knows : ''}`).join('\n') : '',
      local.length ? `Lines already in the game in this place (${regionOf(room)?.name || room}):\n- ` + local.join('\n- ') : '',
      'THE SCENE (Fountain, with [[if]] conditions, [[set]] state changes, “+” choices and “==” labels)\n' + D.text,
      over.length ? 'Boxes that run over:\n' + over.join('\n') : '',
      which === 'alts' ? `The line at the cursor (line ${line + 1}): ${p.lines[line] || ''}` : '',
      'REQUEST\n' + (which === 'free' ? free : ASKS[which])
    ].filter(Boolean).join('\n\n');
  }
  async function ask(which) {
    const sample = api.getSample(); if (!sample || !D.parsed) return;
    const free = $('#dAskText')?.value.trim();
    if (which === 'free' && !free) { $('#dAskText').focus(); return; }
    D.askCtl?.abort(); D.askCtl = new AbortController();
    const out = $('#dAns'); out.hidden = false; out.textContent = 'Thinking…';
    $('#dAskStop').hidden = false; $('#dAskKeep').hidden = true; D.answer = '';
    try {
      const r = await sample(askPrompt(which, free), { signal: D.askCtl.signal, modelTier: 'default', onText: ({ text }) => { out.textContent = text; } });
      D.answer = r.text; out.textContent = r.text + (r.truncated ? '\n\n(Cut short.)' : ''); $('#dAskKeep').hidden = !D.db;
    } catch (e) {
      if (e?.code === 'cancelled') { out.textContent = e.text || ''; if (!e.text) out.hidden = true; }
      else if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(e?.code)) { api.dropSample(); drawAsk(); }
      else if (e?.code === 'rate_limited') out.textContent = 'Claude is busy for you right now. Try again in a little while.';
      else out.textContent = (e?.text ? e.text + '\n\n' : '') + (e?.message && api.local ? e.message : 'That didn’t come through. Try again.');
    } finally { const s = $('#dAskStop'); if (s) s.hidden = true; }
  }

  // ------------------------------------------------------------ autocomplete
  function suggestions() {
    const ta = $('#dText'), pos = ta.selectionStart, before = ta.value.slice(0, pos);
    const lineStart = before.lastIndexOf('\n') + 1, cur = before.slice(lineStart);
    const lineNo = before.split('\n').length - 1, lines = ta.value.split('\n');
    const prevBlank = lineNo === 0 || !lines[lineNo - 1].trim();
    let m;
    if ((m = cur.match(/^(Room):\s*(\S*)$/i))) return { from: pos - m[2].length, items: regionList().filter(r => !m[2] || r.id.toLowerCase().startsWith(m[2].toLowerCase()) || r.name.toLowerCase().includes(m[2].toLowerCase())).map(r => ({ text: r.id, label: r.id, meta: r.name })) };
    if ((m = cur.match(/^(Hero):\s*(\S*)$/i))) return { from: pos - m[2].length, items: ['both', 'celia', 'silvio'].filter(x => x.startsWith(m[2].toLowerCase())).map(x => ({ text: x, label: x })) };
    if ((m = cur.match(/^(Status):\s*(\S*)$/i))) return { from: pos - m[2].length, items: ['draft', 'review', 'ready', 'cut'].filter(x => x.startsWith(m[2].toLowerCase())).map(x => ({ text: x, label: x })) };
    if ((m = cur.match(/^(Beat):\s*(.*)$/i))) return { from: pos - m[2].length, items: B().beats.filter(b => !m[2] || (b.id + ' ' + b.name).toLowerCase().includes(m[2].toLowerCase())).slice(0, 12).map(b => ({ text: b.id, label: b.id, meta: b.name })) };
    if ((m = cur.match(/\[\[\s*(if|elif|set|unset)\s+(?:.*\b(?:and|or|not)\s+)?([\w.]*)$/i))) {
      const w = m[2].toLowerCase();
      const pool = [];
      if (/if|elif/i.test(m[1])) pool.push({ text: 'celia', label: 'celia', meta: 'playing as Celia' }, { text: 'silvio', label: 'silvio', meta: 'playing as Silvio' });
      Object.entries(IDX().state || {}).filter(([k]) => k.startsWith('flags.') || k.startsWith('liria.') || k.startsWith('fort.') || k.startsWith('arc.returns')).forEach(([k, v]) => pool.push({ text: k.replace(/^flags\./, ''), label: k.replace(/^flags\./, ''), meta: v.set.length ? 'set in ' + v.set[0].join(':') : 'read in ' + (v.read[0] || []).join(':') }));
      [...sceneSets()].filter(k => !IDX().state?.[k]).forEach(k => pool.push({ text: k.replace(/^flags\./, ''), label: k.replace(/^flags\./, ''), meta: 'set in a scene' }));
      return { from: pos - m[2].length, items: pool.filter(x => !w || x.text.toLowerCase().includes(w)).sort((a, b) => (b.text.toLowerCase().startsWith(w)) - (a.text.toLowerCase().startsWith(w))).slice(0, 14) };
    }
    if ((m = cur.match(/(?:^\+.*->\s*|^->\s*|\[\[\s*goto\s+)(\w*)$/))) {
      const labels = (D.parsed?.els || []).filter(e => e.t === 'label').map(e => e.name);
      return { from: pos - m[1].length, items: [...labels, 'end'].filter(l => l.startsWith(m[1])).map(l => ({ text: l, label: l, meta: l === 'end' ? 'end the conversation' : 'label' })) };
    }
    if (prevBlank && (m = cur.match(/^@?([A-Z][A-Z0-9 .’'&-]*)$/)) && cur.length >= 1 && !/^(INT|EXT)/.test(cur)) {
      const w = m[1].toLowerCase();
      const pool = [{ text: 'HERO', meta: 'whoever is playing' }, ...B().cast.map(c => ({ text: c.name.toUpperCase(), meta: c.role })), ...B().gods.filter(g => g.status !== 'proposal').map(g => ({ text: g.name.toUpperCase(), meta: g.param })),
        ...Object.keys(IDX().speakers || {}).filter(s => !s.startsWith('{') && s !== '(hero)' && !B().cast.some(c => c.name === s)).map(s => ({ text: '@' + s, meta: 'speaks in the game' }))];
      const items = pool.filter(x => x.text.replace(/^@/, '').toLowerCase().startsWith(w) && x.text.replace(/^@/, '').toLowerCase() !== w).slice(0, 10).map(x => ({ ...x, label: x.text }));
      return { from: lineStart, items };
    }
    return null;
  }
  function autocomplete() {
    const s = suggestions();
    if (!s || !s.items.length) { hideAC(); return; }
    D.ac = s; D.acSel = Math.min(D.acSel, s.items.length - 1);
    const el = $('#dAC'), ta = $('#dText');
    el.innerHTML = s.items.map((it, i) => `<div role="option" class="${i === D.acSel ? 'on' : ''}" data-desk="acpick" data-i="${i}"><b>${esc(it.label)}</b>${it.meta ? `<small>${esc(it.meta)}</small>` : ''}</div>`).join('');
    const xy = caretXY(ta);
    el.style.left = Math.min(xy.x, ta.clientWidth - 260) + 'px'; el.style.top = (xy.y + 26) + 'px';
    el.hidden = false;
  }
  function hideAC() { D.ac = null; D.acSel = 0; const el = $('#dAC'); if (el) el.hidden = true; }
  function pickAC(i) {
    const s = D.ac; if (!s) return;
    const it = s.items[i], ta = $('#dText'), pos = ta.selectionStart;
    const v = ta.value.slice(0, s.from) + it.text + ta.value.slice(pos);
    ta.value = v; ta.selectionStart = ta.selectionEnd = s.from + it.text.length;
    hideAC(); onInput();
  }
  let mirror = null;
  function caretXY(ta) {
    if (!mirror) { mirror = document.createElement('div'); mirror.className = 'd-mirror'; ta.parentNode.appendChild(mirror); }
    const cs = getComputedStyle(ta);
    mirror.style.width = ta.clientWidth + 'px'; mirror.style.font = cs.font; mirror.style.padding = cs.padding; mirror.style.lineHeight = cs.lineHeight;
    mirror.textContent = ta.value.slice(0, ta.selectionStart);
    const sp = document.createElement('span'); sp.textContent = '\u200b'; mirror.appendChild(sp);
    return { x: sp.offsetLeft - ta.scrollLeft, y: sp.offsetTop - ta.scrollTop };
  }
  function onKey(ev) {
    if (D.ac && !$('#dAC').hidden) {
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { D.acSel = (D.acSel + (ev.key === 'ArrowDown' ? 1 : -1) + D.ac.items.length) % D.ac.items.length; autocomplete(); ev.preventDefault(); return; }
      if (ev.key === 'Enter' || ev.key === 'Tab') { pickAC(D.acSel); ev.preventDefault(); return; }
      if (ev.key === 'Escape') { hideAC(); ev.preventDefault(); ev.stopPropagation(); return; }
    }
    if (ev.key === 'Tab' && !ev.shiftKey) {
      // Tab after a cue jumps the cursor to its line; elsewhere leave focus alone
      return;
    }
    if ((ev.ctrlKey || ev.metaKey) && ev.key === 's') { ev.preventDefault(); save(); }
  }

  // ------------------------------------------------------------ saving
  function onInput() {
    if (D.mode === 'played') return;
    const ta = $('#dText');
    D.text = ta.value; D.dirty = D.text !== D.saved; D.err = '';
    if (!current() && D.db && D.text.trim()) {
      // typing into an empty desk starts a scene
      const id = slug(parse(D.text).meta.title || 'untitled scene') + '-' + rid();
      D.scenes.push({ id, text: D.text, who: api.getWho(), at: Date.now(), pending: true });
      D.cur = id; D.saved = ''; D.dirty = true; api.remember({ cur: id });
      drawLists();
    }
    analyse(); caretMoved();
    clearTimeout(D.timer); D.timer = setTimeout(save, 900);
  }
  async function save() {
    clearTimeout(D.timer);
    const s = current();
    if (!s || !D.dirty || D.mode !== 'edit') return;
    if (!D.db) { D.err = 'Not saved: the shared table isn’t reachable here.'; drawBar(); return; }
    const text = D.text;
    D.saving = true; drawBar();
    try {
      const title = parse(text).meta.title;
      if (/^untitled-scene-/.test(s.id) && title && !/^untitled scene$/i.test(title)) {
        const old = s.id, id = slug(title) + '-' + rid();
        await D.db.doc('scenes/' + id).set({ text, who: s.who || api.getWho() || '', at: Date.now() });
        s.id = id; D.cur = id; api.remember({ cur: id });
        await D.db.doc('scenes/' + old).delete().catch(() => {});
      } else
      await D.db.doc('scenes/' + s.id).set({ text, who: s.who || api.getWho() || '', at: Date.now() });
      D.saved = text; D.dirty = D.text !== text; D.savedAt = Date.now(); D.err = '';
      s.text = text; s.at = D.savedAt; delete s.pending;
    } catch (e) {
      D.err = e?.code === 'invalid_argument' ? 'Read only: your access doesn’t let you save here.' : 'Not saved. It will try again as you type.';
    } finally { D.saving = false; drawBar(); drawLists(); }
  }
  function onScenes(list) {
    const first = !D.loaded;
    D.loaded = true;
    // keep a scene that exists only here until its first save lands
    const mine = D.scenes.filter(x => x.pending && !list.some(y => y.id === x.id));
    D.scenes = [...list, ...mine];
    api.indexScenes(D.scenes);
    if (first && D.built && !D.cur && D.mode === 'edit' && !D.text.trim() && D.scenes.length) {
      const want = api.recall()?.cur;
      open('scene:' + (D.scenes.some(x => x.id === want) ? want : [...D.scenes].sort((a, b) => (b.at || 0) - (a.at || 0))[0].id));
      return;
    }
    const s = current();
    if (s && D.mode === 'edit') {
      if (s.text !== D.saved && s.text !== D.text) {
        if (D.dirty) { D.remote = s; showBanner(); }
        else { D.saved = s.text; setText(s.text, true); }
      }
    }
    if (D.built) drawLists();
  }
  function showBanner() {
    const b = $('#dBanner'); if (!b) return;
    if (!D.remote) { b.hidden = true; return; }
    b.hidden = false;
    b.innerHTML = `<span>This scene changed somewhere else${D.remote.who ? ' (' + esc(D.remote.who) + ')' : ''} while you were writing.</span><button class="btn" data-desk="theirs">Load that version</button><button class="btn ghost" data-desk="mine">Keep mine</button>`;
  }
  function newScene(text, title) {
    if (!D.db) { api.toast('Scenes are saved with the shared table, which isn’t reachable in this view.'); return; }
    const who = api.getWho();
    const t = text || `Title: ${title || 'Untitled scene'}\nRoom: liria\nHero: both\nStatus: draft${who ? '\nWriter: ' + who : ''}\n\n.SANTA LIRIA\n\nALMA\nYou’re late. The bread isn’t.\n`;
    const id = slug(parse(t).meta.title || 'scene') + '-' + rid();
    const doc = { id, text: t, who, at: Date.now(), pending: true };
    D.scenes.push(doc);
    D.mode = 'edit'; open('scene:' + id);
    D.dirty = true; D.saved = '';
    save();
  }

  // ------------------------------------------------------------ opening things
  function open(k) {
    if (!D.built) shell();
    if (k.startsWith('scene:')) {
      const id = k.slice(6), s = D.scenes.find(x => x.id === id);
      if (!s) return false;
      if (D.dirty) save();
      D.mode = 'edit'; D.cur = id; D.saved = s.text; D.dirty = false; D.remote = null; D.step = 0; D.pick = {}; D.err = '';
      $('#dText').readOnly = false; $('#dTools').hidden = false;
      setText(s.text || '');
      showBanner();
      drawLists(); drawAsk();
      api.remember({ cur: id });
      return true;
    }
    if (k.startsWith('line:')) {
      const [, file, line] = k.split(':');
      const room = IDX().regions?.[file];
      D.by = 'place';
      const g = playedGroups().find(x => x.key === (room || 'unplaced'));
      if (g) showPlayed(g.key, +line);
      return true;
    }
    return false;
  }
  function showPlayed(key, focusLine) {
    const g = playedGroups().find(x => x.key === key); if (!g) return;
    if (D.dirty) save();
    D.mode = 'played'; D.played = key; D.step = 0; D.pick = {};
    const text = playedScript(g.recs, (D.by === 'speaker' ? 'Everything ' : '') + g.label + (D.by === 'speaker' ? ' says' : ', as played'));
    const ta = $('#dText'); ta.readOnly = true;
    setText(text);
    ta.selectionStart = ta.selectionEnd = 0; ta.scrollTop = 0;
    $('#dTools').hidden = true; $('#dRef').hidden = true;
    if (focusLine) {
      const i = text.split('\n').findIndex(l => l.includes(':' + focusLine + ' ') || l.includes(':' + focusLine + ']'));
      if (i >= 0) jump(i);
    }
    drawLists(); drawBar();
  }
  function jump(line) {
    const ta = $('#dText'); if (!ta || line < 0) return;
    const lines = ta.value.split('\n');
    let pos = 0; for (let i = 0; i < line && i < lines.length; i++) pos += lines[i].length + 1;
    ta.focus(); ta.selectionStart = ta.selectionEnd = pos;
    const lh = parseFloat(getComputedStyle(ta).lineHeight) || 22;
    ta.scrollTop = Math.max(0, line * lh - ta.clientHeight / 3);
    caretMoved();
  }
  function insert(i) {
    const f = FORMAT[i]; if (!f || D.mode !== 'edit') return;
    const ta = $('#dText'), pos = ta.selectionStart, v = ta.value;
    let ins = f[2];
    const atLineStart = pos === 0 || v[pos - 1] === '\n';
    if (!atLineStart) ins = '\n' + ins.replace(/^\n/, '');
    ta.value = v.slice(0, pos) + ins + v.slice(pos);
    const caret = pos + ins.indexOf('\n', ins.startsWith('\n') ? 1 : 0);
    const hole = ins.search(/\[\[\w+ \]\]|\+ {2}->|== $|\(…\)|Title: $/m);
    ta.focus();
    if (/\[\[(if|set|prize|note:) \]\]/.test(ins)) { const at = pos + ins.indexOf(' ]]'); ta.selectionStart = ta.selectionEnd = at + 1; }
    else if (ins.includes('+  -> ')) { const at = pos + ins.indexOf('+  ') + 2; ta.selectionStart = ta.selectionEnd = at; }
    else if (ins.includes('(…)')) { const at = pos + ins.indexOf('…'); ta.selectionStart = at; ta.selectionEnd = at + 1; }
    else if (/== \n/.test(ins)) { const at = pos + ins.indexOf('== ') + 3; ta.selectionStart = ta.selectionEnd = at; }
    else ta.selectionStart = ta.selectionEnd = pos + ins.length;
    void hole; void caret;
    onInput();
  }

  // ------------------------------------------------------------ actions
  async function doHandoff() {
    const s = current(); if (!s || !D.parsed) return;
    const md = handoff(D.parsed, s.id, D.checks);
    if (api.local) {
      try { const r = await api.local.api('handoff/' + encodeURIComponent(s.id), { method: 'POST', body: JSON.stringify({ markdown: md }) }); api.toast(`Handed off: ${r.path}`); }
      catch (e) { api.toast('The handoff didn’t save: ' + (e.message || e)); }
      return;
    }
    download(md, s.id + '.handoff.md', 'text/markdown');
    try { await navigator.clipboard.writeText(md); api.toast('Handoff downloaded and copied. Drop it in room/handoffs/ in the repo.'); } catch (e) { api.toast('Handoff downloaded. Drop it in room/handoffs/ in the repo.'); }
  }
  function download(text, name, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  async function copyJS() {
    const s = current(); if (!s || !D.parsed) return;
    try { await navigator.clipboard.writeText(compile(D.parsed, s.id)); api.toast('Copied the code.'); }
    catch (e) { download(compile(D.parsed, s.id), s.id + '.js', 'text/javascript'); }
  }
  let delArm = 0;
  async function del() {
    const s = current(); if (!s || !D.db) return;
    if (Date.now() - delArm > 4000) { delArm = Date.now(); api.toast('Press Delete again to delete this scene.'); return; }
    delArm = 0;
    const keep = { ...s };
    try {
      await D.db.doc('scenes/' + s.id).delete();
      D.cur = null; D.text = ''; D.saved = ''; D.dirty = false; setText('');
      api.toast('Scene deleted.', 'Undo', async () => { try { await D.db.doc('scenes/' + keep.id).set({ text: keep.text, who: keep.who || '', at: Date.now() }); open('scene:' + keep.id); } catch (e) { api.toast('Couldn’t bring it back.'); } });
    } catch (e) { api.toast('That didn’t delete. Try again.'); }
  }
  document.addEventListener('click', ev => {
    const t = ev.target.closest?.('[data-desk]'); if (!t) return;
    const a = t.dataset.desk;
    if (a === 'new') newScene();
    if (a === 'open') open('scene:' + t.dataset.id);
    if (a === 'played') showPlayed(t.dataset.key);
    if (a === 'by') { D.by = t.dataset.by; $$('[data-desk=by]').forEach(b => b.setAttribute('aria-pressed', b.dataset.by === D.by)); drawLists(); }
    if (a === 'box') { D.box = t.dataset.box; $$('[data-desk=box]').forEach(b => b.setAttribute('aria-pressed', b.dataset.box === D.box)); analyse(); }
    if (a === 'goto') jump(+t.dataset.line);
    if (a === 'fix') { const lines = D.text.split('\n'); lines[+t.dataset.line] = t.dataset.text; setText(lines.join('\n')); onInput(); }
    if (a === 'prev') { D.step--; drawPreview(); }
    if (a === 'next') { D.step++; drawPreview(); }
    if (a === 'pick') { D.pick[+t.dataset.line] = +t.dataset.i; drawPreview(); }
    if (a === 'hero') { D.pstate.hero = t.dataset.hero; drawStateControls(); drawPreview(); }
    if (a === 'flag') { D.pstate.vals[t.dataset.key] = !D.pstate.vals[t.dataset.key]; drawStateControls(); drawPreview(); }
    if (a === 'ins') insert(+t.dataset.i);
    if (a === 'ref') { const r = $('#dRef'); r.hidden = !r.hidden; t.setAttribute('aria-expanded', !r.hidden); }
    if (a === 'acpick') pickAC(+t.dataset.i);
    if (a === 'handoff') doHandoff();
    if (a === 'copyjs') copyJS();
    if (a === 'download') { const s = current(); if (s) download(D.text, s.id + '.fountain', 'text/plain'); }
    if (a === 'del') del();
    if (a === 'adopt') { const text = D.text.replace(/^Status: as played$/m, 'Status: draft').replace(/^Title: (.*)$/m, (m, x) => 'Title: ' + x.replace(/, as played$/, '') + ' (rework)'); newScene(text); }
    if (a === 'close-played') { if (D.cur) open('scene:' + D.cur); else { D.mode = 'edit'; $('#dText').readOnly = false; setText(''); drawLists(); } }
    if (a === 'theirs') { const s = D.remote; D.remote = null; showBanner(); if (s) { D.saved = s.text; D.dirty = false; setText(s.text, true); } }
    if (a === 'mine') { D.remote = null; showBanner(); save(); }
    if (a === 'ask') ask(t.dataset.ask);
    if (a === 'newfor') newFor(t.dataset.for);
    if (a === 'askstop') D.askCtl?.abort();
    if (a === 'askkeep') { if (D.answer && D.db && D.cur) D.db.collection('notes').doc().set({ entity: 'scene:' + D.cur, text: D.answer, who: (api.getWho() || 'Unsigned') + ' via ' + (api.local?.status?.ask?.[0]?.label || 'Claude'), at: Date.now() }).then(() => api.toast('Kept as a note on this scene.')).catch(() => api.toast('The note didn’t save.')); $('#dAskKeep').hidden = true; }
  });
  document.addEventListener('change', ev => {
    const k = ev.target.dataset?.deskState;
    if (k) { D.pstate.vals[k] = JSON.parse(ev.target.value); drawPreview(); }
    if (ev.target.id === 'dSource' && api.local) api.local.api('source', { method: 'POST', body: JSON.stringify({ path: ev.target.value }) }).then(() => loadIndex()).catch(e => api.toast('Couldn’t switch: ' + e.message));
  });
  document.addEventListener('keydown', ev => {
    if (api.view() !== 'script' || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
    if (ev.key === 'n' && !ev.ctrlKey && !ev.metaKey) { newScene(); ev.preventDefault(); }
  });
  addEventListener('beforeunload', ev => { if (D.dirty) { save(); ev.preventDefault(); } });

  // ------------------------------------------------------------ the index and the store
  async function loadIndex() {
    try {
      const r = api.local ? await api.local.api('index') : await (await fetch('index.json')).json();
      D.idx = r; D.idxErr = '';
      FONT = r.font && Object.keys(r.font).length > 30 ? r.font : null;
      if (r.geom) Object.keys(r.geom).forEach(k => { if (GEOM[k]) Object.assign(GEOM[k], r.geom[k]); });
    } catch (e) { D.idxErr = 'The game’s text couldn’t be read: ' + (e.message || e); }
    if (D.built) { drawLists(); if (D.parsed) analyse(); }
  }
  function connect(db) {
    D.db = db;
    if (!db) { if (D.built) drawLists(); return; }
    db.collection('scenes').onSnapshot(snap => onScenes(snap.docs.map(d => ({ id: d.id, ...d.data() }))), () => { D.err = 'The scenes stopped answering. Reload to reconnect.'; if (D.built) drawBar(); });
  }
  function draw() {
    if (!D.built) {
      shell();
      const want = api.recall()?.cur;
      if (want && D.scenes.some(s => s.id === want)) open('scene:' + want);
      else if (D.scenes.length) open('scene:' + [...D.scenes].sort((a, b) => (b.at || 0) - (a.at || 0))[0].id);
      else { setText(''); D.mode = 'edit'; }
      drawAsk();
    }
    drawLists(); drawBar(); drawPreview();
  }
  function findItems() {
    const out = D.scenes.map(s => { const m = parse(s.text || '').meta; return ['scene:' + s.id, m.title || s.id, 'scene', s.text || '']; });
    const seen = new Set();
    IDX().say.forEach(r => r.items.forEach(it => it.v.forEach(v => {
      if (seen.has(v.text)) return; seen.add(v.text);
      out.push([`line:${r.file}:${r.line}`, v.text.length > 72 ? v.text.slice(0, 70) + '…' : v.text, (v.who === '(hero)' ? 'the hero' : v.who) + ' · ' + r.file, v.text]);
    })));
    IDX().choices.forEach(r => r.text.forEach(t => { if (!seen.has(t.text)) { seen.add(t.text); out.push([`line:${r.file}:${r.line}`, t.text.slice(0, 70), (r.title?.[0]?.text || 'menu') + ' · ' + r.file, t.text + ' ' + r.options.join(' ')]); } }));
    return out;
  }
  function scenesFor(k) {
    const [kind, id] = k.split(':');
    if (!['region', 'cast', 'god', 'beat'].includes(kind)) return '';
    const hits = D.scenes.filter(s => {
      const p = parse(s.text || '');
      if (kind === 'region') return regionOf(p.meta.room)?.id === id || p.els.some(e => e.t === 'heading' && regionOf(e.text)?.id === id);
      if (kind === 'beat') return p.meta.beat === id;
      return p.els.some(e => e.t === 'cue' && resolveWho(e).id === id);
    });
    const e = api.B()[kind === 'region' ? 'regions' : kind === 'cast' ? 'cast' : kind === 'god' ? 'gods' : 'beats'].find(x => x.id === id);
    const n = kind === 'region' ? IDX().say.filter(r => r.room === id).reduce((a, r) => a + r.items.length, 0) : kind === 'cast' || kind === 'god' ? (IDX().speakers?.[e?.name]?.lines || 0) : 0;
    if (!D.db && !hits.length) return '';
    return `<h3 class="px">Scenes</h3><p class="muted" style="font-size:15px">${n ? plural(n, 'box') + ' of theirs in the game today.' : 'Nothing in the game’s text yet.'}</p><div class="chips">${hits.map(s => `<button class="chip" data-k="scene:${esc(s.id)}">${esc(parse(s.text || '').meta.title || s.id)}</button>`).join('')}${D.db && kind !== 'beat' ? `<button class="chip" data-desk="newfor" data-for="${esc(k)}">Write a scene ${kind === 'region' ? 'here' : 'with ' + esc(kind === 'god' ? 'him' : 'them')}</button>` : ''}</div>`;
  }
  function newFor(k) {
    const [kind, id] = k.split(':'), who = api.getWho();
    const r = kind === 'region' ? regionList().find(x => x.id === id) : null;
    const person = kind === 'cast' ? B().cast.find(x => x.id === id) : kind === 'god' ? B().gods.find(x => x.id === id) : null;
    const room = r || regionList().find(x => x.id === person?.home) || regionList().find(x => x.id === 'liria');
    const cue = person ? person.name.toUpperCase() : (room.people?.[0] && B().cast.find(c => c.id === room.people[0])?.name.toUpperCase()) || 'HERO';
    api.show();
    if (!D.built) draw();
    newScene(`Title: ${person ? person.name : room.name}, a new scene\nRoom: ${room.id}\nHero: both\nStatus: draft${who ? '\nWriter: ' + who : ''}\n\n.${room.name.toUpperCase()}\n\n${cue}\n…\n`);
  }
  function sceneEnt(id) {
    const s = D.scenes.find(x => x.id === id); if (!s) return null;
    const m = parse(s.text || '').meta;
    return { kind: 'scene', id, name: m.title || id, text: (s.text || '').split('\n').filter(l => l.trim() && !/^\w+:/.test(l)).slice(0, 6).join(' / '), status: 'card' };
  }
  loadIndex();
  if (api.local) api.local.onIndex(() => loadIndex());
  return { draw, open, connect, findItems, sceneEnt, scenesFor, loadIndex, refreshAsk: () => { if (D.built) drawAsk(); }, state: D, _parse: parse, _check: check, _compile: compile, _run: run, _handoff: handoff, _played: playedScript };
};
