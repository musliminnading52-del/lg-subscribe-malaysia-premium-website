# Showroom upgrade: audit and plan

## What was live before
- Next.js 16 static export, Tailwind 4, GSAP, Lenis, Motion. Hosted on Netlify (manual upload, not connected to Git).
- Live deploy matched commit `0aed34d`. Commit `2f30788` (a redesign) was in Git but never deployed.
- Working features, all kept: combo calculator, price tables, product search and sort, four languages, WhatsApp
  messages with the chosen product and plan, delivery animation, Google reviews, air purifier layered view.

## Gaps found
| Area | Before | Now |
|---|---|---|
| Navigation | top bar, 6 categories | sidebar (drawer on phones) with all 12 LG categories |
| Photos | 1 per product for most | LG's own gallery per model, up to 10, swipe and zoom |
| 3D | none | WashTower WT2520NHEGR, from the shop's Blender model |
| Video and care | none | LG videos, care steps, service options, LG support link |
| Family fit | none | per model, from capacity, size and features |
| Benefits | one general list | per model, only what its price plan supports, animated |
| Home | product collage | room-by-room showroom with a running monthly total |

## Still open (needs you)
1. **Price card is marked "LGE Internal Use Only, no public sharing".** The site publishes its prices. Get written approval.
2. **No LG photo exists** for FX1412S5GR, GXJB18HBGVR, GXJB18HBGVC and GN-B312PQJB. Send photos from the store.
3. **Phone number**: the store banner photo shows 011-2300 2082, the site uses 011-3718 9770. Confirm.
4. **3D**: only one product has a model. More need official LG files or more modelling.
5. **No price** for soundbar, dehumidifier, Styler, vacuum and microwave models, so they are enquiry pages.
6. **Dates**: Q1 promo ends 31/03/2027. TV "Ohsem 50%" shown on lg.com ends 31 December.
7. Some videos are LG's general guides (also from LG Singapore, Global or USA), labelled as such on the page.

## Refresh the media
    python3 scripts/fetch_media.py                       # photos and videos -> data/media.json
    python scripts/export_3d.py washer_tower.py public/3d/washtower.glb   # needs pip install bpy
    npx @gltf-transform/cli draco public/3d/washtower.glb public/3d/washtower.glb

## Audit data (25/12/2026)

66 SKU: water 10, air-purifiers 7, washers 17, refrigerators 10, air-conditioners 11, tv 10, dishwashers 1.
Harga ialah harga sewa bulanan terendah tanpa combo atau trade-in pada tarikh audit (dijana daripada kad harga dan lg.com).

| Model | Kategori | Harga | Gambar | Video | Spesifikasi | Padanan keluarga |
|---|---|---|---|---|---|---|
| WD516AN.ACNRLML | water | RM8 x 12 bln, lepas itu RM70 | 10 | 3 | ya | ya |
| WD516AN.AEWRLML | water | RM8 x 12 bln, lepas itu RM70 | 10 | 3 | ya | ya |
| WD516AN.ASLRLML | water | RM8 x 12 bln, lepas itu RM70 | 10 | 3 | ya | ya |
| WD518AN.ABGRLML | water | RM8 x 12 bln, lepas itu RM70 | 10 | 3 | ya | ya |
| WD518AN.ACMRLML | water | RM8 x 12 bln, lepas itu RM70 | 10 | 3 | ya | ya |
| WD518AN.ACGRLML | water | RM8 x 12 bln, lepas itu RM70 | 10 | 3 | ya | ya |
| WD518AN.APKRLML | water | RM8 x 12 bln, lepas itu RM70 | 10 | 3 | ya | ya |
| WD518AN.ALBRLML | water | RM8 x 12 bln, lepas itu RM70 | 10 | 3 | ya | ya |
| WU525BS.ABKRLML | water | RM13 x 12 bln, lepas itu RM110 | 10 | 4 | ya | ya |
| WU525BS.ASLRLML | water | RM13 x 12 bln, lepas itu RM110 | 10 | 4 | ya | ya |
| AS10GDBY0.AML | air | RM13 x 8 bln, lepas itu RM105 | 10 | 2 | ya | ya |
| AS65GDBY0.AML | air | RM9 x 8 bln, lepas itu RM75 | 10 | 2 | ya | ya |
| AS55GGSY0.AML | air | RM8 x 8 bln, lepas itu RM70 | 10 | 3 | ya | ya |
| AS30GGW10.AML | air | RM5 x 8 bln, lepas itu RM40 | 10 | 2 | ya | ya |
| AS25GCBZ0.AML | air | RM8 x 8 bln, lepas itu RM70 | 10 | 3 | ya | ya |
| AS60GHBT0.AML | air | RM7 x 8 bln, lepas itu RM55 | 10 | 2 | ya | ya |
| AS60GLSG0.AML | air | RM7 x 8 bln, lepas itu RM60 | 10 | 3 | ya | ya |
| F2515RNTKAR.AEBREML | washers | RM90 | 10 | 3 | **tiada** | ya |
| F2515RNEG.AEGREML | washers | RM90 | 10 | 3 | ya | ya |
| FX1412S5GR.AEGREML | washers | RM56 | 0 | 3 | **tiada** | ya |
| FX1411R5WR.AGWREML | washers | RM9 x 8 bln, lepas itu RM75 | 10 | 3 | **tiada** | ya |
| WT1410NHB.APBRQML | washers | RM20 x 8 bln, lepas itu RM169 | 10 | 8 | ya | ya |
| WT1410NHEG.ABGRQML | washers | RM20 x 8 bln, lepas itu RM169 | 10 | 6 | ya | ya |
| WT2520NHBA.ABLREML | washers | RM30 x 8 bln, lepas itu RM250 | 10 | 8 | **tiada** | ya |
| WT2520NHEGR.ABGREML | washers | RM30 x 8 bln, lepas itu RM250 | 10 | 6 | **tiada** | ya |
| RX10VHP3K.AEBREML | washers | RM16 x 6 bln, lepas itu RM130 | 10 | 1 | ya | ya |
| RX10VHP3KR.BEBREML | washers | RM16 x 6 bln, lepas itu RM130 | 10 | 1 | ya | ya |
| RX10VHP3WR.BGWREML | washers | RM16 x 6 bln, lepas itu RM130 | 10 | 1 | **tiada** | ya |
| PRX10VHP3KR.APTO | washers | RM17 x 6 bln, lepas itu RM136 | 10 | 1 | ya | ya |
| GC-G22FFQAB.AEPRLML | refrigerators | RM19 x 6 bln, lepas itu RM160 | 10 | 3 | ya | ya |
| GXJB18JBQRC.AEPRLMZ | refrigerators | RM86 | 10 | 3 | ya | ya |
| GXJB18HBGVR.ABMRLMZ | refrigerators | RM95 | 0 | 3 | **tiada** | ya |
| GXJB18HBGVC.AQQRLMZ | refrigerators | RM95 | 0 | 3 | **tiada** | - |
| GC-J257SQNW.AMCRLML | refrigerators | RM16 x 6 bln, lepas itu RM133 | 10 | 3 | ya | ya |
| GC-B257KLJR.APYRLML | refrigerators | RM10 x 12 bln, lepas itu RM85 | 10 | 3 | ya | ya |
| GC-X257CQES.AMCRLML | refrigerators | RM23 x 6 bln, lepas itu RM190 | 10 | 3 | ya | ya |
| GC-L257KQKW.AEERLML | refrigerators | RM12 x 8 bln, lepas itu RM100 | 10 | 3 | ya | ya |
| GN-F452PQAK.AEPRLML | refrigerators | RM10 x 6 bln, lepas itu RM80 | 10 | 3 | ya | ya |
| GN-B312PQJB.AEPRLML | refrigerators | RM80 | 0 | 3 | **tiada** | ya |
| S3-Q09JAYPP.ATWGSE1 | air | RM75 | 10 | 3 | ya | ya |
| S3-Q12JAYPP.ATWGSE1 | air | RM85 | 10 | 3 | ya | ya |
| S3-Q18KAYPA.ATWGSE1 | air | RM105 | 10 | 3 | ya | ya |
| S3-Q24KLYPA.ATWGSE1 | air | RM115 | 10 | 3 | ya | ya |
| S3-Q09JAYPP.ATWGSEE | air | RM75 | 10 | 3 | ya | ya |
| S3-Q12JAYPP.ATWGSEE | air | RM85 | 10 | 3 | ya | ya |
| S3-Q18KAYPA.ATWGSEE | air | RM105 | 10 | 3 | ya | ya |
| S3-Q24KLYPA.ATWGSEE | air | RM115 | 10 | 3 | ya | ya |
| S3-Q120AGZB.ATWGSE1 | air | RM90 | 10 | 3 | ya | ya |
| S3-Q2412GZC.ATWFSE1 | air | RM120 | 10 | 3 | **tiada** | ya |
| 50NU865BPSA.ATS | tv | RM60 | 10 | 1 | ya | ya |
| 55NU865BPSA.ATS | tv | RM65 | 10 | 1 | ya | ya |
| 65NU865BPSA.ATS | tv | RM80 | 10 | 1 | ya | ya |
| 65NU845BPSB.ATS | tv | RM80 | 10 | 1 | ya | ya |
| 75NU845BPSB.ATS | tv | RM110 | 10 | 1 | ya | ya |
| 55QNED87BSA.ATS | tv | RM100 | 10 | 1 | ya | ya |
| 65QNED87BSA.ATS | tv | RM115 | 10 | 1 | ya | ya |
| 75QNED87BSA.ATS | tv | RM170 | 10 | 1 | ya | ya |
| 32LX6BDGA.ATSZ | tv | RM119 | 10 | 1 | ya | ya |
| DFC533FV.APYREML | dishwashers | RM130 | 10 | 2 | ya | ya |
| F2720RVTV.ASSREML | washers | RM180 | 10 | 3 | ya | ya |
| FV1450S2W.ABWREML | washers | RM100 | 10 | 4 | ya | ya |
| OLED65B6SSA.ATS | tv | RM190 | 9 | 1 | ya | ya |
| RX10VHP3KR.AEBREML | washers | RM140 | 10 | 1 | ya | ya |
| S3-Q24K2PPA.ATWGSEE | air | RM120 | 10 | 3 | ya | ya |
| TV2517DV3B.APBREML | washers | RM75 | 7 | 4 | **tiada** | ya |
| VD-H9066WSR.BBWREML | washers | RM110 | 10 | 1 | ya | ya |

### Model LG tanpa harga (tidak disenaraikan)
27US500-W.ATS, 32U889SA-W.ATS, 75NANO83ASB.ATS, A9X-RSTEAM.DCBRLML, AS60GHCG0.AML, DD16GMEE1.AML, DD16GMWE1.AML, DFC335HM.ABMREML, F2520SNEK.AEBREML, FB1209S5W.AGWREML, FV1209D4W.ABWREML, FV1409S4W.ABWREML, FV1410H3P.APTREML, GC-B24FFCPB.AEVRLML, GC-L257KQKR.AEPRLML, GC-V22FFQMB.AEPRLML, GC-V24FFCHB.AEVRLML, GC-X24FFC7R.AEERLML, GN-B452PQBK.AEPRLML, GRTF622PQHR.AEPRLML, GV-K25FFGEB.ABMRLML, GV-K25FFGER.ATWRLML, MH21BBY.ABBREML, MH21RRY.ARRREML, MH6565CPW.BBMRLML, MJ3965BGP.BSERLML, PDKACC01.ASTD, RX10VHP3WR.AGWREML, S3-Q09JAPPA.ATWGSE1, S3-Q09JAPPA.ATWGSEE, S3-Q12JAPPA.ATWGSE1, S3-Q12JAPPA.ATWGSEE, S3-Q12JARPA.ATWGSE1, S3-Q12JARPA.ATWGSEE, S3-Q18KLPPA.ATWGSE1, S3-Q18KLPPA.ATWGSEE, S3-Q24K2PPA.ATWGSE1, S3-Q24K2RPA.ATWGSE1, S3-Q24K2RPA.ATWGSEE, S3WF.BLWQEML, S90TY.DMYSLLK, S95TR.DMYSLLK, STAGE301.AMYSLBK, TV2520SV9KR.APBREML, TX2522AT9GR.AEGREML, WD210MN.ABGRLML, WD210MN.ABRRLML, WD516AN.ANVRLML, WD516AN.AWHRLML, WS510SN.AWHRLML
