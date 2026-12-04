"""Patch only the authenticated historical Frontera launcher; fail closed on source drift."""
import hashlib
import pathlib
import sys
import xml.etree.ElementTree as ET

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError("Expected a unique patch anchor: " + old[:70])
    return text.replace(old, new, 1)

def patch(root, repo):
    java_dir=root/'app/src/main/java/cl/nazaret/fronteradefuego'
    launcher=java_dir/'LauncherActivity.java'
    manifest=root/'app/src/main/AndroidManifest.xml'
    gradle=root/'app/build.gradle'
    assert sha(launcher)=='41ce6bcad5b3514153692f349c5a0149c8449fe4ba0608d99175042ef8dc0036'
    assert sha(manifest)=='d376c3bc9e4891c8c07c94593a32e2f2a0e72a6b485e4922b6672e25f7fe916c'
    original=launcher.read_text(encoding='utf-8')
    old='button("JUGAR",nav,()->show("JUGAR", "Motor y campañas todavía no instalados. Este lanzador no finge tener batallas disponibles."));'
    new='button("JUGAR",nav,()->{ android.content.Intent battle = new android.content.Intent(this, BattleActivity.class); battle.putExtra("battle_side", "Corona española".equals(prefs.getString("side","")) ? "espanol" : "mapuche"); startActivity(battle); });'
    changed=replace_once(original,old,new)
    changed=replace_once(changed,'CHILE · CONQUISTA · BASE ANDROID 0.1.6','CHILE · CONQUISTA · BATALLA EXPERIMENTAL 0.6.0')
    changed=replace_once(changed,'Bienvenido. Esta base conservará tus ajustes y permitirá recibir futuras versiones. El juego se agregará después.','Bienvenido. Pulsa JUGAR para entrar al laboratorio de combate. Campaña completa aún en desarrollo.')
    changed=replace_once(changed,'APK base 0.1.6 · Actualizaciones firmadas · Sin contenido jugable','APK 0.6.0 experimental · Batalla sin conexión · Actualizador conservado')
    # Verify the complete updater and preference methods after the menu are unchanged.
    assert original.split('private void show(String title,String message)',1)[1] == changed.split('private void show(String title,String message)',1)[1]
    m=manifest.read_text(encoding='utf-8')
    new_m=replace_once(m,'</application>','<activity android:name=".BattleActivity" android:exported="false" android:screenOrientation="landscape" />\n    </application>')
    ns='{http://schemas.android.com/apk/res/android}'
    before=ET.fromstring(m); after=ET.fromstring(new_m)
    assert [e.attrib for e in before.findall('uses-permission')]==[e.attrib for e in after.findall('uses-permission')]
    assert len(after.find('application').findall('activity'))==2
    assert any(e.get(ns+'name')=='.BattleActivity' and e.get(ns+'exported')=='false' for e in after.find('application').findall('activity'))
    g=gradle.read_text(encoding='utf-8')
    assert 'cl.nazaret.fronteradefuego' in g
    g=replace_once(g,'versionCode 7','versionCode 60')
    g=replace_once(g,"versionName '0.1.6'","versionName '0.6.0'")
    asset=repo/'frontera-de-fuego/estrategia-v5/batalla/juego_offline.html'
    html=asset.read_text(encoding='utf-8')
    assert html.count('let s=createBattle(),paused=true')==1
    assert '<script type="module">' not in html and 'import {createBattle' not in html
    csp='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'; base-uri \'none\'; form-action \'none\'">'
    html=replace_once(html,'<head>', '<head>'+csp)
    dest=root/'app/src/main/assets/battle_v06.html'
    activity=java_dir/'BattleActivity.java'
    assert not dest.exists() and not activity.exists()
    native=(repo/'frontera-de-fuego/android-integration/BattleActivity.java').read_text(encoding='utf-8')
    launcher.write_text(changed,encoding='utf-8')
    manifest.write_text(new_m,encoding='utf-8')
    gradle.write_text(g,encoding='utf-8')
    dest.write_text(html,encoding='utf-8')
    activity.write_text(native,encoding='utf-8')
    print('Patched JUGAR, private offline activity and version 0.6.0; updater preserved.')

if __name__=='__main__':
    patch(pathlib.Path(sys.argv[1]).resolve(),pathlib.Path(sys.argv[2]).resolve())
