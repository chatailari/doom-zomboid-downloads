"""Integrate the verified 3D world after the original-source battle patch, offline only."""
import pathlib,sys,xml.etree.ElementTree as ET
from patch_android import replace_once

def patch(root,repo,world):
    jd=root/'app/src/main/java/cl/nazaret/fronteradefuego'
    launcher=jd/'LauncherActivity.java'
    manifest=root/'app/src/main/AndroidManifest.xml'
    gradle=root/'app/build.gradle'
    old=launcher.read_text(encoding='utf-8')
    anchor='startActivity(battle); });'
    changed=replace_once(old,anchor,anchor+'\n        button("MUNDO 3D",nav,()->startActivity(new android.content.Intent(this, WorldActivity.class)));')
    changed=replace_once(changed,'BATALLA EXPERIMENTAL 0.6.0','MUNDO Y BATALLA 0.6.1')
    changed=replace_once(changed,'Pulsa JUGAR para entrar al laboratorio de combate. Campaña completa aún en desarrollo.','JUGAR: combate experimental. MUNDO 3D: exploración, poblados y supervivencia sin conexión.')
    changed=replace_once(changed,'APK 0.6.0 experimental · Batalla sin conexión · Actualizador conservado','APK 0.6.1 experimental · Mundo 3D y batalla sin conexión')
    assert old.split('private void show(String title,String message)',1)[1]==changed.split('private void show(String title,String message)',1)[1]
    m=manifest.read_text(encoding='utf-8')
    n=replace_once(m,'</application>','<activity android:name=".WorldActivity" android:exported="false" android:screenOrientation="landscape" android:hardwareAccelerated="true" />\n    </application>')
    ns='{http://schemas.android.com/apk/res/android}'
    before=ET.fromstring(m);after=ET.fromstring(n)
    assert [e.attrib for e in before.findall('uses-permission')]==[e.attrib for e in after.findall('uses-permission')]
    activities=after.find('application').findall('activity')
    assert len(activities)==3 and any(e.get(ns+'name')=='.WorldActivity' and e.get(ns+'exported')=='false' for e in activities)
    g=gradle.read_text(encoding='utf-8')
    g=replace_once(g,'versionCode 60','versionCode 61')
    g=replace_once(g,"versionName '0.6.0'","versionName '0.6.1'")
    html=world.read_text(encoding='utf-8')
    assert len(html.encode('utf-8'))<8_000_000 and 'const WORLD=' in html and 'function survivalTurn(' in html and 'function localClimate(' in html
    assert '/*DATA*/' not in html and '/*LANDSCAPE*/' not in html
    csp='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'; base-uri \'none\'; form-action \'none\'">'
    html=replace_once(html,'<head>','<head>'+csp)
    asset=root/'app/src/main/assets/world_v061.html'
    activity=jd/'WorldActivity.java'
    assert not asset.exists() and not activity.exists()
    asset.write_text(html,encoding='utf-8')
    activity.write_text((repo/'frontera-de-fuego/android-integration/WorldActivity.java').read_text(encoding='utf-8'),encoding='utf-8')
    launcher.write_text(changed,encoding='utf-8')
    manifest.write_text(n,encoding='utf-8')
    gradle.write_text(g,encoding='utf-8')
    print('PASS: original updater preserved; offline world activity, no new permissions, v0.6.1')

if __name__=='__main__':
    patch(*(pathlib.Path(p).resolve() for p in sys.argv[1:]))
