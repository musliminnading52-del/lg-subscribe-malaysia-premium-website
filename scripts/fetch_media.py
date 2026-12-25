"""LG's own gallery photos, videos and owner's manual links for every model in data/catalog.json -> data/media.json + public/img/g/.
usage: python3 scripts/fetch_media.py      (run after build_catalog.py; pages are cached in data/pages/)"""
import hashlib, io, json, os, re, subprocess, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

MAX = 10  # photos per model
LG = 'https://www.lg.com'

def curl(url, *a):
    return subprocess.run(['curl', '-sSfgL', '--retry', '2', '--max-time', '90', '-A', 'Mozilla/5.0', *a, url], capture_output=True).stdout

def page(p):
    path = f'data/pages/{p["slug"]}.html'
    if not os.path.exists(path):
        raw = curl(p['url']) if p['url'].rstrip('/') != LG else b''
        open(path, 'wb').write(raw)
    return open(path, errors='replace').read()

def arrays(text, key):
    d = json.JSONDecoder()
    for m in re.finditer(f'"{key}":', text):
        try:
            yield d.raw_decode(text, m.end())[0]
        except ValueError:
            pass

def gallery(html):
    """The product's own photo strip, taken from the page data (not every picture on the page)."""
    flight = ''.join(json.loads(f'"{m}"') for m in re.findall(r'self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)', html))
    best = max((a for a in arrays(flight, 'mediaDescriptionImageList') if a), key=len, default=[])
    out = []
    for item in best:
        src = item.get('imageRef') or ''
        if re.search(r'\.(jpe?g|png|webp)$', src, re.I):
            out.append((LG + urllib.parse.quote(src), (item.get('imageAltText') or '').strip()))
    return out[:MAX]

def save(url):
    name = f'img/g/{hashlib.sha1(url.encode()).hexdigest()[:12]}.webp'
    path = f'public/{name}'
    if not os.path.exists(path):
        try:
            im = Image.open(io.BytesIO(curl(url))).convert('RGBA')
        except Exception:
            return None
        flat = Image.new('RGBA', im.size, 'white'); flat.alpha_composite(im)
        flat.thumbnail((1100, 1100)); flat.convert('RGB').save(path, 'WEBP', quality=78)
    return name

def video(vid):
    """Title of a YouTube video, only if it still exists, can be embedded and is published by LG."""
    raw = curl(f'https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v={vid}')
    try:
        d = json.loads(raw)
    except ValueError:
        return None
    return {'id': vid, 'title': d['title'], 'by': d['author_name']} if re.search(r'\bLG\b', d['author_name']) else None

def manual(p):
    """The online owner's manual LG links from this exact model's support page."""
    path = f'data/pages/{p["slug"]}.support.html'
    if not os.path.exists(path):
        open(path, 'wb').write(curl(f'{LG}/my/support/product-support/cs-{p["model"]}'))
    text = open(path, errors='replace').read()
    # Most models have an online manual; TVs have a PDF listed under "Owner’s Manual".
    found = (re.search(r'(https://gscs-manual\.lge\.com/[\w/.-]+/main\.html)', text)
             or re.search(r'Owner(?:’|\'|&#x27;)s Manual(?:(?!Software)[\s\S]){0,4000}?(https://gscs-b2c\.lge\.com/open/downloadFile\?fileId=[\w-]+)', text))
    return found and found.group(1)

os.makedirs('data/pages', exist_ok=True)
os.makedirs('public/img/g', exist_ok=True)
products = json.load(open('data/catalog.json'))
with ThreadPoolExecutor(8) as pool:
    pages = dict(zip((p['slug'] for p in products), pool.map(page, products)))
    photos = {s: gallery(h) for s, h in pages.items()}
    # A colour or channel code with an empty page shows the same model's photos.
    code = {p['slug']: p['model'].split('.')[0] for p in products}
    for s in photos:
        photos[s] = photos[s] or next((g for o, g in photos.items() if g and code[o] == code[s]), [])
    urls = sorted({u for g in photos.values() for u, _ in g})
    saved = dict(zip(urls, pool.map(save, urls)))
    ids = {s: list(dict.fromkeys(re.findall(r'youtube(?:-nocookie)?\.com/embed/([\w-]{11})', h))) for s, h in pages.items()}
    every = sorted({v for found in ids.values() for v in found})
    videos = dict(zip(every, pool.map(video, every)))
    manuals = dict(zip((p['slug'] for p in products), pool.map(manual, products)))

out = {p['slug']: {
    'gallery': [[saved[u], alt] for u, alt in photos[p['slug']] if saved[u]],
    'videos': [videos[v] for v in ids[p['slug']] if videos[v]],
    'manual': manuals[p['slug']],
} for p in products}
json.dump(out, open('data/media.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(urls), 'photos |', len(every), 'video ids,', sum(bool(v) for v in videos.values()), 'verified')
print('no gallery:', [s for s, m in out.items() if not m['gallery']])
print('no video:', len([s for s, m in out.items() if not m['videos']]), '| manuals:', sum(bool(m['manual']) for m in out.values()), 'of', len(out))
