#!/usr/bin/env python3
"""Read the High-Water Mark's own text out of its source.

The game keeps its words inside JavaScript: say([[speaker, text], ...]) for
dialogue, askLiria(title, text, options) for choices, watchLine() for the
watch's barks, hint(), prize() and banner() for the rest. This scanner
tokenizes game/*.js, parses those calls (ternaries, concatenation, spread
lines and `lines` built up in the same function included), records where
each one sits (function, if-conditions, the choice or interaction that leads
to it), and indexes every flags.* and arc.* field the code reads or sets.

Standard library only. Usage:
    python3 gamescan.py PATH/TO/CHECKOUT [-o index.json] [--summary]
"""
import hashlib
import json
import os
import re
import subprocess
import sys
import time

VERSION = 3

# Which part of the map each source file speaks for. A file the chart does
# not know yet shows up as unplaced, which the Script desk reports.
FILE_REGIONS = {
    '01-world.js': 'miramar', '07-arcade.js': 'arcade', '08-fight.js': 'arcade',
    '09-gallery.js': 'arcade', '10-atlas.js': 'arcade',
    '11-shaft.js': 'shaft', '12-current.js': 'shaft', '13-addressee.js': 'shaft',
    '14-post-office.js': 'office', '15-mail-run.js': 'mailroom', '17-register.js': 'arcade',
    '18-liria.js': 'liria', '19-lirians.js': 'liria', '20-ferry.js': 'liria', '21-cat.js': 'liria',
    '22-quay.js': 'liria', '23-town-menu.js': 'liria', '24-mara.js': 'liria', '25-enamel.js': 'liria',
    '26-serein.js': 'saltPans', '27-watch.js': 'saltPans', '28-footwork.js': 'saltPans',
    '29-bastion.js': 'saltPans', '30-sneak.js': 'saltPans', '31-salt.js': 'saltPans',
    '32-insignia.js': 'saltPans', '33-plan.js': 'saltPans', '34-lantern.js': 'saltPans',
    '35-relief.js': 'saltPans', '36-climb.js': 'saltPans', '37-pursuit.js': 'weighHouse',
    '38-ovens.js': 'liria', '39-supper.js': 'liria',
}
NO_TEXT_FILES = {'00-init.js', '00-props.js', '00-sight.js', '02-hydro.js', '02-motion.js', '03-combat.js',
                 '04-game.js', '05-paint.js', '06-render.js', '16-compass.js', '99-boot.js'}

TARGETS = {'say', 'askLiria', 'hint', 'prize', 'banner', 'watchLine', 'note'}
ASSIGN = {'=', '+=', '-=', '*=', '/=', '%=', '||=', '&&=', '??=', '|=', '&=', '^=', '**='}
BINOPS = {'+', '-', '*', '/', '%', '**', '===', '!==', '==', '!=', '<', '>', '<=', '>=', '&&', '||', '??',
          '&', '|', '^', '<<', '>>', '>>>'}
PUNCT = sorted(['>>>=', '===', '!==', '**=', '...', '>>>', '<<=', '>>=', '&&=', '||=', '??=', '=>', '==', '!=',
                '<=', '>=', '&&', '||', '??', '?.', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=',
                '**', '<<', '>>'] + list('{}()[];,<>+-*/%&|^!~?:=.@#'), key=len, reverse=True)
REGEX_AFTER = set('(,=:[!&|?{};+-*%<>~^') | {'=>', '===', '!==', '==', '!=', '&&', '||', '??', '+=', '-=', '...'}
REGEX_WORDS = {'return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'yield'}
ESC = {'n': '\n', 't': '\t', 'r': '\r', 'b': '\b', 'f': '\f', 'v': '\v', '0': '\0'}


class Tok:
    __slots__ = ('k', 'v', 'a', 'b', 'line')

    def __init__(self, k, v, a, b, line):
        self.k, self.v, self.a, self.b, self.line = k, v, a, b, line

    def __repr__(self):
        return f'{self.k}:{self.v!r}@{self.line}'


def tokenize(src):
    toks, i, n, line = [], 0, len(src), 1
    def prev():
        return toks[-1] if toks else None
    while i < n:
        c = src[i]
        if c == '\n':
            line += 1; i += 1; continue
        if c in ' \t\r\ufeff':
            i += 1; continue
        if src.startswith('//', i):
            j = src.find('\n', i)
            i = n if j < 0 else j
            continue
        if src.startswith('/*', i):
            j = src.find('*/', i + 2)
            j = n if j < 0 else j + 2
            line += src.count('\n', i, j); i = j
            continue
        start, sline = i, line
        if c in '\'"':
            out, i = [], i + 1
            while i < n and src[i] != c:
                if src[i] == '\\' and i + 1 < n:
                    e = src[i + 1]
                    if e == 'u' and src[i + 2:i + 3] == '{':
                        j = src.index('}', i); out.append(chr(int(src[i + 3:j], 16))); i = j + 1; continue
                    if e == 'u':
                        out.append(chr(int(src[i + 2:i + 6], 16))); i += 6; continue
                    if e == 'x':
                        out.append(chr(int(src[i + 2:i + 4], 16))); i += 4; continue
                    if e == '\n':
                        line += 1; i += 2; continue
                    out.append(ESC.get(e, e)); i += 2; continue
                if src[i] == '\n':
                    line += 1
                out.append(src[i]); i += 1
            i += 1
            toks.append(Tok('str', ''.join(out), start, i, sline)); continue
        if c == '`':
            out, i, depth = [], i + 1, 0
            while i < n:
                ch = src[i]
                if ch == '\\' and i + 1 < n:
                    out.append(ESC.get(src[i + 1], src[i + 1])); i += 2; continue
                if ch == '`':
                    i += 1; break
                if ch == '$' and src[i + 1:i + 2] == '{':
                    j, d = i + 2, 1
                    while j < n and d:
                        if src[j] == '{': d += 1
                        elif src[j] == '}': d -= 1
                        j += 1
                    out.append('{' + src[i + 2:j - 1].strip() + '}')
                    line += src.count('\n', i, j); i = j; continue
                if ch == '\n':
                    line += 1
                out.append(ch); i += 1
            toks.append(Tok('str', ''.join(out), start, i, sline)); continue
        if c.isdigit() or (c == '.' and i + 1 < n and src[i + 1].isdigit()):
            m = re.compile(r'0[xX][0-9a-fA-F_]+|0[bB][01_]+|(?:\d[\d_]*)?\.?\d[\d_]*(?:[eE][+-]?\d+)?n?').match(src, i)
            j = m.end() if m and m.end() > i else i + 1
            toks.append(Tok('num', src[i:j], i, j, sline)); i = j; continue
        if c.isalpha() or c in '_$' or ord(c) > 127:
            j = i + 1
            while j < n and (src[j].isalnum() or src[j] in '_$' or ord(src[j]) > 127):
                j += 1
            toks.append(Tok('id', src[i:j], i, j, sline)); i = j; continue
        if c == '/':
            p = prev()
            if p is None or (p.k == 'p' and p.v in REGEX_AFTER) or (p.k == 'id' and p.v in REGEX_WORDS):
                j, cls = i + 1, False
                while j < n and src[j] != '\n':
                    ch = src[j]
                    if ch == '\\': j += 2; continue
                    if ch == '[': cls = True
                    elif ch == ']': cls = False
                    elif ch == '/' and not cls: break
                    j += 1
                j += 1
                while j < n and src[j].isalpha():
                    j += 1
                toks.append(Tok('re', src[i:j], i, j, sline)); i = j; continue
        for p in PUNCT:
            if src.startswith(p, i):
                if p == '?.' and i + 2 < n and src[i + 2].isdigit():
                    p = '?'
                toks.append(Tok('p', p, i, i + len(p), sline)); i += len(p); break
        else:
            toks.append(Tok('p', c, i, i + 1, sline)); i += 1
    return toks


class Parser:
    """A tolerant expression parser for the subset the game's text uses."""

    def __init__(self, src, toks):
        self.src, self.t, self.i = src, toks, 0

    # helpers
    def peek(self, off=0):
        j = self.i + off
        return self.t[j] if j < len(self.t) else None

    def isp(self, v, off=0):
        tk = self.peek(off)
        return tk is not None and tk.k == 'p' and tk.v == v

    def text(self, a, b):
        if a >= b or a >= len(self.t):
            return ''
        return re.sub(r'\s+', ' ', self.src[self.t[a].a:self.t[min(b, len(self.t)) - 1].b]).strip()

    def node(self, kind, a, **kw):
        kw.update(t=kind, a=a, b=self.i)
        return kw

    def match_close(self, j):
        pairs = {'(': ')', '[': ']', '{': '}'}
        op = self.t[j].v
        cl, d = pairs[op], 0
        for k in range(j, len(self.t)):
            tk = self.t[k]
            if tk.k != 'p':
                continue
            if tk.v == op: d += 1
            elif tk.v == cl:
                d -= 1
                if d == 0:
                    return k
        return len(self.t) - 1

    # grammar
    def expr(self):
        a = self.i
        left = self.binary()
        if self.isp('?'):
            q = self.i
            self.i += 1
            yes = self.expr()
            if self.isp(':'):
                self.i += 1
            no = self.expr()
            return self.node('tern', a, cond=self.text(a, q), yes=yes, no=no)
        tk = self.peek()
        if tk is not None and tk.k == 'p' and tk.v in ASSIGN:
            self.i += 1
            self.expr()
            return self.node('code', a)
        return left

    def binary(self):
        a = self.i
        parts, ops = [self.unary()], []
        while True:
            tk = self.peek()
            if tk is None:
                break
            if (tk.k == 'p' and tk.v in BINOPS) or (tk.k == 'id' and tk.v in ('instanceof', 'in')):
                ops.append(tk.v); self.i += 1; parts.append(self.unary())
            else:
                break
        if not ops:
            return parts[0]
        if all(o == '+' for o in ops) and any(p['t'] in ('str', 'cat') for p in parts):
            flat = []
            for p in parts:
                flat.extend(p['parts'] if p['t'] == 'cat' else [p])
            return self.node('cat', a, parts=flat)
        return self.node('code', a)

    def unary(self):
        a = self.i
        tk = self.peek()
        if tk is None:
            return self.node('code', a)
        if (tk.k == 'p' and tk.v in ('!', '-', '+', '~', '++', '--', '...')) or \
           (tk.k == 'id' and tk.v in ('typeof', 'void', 'delete', 'await', 'new')):
            self.i += 1
            inner = self.unary()
            if tk.v == '...':
                return self.node('spread', a, inner=inner)
            return self.node('code', a)
        return self.postfix(self.primary())

    def arrow_body(self, a):
        # self.i is just past '=>'
        if self.isp('{'):
            close = self.match_close(self.i)
            body = (self.i + 1, close)
            self.i = close + 1
        else:
            s = self.i
            self.expr()
            body = (s, self.i)
        return self.node('fn', a, body=body)

    def primary(self):
        a = self.i
        tk = self.peek()
        if tk is None:
            return self.node('code', a)
        if tk.k == 'str':
            self.i += 1
            return self.node('str', a, s=tk.v)
        if tk.k in ('num', 're'):
            self.i += 1
            return self.node('code', a)
        if tk.k == 'id':
            if tk.v == 'function':
                j = self.i + 1
                while j < len(self.t) and not (self.t[j].k == 'p' and self.t[j].v == '{'):
                    j += 1
                close = self.match_close(j) if j < len(self.t) else j
                body = (j + 1, close)
                self.i = close + 1
                return self.node('fn', a, body=body)
            self.i += 1
            if self.isp('=>'):
                self.i += 1
                return self.arrow_body(a)
            return self.node('code', a, name=tk.v)
        if tk.k == 'p':
            if tk.v == '(':
                close = self.match_close(self.i)
                if close + 1 < len(self.t) and self.t[close + 1].k == 'p' and self.t[close + 1].v == '=>':
                    self.i = close + 2
                    return self.arrow_body(a)
                self.i += 1
                inner = self.expr()
                while self.isp(','):
                    self.i += 1
                    inner = self.expr()
                self.i = close + 1
                return inner
            if tk.v == '[':
                close = self.match_close(self.i)
                self.i += 1
                items = []
                while self.i < close:
                    if self.isp(','):
                        self.i += 1; continue
                    before = self.i
                    items.append(self.expr())
                    if self.i == before:
                        self.i += 1
                self.i = close + 1
                return self.node('arr', a, items=items)
            if tk.v == '{':
                close = self.match_close(self.i)
                self.i = close + 1
                return self.node('code', a)
        self.i += 1
        return self.node('code', a)

    def postfix(self, n):
        a = n['a']
        changed = False
        while True:
            if self.isp('.') or self.isp('?.'):
                self.i += 1
                if self.peek() is not None and self.peek().k == 'id':
                    self.i += 1
                changed = True; continue
            if self.isp('['):
                close = self.match_close(self.i)
                if n['t'] == 'arr' and not changed:
                    index = self.text(self.i + 1, close)
                    self.i = close + 1
                    n = self.node('pick', a, items=n['items'], index=index)
                    continue
                self.i = close + 1
                changed = True; continue
            if self.isp('('):
                close = self.match_close(self.i)
                callee = self.text(a, self.i)
                self.i += 1
                args = []
                while self.i < close:
                    if self.isp(','):
                        self.i += 1; continue
                    before = self.i
                    args.append(self.expr())
                    if self.i == before:
                        self.i += 1
                self.i = close + 1
                n = self.node('call', a, callee=callee, args=args)
                changed = False
                continue
            if self.peek() is not None and self.peek().k == 'str' and n['t'] == 'code':
                self.i += 1  # tagged template
                changed = True; continue
            break
        if changed:
            return self.node('code', a)
        return n


def negate(cond):
    c = cond.strip()
    if re.fullmatch(r'!?[\w$.?]+', c):
        return c[1:] if c.startswith('!') else '!' + c
    return '!(' + c + ')'


def flatten(p, node, when=()):
    """All the strings an expression can produce, with the conditions for each."""
    t = node['t']
    if t == 'str':
        return [(list(when), node['s'])]
    if t == 'tern':
        c = node['cond']
        return flatten(p, node['yes'], list(when) + [[c, True]]) + flatten(p, node['no'], list(when) + [[c, False]])
    if t == 'pick':
        out = []
        for i, item in enumerate(node['items']):
            out.extend(flatten(p, item, list(when) + [[f"{node['index']}==={i}", True]]))
        return out
    if t == 'cat':
        acc = [(list(when), '')]
        for part in node['parts']:
            if part['t'] in ('str', 'tern'):
                nxt = []
                for w0, s0 in acc:
                    for w1, s1 in flatten(p, part, ()):
                        w = w0 + w1
                        if consistent(w):
                            nxt.append((w, s0 + (s1 if s1 is not None else '{' + p.text(part['a'], part['b']) + '}')))
                acc = nxt
            else:
                acc = [(w, s + '{' + p.text(part['a'], part['b']) + '}') for w, s in acc]
        return acc
    return [(list(when), '{' + p.text(node['a'], node['b']) + '}')]


def consistent(when):
    seen = {}
    for c, v in when:
        if c in seen and seen[c] != v:
            return False
        seen[c] = v
    return True


def dedupe(when):
    out, seen = [], set()
    for c, v in when:
        if (c, v) not in seen:
            seen.add((c, v)); out.append([c, v])
    return out


def who_of(p, node):
    if node['t'] == 'call' and node['callee'] == 'localHero':
        return [([], '(hero)')]
    if node['t'] == 'code' and p.text(node['a'], node['b']) in ('localHero()', 'heroName()'):
        return [([], '(hero)')]
    out = []
    for w, s in flatten(p, node):
        out.append((w, s if s is not None else '{' + p.text(node['a'], node['b']) + '}'))
    return out


def pair_variants(p, arr, when):
    items = arr['items']
    if len(items) < 2:
        return None
    whos, texts = who_of(p, items[0]), flatten(p, items[1])
    out = []
    for w1, who in whos:
        for w2, text in texts:
            w = list(when) + w1 + w2
            if consistent(w):
                out.append({'when': dedupe(w), 'who': who,
                            'text': text if text is not None else '{' + p.text(items[1]['a'], items[1]['b']) + '}',
                            'expr': text is None})
    return out


def line_items(p, node, when=()):
    """The boxes in one say() list: each with every variant the code allows."""
    t = node['t']
    if t == 'arr':
        if node['items'] and all(it['t'] != 'arr' and it['t'] != 'tern' and it['t'] != 'spread' for it in node['items']) \
                and len(node['items']) == 2 and node['items'][0]['t'] in ('str', 'cat', 'tern', 'code', 'call'):
            pass
        out = []
        for it in node['items']:
            out.extend(item_of(p, it, when))
        return out
    if t == 'tern':
        c = node['cond']
        return line_items(p, node['yes'], list(when) + [[c, True]]) + line_items(p, node['no'], list(when) + [[c, False]])
    return [{'dynamic': p.text(node['a'], node['b']), 'when': dedupe(when)}]


def item_of(p, it, when):
    t = it['t']
    if t == 'arr' and it['items'] and it['items'][0]['t'] != 'arr':
        v = pair_variants(p, it, when)
        return [{'v': v}] if v else []
    if t == 'tern':
        # cond ? ['A', 'x'] : ['B', 'y'] -> one box, two variants
        branches = []
        def walk(n, w):
            if n['t'] == 'tern':
                walk(n['yes'], w + [[n['cond'], True]]); walk(n['no'], w + [[n['cond'], False]])
            else:
                branches.append((n, w))
        walk(it, list(when))
        if all(b['t'] == 'arr' and b['items'] and b['items'][0]['t'] != 'arr' for b, _ in branches):
            vs = []
            for b, w in branches:
                vs.extend(pair_variants(p, b, w) or [])
            return [{'v': vs}]
        out = []
        for b, w in branches:
            out.extend(line_items(p, b, w))
        return out
    if t == 'spread':
        return line_items(p, it['inner'], when)
    if t == 'arr':
        return line_items(p, it, when)
    return [{'dynamic': p.text(it['a'], it['b']), 'when': dedupe(when)}]


def scan_file(path, name):
    src = open(path, encoding='utf-8', errors='replace').read()
    toks = tokenize(src)
    P = Parser(src, toks)
    frames = []          # (start_tok, end_tok, kind, label)
    problems = []

    # functions, if-blocks and else-blocks
    depth_stack = []
    k = 0
    N = len(toks)
    while k < N:
        tk = toks[k]
        if tk.k == 'id' and tk.v == 'function' and k + 1 < N and toks[k + 1].k == 'id':
            j = k + 2
            while j < N and not (toks[j].k == 'p' and toks[j].v == '{'):
                j += 1
            if j < N:
                P.i = j
                frames.append((j, P.match_close(j), 'fn', toks[k + 1].v))
        elif tk.k == 'id' and k + 3 < N and toks[k + 1].k == 'p' and toks[k + 1].v in ('=', ':'):
            # name=()=>{...}, name:()=>{...}, name=function(){...}
            j = k + 2
            if toks[j].k == 'p' and toks[j].v == '(':
                P.i = j
                cl = P.match_close(j)
                if cl + 2 < N and toks[cl + 1].v == '=>' and toks[cl + 2].v == '{':
                    P.i = cl + 2
                    frames.append((cl + 2, P.match_close(cl + 2), 'fn', tk.v))
        elif tk.k == 'id' and tk.v == 'if' and k + 1 < N and toks[k + 1].v == '(':
            P.i = k + 1
            cl = P.match_close(k + 1)
            cond = P.text(k + 2, cl)
            elseif = k > 0 and toks[k - 1].k == 'id' and toks[k - 1].v == 'else'
            label = ('else if ' if elseif else '') + cond
            j = cl + 1
            if j < N and toks[j].k == 'p' and toks[j].v == '{':
                P.i = j
                end = P.match_close(j)
            else:
                end = stmt_end(toks, j)
            frames.append((j, end, 'if', cond if not elseif else label))
            # an else directly after this block
            nx = end + 1
            if nx < N and toks[nx].k == 'id' and toks[nx].v == 'else' and not (nx + 1 < N and toks[nx + 1].v == 'if'):
                b = nx + 1
                if b < N and toks[b].k == 'p' and toks[b].v == '{':
                    P.i = b
                    e2 = P.match_close(b)
                else:
                    e2 = stmt_end(toks, b)
                frames.append((b, e2, 'if', negate(cond)))
        k += 1

    # option pairs: ['Label', ()=>...] and interaction prompts near(x,y,'Label',tag,()=>...)
    for k in range(N - 3):
        tk = toks[k]
        if tk.k == 'p' and tk.v == '[' and toks[k + 1].k == 'str':
            P.i = k + 1
            try:
                lab = P.expr()
            except Exception:
                continue
            if P.isp(','):
                P.i += 1
                s = P.i
                try:
                    fn = P.primary()
                except Exception:
                    continue
                if fn['t'] == 'fn':
                    labels = [s1 for _, s1 in flatten(P, lab) if s1 is not None] or ['{' + P.text(lab['a'], lab['b']) + '}']
                    frames.append((fn['body'][0], fn['body'][1], 'option', labels[0]))
        if tk.k == 'id' and tk.v == 'near' and toks[k + 1].v == '(' and not (k and toks[k - 1].v in ('.', 'function')):
            P.i = k + 1
            close = P.match_close(k + 1)
            P.i = k + 2
            args = []
            try:
                while P.i < close:
                    if P.isp(','):
                        P.i += 1; continue
                    before = P.i
                    args.append(P.expr())
                    if P.i == before:
                        P.i += 1
            except Exception:
                args = []
            if len(args) >= 5 and args[4]['t'] == 'fn':
                labs = [s1 for _, s1 in flatten(P, args[2]) if s1 is not None]
                if labs:
                    frames.append((args[4]['body'][0], args[4]['body'][1], 'near', ' / '.join(dict.fromkeys(labs))))

    def context(k):
        ctx = {'fn': None, 'when': [], 'option': None, 'near': None}
        for a, b, kind, lab in sorted((f for f in frames if f[0] <= k <= f[1]), key=lambda f: f[0]):
            if kind == 'fn':
                ctx['fn'] = lab
            elif kind == 'if':
                ctx['when'].append(lab)
            elif kind == 'option':
                ctx['option'] = lab
            elif kind == 'near':
                ctx['near'] = lab
        return ctx

    def fn_range(k):
        best = None
        for a, b, kind, lab in frames:
            if kind == 'fn' and a <= k <= b and (best is None or a > best[0]):
                best = (a, b)
        return best or (0, N - 1)

    out = {'say': [], 'choices': [], 'barks': [], 'hints': [], 'prizes': [], 'notes': []}
    for k in range(N - 1):
        tk = toks[k]
        if tk.k != 'id' or tk.v not in TARGETS or toks[k + 1].v != '(':
            continue
        if k and (toks[k - 1].v in ('.', 'function') or (toks[k - 1].k == 'id' and toks[k - 1].v == 'function')):
            continue
        P.i = k + 1
        close = P.match_close(k + 1)
        P.i = k + 2
        args = []
        try:
            while P.i < close:
                if P.isp(','):
                    P.i += 1; continue
                before = P.i
                args.append(P.expr())
                if P.i == before:
                    P.i += 1
        except Exception as e:
            problems.append({'file': name, 'line': tk.line, 'msg': f'could not read {tk.v}(): {e}'})
            continue
        ctx = context(k)
        base = {'file': name, 'line': tk.line, 'id': f'{name}:{tk.line}:{k}', **ctx}
        try:
            if tk.v == 'say' and args:
                a0 = args[0]
                items = line_items(P, a0)
                resolved = None
                if a0['t'] == 'code' and a0.get('name'):
                    resolved = resolve_list(P, toks, a0['name'], fn_range(k), k)
                    if resolved is not None:
                        items = resolved
                dyn = [it for it in items if 'dynamic' in it]
                rec = dict(base, items=[it for it in items if 'v' in it])
                if a0['t'] == 'code' and resolved is None:
                    rec['dynamic'] = P.text(a0['a'], a0['b'])
                elif resolved is not None:
                    rec['built'] = a0['name']
                if dyn:
                    rec['partial'] = [d['dynamic'] for d in dyn]
                out['say'].append(rec)
            elif tk.v == 'askLiria' and len(args) >= 2:
                title = who_of(P, args[0])
                text = [{'when': dedupe(w), 'text': s if s is not None else '{' + P.text(args[1]['a'], args[1]['b']) + '}'}
                        for w, s in flatten(P, args[1])]
                opts = []
                if len(args) > 2:
                    opts = option_labels(P, toks, args[2], fn_range(k), k)
                out['choices'].append(dict(base, title=[{'when': dedupe(w), 'text': s} for w, s in title], text=text,
                                           options=opts + ['Leave']))
            elif tk.v == 'watchLine' and len(args) >= 3:
                out['barks'].append(dict(base, who=P.text(args[1]['a'], args[1]['b']),
                                         text=[{'when': dedupe(w), 'text': s if s is not None else '{' + P.text(args[2]['a'], args[2]['b']) + '}'}
                                               for w, s in flatten(P, args[2])]))
            elif tk.v in ('hint', 'prize', 'banner', 'note') and args:
                key = {'hint': 'hints', 'prize': 'prizes', 'banner': 'prizes', 'note': 'notes'}[tk.v]
                vs = [{'when': dedupe(w), 'text': s if s is not None else '{' + P.text(args[0]['a'], args[0]['b']) + '}'}
                      for w, s in flatten(P, args[0])]
                if all(v['text'].startswith('{') and v['text'].endswith('}') for v in vs):
                    continue  # pass-through helpers such as prize(s) -> banner(s)
                out[key].append(dict(base, kind=tk.v, text=vs))
        except Exception as e:
            problems.append({'file': name, 'line': tk.line, 'msg': f'could not read {tk.v}(): {e}'})

    state, aliases = scan_state(toks, name)
    rooms = scan_rooms(src) if 'arcRooms' in src else []
    return out, state, rooms, problems, aliases


def stmt_end(toks, j):
    d, N = 0, len(toks)
    line = toks[j].line if j < N else 0
    for k in range(j, N):
        tk = toks[k]
        if tk.k == 'p':
            if tk.v in '([{': d += 1
            elif tk.v in ')]}':
                if d == 0:
                    return k - 1
                d -= 1
            elif tk.v == ';' and d == 0:
                return k
        if d == 0 and k > j and tk.line != line and toks[k - 1].k != 'p':
            return k - 1
    return N - 1


def resolve_list(P, toks, name, rng, at):
    """say(lines): rebuild `lines` from its literal and pushes in the same function."""
    a, b = rng
    items, found = [], False
    for k in range(a, min(at, b)):
        tk = toks[k]
        if tk.k != 'id' or tk.v != name:
            continue
        nx = toks[k + 1] if k + 1 < len(toks) else None
        if nx is not None and nx.k == 'p' and nx.v == '=':
            P.i = k + 2
            try:
                e = P.expr()
            except Exception:
                continue
            if e['t'] in ('arr', 'tern'):
                items = line_items(P, e)
                found = True
        elif nx is not None and nx.k == 'p' and nx.v == '.' and k + 3 < len(toks) and toks[k + 2].v in ('push', 'unshift') and toks[k + 3].v == '(':
            P.i = k + 3
            close = P.match_close(k + 3)
            P.i = k + 4
            ctxw = []
            # a guarded push: if(cond)lines.push(...)
            j = k - 1
            if j > 0 and toks[j].k == 'p' and toks[j].v == ')':
                # find its 'if'
                d = 0
                for q in range(j, a, -1):
                    if toks[q].v == ')': d += 1
                    elif toks[q].v == '(':
                        d -= 1
                        if d == 0:
                            if toks[q - 1].v == 'if':
                                ctxw = [[P.text(q + 1, j), True]]
                            break
            try:
                while P.i < close:
                    if P.isp(','):
                        P.i += 1; continue
                    before = P.i
                    e = P.expr()
                    new = item_of(P, e, ctxw)
                    if toks[k + 2].v == 'unshift':
                        items = new + items
                    else:
                        items.extend(new)
                    found = True
                    if P.i == before:
                        P.i += 1
            except Exception:
                pass
    return items if found else None


def option_labels(P, toks, node, rng, at):
    labs = []
    def from_arr(arr):
        for it in arr.get('items', []):
            if it['t'] == 'arr' and it['items']:
                ss = [s for _, s in flatten(P, it['items'][0]) if s is not None]
                labs.append(ss[0] if ss else '{' + P.text(it['items'][0]['a'], it['items'][0]['b']) + '}')
            elif it['t'] == 'spread':
                stack = [it['inner']]
                while stack:
                    x = stack.pop()
                    if x['t'] == 'arr':
                        from_arr(x)
                    elif x['t'] == 'tern':
                        stack.extend([x['no'], x['yes']])
    if node['t'] == 'arr':
        from_arr(node)
    elif node['t'] == 'code' and node.get('name'):
        a, b = rng
        for k in range(a, min(at, b)):
            tk = toks[k]
            if tk.k == 'id' and tk.v == node['name'] and k + 1 < len(toks):
                nx = toks[k + 1]
                if nx.v == '=':
                    P.i = k + 2
                    e = P.expr()
                    if e['t'] == 'arr':
                        from_arr(e)
                elif nx.v == '.' and toks[k + 2].v in ('push', 'unshift'):
                    P.i = k + 4
                    e = P.expr()
                    if e['t'] == 'arr':
                        before = len(labs)
                        from_arr({'items': [e]})
                        if toks[k + 2].v == 'unshift' and len(labs) > before:
                            labs.insert(0, labs.pop())
    return labs


def scan_state(toks, name):
    """flags.* and arc.* reads and writes, with aliases such as t=arc.liria."""
    aliases = {}
    N = len(toks)
    for k in range(N - 4):
        if toks[k].k == 'id' and toks[k + 1].v == '=' and toks[k + 2].v == 'arc' and toks[k + 3].v in ('.', '?.') \
                and toks[k + 4].k == 'id' and not (k + 5 < N and toks[k + 5].v in ('.', '?.', '[', '(')) \
                and k and toks[k - 1].v in ('const', 'let', 'var', ','):
            aliases[toks[k].v] = toks[k + 4].v
    out = {}
    def mark(key, k, j):
        nx = toks[j] if j < N else None
        pv = toks[k - 1] if k else None
        setter = (nx is not None and nx.k == 'p' and nx.v in ASSIGN | {'++', '--'}) or (pv is not None and pv.k == 'p' and pv.v in ('++', '--'))
        rec = out.setdefault(key, {'set': [], 'read': []})
        lst = rec['set'] if setter else rec['read']
        if len(lst) < 40:
            lst.append([name, toks[k].line])
    for k in range(N - 2):
        tk = toks[k]
        if tk.k != 'id' or (k and toks[k - 1].v in ('.', '?.')):
            continue
        if tk.v == 'flags' and toks[k + 1].v in ('.', '?.') and toks[k + 2].k == 'id':
            mark('flags.' + toks[k + 2].v, k, k + 3)
        elif tk.v == 'arc' and toks[k + 1].v in ('.', '?.') and toks[k + 2].k == 'id':
            if k + 4 < N and toks[k + 3].v in ('.', '?.') and toks[k + 4].k == 'id':
                mark(toks[k + 2].v + '.' + toks[k + 4].v, k, k + 5)
            elif not (k + 3 < N and toks[k + 3].v in ('.', '?.', '[')):
                mark('arc.' + toks[k + 2].v, k, k + 3)
        elif tk.v in aliases and toks[k + 1].v in ('.', '?.') and toks[k + 2].k == 'id':
            mark(aliases[tk.v] + '.' + toks[k + 2].v, k, k + 3)
    return out, aliases


ROOM_RE = re.compile(r"^\s*(\w+)\s*:\s*\[\s*'([^']*)'\s*,\s*(-?\d+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(\d+)(.*)$")


def scan_rooms(src):
    m = re.search(r'const\s+arcRooms\s*=\s*\{', src)
    if not m:
        return []
    rooms = []
    for line in src[m.end():].split('\n'):
        if line.strip().startswith('}'):
            break
        r = ROOM_RE.match(line)
        if r:
            tail = re.findall(r"(null|'(\w+)')", r.group(7))
            ends = [x[1] or None for x in tail[-2:]] if len(tail) >= 2 else [None, None]
            rooms.append({'id': r.group(1), 'name': r.group(2), 'floor': int(r.group(3)), 'mx': float(r.group(4)),
                          'my': float(r.group(5)), 'n': int(r.group(6)), 'west': ends[0], 'east': ends[1]})
    return rooms


def git(root, *args):
    try:
        r = subprocess.run(['git', '-C', root, '--no-optional-locks', *args], capture_output=True, text=True, timeout=8)
        return r.stdout.strip() if r.returncode == 0 else None
    except Exception:
        return None


def provenance(root):
    head = git(root, 'rev-parse', 'HEAD')
    info = {'commit': head, 'short': head[:7] if head else None}
    if head:
        info['branch'] = git(root, 'rev-parse', '--abbrev-ref', 'HEAD')
        log = git(root, 'log', '-1', '--format=%cI%x09%s')
        if log and '\t' in log:
            info['date'], info['subject'] = log.split('\t', 1)
        dirty = git(root, 'status', '--porcelain', '--', 'game')
        info['dirty'] = [re.sub(r'^\s*\S+\s+', '', l) for l in (dirty or '').splitlines() if l.strip()]
    return info


def scan(root):
    game = os.path.join(root, 'game')
    if not os.path.isdir(game):
        raise SystemExit(f'no game/ folder under {root}')
    idx = {'v': VERSION, 'root': os.path.basename(os.path.abspath(root)), 'scanned': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
           'git': provenance(root), 'files': {}, 'say': [], 'choices': [], 'barks': [], 'hints': [], 'prizes': [],
           'notes': [], 'state': {}, 'rooms': [], 'problems': [], 'unplaced': [], 'regions': {}, 'aliases': {}}
    for fname in sorted(os.listdir(game)):
        if not fname.endswith('.js'):
            continue
        path = os.path.join(game, fname)
        data = open(path, 'rb').read()
        idx['files'][fname] = {'sha': hashlib.sha1(data).hexdigest()[:12], 'bytes': len(data),
                               'lines': data.count(b'\n') + 1, 'mtime': int(os.path.getmtime(path))}
        try:
            out, state, rooms, problems, aliases = scan_file(path, fname)
        except Exception as e:  # never let one file sink the index
            idx['problems'].append({'file': fname, 'line': 0, 'msg': f'skipped: {e}'})
            continue
        region = FILE_REGIONS.get(fname)
        has_text = any(out[k] for k in ('say', 'choices', 'barks'))
        if region is None and has_text and fname not in NO_TEXT_FILES:
            idx['unplaced'].append(fname)
        idx['regions'][fname] = region
        if aliases:
            idx['aliases'][fname] = aliases
        for key in ('say', 'choices', 'barks', 'hints', 'prizes', 'notes'):
            for rec in out[key]:
                rec['room'] = region
                idx[key].append(rec)
        for k2, v in state.items():
            rec = idx['state'].setdefault(k2, {'set': [], 'read': []})
            rec['set'].extend(v['set']); rec['read'].extend(v['read'])
        idx['rooms'].extend(rooms)
        idx['problems'].extend(problems)
    speakers = {}
    for rec in idx['say']:
        for it in rec['items']:
            seen = set()
            for v in it['v']:
                w = v['who']
                if w in seen:
                    continue
                seen.add(w)
                s = speakers.setdefault(w, {'lines': 0, 'words': 0, 'max': 0, 'files': []})
                n = len(v['text'].split())
                s['lines'] += 1; s['words'] += n; s['max'] = max(s['max'], n)
                if rec['file'] not in s['files']:
                    s['files'].append(rec['file'])
    idx['speakers'] = speakers
    idx['font'], idx['geom'] = read_lettering(game)
    idx['counts'] = {k: len(idx[k]) for k in ('say', 'choices', 'barks', 'hints', 'prizes')}
    idx['counts']['boxes'] = sum(len(r['items']) for r in idx['say'])
    idx['counts']['dynamic'] = sum(1 for r in idx['say'] if r.get('dynamic'))
    idx['counts']['state'] = len(idx['state'])
    return idx


def read_lettering(game):
    """The game's own glyph table and dialogue-box geometry, so previews match it."""
    font, geom = {}, {}
    def src(name):
        try:
            return open(os.path.join(game, name), encoding='utf-8').read()
        except OSError:
            return ''
    paint = src('05-paint.js')
    m = re.search(r'const\s+font\s*=\s*\{([\s\S]*?)\n\};', paint)
    if m:
        for q1, q2, bare, hexs in re.findall(r"(?:'(.)'|\"(.)\"|([A-Za-z0-9]))\s*:\s*'([0-9a-fA-F]{14})'", m.group(1)):
            font[q1 or q2 or bare] = hexs.lower()
    def line_of(text, pos):
        return text.count('\n', 0, pos) + 1
    render = src('06-render.js')
    m = re.search(r"box\((\d+),(\d+),(\d+),(\d+)\);pix\(lines\[0\]\[0\],(\d+),(\d+),3,gold,'left'\);prose\(lines\[0\]\[1\],(\d+),(\d+),(\d+),(\d+)\)", render)
    if m:
        v = list(map(int, m.groups()))
        g = {'box': v[0:4], 'name': v[4:6], 'text': v[6:10], 'src': f'06-render.js:{line_of(render, m.start())}'}
        pm = re.search(r"'E >',(\d+),(\d+)", render[m.end():m.end() + 200])
        if pm:
            g['prompt'] = [int(pm.group(1)), int(pm.group(2))]
        geom['standard'] = g
    menu = src('23-town-menu.js')
    m = re.search(r"box\((\d+),(\d+),(\d+),(\d+),'(#[0-9a-fA-F]+)','(#[0-9a-fA-F]+)'\);\s*pix\(speaker,(\d+),(\d+),3,gold,'left'\);prose\(text,(\d+),(\d+),(\d+),(\d+)\)", menu)
    if m:
        v = m.groups()
        g = {'box': list(map(int, v[0:4])), 'fill': v[4], 'stroke': v[5], 'name': list(map(int, v[6:8])), 'text': list(map(int, v[8:12])), 'src': f'23-town-menu.js:{line_of(menu, m.start())}'}
        pm = re.search(r"'E >',(\d+),(\d+)", menu[m.end():m.end() + 200])
        if pm:
            g['prompt'] = [int(pm.group(1)), int(pm.group(2))]
        geom['town'] = g
    m = re.search(r"box\((\d+),(\d+),(\d+),(\d+),'(#[0-9a-fA-F]+)','(#[0-9a-fA-F]+)'\);\s*pix\(m\.title,(\d+),(\d+),3,gold,'left'\);prose\(m\.text,(\d+),(\d+),(\d+),(\d+)\);\s*m\.options\.forEach\(\(\[label\],i\)=>btn\(label,(\d+),(\d+)\+i\*(\d+),(\d+),(\d+)", menu)
    if m:
        v = m.groups()
        geom['choice'] = {'box': list(map(int, v[0:4])), 'fill': v[4], 'stroke': v[5], 'name': list(map(int, v[6:8])), 'text': list(map(int, v[8:12])),
                          'btn': list(map(int, v[12:17])), 'src': f'23-town-menu.js:{line_of(menu, m.start())}'}
    return font, geom


def summary(idx):
    c = idx['counts']
    g = idx['git']
    print(f"{idx['root']} @ {g.get('short') or 'no git'} {g.get('branch') or ''}  scanned {idx['scanned']}")
    print(f"say() {c['say']} calls, {c['boxes']} boxes ({c['dynamic']} built at runtime) · choices {c['choices']} · barks {c['barks']} · hints {c['hints']} · prizes {c['prizes']} · state {c['state']}")
    top = sorted(idx['speakers'].items(), key=lambda kv: -kv[1]['lines'])[:14]
    print('speakers: ' + ', '.join(f"{k} {v['lines']}" for k, v in top))
    flags = sorted(k for k in idx['state'] if k.startswith('flags.'))
    print(f'flags ({len(flags)}): ' + ' '.join(f[6:] for f in flags))
    print(f"lettering: {len(idx['font'])} glyphs · boxes read: " + ', '.join(f"{k} ({v['src']})" for k, v in idx['geom'].items()))
    if idx['unplaced']:
        print('unplaced files: ' + ', '.join(idx['unplaced']))
    for p in idx['problems'][:20]:
        print(f"problem {p['file']}:{p['line']} {p['msg']}")


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('-')]
    root = args[0] if args else '.'
    idx = scan(root)
    if '-o' in sys.argv:
        dest = sys.argv[sys.argv.index('-o') + 1]
        with open(dest, 'w', encoding='utf-8') as f:
            json.dump(idx, f, ensure_ascii=False, separators=(',', ':'))
    if '--summary' in sys.argv or '-o' not in sys.argv:
        summary(idx)
