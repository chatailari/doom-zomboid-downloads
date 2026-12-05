"""Retrieve bounded, licensed public references and modern DSM crops. No credentials."""
import hashlib,json,math,os,pathlib,sys,urllib.request,urllib.parse
import numpy as np
import rasterio
from rasterio.windows import from_bounds
from rasterio.enums import Resampling
from PIL import Image

root=pathlib.Path(__file__).parent
config=json.loads((root/'sources.json').read_text())
out=pathlib.Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
raw=out/'terrain';raw.mkdir(exist_ok=True)
refs=out/'museum';refs.mkdir(exist_ok=True)
def get(url, allowed, cap):
    assert urllib.parse.urlparse(url).scheme=='https'
    assert urllib.parse.urlparse(url).hostname in allowed
    req=urllib.request.Request(url,headers={'User-Agent':'FronteraHistoricalResearch/1.0'})
    with urllib.request.urlopen(req,timeout=60) as r:
        assert urllib.parse.urlparse(r.geturl()).hostname in allowed
        data=r.read(cap+1)
        assert len(data)<=cap and data
        return data
def sha(data):return hashlib.sha256(data).hexdigest()
def tile_name(lat,lon):
    y,x=math.floor(lat),math.floor(lon)
    return f'Copernicus_DSM_COG_10_{"S" if y<0 else "N"}{abs(y):02d}_00_{"W" if x<0 else "E"}{abs(x):03d}_00_DEM'
report={'status':'reference_only','terrain':[],'museum':[],'attribution':config['dem']['attribution'],'limitations':config['dem']['limitations']}
host='copernicus-dem-30m.s3.amazonaws.com'
for region in config['regions']:
    record={'id':region['id'],'anchor':region['anchor'],'historical_battle_coordinates_verified':False}
    try:
        lat,lon=region['lat'],region['lon'];d=config['dem']['half_extent_degrees'];n=config['dem']['output_pixels']
        name=tile_name(lat,lon);url=f'https://{host}/{name}/{name}.tif'
        data=get(url,{host},80_000_000)
        with rasterio.io.MemoryFile(data) as mem,mem.open() as ds:
            assert ds.crs and ds.crs.to_epsg()==4326
            w=from_bounds(lon-d,lat-d,lon+d,lat+d,ds.transform)
            assert w.col_off>=0 and w.row_off>=0 and w.col_off+w.width<=ds.width and w.row_off+w.height<=ds.height
            arr=ds.read(1,window=w,out_shape=(n,n),resampling=Resampling.bilinear,masked=True)
            assert not np.ma.getmaskarray(arr).any() and np.isfinite(arr).all()
            lo,hi=float(arr.min()),float(arr.max());assert hi>lo
            # Float32 elevations preserve metres; PNG is normalized and must use recorded range.
            path=raw/(region['id']+'.tif')
            with rasterio.open(path,'w',driver='GTiff',height=n,width=n,count=1,dtype='float32',crs=ds.crs,transform=rasterio.transform.from_bounds(lon-d,lat-d,lon+d,lat+d,n,n),compress='deflate') as dst:dst.write(arr.astype('float32'),1)
            png=raw/(region['id']+'.png')
            Image.fromarray(np.rint((arr-lo)/(hi-lo)*65535).astype('uint16')).save(png)
            record.update(status='downloaded',source_url=url,source_sha256=sha(data),crop_sha256=sha(path.read_bytes()),heightmap_sha256=sha(png.read_bytes()),bounds=[lon-d,lat-d,lon+d,lat+d],shape=[n,n],min_elevation_m=round(lo,2),max_elevation_m=round(hi,2),encoding='uint16; meters=min+pixel/65535*(max-min)',north_up=True)
    except Exception as exc:record.update(status='blocked',reason=type(exc).__name__+': '+str(exc)[:250])
    report['terrain'].append(record)
for obj in config['museum']:
    record={'id':obj['id'],'reference':obj['reference'],'source':obj['source'],'historical_use_in_chile_verified':False}
    try:
        api='collectionapi.metmuseum.org'
        data=get(f'https://{api}/public/collection/v1/objects/{obj["id"]}',{api},2_000_000)
        item=json.loads(data)
        assert item.get('objectID')==obj['id'] and item.get('isPublicDomain') is True
        url=item.get('primaryImageSmall') or item.get('primaryImage')
        img=get(url,{'images.metmuseum.org'},12_000_000)
        from io import BytesIO
        with Image.open(BytesIO(img)) as im:
            assert im.format=='JPEG' and im.width*im.height<40_000_000
            im.verify()
        (refs/f'{obj["id"]}.jpg').write_bytes(img)
        fields={k:item.get(k) for k in ('objectID','title','objectDate','objectBeginDate','objectEndDate','culture','medium','creditLine','isPublicDomain','objectURL')}
        (refs/f'{obj["id"]}.json').write_text(json.dumps(fields,ensure_ascii=False,indent=2))
        record.update(status='downloaded',license='Met Open Access public domain / CC0',image_url=url,image_sha256=sha(img),metadata=fields)
    except Exception as exc:record.update(status='blocked',reason=type(exc).__name__+': '+str(exc)[:250])
    report['museum'].append(record)
(out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
(out/'ATTRIBUTION.txt').write_text(config['dem']['attribution']+'\n'+config['dem']['limitations']+'\nMuseum images: The Metropolitan Museum of Art, Open Access, only objects verified isPublicDomain.\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
if not all(x['status']=='downloaded' for x in report['terrain']+report['museum']):sys.exit(1)
