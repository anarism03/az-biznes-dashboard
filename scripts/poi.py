# python scripts/poi.py azerbaijan-latest.osm.pbf countries.geojson
import osmium, shapely, json, sys, re, os
from shapely.geometry import Point
from map import load_regions, osm_date

LAYERS = [
    ('amusement_arcade', 'leisure', {'amusement_arcade'}),
    ('theme_park', 'tourism', {'theme_park'}),
    ('water_park', 'leisure', {'water_park'}),
    ('bowling_alley', 'leisure', {'bowling_alley'}),
    ('nightclub', 'amenity', {'nightclub'}),
    ('cinema', 'amenity', {'cinema'}),
    ('park', 'leisure', {'park'}),
    ('playground', 'leisure', {'playground'}),
    ('escape_game', 'leisure', {'escape_game'}),
    ('events_venue', 'amenity', {'events_venue'}),
    ('stadium', 'leisure', {'stadium'}),
    ('sports_centre', 'leisure', {'sports_centre'}),
    ('fitness_centre', 'leisure', {'fitness_centre'}),
    ('swimming_pool', 'leisure', {'swimming_pool'}),
    ('theatre', 'amenity', {'theatre'}),
    ('library', 'amenity', {'library'}),
    ('museum', 'tourism', {'museum'}),
    ('gallery', 'tourism', {'gallery'}),
    ('historic', 'historic', {'monument', 'memorial', 'castle', 'fort', 'archaeological_site'}),
    ('hotel', 'tourism', {'hotel', 'hostel', 'guest_house'}),
    ('viewpoint', 'tourism', {'viewpoint'}),
    ('place_of_worship', 'amenity', {'place_of_worship'}),
    ('restaurant', 'amenity', {'restaurant'}),
    ('cafe', 'amenity', {'cafe'}),
    ('fast_food', 'amenity', {'fast_food'}),
    ('mall', 'shop', {'mall'}),
    ('supermarket', 'shop', {'supermarket'}),
    ('marketplace', 'amenity', {'marketplace'}),
    ('hospital', 'amenity', {'hospital'}),
    ('clinic', 'amenity', {'clinic'}),
    ('pharmacy', 'amenity', {'pharmacy'}),
    ('dentist', 'amenity', {'dentist'}),
    ('veterinary', 'amenity', {'veterinary'}),
    ('school', 'amenity', {'school'}),
    ('kindergarten', 'amenity', {'kindergarten'}),
    ('university', 'amenity', {'university'}),
    ('college', 'amenity', {'college'}),
    ('fuel', 'amenity', {'fuel'}),
    ('charging_station', 'amenity', {'charging_station'}),
    ('bus_station', 'amenity', {'bus_station'}),
    ('parking', 'amenity', {'parking'}),
    ('car_wash', 'amenity', {'car_wash'}),
    ('subway', 'station', {'subway'}),
    ('railway_station', 'railway', {'station'}),
    ('aerodrome', 'aeroway', {'aerodrome'}),
    ('bank', 'amenity', {'bank'}),
    ('atm', 'amenity', {'atm'}),
    ('post_office', 'amenity', {'post_office'}),
    ('police', 'amenity', {'police'}),
    ('fire_station', 'amenity', {'fire_station'}),
    ('courthouse', 'amenity', {'courthouse'}),
    ('diplomatic', 'office', {'diplomatic'}),
    ('asan', None, None),
    ('protected_area', 'boundary', {'national_park', 'protected_area'}),
    ('beach', 'natural', {'beach'}),
    ('spring', 'natural', {'spring'}),
    ('peak', 'natural', {'peak'}),
    ('waterfall', 'waterway', {'waterfall'}),
    ('power', 'power', {'plant'}),
    ('industrial', 'landuse', {'industrial'}),
    ('quarry', 'landuse', {'quarry'}),
    ('wind', 'generator:source', {'wind'}),
    ('port', 'industrial', {'port'}),
    ('ferry', 'amenity', {'ferry_terminal'}),
    ('bridge', 'man_made', {'bridge'}),
    ('reservoir', 'water', {'reservoir'}),
    ('recycling', 'amenity', {'recycling'}),
    ('drinking_water', 'amenity', {'drinking_water'}),
    ('bicycle', 'amenity', {'bicycle_parking'}),
    ('bakery', 'shop', {'bakery'}),
    ('books', 'shop', {'books'}),
    ('museum_art', 'tourism', {'artwork'}),
]
KEYS = sorted({k for _, k, _ in LAYERS if k} | {'name'})
ASAN = re.compile(r'\bASAN\b')

def layer_of(tags):
    for lid, key, values in LAYERS:
        if key is None:
            if ASAN.search(tags.get('name', '')) or ASAN.search(tags.get('name:az', '')):
                return lid, ''
        elif tags.get(key) in values:
            if lid == 'industrial' and tags.get('industrial') == 'port':
                continue
            if lid == 'swimming_pool' and tags.get('access') == 'private':
                continue
            if lid == 'place_of_worship' and not tags.get('religion'):
                continue
            if lid == 'railway_station' and tags.get('station') == 'subway':
                continue
            kind = tags.get('religion', '') if lid == 'place_of_worship' else tags.get(key) if len(values) > 1 else ''
            return lid, kind
    return None, ''

def location(obj, factory):
    if obj.is_node():
        return obj.location.lon, obj.location.lat
    if obj.is_way():
        pts = [(n.lon, n.lat) for n in obj.nodes if n.location.valid()]
        if not pts:
            return None
        g = shapely.LineString(pts) if len(pts) > 1 else Point(pts[0])
        if len(pts) > 3 and pts[0] == pts[-1]:
            g = shapely.Polygon(pts)
        p = g.representative_point() if g.geom_type == 'Polygon' and g.is_valid else g.centroid
        return p.x, p.y
    if obj.is_area() and not obj.from_way():
        try:
            g = shapely.from_wkb(factory.create_multipolygon(obj))
        except Exception:
            return None
        p = g.representative_point()
        return p.x, p.y
    return None

def main(file, countries, out='public/poi'):
    regions, _ = load_regions(file, countries)
    names = list(regions)
    shapes = list(regions.values())
    for s in shapes:
        shapely.prepare(s)
    tree = shapely.STRtree(shapes)
    factory = osmium.geom.WKBFactory()
    found = {lid: [] for lid, _, _ in LAYERS}
    seen = set()
    for obj in osmium.FileProcessor(file).with_locations().with_areas().with_filter(osmium.filter.KeyFilter(*KEYS)):
        if obj.is_area() and obj.from_way():
            continue
        lid, kind = layer_of(obj.tags)
        if not lid:
            continue
        loc = location(obj, factory)
        if not loc:
            continue
        x, y = round(loc[0], 6), round(loc[1], 6)
        hits = [i for i in tree.query(Point(x, y)) if shapely.contains_xy(shapes[i], x, y)]
        if not hits:
            i = tree.nearest(Point(x, y))
            if shapes[i].distance(Point(x, y)) > 0.03:
                continue
            hits = [i]
        t = obj.tags
        name = t.get('name:az') or t.get('name', '')
        key = (lid, name, round(x, 4), round(y, 4))
        if key in seen:
            continue
        seen.add(key)
        street = ' '.join(v for v in (t.get('addr:street', ''), t.get('addr:housenumber', '')) if v)
        row = [name, x, y, names[hits[0]], street, t.get('opening_hours', ''), t.get('phone') or t.get('contact:phone', ''), t.get('website') or t.get('contact:website', ''), kind]
        while row and row[-1] == '':
            row.pop()
        found[lid].append(row)
    os.makedirs(out, exist_ok=True)
    index = dict(date=osm_date(file), layers={})
    for lid, rows in found.items():
        rows.sort(key=lambda r: (r[3], r[0], r[1]))
        json.dump(rows, open(os.path.join(out, lid + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        counts = {}
        for r in rows:
            counts[r[3]] = counts.get(r[3], 0) + 1
        index['layers'][lid] = dict(total=len(rows), regions=counts)
        print(lid, len(rows))
    json.dump(index, open(os.path.join(out, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__':
    main(*sys.argv[1:])
