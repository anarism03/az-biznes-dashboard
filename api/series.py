"""Read only reviewed State Statistics Committee spreadsheets. No user-supplied URLs."""
from http.server import BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from urllib.request import urlopen, Request
import json, math, re, time
import xlrd


def clean(value):
    return ' '.join(str(value).split()).strip()


def numbers(pairs):
    result = {}
    for year, cell in pairs:
        match = re.fullmatch(r'((?:19|20)\d\d)(?:\.0)?(?:\*+|\d\))?', clean(year))
        if not match or int(match[1]) < 1990 or int(match[1]) > time.gmtime().tm_year:
            continue
        text = clean(cell).replace(' ', '').replace(',', '.').rstrip('*')
        if text in ('', '-', '...', '…', 'x', '–', 'X'):
            continue
        value = float(text)
        if not math.isfinite(value):
            raise ValueError('invalid cell')
        result[match[1]] = value
    return result


def extract(book, rules):
    result = {}
    for code, locations in rules.items():
        values = {}
        for index, row, head, label_col, expected in locations:
            table = book.sheet_by_index(index)
            if row < 0:  # Demography is a vertical time series
                if clean(table.cell_value(head, label_col)) != expected:
                    raise ValueError('header changed')
                pairs = zip(table.col_values(1), table.col_values(-row))
            else:
                if clean(table.cell_value(row, label_col)) != expected:
                    raise ValueError('label changed')
                pairs = zip(table.row_values(head)[label_col+1:], table.row_values(row)[label_col+1:])
            values.update(numbers(pairs))
        result[code] = values
    return result


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        rules = json.loads((Path(__file__).resolve().parent.parent / 'dsk_rules.json').read_text())
        key = parse_qs(urlparse(self.path).query).get('table', [''])[0]
        if key not in rules:
            self.send_error(404)
            return
        url = 'https://www.stat.gov.az/source/' + key.replace('/', '/az/') + '.xls'
        try:
            with urlopen(Request(url, headers={'User-Agent':'AzerDash/1.0 (+https://azerdash.vercel.app)'}), timeout=12) as response:
                raw = response.read(4_000_001)
            if len(raw) > 4_000_000:
                raise ValueError('oversized workbook')
            book = xlrd.open_workbook(file_contents=raw)
            data = extract(book, rules[key])
            payload = dict(table=key, checked=int(time.time()*1000), series=data)
            code = 200
        except Exception as error:
            print(key, type(error).__name__, str(error)[:120])
            payload = dict(error='DSK table unavailable or changed')
            code = 502
        self.send_response(code)
        self.send_header('Content-Type','application/json')
        self.send_header('Cache-Control','public, max-age=0, s-maxage=21600' if code == 200 else 'no-store')
        self.end_headers()
        self.wfile.write(json.dumps(payload).encode())


if __name__ == '__main__':
    from http.server import ThreadingHTTPServer
    ThreadingHTTPServer(('127.0.0.1', 8010), handler).serve_forever()
