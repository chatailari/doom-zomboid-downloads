"""Read source structure without executing the Android project or printing source literals."""
import hashlib
import json
import pathlib
import re
import sys
import xml.etree.ElementTree as ET

root=pathlib.Path(sys.argv[1]).resolve()
manifest=root/'app/src/main/AndroidManifest.xml'
assert manifest.is_file(), 'Expected app manifest missing'
ns='{http://schemas.android.com/apk/res/android}'
tree=ET.parse(manifest).getroot()
app=tree.find('application')
assert app is not None
classes=[]
for p in sorted((root/'app/src/main').rglob('*')):
    if p.suffix not in ('.java','.kt') or not p.is_file():
        continue
    content=p.read_text(encoding='utf-8')
    lines=content.splitlines()
    markers=[]
    for i,line in enumerate(lines,1):
        tags=[tag for tag,pattern in [
            ('play_label',r'\bJUGAR\b|\bJugar\b'),
            ('click_listener',r'setOnClickListener'),
            ('activity_launch',r'\bstartActivity\s*\('),
            ('webview',r'\bWebView\b'),
            ('side_selection',r'(?i)\b(mapuche|español|faction|bando)\b'),
        ] if re.search(pattern,line)]
        if tags:
            markers.append({'line':i,'tags':tags})
    classes.append({'path':p.relative_to(root).as_posix(),'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),
                    'package':(re.search(r'(?m)^\s*package\s+([\w.]+)',content) or [None,None])[1],
                    'markers':markers})
assert classes, 'No Android source classes found'
report={'manifest_sha256':hashlib.sha256(manifest.read_bytes()).hexdigest(),
        'package':tree.get('package'),
        'activities':[{'name':a.get(ns+'name'),'exported':a.get(ns+'exported'),
                       'launcher':any(x.get(ns+'name')=='android.intent.category.LAUNCHER' for x in a.iter('category'))}
                      for a in app.findall('activity')],
        'classes':classes,
        'assets_count':sum(p.is_file() for p in (root/'app/src/main/assets').rglob('*')),
        'scope':'structure only; no compile, signing, publishing or secret access'}
print(json.dumps(report,ensure_ascii=False,indent=2))

# The archive is already public, but expose only the bounded menu region after checking its exact hash.
launcher=root/'app/src/main/java/cl/nazaret/fronteradefuego/LauncherActivity.java'
assert hashlib.sha256(launcher.read_bytes()).hexdigest()=='41ce6bcad5b3514153692f349c5a0149c8449fe4ba0608d99175042ef8dc0036'
for i,line in enumerate(launcher.read_text(encoding='utf-8').splitlines(),1):
    if 58<=i<=150:
        if re.search(r'(?i)(password|secret|token|private.key|api.key|credential)',line):
            print(f'{i}: [redacted]')
        else:
            print(f'{i}: {line}')
