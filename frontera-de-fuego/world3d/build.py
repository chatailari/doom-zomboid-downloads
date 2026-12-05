"""Build a self-contained mobile/desktop WebGL terrain lab from authenticated OBJ files."""
import hashlib,json,pathlib,sys,math
base=pathlib.Path(__file__).parent
src=pathlib.Path(sys.argv[1]);out=pathlib.Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
resources=base.parent/'historical-resources'
eco=json.loads((resources/'ecology_catalog.json').read_text())
dims=json.loads((resources/'biological_dimensions.json').read_text())
meta=json.loads((src/'meshes.json').read_text())
labels={'santiago':'Santiago / Mapocho','tucapel':'Cañete / Tucapel','mariguenu':'Lota / Marigüeñu','mataquito':'Hualañé / Mataquito','curalaba':'Lumaco / Curalaba'}
assert len(meta)==5 and {m['id'] for m in meta}==set(labels)
terrains=[]
for m in meta:
    assert m['historical_certified'] is False
    p=src/(m['id']+'.obj')
    assert hashlib.sha256(p.read_bytes()).hexdigest()==m['mesh_sha256']
    vertices=[float(x) for line in p.read_text().splitlines() if line.startswith('v ') for x in line.split()[1:]]
    assert len(vertices)==128*128*3 and all(math.isfinite(v) for v in vertices)
    terrains.append(dict(id=m['id'],label=labels[m['id']],n=128,vertices=vertices,relief=m['relief_m'],originElevation=m['origin_east_north_elevation_m'][2]))
atlas_text=(base.parent/'estrategia-v5/batalla/historical_atlas.mjs').read_text().strip()
assert atlas_text.startswith('export const HISTORICAL_ATLAS=') and atlas_text.endswith(';')
atlas=json.loads(atlas_text[len('export const HISTORICAL_ATLAS='):-1])
data=dict(terrains=terrains,profiles=eco['scenes'],measurements=dims['measurements'],atlas=atlas)
if len(sys.argv)>3:
    hydro=json.loads(pathlib.Path(sys.argv[3]).read_text())
    assert set(hydro)==set(labels)
    assert all(v['license']=='ODbL-1.0' for v in hydro.values())
    data['hydrography']=hydro
page=(base/'viewer.html').read_text().replace('/*CORE*/',(base/'terrain_core.js').read_text()) .replace('/*ENV*/',(base/'environment.js').read_text()).replace('/*WATER*/',(base/'water_geometry.js').read_text()).replace('/*FAUNA*/',(base/'wildlife.js').read_text()).replace('/*AUDIO*/',(base/'ambient_audio.js').read_text()).replace('/*MODELS*/',(base/'ecology_models.js').read_text()).replace('/*ARCHITECTURE*/',(base/'architecture.js').read_text()).replace('/*SEASONS*/',(base/'seasons.js').read_text()).replace('/*LANDSCAPE*/',(base/'seasonal_landscape.js').read_text()).replace('/*SURVIVAL*/',(base/'survival.js').read_text()).replace('/*SUBSISTENCE*/',(base/'subsistence.js').read_text()).replace('/*SETTLEMENT*/',(base/'settlement.js').read_text()).replace('/*MISSION*/',(base/'mission.js').read_text()).replace('/*COMBAT*/',(base/'combat3d.js').read_text()).replace('/*CHECKPOINT*/',(base/'checkpoint.js').read_text()).replace('/*DATA*/','const WORLD='+json.dumps(data,ensure_ascii=True,separators=(',',':')).replace('</','<\\/')+';')
assert '/*DATA*/' not in page and len(page)<8_000_000
(out/'Frontera_terrain_3d.html').write_text(page,encoding='utf-8')
(out/'ATTRIBUTION.txt').write_text((src/'ATTRIBUTION.txt').read_text()+'\nGeometry is a modern DSM reference; ecological proxies are provisional.\n')
print('PASS: standalone WebGL lab, five verified meshes, no external runtime')
