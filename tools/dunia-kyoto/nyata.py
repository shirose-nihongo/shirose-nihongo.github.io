"""Data peta asli (Overture Maps, berisi data (c) OpenStreetMap contributors) untuk satu kotak, sebagai acuan letak jalan, rel, air, dan bangunan.
python nyata.py <keluaran.json> <tema/jenis> <lon0> <lat0> <lon1> <lat1>   jenis: buildings/building, base/water, base/land_use, base/infrastructure, transportation/segment, places/place
ueno-nyata.json: garis dari data ini, disederhanakan, lalu diubah ke persen peta (1 satuan dunia = 6,9 m, tengah kolom di 139,7733 BT)."""
import json
import os
import sys

import pyarrow.fs as F, pyarrow.dataset as D, pyarrow.compute as C, pyarrow as pa, shapely
out,tema,*b=sys.argv[1:]; x0,y0,x1,y1=map(float,b); th,ty=tema.split('/')
pa.set_io_thread_count(48)
pr=os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
fs=F.S3FileSystem(anonymous=True,region='us-west-2',proxy_options=pr,tls_ca_file_path='/root/.ccr/ca-bundle.crt',connect_timeout=20,request_timeout=40)
d=D.dataset(f'overturemaps-us-west-2/release/2026-12-16.0/theme={th}/type={ty}/',filesystem=fs,format='parquet')
k=[c for c in ('id','geometry','names','height','num_floors','min_height','class','subtype','categories','roof_shape','level','roof_height','is_underground','road_flags','rail_flags','width_rules','level_rules','source_tags') if c in d.schema.names]
f=(C.field('bbox','xmin')<x1)&(C.field('bbox','xmax')>x0)&(C.field('bbox','ymin')<y1)&(C.field('bbox','ymax')>y0)
t=d.to_table(columns=k,filter=f,batch_readahead=64,fragment_readahead=64)
o=[]
for r in t.to_pylist():
    r['geometry']=json.loads(shapely.to_geojson(shapely.from_wkb(r['geometry']))); r['nama']=(r.pop('names',None) or {}).get('primary'); o.append(r)
json.dump(o,open(out,'w'),ensure_ascii=False,default=str); print(tema,len(o))
