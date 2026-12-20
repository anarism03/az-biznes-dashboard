import json, urllib.request, concurrent.futures, time
series = []
for line in open('scripts/series.txt'):
    if '|' not in line:
        group=line.strip()
    else:
        code,name,unit=line.strip().split('|')
        series.append(dict(code=code,name=name,unit=unit,group=group))

def load(item):
    for attempt in range(3):
        try:
            url=f"https://api.worldbank.org/v2/country/AZE/indicator/{item['code']}?format=json&per_page=100"
            with urllib.request.urlopen(url,timeout=20) as response:
                meta,rows=json.load(response)
            values={r['date']:r['value'] for r in rows if r['countryiso3code']=='AZE' and int(r['date'])>=2000 and r['value'] is not None}
            if values:
                return dict(**item,values=values,updated=meta['lastupdated'])
        except Exception as error:
            print(item['code'],error,flush=True)
            time.sleep(2)
    print('Missing',item['code'])

with concurrent.futures.ThreadPoolExecutor(5) as pool:
    result=list(pool.map(load,series))
if all(result):
    json.dump(result,open('src/data/world.json','w'),ensure_ascii=False)
else:
    json.dump([x for x in result if x],open('/tmp/partial.json','w'),ensure_ascii=False)
    raise SystemExit('Incomplete data')
