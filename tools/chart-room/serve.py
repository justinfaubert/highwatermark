#!/usr/bin/env python3
"""The chart room, run from a checkout of the High-Water Mark.

    python3 tools/chart-room/serve.py

Opens the room in your browser at http://127.0.0.1:8765. It reads the game's
text from game/*.js in the freshest checkout of the repo (main or any of its
worktrees) and reads it again whenever a file there changes. Cards, notes,
scenes and handoffs are plain files in room/ at the top of the repo, so they
diff, merge and commit like everything else. Nothing under game/ is ever
written. Standard library only; Python 3.9 or newer.

Options:
    --repo PATH      the checkout to keep the room in (default: the repo this
                     file sits in, or "repo" in chart-room.json beside it)
    --game PATH      read the game from this checkout instead of the freshest
    --room PATH      keep the room somewhere other than REPO/room
    --port N         default 8765
    --no-open        don't open a browser
    --model NAME     Claude model for the API backend (default claude-sonnet-5-6)
    --ollama NAME    Ollama model to ask (default: the first one installed)
"""
import argparse
import hashlib
import hmac
import json
import os
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gamescan  # noqa: E402

SITE = os.path.join(HERE, 'site')
SEED = os.path.join(HERE, 'seed')
KINDS = {'cards': '.md', 'notes': '.md', 'scenes': '.fountain'}
ID_RE = re.compile(r'^[A-Za-z0-9][A-Za-z0-9_-]{0,90}$')
TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
         '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
         '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.svg': 'image/svg+xml', '.md': 'text/markdown; charset=utf-8'}
CARD_FIELDS = ['title', 'col', 'tags', 'links', 'src', 'who', 'editedBy', 'at', 'order', 'edited']
NOTE_FIELDS = ['entity', 'who', 'at']
LISTS = {'tags', 'links'}
NUMS = {'at', 'order', 'edited'}


def git(root, *args, timeout=8):
    try:
        r = subprocess.run(['git', '-C', root, '--no-optional-locks', *args], capture_output=True, text=True, timeout=timeout)
        return r.stdout.strip() if r.returncode == 0 else None
    except Exception:
        return None


def newest(game):
    try:
        return max((os.path.getmtime(os.path.join(game, f)) for f in os.listdir(game) if f.endswith('.js')), default=0)
    except OSError:
        return 0


def atomic_write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=os.path.dirname(path), prefix='.tmp-')
    with os.fdopen(fd, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)
    os.replace(tmp, path)


def front(fields, data, body):
    out = ['---']
    for k in fields:
        if k not in data or data[k] in (None, '', []):
            continue
        v = data[k]
        if k in LISTS:
            v = ', '.join(str(x).replace(',', ' ') for x in v)
        out.append(f'{k}: {str(v).replace(chr(10), " ").strip()}')
    out.append('---')
    return '\n'.join(out) + '\n' + (body or '').rstrip() + '\n'


def unfront(text):
    data, body = {}, text
    m = re.match(r'^---\n([\s\S]*?)\n---\n?', text)
    if m:
        for line in m.group(1).split('\n'):
            if ':' not in line:
                continue
            k, v = line.split(':', 1)
            k, v = k.strip(), v.strip()
            if k in LISTS:
                data[k] = [x.strip() for x in v.split(',') if x.strip()]
            elif k in NUMS:
                try:
                    data[k] = int(float(v))
                except ValueError:
                    data[k] = v
            else:
                data[k] = v
        body = text[m.end():]
    return data, body.strip('\n')


class Room:
    def __init__(self, args):
        cfg = {}
        cfg_path = os.path.join(HERE, 'chart-room.json')
        if os.path.exists(cfg_path):
            with open(cfg_path, encoding='utf-8') as f:
                cfg = json.load(f)
        def rel(p):
            return os.path.abspath(os.path.join(HERE, os.path.expanduser(p))) if p else None
        repo = os.path.abspath(os.path.expanduser(args.repo)) if args.repo else rel(cfg.get('repo')) or git(HERE, 'rev-parse', '--show-toplevel')
        if not repo or not os.path.isdir(os.path.join(repo, 'game')):
            raise SystemExit('Can’t find the game. Run this from inside a checkout of highwatermark, or pass --repo PATH (the folder with game/ in it).')
        self.repo = repo
        self.room = os.path.abspath(os.path.expanduser(args.room)) if args.room else rel(cfg.get('room')) or os.path.join(repo, 'room')
        self.pinned = os.path.abspath(os.path.expanduser(args.game)) if args.game else None
        self.model = args.model or cfg.get('model') or os.environ.get('HWM_MODEL') or 'claude-sonnet-5-6'
        self.ollama_model = args.ollama or cfg.get('ollama')
        self.token = secrets.token_urlsafe(24)
        self.lock = threading.Lock()
        self.index, self.index_sig, self.index_v, self.checked = None, None, 0, 0
        self.sources, self.sources_at = [], 0
        self.jobs = {}
        self.backends, self.backends_at = [], 0

    # ---------------------------------------------------------------- sources
    def discover(self):
        if time.time() - self.sources_at < 10 and self.sources:
            # the list of checkouts is cached; which one is freshest is not
            for src in self.sources:
                src['newest'] = int(newest(os.path.join(src['path'], 'game')))
            self.sources.sort(key=lambda x: -x['newest'])
            return self.sources
        seen, out = set(), []
        def add(path, branch=None):
            path = os.path.abspath(path)
            if path in seen or not os.path.isdir(os.path.join(path, 'game')):
                return
            seen.add(path)
            out.append({'path': path, 'name': os.path.basename(path), 'branch': branch or git(path, 'rev-parse', '--abbrev-ref', 'HEAD'),
                        'newest': int(newest(os.path.join(path, 'game')))})
        add(self.repo)
        porcelain = git(self.repo, 'worktree', 'list', '--porcelain') or ''
        for block in porcelain.split('\n\n'):
            m = re.search(r'^worktree (.+)$', block, re.M)
            b = re.search(r'^branch refs/heads/(.+)$', block, re.M)
            if m and 'prunable' not in block:
                add(m.group(1), b.group(1) if b else None)
        if self.pinned:
            add(self.pinned)
        out.sort(key=lambda s: -s['newest'])
        self.sources, self.sources_at = out, time.time()
        return out

    def source(self):
        srcs = self.discover()
        if self.pinned:
            return next((s for s in srcs if s['path'] == self.pinned), {'path': self.pinned, 'name': os.path.basename(self.pinned), 'branch': None, 'newest': 0})
        return srcs[0] if srcs else {'path': self.repo, 'name': os.path.basename(self.repo), 'branch': None, 'newest': 0}

    def game_sig(self, root):
        game = os.path.join(root, 'game')
        parts = [root]
        try:
            for f in sorted(os.listdir(game)):
                if f.endswith('.js'):
                    st = os.stat(os.path.join(game, f))
                    parts.append(f'{f}:{st.st_mtime_ns}:{st.st_size}')
        except OSError:
            pass
        return hashlib.sha1('|'.join(parts).encode()).hexdigest()[:16]

    def current_index(self):
        with self.lock:
            if time.time() - self.checked > 1.2 or self.index is None:
                self.checked = time.time()
                src = self.source()
                sig = self.game_sig(src['path'])
                if sig != self.index_sig:
                    try:
                        idx = gamescan.scan(src['path'])
                        idx['source'] = src
                        self.index, self.index_sig = idx, sig
                        self.index_v += 1
                        print(f"  read the game from {src['name']} ({idx['counts']['boxes']} boxes, {idx['counts']['choices']} menus)", flush=True)
                    except Exception as e:  # keep the last good index
                        print(f'  could not read the game: {e}', flush=True)
                        if self.index is None:
                            self.index = {'error': str(e), 'say': [], 'choices': [], 'barks': [], 'hints': [], 'prizes': [], 'state': {}, 'speakers': {}, 'counts': {}}
                        self.index_sig = sig
            return self.index

    # ---------------------------------------------------------------- the room's files
    def kind_dir(self, kind):
        return os.path.join(self.room, kind)

    def materialize(self, kind):
        d = self.kind_dir(kind)
        seed = os.path.join(SEED, kind)
        if not os.path.isdir(d):
            os.makedirs(d, exist_ok=True)
            if os.path.isdir(seed):
                for f in os.listdir(seed):
                    if not f.startswith('.'):
                        shutil.copy2(os.path.join(seed, f), os.path.join(d, f))

    def folder_for(self, kind):
        d = self.kind_dir(kind)
        if os.path.isdir(d):
            return d
        seed = os.path.join(SEED, kind)
        return seed if os.path.isdir(seed) else None

    def version(self, kind):
        d = self.folder_for(kind)
        if not d:
            return '0'
        h = hashlib.sha1(d.encode())
        for f in sorted(os.listdir(d)):
            if f.endswith(KINDS[kind]):
                st = os.stat(os.path.join(d, f))
                h.update(f'{f}:{st.st_mtime_ns}:{st.st_size}'.encode())
        return h.hexdigest()[:12]

    def items(self, kind):
        d = self.folder_for(kind)
        out = []
        if not d:
            return out
        ext = KINDS[kind]
        for f in sorted(os.listdir(d)):
            if not f.endswith(ext) or f.startswith('.'):
                continue
            path = os.path.join(d, f)
            try:
                text = open(path, encoding='utf-8').read()
            except OSError:
                continue
            mt = int(os.path.getmtime(path) * 1000)
            iid = f[:-len(ext)]
            if kind == 'scenes':
                m = re.search(r'^Writer:\s*(.+)$', text.split('\n\n', 1)[0], re.M)
                out.append({'id': iid, 'data': {'text': text, 'who': m.group(1).strip() if m else '', 'at': mt}})
            else:
                data, body = unfront(text)
                data['body' if kind == 'cards' else 'text'] = body
                data.setdefault('at', mt)
                out.append({'id': iid, 'data': data})
        return out

    def path_for(self, kind, iid):
        if kind not in KINDS or not ID_RE.match(iid):
            raise ValueError('bad id')
        return os.path.join(self.kind_dir(kind), iid + KINDS[kind])

    def put(self, kind, iid, data):
        path = self.path_for(kind, iid)
        self.materialize(kind)
        if kind == 'scenes':
            text = str(data.get('text', ''))
        elif kind == 'cards':
            text = front(CARD_FIELDS, data, data.get('body', ''))
        else:
            text = front(NOTE_FIELDS, data, data.get('text', ''))
        atomic_write(path, text)

    def delete(self, kind, iid):
        path = self.path_for(kind, iid)
        self.materialize(kind)
        if os.path.exists(path):
            os.remove(path)

    def handoff(self, iid, md):
        if not ID_RE.match(iid):
            raise ValueError('bad id')
        path = os.path.join(self.room, 'handoffs', iid + '.md')
        atomic_write(path, md)
        return os.path.relpath(path, self.repo)

    def room_status(self):
        out = git(self.repo, 'status', '--porcelain', '--', os.path.relpath(self.room, self.repo)) if self.room.startswith(self.repo) else None
        return [re.sub(r'^\s*\S+\s+', '', l) for l in (out or '').splitlines() if l.strip()]

    # ---------------------------------------------------------------- asking
    def find_backends(self):
        if time.time() - self.backends_at < 30:
            return self.backends
        out = []
        if shutil.which('claude'):
            out.append({'id': 'claude-code', 'label': 'Claude', 'via': 'Claude Code'})
        if os.environ.get('ANTHROPIC_API_KEY'):
            out.append({'id': 'api', 'label': 'Claude', 'via': f'the API ({self.model})'})
        try:
            with urllib.request.urlopen('http://127.0.0.1:11434/api/tags', timeout=0.6) as r:
                models = [m['name'] for m in json.load(r).get('models', [])]
            if models:
                name = self.ollama_model if self.ollama_model in models else models[0]
                out.append({'id': 'ollama', 'label': name.split(':')[0], 'via': 'Ollama', 'model': name})
        except Exception:
            pass
        self.backends, self.backends_at = out, time.time()
        return out

    def ask(self, prompt, backend=None):
        bs = self.find_backends()
        b = next((x for x in bs if x['id'] == backend), bs[0] if bs else None)
        if not b:
            raise ValueError('no model reachable')
        jid = secrets.token_hex(6)
        job = {'text': '', 'done': False, 'error': None, 'proc': None, 'stop': False, 'backend': b, 'started': time.time()}
        self.jobs[jid] = job
        threading.Thread(target=self._run, args=(job, b, prompt), daemon=True).start()
        for k in [k for k, j in self.jobs.items() if j['done'] and time.time() - j['started'] > 600]:
            self.jobs.pop(k, None)
        return jid

    def _run(self, job, b, prompt):
        try:
            if b['id'] == 'claude-code':
                tmp = tempfile.mkdtemp(prefix='chart-room-ask-')
                p = subprocess.Popen(['claude', '-p', '--output-format', 'text'], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                     stderr=subprocess.PIPE, cwd=tmp, text=True)
                job['proc'] = p
                p.stdin.write(prompt); p.stdin.close()
                for chunk in iter(lambda: p.stdout.read(64), ''):
                    job['text'] += chunk
                    if job['stop']:
                        p.terminate(); break
                p.wait(timeout=600)
                if p.returncode not in (0, None) and not job['stop'] and not job['text'].strip():
                    job['error'] = (p.stderr.read() or 'Claude Code stopped without an answer.').strip()[:400]
                shutil.rmtree(tmp, ignore_errors=True)
            elif b['id'] == 'api':
                body = json.dumps({'model': self.model, 'max_tokens': 1600, 'messages': [{'role': 'user', 'content': prompt}]}).encode()
                req = urllib.request.Request('https://api.anthropic.com/v1/messages', data=body, headers={
                    'x-api-key': os.environ['ANTHROPIC_API_KEY'], 'anthropic-version': '2023-06-01', 'content-type': 'application/json'})
                with urllib.request.urlopen(req, timeout=300) as r:
                    res = json.load(r)
                job['text'] = ''.join(c.get('text', '') for c in res.get('content', []) if c.get('type') == 'text')
            elif b['id'] == 'ollama':
                body = json.dumps({'model': b['model'], 'prompt': prompt, 'stream': True}).encode()
                req = urllib.request.Request('http://127.0.0.1:11434/api/generate', data=body, headers={'content-type': 'application/json'})
                with urllib.request.urlopen(req, timeout=600) as r:
                    for line in r:
                        if job['stop']:
                            break
                        if line.strip():
                            d = json.loads(line)
                            job['text'] += d.get('response', '')
                            if d.get('done'):
                                break
        except Exception as e:
            job['error'] = str(e)[:400]
        finally:
            job['done'] = True


def make_handler(room, port):
    hosts = {f'127.0.0.1:{port}', f'localhost:{port}'}

    class H(BaseHTTPRequestHandler):
        server_version = 'ChartRoom/1'

        def log_message(self, fmt, *a):
            pass

        def send(self, code, body=b'', ctype='application/json; charset=utf-8', cache=False):
            if isinstance(body, (dict, list)):
                body = json.dumps(body, ensure_ascii=False).encode()
            elif isinstance(body, str):
                body = body.encode()
            self.send_response(code)
            self.send_header('Content-Type', ctype)
            self.send_header('Content-Length', str(len(body)))
            self.send_header('Cache-Control', 'max-age=300' if cache else 'no-store')
            self.send_header('X-Content-Type-Options', 'nosniff')
            self.send_header('Referrer-Policy', 'no-referrer')
            self.end_headers()
            if self.command != 'HEAD':
                self.wfile.write(body)

        def guard(self, api):
            if self.headers.get('Host') not in hosts:
                self.send(421, {'error': 'wrong host'}); return False
            if api and not hmac.compare_digest(self.headers.get('X-HWM-Token', ''), room.token):
                self.send(403, {'error': 'missing token'}); return False
            return True

        def body(self):
            n = int(self.headers.get('Content-Length') or 0)
            if n > 4_000_000:
                raise ValueError('too large')
            return json.loads(self.rfile.read(n) or b'{}')

        def do_HEAD(self):
            self.do_GET()

        def do_GET(self):
            path = self.path.split('?', 1)[0]
            if path.startswith('/api/'):
                if not self.guard(True):
                    return
                return self.api_get(path[5:])
            if not self.guard(False):
                return
            if path == '/favicon.ico':
                return self.send(204, b'', 'image/x-icon')
            rel = 'index.html' if path in ('/', '') else path.lstrip('/')
            full = os.path.realpath(os.path.join(SITE, rel))
            if not full.startswith(os.path.realpath(SITE) + os.sep) or not os.path.isfile(full):
                return self.send(404, {'error': 'not found'})
            data = open(full, 'rb').read()
            if rel == 'index.html':
                data = data.replace(b'<head>', f'<head>\n<meta name="hwm-local" content="{room.token}">'.encode(), 1)
            self.send(200, data, TYPES.get(os.path.splitext(full)[1], 'application/octet-stream'), cache=rel.startswith(('art/', 'sprites/', 'fonts/')))

        def api_get(self, p):
            q = dict(x.split('=', 1) for x in self.path.split('?', 1)[1].split('&') if '=' in x) if '?' in self.path else {}
            if p == 'version':
                idx = room.current_index()
                return self.send(200, {'index': room.index_v, 'room': {k: room.version(k) for k in KINDS}, 'scanned': idx.get('scanned')})
            if p == 'index':
                return self.send(200, room.current_index())
            if p == 'status':
                src = room.source()
                bs = room.find_backends()
                return self.send(200, {'repo': room.repo, 'room': room.room, 'source': src, 'sources': room.discover(), 'pinned': bool(room.pinned),
                                       'ask': bs, 'askNote': None if bs else 'No model is reachable from this computer. Install Claude Code, set ANTHROPIC_API_KEY, or run Ollama, then reload.',
                                       'uncommitted': room.room_status()})
            if p.startswith('items/'):
                kind = p[6:]
                if kind not in KINDS:
                    return self.send(404, {'error': 'unknown kind'})
                return self.send(200, room.items(kind))
            if p.startswith('ask/'):
                job = room.jobs.get(p[4:])
                if not job:
                    return self.send(404, {'error': 'no such question'})
                return self.send(200, {'text': job['text'], 'done': job['done'], 'error': job['error']})
            if p == 'code':
                idx = room.current_index()
                f = urllib_unquote(q.get('file', ''))
                if f not in (idx.get('files') or {}):
                    return self.send(404, {'error': 'unknown file'})
                line = int(q.get('line', '1') or 1)
                lines = open(os.path.join(room.source()['path'], 'game', f), encoding='utf-8', errors='replace').read().split('\n')
                a = max(0, line - 13)
                return self.send(200, {'file': f, 'start': a + 1, 'lines': lines[a:a + 26]})
            return self.send(404, {'error': 'not found'})

        def do_PUT(self):
            p = self.path.split('?', 1)[0]
            if not self.guard(True):
                return
            m = re.match(r'^/api/items/(\w+)/([^/]+)$', p)
            if not m:
                return self.send(404, {'error': 'not found'})
            try:
                room.put(m.group(1), urllib_unquote(m.group(2)), self.body())
            except ValueError as e:
                return self.send(400, {'error': str(e)})
            except OSError as e:
                return self.send(500, {'error': str(e)})
            self.send(200, {'ok': True})

        def do_DELETE(self):
            p = self.path.split('?', 1)[0]
            if not self.guard(True):
                return
            m = re.match(r'^/api/items/(\w+)/([^/]+)$', p)
            if not m:
                return self.send(404, {'error': 'not found'})
            try:
                room.delete(m.group(1), urllib_unquote(m.group(2)))
            except ValueError as e:
                return self.send(400, {'error': str(e)})
            except OSError as e:
                return self.send(500, {'error': str(e)})
            self.send(200, {'ok': True})

        def do_POST(self):
            p = self.path.split('?', 1)[0]
            if not self.guard(True):
                return
            try:
                data = self.body()
            except ValueError as e:
                return self.send(400, {'error': str(e)})
            if p == '/api/ask':
                try:
                    return self.send(200, {'id': room.ask(str(data.get('prompt', '')), data.get('backend'))})
                except ValueError as e:
                    return self.send(503, {'error': str(e)})
            m = re.match(r'^/api/ask/(\w+)/stop$', p)
            if m:
                job = room.jobs.get(m.group(1))
                if job:
                    job['stop'] = True
                    if job.get('proc'):
                        try:
                            job['proc'].terminate()
                        except Exception:
                            pass
                return self.send(200, {'ok': True})
            m = re.match(r'^/api/handoff/([^/]+)$', p)
            if m:
                try:
                    return self.send(200, {'path': room.handoff(urllib_unquote(m.group(1)), str(data.get('markdown', '')))})
                except (ValueError, OSError) as e:
                    return self.send(400, {'error': str(e)})
            if p == '/api/source':
                want = os.path.abspath(str(data.get('path', '')))
                if not any(s['path'] == want for s in room.discover()):
                    return self.send(400, {'error': 'not a checkout of this repo'})
                room.pinned = want
                room.checked = 0
                return self.send(200, {'ok': True})
            return self.send(404, {'error': 'not found'})

    return H


def urllib_unquote(s):
    from urllib.parse import unquote
    return unquote(s)


def main():
    ap = argparse.ArgumentParser(description='Open the High-Water Mark chart room.')
    ap.add_argument('--repo'); ap.add_argument('--game'); ap.add_argument('--room')
    ap.add_argument('--port', type=int, default=8765); ap.add_argument('--no-open', action='store_true')
    ap.add_argument('--model'); ap.add_argument('--ollama')
    args = ap.parse_args()
    room = Room(args)
    server, port = None, args.port
    for port in range(args.port, args.port + 12):
        try:
            server = ThreadingHTTPServer(('127.0.0.1', port), make_handler(room, port))
            break
        except OSError:
            continue
    if not server:
        raise SystemExit(f'Ports {args.port}–{args.port + 11} are all in use.')
    server.daemon_threads = True
    idx = room.current_index()
    src = room.source()
    bs = room.find_backends()
    url = f'http://127.0.0.1:{port}/'
    print(f'\nThe chart room is open at {url}')
    print(f"  reading the game from  {src['path']}{' (' + src['branch'] + ')' if src.get('branch') else ''}")
    print(f'  keeping the room in    {room.room}{"" if os.path.isdir(room.room) else "  (created when you first save)"}')
    print('  asking                 ' + (f"{bs[0]['label']} via {bs[0]['via']}" if bs else 'no model found: install Claude Code, set ANTHROPIC_API_KEY or run Ollama'))
    print(f"  the game says          {idx.get('counts', {}).get('boxes', 0)} boxes, {idx.get('counts', {}).get('choices', 0)} menus, {len([k for k in idx.get('state', {}) if k.startswith('flags.')])} flags")
    print('Ctrl+C closes it.\n', flush=True)
    if not args.no_open:
        threading.Timer(0.4, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\nClosed.')


if __name__ == '__main__':
    main()
