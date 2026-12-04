"""Offline validation of ecological research candidates; does not certify historical occurrence."""
import json,pathlib
c=json.loads((pathlib.Path(__file__).parent/'ecology_catalog.json').read_text())
assert c['status']=='regional_candidates_only'
assert set(c['scenes'])==set(c['elevation']['regions'])
p={x['id']:x for x in c['plants']};a={x['id']:x for x in c['animals']}
assert len(p)==len(c['plants']) and len(a)==len(c['animals'])
for x in list(p.values())+list(a.values()):
    assert x['source'] in c['sources']
    assert x['review']=='regional_candidate'
    assert x['size_m'] is None
for scene,s in c['scenes'].items():
    assert set(s['plants'])<=p.keys() and set(s['animals'])<=a.keys()
    assert not set(s['animals'])&set(c['excluded_wildlife_1500s'])
    assert not set(s['plants'])&set(c['excluded_plantations_1500s'])
    assert all(p[i]['habitat']!='montane_only' for i in s['plants'])
    lo,hi=c['elevation']['regions'][scene]
    assert hi>lo
assert c['vegetation_layer']['status']=='located_not_downloaded'
print(f"PASS: {len(p)} plants, {len(a)} animals, {len(c['scenes'])} regional profiles; not historical certification")
