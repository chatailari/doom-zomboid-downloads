"""Download bounded OSM waterway centerlines, separately licensed ODbL. No historical certification."""
import json,pathlib,sys,urllib.parse,urllib.request,hashlib,math,time
from shapely.geometry import LineString,box
from pyproj import Transformer
src=pathlib.Path(sys.argv[1]);out=pathlib.Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
cfg=json.loads((pathlib.Path(__file__).parent.parent/'historical-resources/sources.json').read_text())
meta={m['id']:m for m in json.loads((src/'meshes.json').read_text())}
hosts=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter']
result={}
def lines(g):
    if g.geom_type=='LineString' and not g.is_empty:yield g
    elif hasattr(g,'geoms'):
        for x in g.geoms:yield from lines(x)
for r in cfg['regions']:
    k=r['id'];m=meta[k];d=cfg['dem']['half_extent_degrees'];x,y=r['lon'],r['lat'];bounds=[x-d,y-d,x+d,y+d]
    entry={'status':'blocked','paths':[],'errors':[],'historical_certified':False,'license':'ODbL-1.0','attribution':'© OpenStreetMap contributors','license_url':'https://www.openstreetmap.org/copyright'}
    q='[out:json][timeout:25];way["waterway"~"^(river|stream)$"]('+','.join(map(str,[y-d,x-d,y+d,x+d]))+');out geom;'
    for url in hosts:
        try:
            request=urllib.request.Request(url,data=urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':'FronteraHistoricalResearch/1.0'})
            with urllib.request.urlopen(request,timeout=40) as res:
                data=res.read(4_000_001)
            assert 0<len(data)<=4_000_000
            obj=json.loads(data);assert 'remark' not in obj and isinstance(obj.get('elements'),list)
            tr=Transformer.from_crs('EPSG:4326',m['crs'],always_xy=True);ox,oz,_=m['origin_east_north_elevation_m']
            paths=[]
            for way in obj['elements']:
                coords=[(p['lon'],p['lat']) for p in way.get('geometry',[]) if 'lon' in p and 'lat' in p]
                if len(coords)<2:continue
                for line in lines(LineString(coords).intersection(box(*bounds))):
                    pts=[]
                    for lon,lat in line.coords:
                        e,n=tr.transform(lon,lat);assert math.isfinite(e) and math.isfinite(n)
                        pts.append([round(e-ox,3),round(-(n-oz),3)])
                    if len(pts)>1:paths.append(pts)
            assert sum(map(len,paths))<20000
            entry.update(status='downloaded',source=url,source_sha256=hashlib.sha256(data).hexdigest(),osm_timestamp=obj.get('osm3s',{}).get('timestamp_osm_base'),paths=paths)
            (out/(k+'_osm_raw.json')).write_bytes(data)
            break
        except Exception as exc:entry['errors'].append(type(exc).__name__+': '+str(exc)[:180])
        time.sleep(2)
    result[k]=entry
    time.sleep(2)
(out/'hydrography.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')))
(out/'OSM_LICENSE.txt').write_text('© OpenStreetMap contributors. Waterway database extracts and transformed line data: ODbL 1.0. https://www.openstreetmap.org/copyright\nModern reference, not historical evidence.\n')
summary={k:{**{a:b for a,b in v.items() if a!='paths'},'line_count':len(v['paths']),'points':sum(map(len,v['paths']))} for k,v in result.items()}
print(json.dumps(summary,indent=2,ensure_ascii=False))
assert all(v['status']=='downloaded' for v in result.values()),'Incomplete coverage; no synthetic replacement'
assert any(v['paths'] for v in result.values()),'No lines'
