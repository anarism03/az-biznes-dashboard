"""Simplify Baku municipal boundaries from OSM, clipping offshore area to Natural Earth."""
import json
import sys
import osmium
import shapely
from shapely.geometry import shape

def boundaries(pbf, countries):
    with open(countries, encoding='utf-8') as f:
        country = shape(next(feat['geometry'] for feat in json.load(f)['features']
                             if feat['properties'].get('NAME') == 'Azerbaijan'))
    factory = osmium.geom.WKBFactory()
    regions = {}
    for obj in osmium.FileProcessor(pbf).with_locations().with_areas().with_filter(osmium.filter.KeyFilter('admin_level')):
        if not obj.is_area() or not 11825936 <= obj.orig_id() <= 11827333:
            continue
        name = obj.tags.get('name:az') or obj.tags.get('name', '')
        if not name.endswith(' rayonu'):
            continue
        geom = shapely.from_wkb(factory.create_multipolygon(obj)).buffer(0).intersection(country)
        if geom.area < 0.0001:
            geom = shapely.from_wkb(factory.create_multipolygon(obj)).buffer(0)
        path = ''
        for part in shapely.get_parts(geom.simplify(.0008)):
            if part.geom_type == 'Polygon' and part.area > 0.00001:
                for ring in [part.exterior, *part.interiors]:
                    path += 'M' + ' '.join(f'{round((x-49.2)*600,1)},{round((40.65-y)*780,1)}' for x,y in ring.coords) + 'Z'
        if path:
            regions[name] = path
            print(name,geom.bounds)
    if len(regions) != 12:
        raise ValueError('Expected 12 Baku districts')
    return regions

if __name__ == '__main__':
    result = boundaries(*sys.argv[1:])
    with open('src/data/baku.json','w',encoding='utf-8') as out:
        json.dump(result,out,ensure_ascii=False,separators=(',',':'))
