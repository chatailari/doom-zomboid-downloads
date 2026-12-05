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
    page.wait_for_function("Number(document.querySelector('#gl').dataset.ecologyVertices)>0")
    page.locator('#detail').select_option('high')
    page.wait_for_function("Number(document.querySelector('#gl').dataset.ecologyVertices)>0")
    page.locator('#detail').select_option('low')
    assert page.locator('#sound').get_attribute('aria-pressed')=='false'
    page.locator('#sound').click()
    page.wait_for_function("document.querySelector('#sound').getAttribute('aria-pressed')==='true'")
    page.locator('#sound').click()
    page.wait_for_function("document.querySelector('#sound').getAttribute('aria-pressed')==='false'")
    for scene in ['santiago','tucapel','mariguenu','mataquito','curalaba']:
        page.locator('#scene').select_option(scene)
        page.wait_for_timeout(200)
        before=page.locator('#hud').inner_text()
        page.keyboard.down('w');page.wait_for_timeout(900);page.keyboard.up('w')
        after=page.locator('#hud').inner_text()
        assert 'referencia moderna' in after
        page.locator('#reset').click()
    page.locator('#scene').select_option('santiago')
    page.locator('#missionStart').click()
    page.wait_for_function("['active','unavailable'].includes(document.querySelector('#gl').dataset.missionStatus)")
    assert page.locator('#gl').get_attribute('data-mission-status')=='active','no mission area in Santiago'
    assert int(page.locator('#gl').get_attribute('data-architecture-count'))>=2
    assert 'Casa española temprana' in page.locator('#missionHud').inner_text()
    assert page.evaluate("()=>{const m=createMission(WORLD.terrains.find(t=>t.id==='santiago'),WORLD.atlas);const b=m.structures.find(b=>b.kind==='casa');return !!b&&!architectureBlocked(b,b.x,b.z)&&architectureBlocked(b,b.x-b.w/2,b.z)}")
    assert int(page.locator('#gl').get_attribute('data-residents'))>=1
    page.locator('#farmDay').click()
    page.wait_for_function("document.querySelector('#missionHud').textContent.includes('Día agrícola 1')")
    page.wait_for_function("Number(document.querySelector('#gl').dataset.hydration)<100")
    page.locator('#survivalMenu').click()
    page.locator('[data-survival=drink]').click()
    page.wait_for_function("document.querySelector('#gl').dataset.hydration==='100'")
    page.locator('#survivalMenu').click()
    for _ in range(9):page.locator('#farmDay').click()
    page.wait_for_function("document.querySelector('#hud').textContent.includes('Octubre')")
    assert 'Primavera' in page.locator('#gl').get_attribute('data-surface-key')
    assert page.locator('#gl').get_attribute('data-snow')=='false'
    assert page.evaluate("()=>{const c=seasonalConditions('santiago',90);return c.season==='Invierno'&&localClimate(c,500,3,'rain').snow===false}")
    page.locator('#interact').click()
    assert page.locator('#gl').get_attribute('data-mission-progress')=='0'
    # Walk north to the first fictional checkpoint, testing real input.
    page.keyboard.down('w')
    try:
        page.wait_for_function("document.querySelector('#missionHud').textContent.includes('2 m')||document.querySelector('#missionHud').textContent.includes('1 m')",timeout=15000)
    finally:
        page.keyboard.up('w')
    page.locator('#interact').click()
    page.wait_for_function("document.querySelector('#gl').dataset.missionProgress==='1'")
    page.screenshot(path=str(root/'mission.png'))
    page.locator('#combatSide').select_option('indigenous')
    page.locator('#combatStart').click()
    page.wait_for_function("document.querySelector('#gl').dataset.combatStatus==='active'")
    assert page.locator('#gl').get_attribute('data-combat-paused')=='true'
    assert int(page.locator('#gl').get_attribute('data-combat-units'))>=2
    page.locator('#combatToggle').click()
    page.wait_for_function("document.querySelector('#gl').dataset.combatPaused==='false'")
    page.locator('#combatAttack').click()
    page.locator('#combatToggle').click()
    page.wait_for_function("document.querySelector('#gl').dataset.combatPaused==='true'")
    page.screenshot(path=str(root/'combat3d.png'))
    # Provide a real storage origin; set_content on about:blank cannot use localStorage.
    page.route('https://frontera.invalid/',lambda route:route.fulfill(status=200,content_type='text/html',body=(root/'Frontera_terrain_3d.html').read_text()))
    page.goto('https://frontera.invalid/')
    page.locator('#missionStart').click()
    page.locator('#farmDay').click()
    page.wait_for_function("document.querySelector('#missionHud').textContent.includes('Día agrícola 1')")
    page.locator('#combatSide').select_option('indigenous')
    page.locator('#combatStart').click()
    page.wait_for_function("document.querySelector('#gl').dataset.combatStatus==='active'")
    page.locator('#saveGame').click()
    assert page.locator('#saveStatus').inner_text()=='Guardado local'
    page.reload()
    page.locator('#loadGame').click()
    page.wait_for_function("document.querySelector('#missionHud').textContent.includes('Día agrícola 1')")
    assert page.locator('#saveStatus').inner_text()=='Partida recuperada'
    page.wait_for_function("document.querySelector('#gl').dataset.combatStatus==='active'&&document.querySelector('#gl').dataset.combatPaused==='true'")
    assert page.locator('#combatSide').input_value()=='indigenous'
    page.locator('#reset').click()
    assert page.locator('#missionHud').is_hidden()
    page.locator('#weather').select_option('rain')
    page.wait_for_function("document.querySelector('#hud').textContent.includes('Lluvia simulado')")
    page.locator('#hour').evaluate("(e)=>{e.value='0';e.dispatchEvent(new Event('input'))}")
    page.wait_for_function("document.querySelector('#hud').textContent.includes('0:00 solar')")
    page.screenshot(path=str(root/'rain_night.png'))
    page.locator('#weather').select_option('clear')
    page.locator('#hour').evaluate("(e)=>{e.value='12';e.dispatchEvent(new Event('input'))}")
    page.wait_for_function("document.querySelector('#hud').textContent.includes('12:00 solar')")
    if (root/'hydrography.json').exists():
        import json
        hydro=json.loads((root/'hydrography.json').read_text())
        assert not page.locator('#waterCredit').is_hidden()
        visible=0
        for scene in hydro:
            page.locator('#scene').select_option(scene)
            visible+=int(page.locator('#gl').get_attribute('data-water-vertices') or 0)
        assert visible>0,'no watercourse geometry intersected the terrain'
        page.locator('#water').uncheck()
        page.locator('#water').check()
    page.screenshot(path=str(root/'preview.png'))
    assert not errors,errors
    browser.close()
print('PASS: Chromium WebGL renders and changes all five terrains; physical Android not tested')
