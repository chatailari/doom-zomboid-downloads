"""Generate metric OBJ terrain meshes from prior verified DSM crops, never historical claims."""
import hashlib,json,pathlib,sys,math
import numpy as np
import rasterio
from rasterio.warp import transform
src=pathlib.Path(sys.argv[1]);out=pathlib.Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
report=json.loads((src/'report.json').read_text())
assert len(report['terrain'])==5
results=[]
for item in report['terrain']:
    assert item['status']=='downloaded'
    p=src/'terrain'/(item['id']+'.tif')
    assert hashlib.sha256(p.read_bytes()).hexdigest()==item['crop_sha256']
    with rasterio.open(p) as ds:
        assert ds.crs.to_epsg()==4326 and (ds.height,ds.width)==(128,128)
        z=ds.read(1).astype(float); assert np.isfinite(z).all()
        h,w=z.shape
        rr,cc=np.indices((h,w))
        lon,lat=rasterio.transform.xy(ds.transform,rr.ravel(),cc.ravel(),offset='center')
        zone=int((float(np.mean(lon))+180)//6)+1
        crs=f'EPSG:{32700+zone}'
        east,north=transform(ds.crs,crs,lon,lat)
        east=np.array(east);north=np.array(north)
        origin=[float(east.mean()),float(north.mean()),float(z.min())]
        vertices=np.column_stack((east-origin[0],z.ravel()-origin[2],-(north-origin[1])))
        assert np.isfinite(vertices).all()
        target=out/(item['id']+'.obj')
        with target.open('w') as f:
            f.write('# Modern DSM reference; metres; Y up, north -Z; NOT historical terrain\n')
            for x,y,zz in vertices:f.write(f'v {x:.4f} {y:.4f} {zz:.4f}\n')
            for r in range(h-1):
                for c in range(w-1):
                    a=r*w+c+1;b=a+1;d=a+w;e=d+1
                    f.write(f'f {a} {d} {b}\nf {b} {d} {e}\n')
        # Exact count, orientation and 1:1 vertical scale.
        lines=target.read_text().splitlines()
        assert sum(x.startswith('v ') for x in lines)==h*w
        assert sum(x.startswith('f ') for x in lines)==2*(h-1)*(w-1)
        assert abs(np.ptp(vertices[:,1])-(z.max()-z.min()))<1e-6
        results.append(dict(id=item['id'],status='modern_reference_mesh',crs=crs,origin_east_north_elevation_m=origin,vertices=h*w,triangles=2*(h-1)*(w-1),width_m=float(np.ptp(vertices[:,0])),depth_m=float(np.ptp(vertices[:,2])),relief_m=float(np.ptp(vertices[:,1])),source_crop_sha256=item['crop_sha256'],mesh_sha256=hashlib.sha256(target.read_bytes()).hexdigest(),historical_certified=False))
(out/'meshes.json').write_text(json.dumps(results,indent=2))
(out/'ATTRIBUTION.txt').write_text((src/'ATTRIBUTION.txt').read_text())
print(json.dumps(results,indent=2))
