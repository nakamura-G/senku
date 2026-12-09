"""Record a gameplay video of the real game, frame by frame (smooth even with slow software WebGL).
  python3 tools/record.py <scenario.json> <out.mp4> [844x390] [scale]
The game's clock is replaced by a virtual one: each captured frame advances it by exactly 1/30 s, so the
video plays at real speed whatever the rendering speed. Scenario steps (JSON list):
  ["adv", n]        run n frames and capture each one        ["skip", n]   run n frames without capturing
  ["down", key] / ["up", key]   hold / release a key (game keys: K throw, L warp, J slash, Space jump, ...)
  ["tap", key]      press a key for 2 frames (captured)      ["js", expr]  run JS (printed)
  ["click", sel]    click an element                         ["title", text] / ["title", null]  caption on / off
Same test hooks as shot.py (window.__P, __cam, __G). Needs ffmpeg."""
import os, sys, json, shutil, tempfile, subprocess
from playwright.sync_api import sync_playwright
from _common import ROOT, launch, serve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
steps = json.load(open(sys.argv[1])); out = sys.argv[2]
W, H = (int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '844x390').split('x')); SC = float(sys.argv[4]) if len(sys.argv) > 4 else 1.5
tmp = tempfile.mkdtemp(); site = os.path.join(tmp, 'site'); shutil.copytree(ROOT, site, ignore=shutil.ignore_patterns('.git', 'tools', 'docs'))
# the same hooks as shot.py
src = open(os.path.join(ROOT, 'tools', 'shot.py')).read()
f = os.path.join(site, 'index.html'); s = open(f).read()
for line in src.splitlines():
    if line.startswith('s = s.replace('): exec(line)
open(f, 'w').write(s)
CLOCK = """(()=>{let t=1000;const q=[];performance.now=()=>t;window.requestAnimationFrame=f=>{q.push(f);return q.length};
window.__adv=ms=>{t+=ms;const c=q.splice(0);for(const f of c)f(t);return q.length};
window.__title=x=>{let d=document.getElementById('__cap');if(!d){d=document.createElement('div');d.id='__cap';
d.style.cssText='position:fixed;left:50%;top:13%;transform:translateX(-50%);z-index:99999;padding:6px 16px;border-radius:8px;background:rgba(0,0,0,.55);color:#fff;font:bold 18px sans-serif;pointer-events:none;white-space:nowrap';document.body.appendChild(d)}
d.style.display=x?'block':'none';d.textContent=x||''}})()"""
frames = os.path.join(tmp, 'f'); os.makedirs(frames)
srv = serve(site, 8793)
n = 0
with sync_playwright() as p:
    b = launch(p); pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=SC, service_workers='block')
    pg.on('pageerror', lambda e: print('PAGEERROR:', e))
    pg.add_init_script(CLOCK)
    pg.goto('http://127.0.0.1:8793/index.html'); pg.wait_for_timeout(1500)
    for _ in range(10): pg.evaluate('__adv(1000/30)')
    def adv(k, cap=True):
        global n
        for _ in range(k):
            pg.evaluate('__adv(1000/30)')
            if cap: pg.screenshot(path=os.path.join(frames, '%05d.png' % n)); n += 1
    for st in steps:
        k = st[0]
        if k == 'adv': adv(st[1])
        elif k == 'skip': adv(st[1], False)
        elif k == 'down': pg.keyboard.down(st[1])
        elif k == 'up': pg.keyboard.up(st[1])
        elif k == 'tap': pg.keyboard.down(st[1]); adv(2); pg.keyboard.up(st[1])
        elif k == 'click': pg.click(st[1]); adv(3, False)
        elif k == 'title': pg.evaluate('x=>__title(x)', st[1])
        elif k == 'js': r = pg.evaluate(st[1]); print('js:', r)
        print(k, n, flush=True) if k == 'adv' and n % 150 < st[1] else None
    print('error box:', pg.inner_text('#err') or 'none')
    b.close()
srv.shutdown()
ow, oh = int(W * SC) // 2 * 2, int(H * SC) // 2 * 2
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', os.path.join(frames, '%05d.png'), '-vf', f'scale={ow}:{oh}',
                '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-preset', 'slow', '-movflags', '+faststart', out], check=True)
print('frames', n, '->', out, os.path.getsize(out) // 1024, 'KB')
shutil.rmtree(tmp, ignore_errors=True)
