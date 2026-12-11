"""造形の案のページ（docs/concept3d）を撮る。
  python3 tools/concept_shots.py OUTDIR [scene ...] [--size 1280x720]
  scene の書き方：名前 か 名前:距離,yaw,pitch,注視の高さ（カメラを変えて撮る）"""
import os, sys
from playwright.sync_api import sync_playwright
from _common import ROOT, launch, serve
args = sys.argv[1:]; size = '1280x720'
if '--size' in args: i = args.index('--size'); size = args[i + 1]; del args[i:i + 2]
out = args[0]; scenes = args[1:] or ['nature', 'trees', 'arch', 'archNight', 'shrine', 'ninjaA', 'ninjaB', 'ninjaAB', 'street']
W, H = (int(x) for x in size.split('x')); os.makedirs(out, exist_ok=True)
srv = serve(ROOT, 8793)
with sync_playwright() as p:
    b = launch(p); pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=1.5)
    pg.on('pageerror', lambda e: print('PAGEERROR:', e))
    pg.on('console', lambda m: print('CONSOLE:', m.text[:300]) if m.type == 'error' else None)
    pg.goto('http://127.0.0.1:8793/docs/concept3d/index.html#nature'); pg.wait_for_function('window.__ready', timeout=60000)
    for s in scenes:
        name, _, cam = s.partition(':')
        pg.evaluate(f'__show({name!r})')
        if cam: pg.evaluate(f'__cam({cam})')
        pg.wait_for_timeout(1500)
        f = os.path.join(out, (name + ('_' + cam.replace(',', '_') if cam else '')) + '.png'); pg.screenshot(path=f); print('saved', f)
    b.close()
