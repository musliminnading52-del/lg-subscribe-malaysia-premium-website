"""data/prices.json (price card) + data/lg.json (lg.com) -> data/catalog.json, what the website ships.
Rules: every card model is listed; card prices win for card models. Other LG Subscribe models are listed
when LG shows a rental price or a cash price. PV is never read; see README."""
import html, io, json, re, os, subprocess, urllib.parse
from PIL import Image

card = json.load(open('data/prices.json'))
lg = json.load(open('data/lg.json'))
curated = json.load(open('data/preview.json'))
date = '/'.join(reversed(lg['fetched'].split('-')))
base = lambda r: r['ec_sku'].rsplit('.', 3)[0]
records = {}
for r in sorted(lg['rows'], key=lambda r: r['ec_model_status_code'] != 'ACTIVE'):
    records.setdefault(base(r), r)

# Card models LG lists under a slightly different code.
ALIAS = {'PRX10VHP3KR.APTO': 'RX10VHP3KR.BEBREML', 'WT1410NHB.APBRQML': 'WT1410NHB.APBRPML',
         'S3-Q2412GZC.ATWFSE1': 'S3-Q2412GZC.ATWGSE1', '32LX6BDGA.ATSZ': '32LX6BDGA.ATS'}
# LG only returns a dealer listing for this one, so its details come from the page already read.
PAGES = json.load(open('data/extra.json'))

CARD_KIND = {'water': ('water', 'water'), 'airpurifier': ('air', 'air-purifiers'), 'aircon': ('air', 'air-conditioners'),
             'washer': ('washers', 'washers'), 'fridge': ('refrigerators', 'refrigerators'), 'tv': ('tv', 'tv')}
LG_KIND = [('dishwasher', 'dishwashers', 'dishwashers'), ('dehumidifier', 'air', 'dehumidifiers'), ('refrigerator', 'refrigerators', 'refrigerators'),
           ('wash', 'washers', 'washers'), ('dryer', 'washers', 'washers'), ('water purifier', 'water', 'water'), ('air purifier', 'air', 'air-purifiers'),
           ('air conditioner', 'air', 'air-conditioners'), ('soundbar', 'tv', 'soundbars'), ('tv', 'tv', 'tv'), ('monitor', 'tv', 'monitors'),
           ('speaker', 'tv', 'speakers'), ('styler', 'others', 'styler'), ('vacuum', 'others', 'vacuum'), ('microwave', 'others', 'microwave'), ('', 'others', 'others')]

# Cash prices are shown for these only; everything else is rental only.
CASH_KINDS = ('water', 'air-purifiers')

def kind(r):
    # Sub-category first: LG's parent category "TV & Soundbars" would otherwise file every TV as a soundbar.
    for s in (r['ec_sub_category_eng_name'], r['ec_category_eng_name']):
        if found := next(((c, k) for word, c, k in LG_KIND if word and word in str(s).lower()), None):
            return found
    return 'others', 'others'

def specs(r):
    groups = {}
    for value, group, name in re.findall(r'\{specValueName=(.*?), descLinkFlag=.*?lv1SpecName=(.*?), specValueId=.*?lv2SpecName=(.*?)\}', r.get('ec_tech_spec_list') or ''):
        if value not in ('No', 'N/A', '', '-') and 'PROGRAM' not in group and 'BAR CODE' not in group:
            groups.setdefault(group.rstrip('.'), []).append([name, value])
    return [[g, rows] for g, rows in groups.items()]

def image(url, name):
    path = f'public/img/{name}'
    if not os.path.exists(path):
        raw = subprocess.run(['curl', '-sSfg', '--max-time', '90', '-A', 'Mozilla/5.0', url], capture_output=True, check=True).stdout
        im = Image.open(io.BytesIO(raw)).convert('RGBA')
        flat = Image.new('RGBA', im.size, 'white'); flat.alpha_composite(im)
        flat.thumbnail((500, 500)); flat.convert('RGB').save(path, quality=82)
    return f'img/{name}'

def page(r, model):
    url = r.get('ec_model_url_path') or ''
    if len(url) < 3:
        return ''
    path = f'data/pages/{model}.html'
    if not os.path.exists(path):
        os.makedirs('data/pages', exist_ok=True)
        subprocess.run(['curl', '-sSf', '--max-time', '90', '-A', 'Mozilla/5.0', '-o', path, 'https://www.lg.com' + url])
    return open(path, errors='replace').read() if os.path.exists(path) else ''

def page_specs(s):
    text = lambda x: html.unescape(re.sub(r'<[^>]+>', '', x)).strip()
    groups = []
    for block in re.sub(r'<script.*?</script>', '', s, flags=re.S).split('c-compare-selling__table-head')[1:]:
        g = re.search(r'<h4[^>]*>(.*?)</h4>', block, re.S)
        rows = [[text(a), text(b)] for a, b in re.findall(
            r'c-compare-selling__spec-name">(.*?)</div><div class="cmp-text c-compare-selling__spec-desc">(.*?)</div>', block, re.S)]
        rows = [x for x in rows if x[1] not in ('No', 'N/A', '', '-') and 'Bar Code' not in x[0]]
        if g and rows and 'PROGRAM' not in text(g.group(1)):
            groups.append([text(g.group(1)).rstrip('.'), rows])
    return groups

def page_image(s):
    m = re.search(r'<meta property="og:image" content="(https://www.lg.com/content/dam/[^"]+)"', s)
    return m and m.group(1).replace(' ', '%20')

def all_specs(r, model, notes):
    found = (specs(r) or page_specs(page(r, model))) if r else []
    # Same sales model, different channel or colour code: the specification is the same apart from finish.
    for other, x in records.items():
        if not found and other.split('.')[0] == model.split('.')[0] and (found := specs(x)):
            notes.append(f'Spesifikasi daripada varian {other}.')
    # Last resort: any other lg.com page for the same sales model (from the sitemap).
    name = model.split('.')[0].lower()
    for url in (u for u in sitemap() if re.search(rf'/{name}(-[a-z]+)?/$', u) and 'backup' not in u):
        if found:
            break
        found = page_specs(page({'ec_model_url_path': url.split('lg.com')[1]}, url.strip('/').split('lg.com/')[1].replace('/', '_')))
    return found

def sitemap():
    path = 'data/pages/sitemap.xml'
    if not os.path.exists(path):
        os.makedirs('data/pages', exist_ok=True)
        subprocess.run(['curl', '-sSf', '--max-time', '90', '-A', 'Mozilla/5.0', '-o', path, 'https://www.lg.com/my/sitemap.xml'], check=True)
    return re.findall(r'<loc>([^<]+)</loc>', open(path).read())

def lg_image(r):
    addr = r.get('ec_medium_image_addr') or r.get('ec_large_image_addr')
    return 'https://www.lg.com/content/dam/channel/wcms' + urllib.parse.quote(addr) if addr else None

clean = lambda s: re.sub(r'\s+', ' ', re.sub(r'^\[Subscribe\]\s*|\s*\(?S3-[A-Z0-9]+\.[A-Z0-9]+\)?', '', s or '')).strip()
features = lambda r: [x.strip() for x in '|'.join(r.get('ec_key_feature') or []).split('|') if x.strip()][:4]

def product(model, category, k, r, plans, source, notes, cash_record):
    slug = model.lower().replace('.', '-')
    c = curated.get(model, {})
    extra = PAGES.get(model, {})
    name = c.get('name') or extra.get('name') or clean(r['ec_user_friendly_name'])
    if model.startswith('PRX'):
        name = '10kg Dryer + Stacking Kit'
    srcs = c.get('gallery') or [extra.get('image') or (r and (lg_image(r) or page_image(page(r, model))))]
    images = [image(u, f'{slug}-{i}.jpg') for i, u in enumerate(srcs) if u]
    cash = cash_record.get('ec_price') or 0 if cash_record and k in CASH_KINDS else 0
    was = cash_record.get('ec_msrp') or 0 if cash else 0
    url = extra.get('url') or 'https://www.lg.com' + r['ec_model_url_path']
    return {'slug': slug, 'model': model, 'name': name, 'category': category, 'kind': k,
            'usps': c.get('usps') or extra.get('usps') or features(r), 'colour': c.get('colour'), 'url': url, 'images': images,
            'specs': all_specs(r, model, notes), 'plans': plans, 'cash': cash or None, 'was': was if was > cash else None,
            'source': source, 'note': notes}

out, used = [], set()
for p in card:
    m = p['model']
    exact = records.get(m)
    r = exact or records.get(ALIAS.get(m, ''))
    notes = []
    if not exact and m in ALIAS:
        used.add(ALIAS[m])
        if m not in PAGES:
            notes.append(f'Gambar dan spesifikasi daripada kod LG {ALIAS[m]}.')
    used.add(m)
    plans = [{'service': s, 'prices': {k: v for k, v in pl.items() if not k.startswith('ohsem')}} for s, pl in p['plans'].items()]
    # An "Outright (No Service)" line on the card is a cash price, not a rental service.
    plans = [pl for pl in plans if pl['prices']]
    cash_record = exact or (r if m == '32LX6BDGA.ATSZ' else None)
    out.append(product(m, *CARD_KIND[p['category']], r or {}, plans, 'card', notes, cash_record))

skipped = []
for m, r in sorted(records.items()):
    subscribe = r.get('listed') or 'CT52009633' in (r.get('ec_super_category_id') or '')
    if m in used or r['ec_model_status_code'] != 'ACTIVE':
        continue
    rent = r['ec_subscription_origin_price_default'] or 0 if r['ec_subscription_status'] == 'RENTABLE' else 0
    if not rent and not (kind(r)[1] in CASH_KINDS and subscribe and (r.get('ec_price') or 0) > 0):
        if subscribe:
            skipped.append(m)
        continue
    plans, notes = [], []
    if rent:
        years = int(r['ec_subscription_period_default'])
        plans = [{'service': 'Plan di laman LG', 'prices': {f'orig{years}': int(rent)}}]
        now, months = r['ec_subscription_price_default'], int(r['ec_subscription_discount_month_default'] or 0)
        notes.append(f'Harga sewa daripada lg.com pada {date}; model ini tiada dalam kad harga, sahkan sebelum ditawarkan.')
        if months and now and now < rent:
            notes.append(f'Laman LG ketika itu memaparkan RM{int(now)} untuk {months} bulan pertama (promosi mungkin sudah tamat).')
    out.append(product(m, *kind(r), r, plans, 'lg', notes, r))

# On LG Subscribe without a published price: listed as "ask for price" so no category is empty,
# plus the one fridge the shop has a 3D model of. No price is ever filled in for these.
ENQUIRY_KINDS = ('soundbars', 'dehumidifiers', 'styler', 'vacuum', 'microwave')
for m in list(skipped):
    category, k = kind(records[m])
    if m.startswith('PDK') or not (k in ENQUIRY_KINDS or m == 'GC-L257KQKR.AEPRLML'):
        continue  # PDK is a dehumidifier accessory, not an appliance
    out.append(product(m, k if k in ENQUIRY_KINDS else category, k, records[m], [], 'lg',
                       ['Harga sewa belum diterbitkan. Tanya kami untuk harga terkini.'], None))
    skipped.remove(m)

for p in out:
    p['note'] = ' '.join(p['note']) or None
json.dump(out, open('data/catalog.json', 'w'), separators=(',', ':'), ensure_ascii=False)
json.dump(skipped, open('data/no-price.json', 'w'), indent=1)
print(len(out), 'products |', sum(bool(p['plans']) for p in out), 'with rental |', sum(bool(p['cash']) for p in out), 'with LG cash price |',
      sum(not p['cash'] and any('outright' in s['prices'] for s in p['plans']) for p in out), 'more with card outright')
from collections import Counter
print(Counter(p['category'] for p in out), Counter(p['source'] for p in out))
print('no image:', [p['model'] for p in out if not p['images']], '| no price anywhere:', skipped)
