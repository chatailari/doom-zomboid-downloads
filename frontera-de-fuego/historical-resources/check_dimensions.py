import json,pathlib,math
p=pathlib.Path(__file__).parent
c=json.loads((p/'ecology_catalog.json').read_text())
d=json.loads((p/'biological_dimensions.json').read_text())
ids={x['id'] for x in c['plants']+c['animals']}
assert d['units']=='metres'
assert len({x['id'] for x in d['measurements']})==len(d['measurements'])==9
for x in d['measurements']:
    assert x['id'] in ids and x['source'].startswith('https://')
    if x['stat']=='range':assert 0<x['min']<=x['max']
    else:assert math.isfinite(x['value']) and x['value']>0
assert next(x for x in d['measurements'] if x['id']=='pudu')['measure']=='shoulder_height'
assert next(x for x in d['measurements'] if x['id']=='monito_del_monte')['measure']=='total_length'
print('PASS: 9 dimension records, units and measurement semantics verified')
