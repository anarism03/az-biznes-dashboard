# python -m pip install osmium shapely
# python scripts/map.py azerbaijan-latest.osm.pbf
import osmium, shapely, json, sys, re
from collections import Counter
file=sys.argv[1]
factory=osmium.geom.WKBFactory()
regions={}
places=[]
types='charging_station hospital school pharmacy fuel bank university library theatre cinema police fire_station post_office'.split()
for obj in osmium.FileProcessor(file).with_locations().with_areas().with_filter(osmium.filter.KeyFilter('admin_level','amenity')):
    name=obj.tags.get('name:az') or obj.tags.get('name','')
    if obj.is_area() and obj.tags.get('admin_level')=='6' and re.match('^[A-ZƏŞĞİÖÜÇ]',name) and name not in ['Qafan şəhəri','Aralık','Qaradağ rayonu']:
        regions[name.replace(' İnzibati Ərazisi','')]=shapely.from_wkb(factory.create_multipolygon(obj)).buffer(0)
    tag=obj.tags.get('amenity')
    if tag not in types: continue
    if obj.is_node(): x,y=obj.location.lon,obj.location.lat
    elif obj.is_way() and obj.is_closed() and obj.nodes[0].location.valid():
        x,y=obj.nodes[0].lon,obj.nodes[0].lat
    else: continue
    places.append([tag,name or obj.tags.get('operator',''),round(x,6),round(y,6)])
print(len(regions), regions.keys())
def project(coords):
    return 'M'+' '.join(f'{round((x-44.7)*72,1)},{round((42-y)*94,1)}' for x,y in coords)+'Z'
result=[]
for name,shape in sorted(regions.items()):
    shapely.prepare(shape)
    items=[p for p in places if shapely.contains_xy(shape,p[2],p[3])]
    path=''.join(project(r.coords) for poly in shapely.get_parts(shape.simplify(.009)) if poly.area>.0001 for r in [poly.exterior,*poly.interiors])
    result.append(dict(name=name,path=path,items=items))
print(Counter(p[0] for r in result for p in r['items']))
json.dump(dict(date=osmium.io.Reader(file).header().get('osmosis_replication_timestamp')[:10],regions=result),open('src/data/map.json','w'),ensure_ascii=False)
