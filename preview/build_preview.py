"""Builds the web preview (preview/site/) from the app's data. Publish site/ as the artifact.
Usage: python3 -I preview/build_preview.py   (run from the repo root; needs Pillow)"""
import base64, glob, hashlib, io, json, os, re
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = f'{ROOT}/preview'
SITE = f'{P}/site'
os.makedirs(SITE, exist_ok=True)
D = f'{ROOT}/src/data'
walks = json.load(open(f'{D}/walks.json'))
data = {'walks': walks, 'facts': json.load(open(f'{D}/facts.json')), 'glossary': json.load(open(f'{D}/glossary.json')),
        'about': json.load(open(f'{D}/about.json')), 'bookmaps': json.load(open(f'{D}/bookmaps.json')) if os.path.exists(f'{D}/bookmaps.json') else {}, 'routes': json.load(open(f'{D}/routes.json')) if os.path.exists(f'{D}/routes.json') else {}, 'bookwarp': json.load(open(f'{D}/bookwarp.json')) if os.path.exists(f'{D}/bookwarp.json') else {}, 'trial': {'walkId': 'IV', 'freeStops': 5}}
open(f'{SITE}/data.js', 'w').write('window.WW=' + json.dumps(data, ensure_ascii=False) + ';')


def enc(f, mx, q):
    im = Image.open(f'{ROOT}/assets/book/{f}').convert('RGB')
    im.thumbnail((mx, mx))
    b = io.BytesIO()
    im.save(b, 'JPEG', quality=q, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


head = 'window.WWIMG=window.WWIMG||{};Object.assign(window.WWIMG,'
for w in walks:
    files = {p['file'] for s in w['stops'] for p in s['photos']}
    open(f"{SITE}/img-{w['id']}.js", 'w').write(head + json.dumps({f: enc(f, 560, 68) for f in files}) + ');')
open(f'{SITE}/covers.js', 'w').write(head + json.dumps({w['cover']: enc(w['cover'], 800, 72) for w in walks if w.get('cover')}) + ');')
open(f'{SITE}/bookmaps.js', 'w').write(head + json.dumps({f: enc(f, 1300, 72) for f in sorted({w['bookMap'] for w in walks if w.get('bookMap')} | {p['file'] for g in json.load(open(f'{D}/bookmaps.json')).values() for p in g.get('pages', [])})}) + ');')
tiles = {}
for p in glob.glob(f'{P}/tiles/osm/*/*/*.png'):
    z, x, y = p.split('/')[-3:]
    tiles[f'{z}/{x}/{y[:-4]}'] = 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
open(f'{SITE}/tiles.js', 'w').write('window.WWTILES=' + json.dumps(tiles) + ';')
# Book maps warped onto real coordinates (scripts/georef/warp.py), for the street-map overlay.
warp = {}
for f in glob.glob(f'{P}/warped/*.webp'):
    warp[os.path.basename(f)[:-5]] = 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
open(f'{SITE}/warped.js', 'w').write('window.WWWARP=' + json.dumps(warp) + ';')
# Recorded narration: every stop whose paragraphs are all recorded (scripts/audio/make_narration.py) is
# joined into one file per stop, audio/<walk>/<stop>.mp3, with the start time of each part, because an
# artifact holds at most 512 files. The page plays the file and follows the parts by time.
AUD = os.environ.get('WW_AUDIO_DIR', '/home/claude/waikiki-audio')
audio = {}
if os.path.isdir(AUD):
    import subprocess, tempfile
    def dur(f):
        return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip())
    _man = json.load(open(f'{AUD}/manifest.json')) if os.path.exists(f'{AUD}/manifest.json') else {'stops': {}}
    def _prep(t):  # mirror of make_narration.py prepare()
        t = re.sub(r'\bSt\.', 'Street', t); t = re.sub(r'\bAve\.', 'Avenue', t); t = re.sub(r'\bBlvd\.', 'Boulevard', t)
        t = re.sub(r'\bRd\.', 'Road', t); t = re.sub(r'\bft\b', 'feet', t); t = re.sub(r'[*•]', '', t)
        t = t.replace(' – ', ', ').replace(' - ', ', ')
        return re.sub(r'\s+', ' ', t).strip()
    for w in walks:
        for st in w['stops']:
            texts = [f"Stop {st['n']}. {st['title']}."] + [_prep(b['text']) for b in st['blocks'] if b['kind'] in ('p', 'direction', 'tagline')]
            need = len(texts)
            src = f"{AUD}/{w['id']}/{st['id']}"
            clips = [f'{src}/{i:02d}.mp3' for i in range(need)]
            if not all(os.path.exists(c) for c in clips): continue
            # Only when every clip was recorded from today's text (a changed paragraph waits for the next run).
            got = {e['file']: e.get('hash') for e in _man['stops'].get(st['id'], [])}
            if any(got.get(f"{w['id']}/{st['id']}/{i:02d}.mp3") != hashlib.sha1((_man.get('voice', 'Sulafat') + t).encode()).hexdigest()[:12] for i, t in enumerate(texts)): continue
            os.makedirs(f"{SITE}/audio/{w['id']}", exist_ok=True)
            out = f"{SITE}/audio/{w['id']}/{st['id']}.mp3"
            if not os.path.exists(out) or os.path.getmtime(out) < max(os.path.getmtime(c) for c in clips):
                with tempfile.NamedTemporaryFile('w', suffix='.txt', delete=False) as lst:
                    lst.write(''.join(f"file '{c}'\n" for c in clips))
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst.name, '-c:a', 'libmp3lame', '-b:a', '64k', out], check=True)
                os.unlink(lst.name)
            t, starts = 0.0, []
            for c in clips: starts.append(round(t, 2)); t += dur(c)
            audio[st['id']] = starts
open(f'{SITE}/audio.js', 'w').write('window.WWAUDIO=' + json.dumps(audio) + ';')
html = open(f'{P}/template.html').read().replace('/*LEAFLET_CSS*/', open(f'{P}/leaflet.css').read())
open(f'{SITE}/index.html', 'w').write(html)
open(f'{SITE}/app.js', 'w').write(open(f'{P}/app.js').read())
print('built', len(os.listdir(SITE)), 'files')
