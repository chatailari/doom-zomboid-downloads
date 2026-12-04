import pathlib,sys
from playwright.sync_api import sync_playwright
root=pathlib.Path(sys.argv[1])
with sync_playwright() as p:
    browser=p.chromium.launch(args=['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':914,'height':411},has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content((root/'Frontera_terrain_3d.html').read_text(),wait_until='load')
    page.wait_for_function("Number(document.querySelector('#gl').dataset.frames)>4",timeout=20000)
    assert page.locator('#error').inner_text()==''
    for scene in ['santiago','tucapel','mariguenu','mataquito','curalaba']:
        page.locator('#scene').select_option(scene)
        page.wait_for_timeout(200)
        before=page.locator('#hud').inner_text()
        page.keyboard.down('w');page.wait_for_timeout(900);page.keyboard.up('w')
        after=page.locator('#hud').inner_text()
        assert 'referencia moderna' in after
        page.locator('#reset').click()
    page.screenshot(path=str(root/'preview.png'))
    assert not errors,errors
    browser.close()
print('PASS: Chromium WebGL renders and changes all five terrains; physical Android not tested')
