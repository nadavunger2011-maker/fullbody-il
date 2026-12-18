"""Reproducible RTL social batch; captions and slides stay in the adjacent JSON.
Render completed assets to /tmp first, then copy to public/social/revival-2026-12-18.
"""
import asyncio, base64, html, json, subprocess
from pathlib import Path
from playwright.async_api import async_playwright, expect
ROOT = Path(__file__).resolve().parents[2]
SPEC = json.loads(Path(__file__).with_name('revival-2026-12-18.json').read_text())
OUT = Path('/tmp/social-revival'); OUT.mkdir(exist_ok=True)
def fonts():
    css = ''
    for weight in [400, 700, 900]:
        for subset in ['hebrew', 'latin']:
            path = ROOT / f'scripts/ebook/fontsource-heebo-5.2.8/files/heebo-{subset}-{weight}-normal.woff2'
            data = base64.b64encode(path.read_bytes()).decode()
            region = 'U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F' if subset == 'hebrew' else 'U+0000-00FF,U+2000-206F'
            css += f'@font-face{{font-family:Heebo;font-weight:{weight};src:url(data:font/woff2;base64,{data});unicode-range:{region};}}'
    return css
async def main():
    photos = {}
    for photo in {item['photo'] for item in SPEC['instagram']}:
        pointer = json.loads((ROOT / f'src/assets/cookbook/{photo}.webp.asset.json').read_text())
        path = OUT / f'{photo}.webp'
        subprocess.run(['curl','-fLsS','https://fullbody.co.il'+pointer['url'],'-o',str(path)],check=True)
        photos[photo] = base64.b64encode(path.read_bytes()).decode()
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        for item in SPEC['instagram']:
            dest = OUT / item['slug']; dest.mkdir(exist_ok=True)
            for index, slide in enumerate(item['slides'], 1):
                text = html.escape(slide['text']).replace('\n','<br>')
                markup = f'''<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><style>{fonts()}
                *{{box-sizing:border-box}}html,body{{margin:0;width:1080px;height:1350px;overflow:hidden}}
                body{{font-family:Heebo;background:#101b26;color:white}}
                img{{width:1080px;height:1350px;object-fit:cover;position:absolute;inset:0}}
                .shade{{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,17,25,.55),rgba(8,17,25,.94) 65%)}}
                main{{position:absolute;inset:170px 100px 180px;display:flex;flex-direction:column;justify-content:center;text-align:right}}
                .tag{{color:#6ed7b1;font-size:38px;font-weight:700;margin:0 0 40px}}
                h1{{font-size:88px;font-weight:900;line-height:1.15;margin:0 0 46px}}
                .text{{font-size:46px;line-height:1.5;font-weight:700;margin:0;white-space:normal;overflow-wrap:anywhere}}
                footer{{position:absolute;bottom:72px;left:100px;right:100px;border-top:1px solid #72808a;padding-top:24px;font-size:28px;direction:ltr}}
                </style><body><img alt="קינוח חלבון" src="data:image/webp;base64,{photos[item['photo']]}"/><div class="shade"></div><main><p class="tag">{html.escape(slide['tag'])}</p><h1>{html.escape(slide['title'])}</h1><p class="text">{text}</p></main><footer>FullBody.co.il · {index}/3</footer></body></html>'''
                page = await browser.new_page(viewport={'width':1080,'height':1350})
                try:
                    await page.set_content(markup)
                    await expect(page.get_by_role('heading',name=slide['title'],exact=True)).to_be_visible()
                    await page.evaluate('document.fonts.ready')
                    await page.get_by_role('img',name='קינוח חלבון').evaluate('(img)=>img.decode()')
                    for selector in ['.tag','h1','.text']:
                        box = await page.locator(selector).bounding_box()
                        assert 90 <= box['x'] and box['x']+box['width']<=990
                        assert 130 <= box['y'] and box['y']+box['height']<=1190,(item['slug'],selector,box)
                    assert await page.evaluate('document.documentElement.dir') == 'rtl'
                    await page.screenshot(path=str(dest/f'slide_{index}.jpg'),type='jpeg',quality=92)
                    print(item['slug'],index,'RTL and safe area OK')
                except Exception:
                    print(await page.locator('body').aria_snapshot()); raise
                finally:
                    await page.close()
        await browser.close()
asyncio.run(main())
