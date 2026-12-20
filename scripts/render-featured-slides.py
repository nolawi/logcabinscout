"""Render featured carousel slides (HTML) to 1080x1350 JPEGs: render-featured-slides.py IN.html OUT.jpg [IN.html OUT.jpg ...]"""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
args = sys.argv[1:]
if not args or len(args) % 2:
    sys.exit('Usage: render-featured-slides.py IN.html OUT.jpg [...]')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or None, headless=True, args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1080, 'height': 1350}, device_scale_factor=1)
    page.route('**/*', lambda route: route.abort())
    for html_path, output_path in zip(args[::2], args[1::2]):
        page.set_content(Path(html_path).read_text(), wait_until='load')
        assert page.locator('img').evaluate('(img)=>img.complete && img.naturalWidth > 0'), f'Photo failed to load: {html_path}'
        overlap = page.evaluate('''()=>{const s=document.querySelector('.slide').getBoundingClientRect();
          const parts=[...document.querySelectorAll('.info,.label,.swipe,.count,.top')].map(e=>e.getBoundingClientRect());
          if(parts.some(b=>b.top<s.top||b.bottom>s.bottom))return true;
          const info=document.querySelector('.info,.label'),foot=document.querySelector('.swipe,.count');
          return info.getBoundingClientRect().bottom>foot.getBoundingClientRect().top-10;}''')
        assert not overlap, f'Text does not fit the slide: {html_path}'
        page.locator('.slide').screenshot(path=output_path, type='jpeg', quality=92)
    browser.close()
print(f'Rendered {len(args)//2} featured slides.')
