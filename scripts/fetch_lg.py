"""Pull LG Malaysia's product data (the search index behind lg.com/my/lg-subscribe/all) into data/lg.json.
usage: python3 scripts/fetch_lg.py      (run scripts/prices.py first)"""
import base64, json, re, subprocess, datetime
UA = ['-A', 'Mozilla/5.0']

def curl(*a):
    return subprocess.run(['curl', '-sSf', '--max-time', '90', *UA, *a], capture_output=True, text=True, check=True).stdout

token = json.loads(curl('-H', 'Referer: https://www.lg.com/my/lg-subscribe/all/', 'https://www.lg.com/ncms/asia/api/v1/coveo/token?locale=MY'))['token']
org = json.loads(base64.urlsafe_b64decode(token.split('.')[1] + '=='))['organization']

def search(aq, q='', **extra):
    out, first = [], 0
    while True:
        d = json.loads(curl('-X', 'POST', f'https://{org}.org.coveo.com/rest/search/v2?organizationId={org}', '-H', f'Authorization: Bearer {token}',
                            '-H', 'Content-Type: application/json', '-d', json.dumps({'q': q, 'aq': aq, 'numberOfResults': 500, 'firstResult': first, **extra})))
        out += [x['raw'] for x in d['results']]
        first += 500
        if first >= min(d['totalCount'], 1000) or not d['results']:
            return out

KEEP = ('ec_sku ec_user_friendly_name ec_model_status_code ec_subscription_status ec_price ec_msrp ec_model_url_path ec_large_image_addr '
        'ec_medium_image_addr ec_key_feature ec_tech_spec_list ec_category_eng_name ec_sub_category_eng_name ec_super_category_id '
        'ec_subscription_price_default ec_subscription_origin_price_default ec_subscription_period_default ec_subscription_discount_month_default').split()
rows = {}
def take(found):
    for r in found:
        sku, url = r.get('ec_sku') or '', r.get('ec_model_url_path') or ''
        if sku.endswith('.MY.C') and '/dealers/' not in url:
            rows.setdefault(sku, {k: r.get(k) for k in KEEP})

take(search('@ec_locale_code==MY @ec_subscription_status==RENTABLE'))
take(search('@ec_locale_code==MY @ec_super_category_id==CT52009633'))
for m in [r['model'] for r in json.load(open('data/prices.json'))]:
    take([r for r in search('@ec_locale_code==MY', m.split('.')[0]) if (r.get('ec_sku') or '').startswith(m.split('.')[0])])
# Exactly what the listing page shows, so nothing on it is missed.
for r in search('@ec_model_status_code==ACTIVE', searchHub='MY-B2C-Subscribe-Listing'):
    take([r])
    if r.get('ec_sku') in rows:
        rows[r['ec_sku']]['listed'] = True
json.dump({'fetched': datetime.date.today().isoformat(), 'rows': list(rows.values())}, open('data/lg.json', 'w'))
print(len(rows), 'LG records saved to data/lg.json')
