"""Run with Python + xlrd and a folder of downloaded DSK transport workbooks."""
import json
import sys
from pathlib import Path
import xlrd

def sheet(file, index=0):
    return xlrd.open_workbook(str(Path(sys.argv[1]) / (file+'.xls'))).sheet_by_index(index)

def series(table,row):
    points={}
    for year,n in zip(table.row_values(3)[2:],table.row_values(row)[2:]):
        if isinstance(n,str):
            n=''.join(n.split()).replace(',','.')
            if n in ['','...','…','-']: continue
        points[int(year)]=float(n)
    return points

metrics=[]
def add(file,rows):
    s=sheet(file)
    for code,row,name,*units in rows:
        values=series(s,row)
        if file=='024_1':
            values.update(series(sheet(file,1),row if row<=8 else row-1 if row==12 else row-2))
        assert 2025 in values or code in ['old10','old20']
        metrics.append(dict(group='Avtomobillər',code=code,unit=units[0] if units else 'ədəd',name=name,updated='DSK',file=file,values=values))

add('025_1',[
('cars',5,'Avtomobillərin sayı'),('passenger',6,'Minik avtomobilləri'),('ev',9,'Elektrik minik avtomobilləri'),('hybrid',10,'Hibrid minik avtomobilləri'),
('private',7,'Şəxsi minik avtomobilləri'),('autos',4,'Bütün nəqliyyat vasitələri'),('plug',11,'Hibridlərdən plaq-in'),('bus',12,'Avtobuslar'),('truck',13,'Yük avtomobilləri'),('special',14,'Xüsusi təyinatlı avtomobillər'),('moto',16,'Motosikllər'),('trailer',17,'Qoşqu və yarımqoşqular'),('per1000',18,'Hər 1000 nəfərə avtomobil'),('density',19,'Hər km şosse yoluna avtomobil'),('pc',20,'Hər 1000 nəfərə minik avtomobili'),('household',21,'Hər 100 ev təsərrüfatına şəxsi minik avtomobili')])
add('007_1',[('first',4,'İlkin qeydiyyat · bütün vasitələr'),('firstcar',5,'İlkin qeydiyyat · minik'),('firsttruck',6,'İlkin qeydiyyat · yük'),('firstbus',7,'İlkin qeydiyyat · avtobus')])
add('026_1',[('new',6,'Minik · 5 yaşadək'),('recent',7,'Minik · 5–10 yaş'),('old10',8,'Minik · 10–20 yaş'),('old20',9,'Minik · 20 yaş və yuxarı')])
add('027_1',[('petrol',7,'Benzinli minik avtomobilləri'),('diesel',8,'Dizel minik avtomobilləri'),('gas',9,'Qazla işləyən minik avtomobilləri'),('ebus',17,'Elektrik avtobusları')])
add('024_1',[('roadload',4,'Avtomobillə yük daşınması','min ton'),('tonkm',6,'Yük dövriyyəsi','mln ton-km'),('trips',8,'Avtomobillə sərnişin daşınması','min nəfər'),('passkm',12,'Sərnişin dövriyyəsi','mln sərnişin-km'),('revenue',16,'Daşınma gəlirləri','min ₼'),('expenses',19,'Daşınma xərcləri','min ₼')])

regions=[]
for file in ['030_0','030_3']:
    s=sheet(file)
    area={}
    for i in range(5,85):
        name=s.cell_value(i,1).strip().replace(' şəhəri','').replace(' iqtisadi rayonu','')
        if i==5 or 'iqtisadi' in s.cell_value(i,1):
            group=name
            area[name]=dict(values=series(s,i),members=[])
        else:
            area[group]['members'].append(name)
    area['Bakı']['members']=['Bakı']
    area['Naxçıvan']['members']=['Naxçıvan']+[x+' rayonu' for x in 'Sədərək Kəngərli Şərur Babək Şahbuz Culfa Ordubad'.split()]
    for name in ['Şəki','Lənkəran','Yevlax']:
        next(a for a in area.values() if name+' rayonu' in a['members'])['members'].append(name)
    assert sum(a['values'][2025] for a in area.values())==series(s,4)[2025]
    regions.append(area)
brands=sheet('028_1',1)
models={brands.cell_value(i,1).strip():series(brands,i) for i in range(5,brands.nrows)}
out=Path('src/data')
for key,data in [('transport',metrics),('economic',regions),('models',models)]:
    (out/(key+'.json')).write_text(json.dumps(data,ensure_ascii=False))
