import re,urllib.request,urllib.parse,pickle,pyarrow.parquet as pq,shapely,time
from concurrent.futures import ThreadPoolExecutor
H='https://overturemaps-us-west-2.s3.amazonaws.com/'; pre='release/2026-12-16.0/theme=base/type=water/'
x=urllib.request.urlopen(H+'?list-type=2&prefix='+urllib.parse.quote(pre)).read().decode(); K=re.findall('<Key>(.*?)</Key>',x); print(len(K),'files')
import fsspec
B=(-123.6,45.2,-121.5,46.5)
def go(k):
    fs=fsspec.filesystem('http',client_kwargs={'trust_env':True}); out=[]
    with fs.open(H+k,block_size=2**20,cache_type='readahead') as f:
        p=pq.ParquetFile(f); m=p.metadata; n=[m.schema.column(i).path for i in range(m.num_columns)]; ix={c:n.index('bbox.'+c) for c in('xmin','xmax','ymin','ymax')}
        for r in range(m.num_row_groups):
            g=m.row_group(r); s={c:g.column(i).statistics for c,i in ix.items()}
            if s['xmin'].min<=B[2] and s['xmax'].max>=B[0] and s['ymin'].min<=B[3] and s['ymax'].max>=B[1]:
                t=p.read_row_group(r,columns=['names','subtype','class','bbox','geometry'])
                for d in t.to_pylist():
                    b=d['bbox']
                    if b['xmin']<B[2] and b['xmax']>B[0] and b['ymin']<B[3] and b['ymax']>B[1] and d['subtype'] in('river','lake','reservoir','stream','canal','water','human_made','physical'): out.append(((d['names'] or {}).get('primary'),d['subtype'],d['class'],d['geometry']))
    return out
t=time.time(); R=sum(ThreadPoolExecutor(12).map(go,K),[]); pickle.dump(R,open('water.pkl','wb')); print(len(R),round(time.time()-t))
for n,s,c,g in R:
    if n and re.search('Lewis River|^Columbia River|Merwin|Washougal River|Tena|Willamette River$',n):
        q=shapely.from_wkb(g); print(n,s,c,q.geom_type,[round(v,3) for v in q.bounds])
