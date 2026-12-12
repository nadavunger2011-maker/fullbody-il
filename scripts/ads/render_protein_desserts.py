"""Exact approved dessert photos/text, rendered with local Heebo by Chromium.
Run: python3 scripts/ads/render_protein_desserts.py
Source photos are downloaded to /tmp, outputs are the explicitly requested static PNGs.
"""
import asyncio, base64, json, subprocess
from pathlib import Path
from playwright.async_api import async_playwright, expect
ROOT=Path(__file__).resolve().parents[2]
TEMP=Path('/tmp/dessert-creatives'); TEMP.mkdir(parents=True,exist_ok=True)
OUT=ROOT/'public/images/ads/desserts'; OUT.mkdir(parents=True,exist_ok=True)
SPECS=[
 ('mug-brownie-feed.png','mug-brownie',"בראוני עם 38 ג' חלבון",'330 קק"ל · 5 דקות במיקרוגל','ספר מתכונים חינם ←',1350),
 ('brownie-feed.png','protein-brownies','לא להאמין שזה בראוני',"9 ג' חלבון · 110 קק\"ל לריבוע",'ספר מתכונים חינם ←',1350),
 ('icecream-feed.png','protein-ice-cream',"גלידת שוקולד עם 29 ג' חלבון",'285 קק"ל למנה · 4 מרכיבים','',1350),
 ('cheesecake-feed.png','cheesecake-cup',"עוגת גבינה בכוס. בלי אפייה. 28 ג' חלבון.",'305 קק"ל','',1350),
 ('brownie-story.png','protein-brownies','לא להאמין שזה בראוני',"9 ג' חלבון · 110 קק\"ל לריבוע",'ספר מתכונים חינם ←',1920),
]
def fonts():
 css=''
 for weight in [400,700,900]:
  for subset in ['hebrew','latin']:
   path=ROOT/f'scripts/ebook/fontsource-heebo-5.2.8/files/heebo-{subset}-{weight}-normal.woff2'
   data=base64.b64encode(path.read_bytes()).decode()
   region='U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F' if subset=='hebrew' else 'U+0000-00FF,U+2000-206F'
   css+=f'@font-face{{font-family:Heebo;font-weight:{weight};src:url(data:font/woff2;base64,{data});unicode-range:{region};}}'
 return css
async def main():
 for photo in {s[1] for s in SPECS}:
  pointer=json.loads((ROOT/f'src/assets/cookbook/{photo}.webp.asset.json').read_text())
  subprocess.run(['curl','-fLsS','https://fullbody.co.il'+pointer['url'],'-o',str(TEMP/f'{photo}.webp')],check=True)
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  for filename,photo,title,badge,cta,height in SPECS:
   story=height==1920
   image=base64.b64encode((TEMP/f'{photo}.webp').read_bytes()).decode()
   top=280 if story else 95
   photo_top=700 if story else 510
   html=f'''<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><style>{fonts()}
   *{{box-sizing:border-box}}html,body{{margin:0;width:1080px;height:{height}px;overflow:hidden}}body{{font-family:Heebo;background:#f8f0e5;color:#352419}}
   .photo{{position:absolute;top:{photo_top}px;width:1080px;height:{height-photo_top}px;object-fit:cover}}
   .shade{{position:absolute;inset:{photo_top}px 0 0;background:linear-gradient(0deg,rgba(24,14,8,.8),transparent 50%)}}
   h1{{position:absolute;top:{top}px;right:100px;left:100px;font-size:{86 if photo=='cheesecake-cup' else 100}px;line-height:1.13;font-weight:900;letter-spacing:-2px;margin:0}}
   .badge{{position:absolute;top:{photo_top-115}px;right:100px;left:100px;font-size:38px;font-weight:700;color:#754729;border-top:2px solid #c9ad90;padding-top:19px}}
   .cta{{position:absolute;bottom:{340 if story else 150}px;right:100px;left:100px;font-size:48px;font-weight:700;color:white;margin:0}}
   .estimate{{position:absolute;bottom:{275 if story else 90}px;right:100px;font-size:27px;color:white;margin:0}}
   </style><body><img class="photo" src="data:image/webp;base64,{image}"/><div class="shade"></div><h1>{title}</h1><p class="badge">{badge}</p><p class="cta">{cta}</p><p class="estimate">ערכים משוערים</p></body></html>'''
   page=await browser.new_page(viewport={'width':1080,'height':height},device_scale_factor=1)
   page.on('pageerror',lambda e:print('PAGEERROR',e))
   try:
    await page.set_content(html)
    await expect(page.get_by_role('heading',name=title,exact=True)).to_be_visible()
    await page.evaluate('document.fonts.ready')
    await page.locator('img').evaluate('(img)=>img.decode()')
    for selector in ['h1','.badge','.estimate']+(['.cta'] if cta else []):
     box=await page.locator(selector).bounding_box()
     assert box['x']>=80 and box['x']+box['width']<=1000
     assert box['y']>= (250 if story else 0) and box['y']+box['height']<=height-(250 if story else 0),(filename,selector,box)
    cdp=await page.context.new_cdp_session(page);await cdp.send('DOM.enable');await cdp.send('CSS.enable')
    doc=await cdp.send('DOM.getDocument');node=await cdp.send('DOM.querySelector',{'nodeId':doc['root']['nodeId'],'selector':'h1'})
    used=await cdp.send('CSS.getPlatformFontsForNode',{'nodeId':node['nodeId']})
    assert all(f['isCustomFont'] and 'Heebo' in f['familyName'] for f in used['fonts'])
    await page.screenshot(path=str(OUT/filename));print(filename,height,'RTL Heebo and safe areas OK',title,badge)
   except Exception:
    print(await page.locator('body').aria_snapshot());raise
   await page.close()
  await browser.close()
asyncio.run(main())
