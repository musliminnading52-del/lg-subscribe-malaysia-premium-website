# LG Subscribe website: Phase 1 report

## Check these before the site goes public
1. **The price card is marked "LGE Internal Use Only" and "Sharing on Public Sites or Social Media is Strictly Not Allowed".** A public website showing its prices may breach that. Get written approval from LG or your principal before launch. The preview is private, is set to "noindex", and contains no PV or outright figures.
2. **The lowest prices are introductory.** Example: RM7 is for 8 months, then RM55. The site always shows both.
3. **Your store photo's banners show 011-2300 2082**, not 011-3718 9770. I cropped the banners out. Confirm which number is correct.
4. **Which sales channel do you sell?** The card marks models DST (35), CE (13) or All (10). If you cannot sell CE models, they should be removed.

## Data (updated: full product list)
- 66 SKUs on the site, all with a rental price: the 58 on the price card plus 8 that LG Malaysia rents.
- Full price list: `docs/senarai-harga.csv`.
- Cash prices are shown for air purifiers and water purifiers only, at your request.
- Card prices win for card models. For models not on the card, the rental price is lg.com's on 25/12/2026: confirm before offering.
- 641 card prices passed the promo arithmetic check. PV is not read.

## Needs manual verification
| Item | Problem |
|---|---|
| 50/55/65NU865, 55/65/75QNED87 | lg.com shows a 50% price for 9 months that matches "Ohsem 50%", which ends 31 December |
| WT1410NHEG | lg.com shows RM180, the card RM179 (card used) |
| FX1412S5GR, GXJB18HBGVR, GXJB18HBGVC, GN-B312PQJB | LG publishes no photo; the site says so |
| WD518AN (Mint, Pink, Cream Sky) | On the card, but lg.com marks them discontinued or suspended |
| 11 models | No specification table found on lg.com |
| GC-B257KLJR | LG's page gives 664L in one place and 512L in another |
| Models with no price on lg.com and not on the card | Not listed (`data/no-price.json`) |

## Claims used on the site
From the LG Subscribe page and FAQ: no upfront payment on application; autodebit monthly payment; 5 or up to 7 year plans; maintenance and warranty during the subscription; product stays with you after the contract; credit approval and termination fees apply.
**Not claimed:** free delivery and free installation. I did not find LG stating either.

## References
- Pinterest (search: premium appliance product landing page exploded view): vertical exploded axis layouts
  https://www.pinterest.com/pin/718253840552335550 and https://www.pinterest.com/pin/1144055111621734370
- Pinterest, NOMA coffee equipment store (white editorial catalogue): https://www.pinterest.com/pin/715016878404800067

## Preview versus final
- The preview is one static page with all models. The final gives every product its own address for Google.
- No 3D: no licensed LG 3D models were available, so Three.js is not loaded. The exploded view uses LG's own photos.
- The map is a directions link; the preview host blocks embedded maps. The final can embed it.

## Timeline after you approve
Times are my working time, not counting your review or LG's approval.

| Milestone | Work | Time |
|---|---|---|
| 1 | All verified models: images, specs, Bahasa Malaysia benefits | 30–45 min |
| 2 | Category pages and one page per product | 20–30 min |
| 3 | Your design changes, animation polish | 15–30 min |
| 4 | Desktop and mobile tests, performance audit, handover | 20–30 min |
