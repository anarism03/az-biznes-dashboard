# python -m pip install -r scripts/requirements-data.txt
# python scripts/map.py azerbaijan-latest.osm.pbf countries.geojson
from shapely.geometry import shape, box
import osmium, shapely, json, sys, re

CLIPPED = ['Salyan rayonu','Neftçala rayonu','Bakı','Lənkəran rayonu','Astara rayonu','Masallı rayonu','Xızı rayonu','Sumqayıt','Xaçmaz rayonu','Şabran rayonu','Siyəzən rayonu']

def osm_date(file):
    return osmium.io.Reader(file).header().get('osmosis_replication_timestamp')[:10]

def load_regions(file, countries):
    factory=osmium.geom.WKBFactory()
    regions={}
    baku=[]
    for obj in osmium.FileProcessor(file).with_locations().with_areas().with_filter(osmium.filter.KeyFilter('admin_level')):
        name=obj.tags.get('name:az') or obj.tags.get('name','')
        if obj.is_area() and obj.tags.get('admin_level')=='6' and re.match('^[A-ZƏŞĞİÖÜÇ]',name) and name not in ['Qafan şəhəri','Aralık','Qaradağ rayonu']:
            regions[name.replace(' İnzibati Ərazisi','')]=shapely.from_wkb(factory.create_multipolygon(obj)).buffer(0)
        if obj.is_area() and obj.orig_id() in (11825936,11825937,11826940,11826962,11827003,11827201,11827202,11827203,11827250,11827332,11827333):
            baku.append(shapely.from_wkb(factory.create_multipolygon(obj)).buffer(0))
    # Natural Earth 1:10m shoreline for clipping offshore extensions of OSM administrative units.
    country=shape(next(f['geometry'] for f in json.load(open(countries,encoding='utf-8'))['features'] if 'Azerbaijan' in (f['properties'].get('name'),f['properties'].get('NAME'))))
    # The Baku city relation excludes outer districts. Combine the subdistricts,
    # and fill mainland gaps inside the Absheron peninsula only.
    gap=country.difference(shapely.union_all(list(regions.values())))
    baku.extend(g for g in shapely.get_parts(gap) if g.bounds[0]>49.2 and g.area>.03)
    regions['Bakı']=shapely.union_all([regions['Bakı'],*baku])
    mask=country.union(box(44,37,48.86,43)).union(box(44,40.7,49.7,43))
    return {name.replace(' Rayonu',' rayonu'):s for name,s in sorted(regions.items())}, mask

def project(coords):
    return 'M'+' '.join(f'{round((x-44.7)*72,1)},{round((42-y)*94,1)}' for x,y in coords)+'Z'

if __name__=='__main__':
    regions,mask=load_regions(sys.argv[1],sys.argv[2])
    result=[]
    names=list(regions)
    tree=shapely.STRtree(list(regions.values()))
    for name,s in regions.items():
        near=sorted(names[i] for i in tree.query(s.buffer(.005)) if names[i]!=name and regions[names[i]].distance(s)<.005)
        if name in CLIPPED:
            s=s.intersection(mask)
        path=''.join(project(r.coords) for poly in shapely.get_parts(s.simplify(.006)) if poly.area>.0001 for r in [poly.exterior,*poly.interiors])
        result.append(dict(name=name,path=path,neighbors=near))
    json.dump(dict(date=osm_date(sys.argv[1]),regions=result),open('src/data/map.json','w',encoding='utf-8'),ensure_ascii=False)
    print(len(result),'regions')
