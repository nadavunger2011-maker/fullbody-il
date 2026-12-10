"""Render the brand-free v2 of the 1080x1350 Telegram creative with Chromium and local Heebo."""
import asyncio
import base64
from pathlib import Path
from playwright.async_api import async_playwright, expect

ROOT = Path('/dev-server')
FONT_DIR = ROOT / 'scripts/ebook/fontsource-heebo-5.2.8/files'

async def main():
    fonts = ''
    for weight in (700, 900):
        for subset in ('hebrew', 'latin'):
            encoded = base64.b64encode((FONT_DIR / f'heebo-{subset}-{weight}-normal.woff2').read_bytes()).decode()
            unicode_range = 'U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F' if subset == 'hebrew' else 'U+0000-00FF,U+2000-206F'
            fonts += f'@font-face{{font-family:Heebo; font-weight:{weight}; src:url(data:font/woff2;base64,{encoded}) format("woff2"); unicode-range:{unicode_range};}}'
    html = '''<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><style>FONTS
*{box-sizing:border-box}html,body{margin:0;width:1080px;height:1350px}body{font-family:Heebo,sans-serif;color:white;background:#121417;overflow:hidden}
.ad{position:relative;width:1080px;height:1350px;background:radial-gradient(ellipse at 100% 0%,rgba(220,38,38,.55),transparent 65%),radial-gradient(ellipse at 0% 100%,rgba(34,158,217,.35),transparent 60%),#121417}
.logo{position:absolute;top:80px;left:80px;font-size:46px;font-weight:900;direction:ltr}.logo span{color:#dc2626}
.badge{position:absolute;right:80px;top:80px;border-radius:999px;background:#dc2626;padding:10px 30px;font-size:40px;font-weight:900}
h1{position:absolute;right:80px;top:260px;width:920px;margin:0;font-size:112px;font-weight:900;line-height:1.05;text-align:right}
.coupon{position:absolute;right:80px;top:720px;width:600px;height:250px;border:3px dashed white;border-radius:30px;text-align:center;display:flex;flex-direction:column;justify-content:center}
.code{font-size:120px;font-weight:900;line-height:1.1;filter:blur(14px);direction:ltr}.caption{font-size:38px;font-weight:700;line-height:1.5}
.checks{position:absolute;left:80px;top:744px;width:280px;font-size:34px;font-weight:700;line-height:1.9;white-space:nowrap}.check{color:#4ade80;margin-left:12px}
.cta{position:absolute;bottom:90px;left:80px;right:80px;height:150px;border-radius:999px;background:#229ED9;display:flex;align-items:center;justify-content:center;font-size:58px;font-weight:900}
</style><body><main class="ad"><div class="logo">Full<span>Body</span></div><div class="badge">קופונים לתוספים</div><h1>קודי הנחה לתוספים וחלבונים – לפני כולם</h1><div class="coupon"><div class="code">CODE</div><div class="caption">הקוד הבא מחכה בערוץ</div></div><div class="checks"><div><span class="check">✓</span>נבדקו בישראל</div><div><span class="check">✓</span>בחינם</div><div><span class="check">✓</span>בלי ספאם</div></div><div class="cta">הצטרפו לערוץ הטלגרם</div></main></body></html>'''.replace('FONTS', fonts)
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width':1080,'height':1350}, device_scale_factor=1)
        page.on('pageerror', lambda e: print('PAGEERROR:', e))
        try:
            await page.set_content(html)
            await expect(page.get_by_role('heading', name='קודי הנחה לתוספים וחלבונים – לפני כולם', exact=True)).to_be_visible()
            await page.evaluate('document.fonts.ready')
            assert await page.evaluate('document.fonts.check(\'900 112px Heebo\', "קודי הנחה") && document.fonts.check(\'700 38px Heebo\', "הקוד הבא")')
            # Chromium's actual glyph fonts, rather than just the declared CSS family.
            cdp = await page.context.new_cdp_session(page)
            await cdp.send('DOM.enable')
            await cdp.send('CSS.enable')
            doc = await cdp.send('DOM.getDocument')
            node = await cdp.send('DOM.querySelector', {'nodeId':doc['root']['nodeId'], 'selector':'h1'})
            used = await cdp.send('CSS.getPlatformFontsForNode', {'nodeId':node['nodeId']})
            assert used['fonts'] and all(f['isCustomFont'] and 'Heebo' in f['familyName'] for f in used['fonts']), used
            box = await page.locator('h1').bounding_box()
            assert box['y'] + box['height'] <= 700, box
            assert 'אייהרב' not in html and 'iherb' not in html.split('</style>')[1].lower()
            print('Actual headline fonts:', used, box)
            await page.screenshot(path=str(ROOT/'public/images/ads/tg-coupons-ad-v2.png'))
            print('Rendered 1080x1350 PNG with local Heebo 700/900')
        except Exception:
            print(await page.locator('body').aria_snapshot())
            raise
        await browser.close()

asyncio.run(main())
