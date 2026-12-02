#!/usr/bin/env python3
"""Stamps a version on the page's own files so browsers and the offline copy
always get the right ones.  python3 tools/stamp.py next

- adds ?v=<hash> to every css/ and js/ file index.html loads
- fills sw.js with that file list and a cache name for this version
- writes the list of saved-data names the scripts use (for Settings > Data)
"""
import hashlib, json, os, re, sys
root = sys.argv[1]
idx = os.path.join(root, 'index.html')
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
