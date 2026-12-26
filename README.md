# lg-subscribe-malaysia-premium-website

LG Subscribe Kota Bharu: digital showroom. Audit and open items: `docs/UPGRADE-PLAN.md`.

    npm install
    npm run dev      # local preview
    npm test         # price rules
    npm run build    # static site in out/, deploy to any static host
    bash scripts/pages.sh   # build and publish to GitHub Pages

## Update prices and products
    pip install pdfplumber pillow
    python3 scripts/prices.py "New Price Card.pdf"   # data/prices.json
    python3 scripts/check.py                         # must report 0 mismatches
    python3 scripts/fetch_lg.py                      # data/lg.json from lg.com
    rm -rf data/pages && python3 scripts/build_catalog.py   # data/catalog.json + images
    python3 scripts/fetch_media.py                  # data/media.json + public/img/g (LG galleries, videos)
    npm test && node scripts/price_list.mjs          # docs/senarai-harga.csv

A new card may move columns or change promo names; then update `STD`/`BOT` in `scripts/prices.py` and the promo
dates in `lib/pricing.ts`. Names and key points written by hand: `data/preview.json`.

Languages: BM, English, 中文, தமிழ். Text in the code is the key; translations are in `data/i18n.json`.
