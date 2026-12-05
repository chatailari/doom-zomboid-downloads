"""Retrieve official modern river centerlines and transform to terrain coordinates."""
import json,pathlib,sys,urllib.parse,urllib.request,hashlib,math
from shapely.geometry import shape,box
from pyproj import Transformer
root=pathlib.Path(__file__).parent
src=pathlib.Path(sys.argv[1]);out=pathlib.Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
cfg=json.loads((root.parent/'historical-resources/sources.json').read_text())
meta={m['id']:m for m in json.loads((src/'meshes.json').read_text())}
services=['https://arcgis.mma.gob.cl/server/rest/services/SIMBIO/SIMBIO_HIDROGRAFIA/MapServer/0','https://rest-sit.mop.gob.cl/arcgis/rest/services/SNIA/SNIA_CAUCES/MapServer/0']
def fetch(base,params):
    url=base+'/query?'+urllib.parse.urlencode(params)
    req=urllib.request.Request(url,headers={'User-Agent':'FronteraResearch/1.0'})
    with urllib.request.urlopen(req,timeout=35) as r:
        assert urllib.parse.urlparse(r.geturl()).hostname==urllib.parse.urlparse(base).hostname
        data=r.read(12_000_001)
    assert 0<len(data)<=12_000_000
    obj=json.loads(data)
    assert 'error' not in obj, str(obj.get('error'))[:200]
    assert not obj.get('exceededTransferLimit'), 'truncated data'
    assert obj.get('type')=='FeatureCollection'
    return obj,hashlib.sha256(data).hexdigest()
def lines(g):
    if g.geom_type=='LineString':yield g
    elif hasattr(g,'geoms'):
        for x in g.geoms:yield from lines(x)
result={}
for r in cfg['regions']:
    k=r['id'];m=meta[k];d=cfg['dem']['half_extent_degrees'];x,y=r['lon'],r['lat'];bounds=[x-d,y-d,x+d,y+d]
    entry={'status':'blocked','paths':[],'errors':[],'historical_certified':False,'license_status':'not_verified_internal_reference_only'}
    for service in services:
        try:
            obj,digest=fetch(service,{'where':'1=1','geometry':','.join(map(str,bounds)),'geometryType':'esriGeometryEnvelope','inSR':'4326','spatialRel':'esriSpatialRelIntersects','outSR':'4326','returnGeometry':'true','outFields':'*','f':'geojson'})
            tr=Transformer.from_crs('EPSG:4326',m['crs'],always_xy=True)
            ox,oz,_=m['origin_east_north_elevation_m']
            paths=[]
            for f in obj['features']:
                if not f.get('geometry'):continue
                for line in lines(shape(f['geometry']).intersection(box(*bounds))):
                    coords=[]
                    for lon,lat,*_ in line.coords:
                        e,n=tr.transform(lon,lat)
                        assert math.isfinite(e) and math.isfinite(n)
                        coords.append([round(e-ox,3),round(-(n-oz),3)])
                    if len(coords)>1:paths.append(coords)
            assert sum(map(len,paths))<100000
            entry.update(status='downloaded',source=service,source_sha256=digest,feature_count=len(obj['features']),paths=paths)
            break
        except Exception as e:entry['errors'].append(type(e).__name__+': '+str(e)[:200])
    result[k]=entry
(out/'hydrography.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')))
summary={k:{**{a:b for a,b in v.items() if a!='paths'},'line_count':len(v['paths']),'points':sum(map(len,v['paths']))} for k,v in result.items()}
(out/'summary.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False))
print(json.dumps(summary,indent=2,ensure_ascii=False))
assert all(v['status']=='downloaded' for v in result.values()),'One or more official queries failed; do not fabricate watercourses'
assert any(v['paths'] for v in result.values()),'No watercourses returned'
