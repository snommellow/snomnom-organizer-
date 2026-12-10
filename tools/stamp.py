#!/usr/bin/env python3
"""Stamps a version on the page's own files so browsers and the offline copy
always get the right ones.  python3 tools/stamp.py next

- joins themes/*.css (one file per theme) into css/themes.css and js/themes.js
- adds ?v=<hash> to every css/ and js/ file index.html loads
- fills sw.js with that file list and a cache name for this version
- writes the list of saved-data names the scripts use (for Settings > Data)
"""
import hashlib, json, os, re, sys
root = sys.argv[1]
idx = os.path.join(root, 'index.html')

def themes():
    """One theme, one file. The comment on top names it, the first block holds its 15 colours."""
    d = os.path.join(root, 'themes')
    if not os.path.isdir(d): return
    need = ['background-primary', 'background-secondary', 'background-info', 'background-success', 'background-danger',
            'text-primary', 'text-secondary', 'text-tertiary', 'text-info', 'text-success', 'text-danger',
            'border-primary', 'border-secondary', 'border-tertiary', 'border-info']
    out, css = [], []
    for f in sorted(os.listdir(d)):
        if not f.endswith('.css'): continue
        tid = f[:-4]; s = open(os.path.join(d, f), encoding='utf-8').read()
        m = re.match(r'\s*/\*(.*?)\*/', s, re.S)
        if not m: sys.exit(f'themes/{f}: needs a comment on top with name, about, icon and kind')
        info = dict((k.strip().lower(), v.strip()) for k, v in (l.split(':', 1) for l in m.group(1).splitlines() if ':' in l))
        if not re.fullmatch(r'[a-z0-9]+', tid): sys.exit(f'themes/{f}: use only small letters and numbers in the file name')
        for k in ('name', 'about', 'kind'):
            if not info.get(k): sys.exit(f'themes/{f}: missing "{k}:"')
        if info['kind'] not in ('light', 'dark'): sys.exit(f'themes/{f}: kind must be light or dark')
        cols = [re.search(r'--color-%s:\s*([^;}\n]+)' % n, s) for n in need]
        miss = [n for n, c in zip(need, cols) if not c]
        if miss: sys.exit(f'themes/{f}: missing colours: ' + ', '.join(miss))
        if set(re.findall(r'data-theme="?(\w+)', s)) != {tid}: sys.exit(f'themes/{f}: every rule must be for [data-theme={tid}]')
        t = {'id': tid, 'label': info['name'], 'desc': info['about'], 'light': int(info['kind'] == 'light')}
        if info.get('icon', 'none') != 'none': t['ic'] = info['icon']
        tags = [x.strip() for x in info.get('groups', '').split(',') if x.strip() and x.strip() != 'none']
        if tags: t['tags'] = tags
        gr = []
        for n in range(1, 9):
            g = info.get(f'grade {n}')
            if not g: break
            a, b, glow = [x.strip() for x in g.split(' / ')]
            gr.append(dict(zip(('bg', 'color', 'dkBg', 'dkColor', 'dkGlow'), a.split() + b.split() + [glow])))
        if gr: t['gr'] = gr
        t['c'] = [c.group(1).strip() for c in cols]
        out.append((int(info.get('order', 9999)), tid, t))
        b = re.sub(r'/\*.*?\*/', '', s, flags=re.S)
        css.append(re.sub(r'\s*([{};])\s*', r'\1', re.sub(r'\s+', ' ', b)).replace(': ', ':').replace(';}', '}').strip())
    out.sort(key=lambda x: x[:2])
    w = lambda p, s: open(os.path.join(root, p), 'w', encoding='utf-8').write(s)
    note = '/* Made by tools/stamp.py from next/themes. Edit the theme files, not this one. */\n'
    w('css/themes.css', note + '\n'.join(css) + '\n')
    w('js/themes.js', note + 'window._THEMES=' + json.dumps([t for _, _, t in out], ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(len(out), 'themes')
themes()
h = open(idx, encoding='utf-8').read()
ref = re.compile(r'((?:src|href)=")((?:css|js)/[\w.-]+\.(?:css|js))(?:\?v=\w+)?(")')
assets, keys, allh = [], set(), hashlib.sha1()
def stamp(m):
    p = m.group(2); b = open(os.path.join(root, p), 'rb').read()
    v = hashlib.sha1(b).hexdigest()[:10]; allh.update(p.encode() + v.encode())
    assets.append(f'./{p}?v={v}')
    p.endswith('.js') and keys.update(re.findall(rb'snomnom_[a-z0-9_]+', b))
    return f'{m.group(1)}{p}?v={v}{m.group(3)}'
h = ref.sub(stamp, h)
keys.update(re.findall(r'snomnom_[a-z0-9_]+', h))
kl = sorted(k.decode() if isinstance(k, bytes) else k for k in keys)
import subprocess, datetime
try:
    # build number: how many times this page has been published, counting the one being stamped now
    n = int(subprocess.run(['git', 'rev-list', '--count', 'HEAD', '--', root], capture_output=True, text=True).stdout.strip() or 0) + 1
except Exception:
    n = 0
bld = {'n': n, 'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M')}
tag = '<script id=dt-keys>window._dtKeys=' + json.dumps(kl) + ';window._BUILD=' + json.dumps(bld) + '</script>'
h = re.sub(r'<script id=dt-keys>.*?</script>', '', h)
i = re.search(r'<script (?:defer )?src="js/', h).start()
h = h[:i] + tag + h[i:]
allh.update(tag.encode())
open(idx, 'w', encoding='utf-8').write(h)
ver = allh.hexdigest()[:10]
swt = open(os.path.join(root, 'sw.js'), encoding='utf-8').read()
swt = re.sub(r'const CACHE = "snomnom-[^"]*";', f'const CACHE = "snomnom-{ver}";', swt)
swt = re.sub(r'const ASSETS = .*?;\n', 'const ASSETS = ' + json.dumps(assets) + ';\n', swt, count=1)
open(os.path.join(root, 'sw.js'), 'w', encoding='utf-8').write(swt)
print('version', ver, '-', len(assets), 'files')
