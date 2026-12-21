"""Build the offline age pyramid from SSC table 1.23 (001_23.xls)."""
import json
import sys
from pathlib import Path

import xlrd

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
from api.series import population

ages = {}
data = population(xlrd.open_workbook(sys.argv[1]), ages)
snapshot = json.loads((root / 'src/data/population.json').read_text())['regions']
out = {}
for region, years in snapshot.items():
    out[region] = {}
    for year, old in years.items():
        if data[region][int(year)] != old:
            raise ValueError(f"Update population.json first: {region} {year}")
        out[region][year] = ages[region][int(year)]
(root / 'public/ages.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
