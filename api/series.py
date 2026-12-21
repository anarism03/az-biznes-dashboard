"""Read only reviewed State Statistics Committee spreadsheets. No user-supplied URLs."""

from http.server import BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from urllib.request import urlopen
import json, math, re, time, html
import xlrd


def clean(value):
    return " ".join(str(value).split()).strip()


def numbers(pairs):
    result = {}
    for year, cell in pairs:
        match = re.fullmatch(r"((?:19|20)\d\d)(?:\.0)?(?:\*+|\d\))?", clean(year))
        if not match or int(match[1]) < 1990 or int(match[1]) > time.gmtime().tm_year:
            continue
        text = clean(cell).replace(" ", "").replace(",", ".").rstrip("*")
        if text in ("", "-", "...", "…", "x", "–", "X"):
            continue
        value = float(text)
        if not math.isfinite(value):
            raise ValueError("invalid cell")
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
                    raise ValueError("header changed")
                pairs = zip(table.col_values(1), table.col_values(-row))
            else:
                if clean(table.cell_value(row, label_col)) != expected:
                    raise ValueError("label changed")
                pairs = zip(
                    table.row_values(head)[label_col + 1 :],
                    table.row_values(row)[label_col + 1 :],
                )
            values.update(numbers(pairs))
        result[code] = values
    return result


def download(url):
    for attempt in range(2):
        try:
            with urlopen(url, timeout=8) as response:
                raw = response.read(4_000_001)
            if len(raw) > 4_000_000:
                raise ValueError("oversized response")
            return raw
        except OSError:
            if attempt:
                raise
            time.sleep(0.5)


def releases(raw):
    matches = re.findall(
        r'news/index\.php\?lang=az&(?:amp;)?id=(\d+)"><strong>\(([0-9.:, ]+)\)</strong>\s*-\s*([^<]+)</a>',
        raw.decode("utf-8"),
    )
    if not matches:
        raise ValueError("news format changed")
    return [
        dict(id=i, date=d, title=html.unescape(t.strip())) for i, d, t in matches[:10]
    ]


# DSK 1.23 has five worksheets per year. Use the official headcount, not rounded thousands.
def population(book, ages=None):
    result = {}
    for sheet in book.sheets():
        match = re.fullmatch(r"01\.01\.(20\d\d) il \((.+)\)", clean(sheet.name))
        if not match:
            continue
        year = int(match[1])
        key = {
            "bütün əhali": "total",
            "kişilər": "male",
            "qadınlar": "female",
            "şəhər yerləri": "urban",
            "kənd yerləri": "rural",
        }[match[2]]
        expected = [f"{n}-{n+4}" for n in range(0,90,5)] + ["90+"]
        if not any([clean(v) for v in sheet.row_values(i)[3:22]] == expected
                   for i in range(min(9, sheet.nrows))):
            raise ValueError("age bands changed")
        for row in range(sheet.nrows):
            values = sheet.row_values(row)
            name = clean(values[1])
            if (
                not name
                or "iqtisadi rayonu" in name
                or not isinstance(values[2], float)
                and clean(values[2]) != "-"
            ):
                continue
            if name.startswith("Azərbaycan Respublikası"):
                name = "Azərbaycan"
            elif name.startswith("Bakı şəhəri"):
                name = "Bakı"
            else:
                name = name.removesuffix(" şəhəri")

            def count(v):
                if clean(v) == "-":
                    return 0
                if not isinstance(v, float) or not v.is_integer() or v < 0:
                    raise ValueError("Invalid headcount")
                return int(v)

            stats = result.setdefault(name, {}).setdefault(year, {})
            stats[key] = count(values[2])
            if key not in ("total", "male", "female"):
                continue
            bands = list(map(count, values[3:22]))
            if len(bands) != 19 or sum(bands) != stats[key]:
                raise ValueError("inconsistent age totals")
            if ages is not None and key in ("male", "female"):
                ages.setdefault(name, {}).setdefault(year, {})[key] = bands
            if key == "total":
                stats.update(
                    child=sum(bands[:3]), adult=sum(bands[3:13]), senior=sum(bands[13:])
                )
    for name, years in result.items():
        for y, v in years.items():
            if (
                v["total"] != v["urban"] + v["rural"]
                or v["total"] != v["male"] + v["female"]
                or v["total"] != v["child"] + v["adult"] + v["senior"]
            ):
                raise ValueError(f"inconsistent breakdown {name} {y}")
    return result


RULES = json.loads(
    (Path(__file__).resolve().parent.parent / "dsk_rules.json").read_text(encoding="utf-8")
)
# Successful tables stay on the CDN for 6 hours and may be served stale while refreshing or
# while DSK is down. Errors are cached for a minute so an outage does not multiply requests.
OK_CACHE = "public, max-age=0, s-maxage=21600, stale-while-revalidate=86400, stale-if-error=604800"
NEWS_CACHE = "public, max-age=0, s-maxage=3600, stale-while-revalidate=21600, stale-if-error=86400"
ERROR_CACHE = "public, max-age=0, s-maxage=60"


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        rules = RULES
        key = parse_qs(urlparse(self.path).query).get("table", [""])[0]
        if key not in rules and key not in ("news", "population"):
            self.send_error(404)
            return
        url = "https://www.stat.gov.az/source/" + key.replace("/", "/az/") + ".xls"
        try:
            checked = int(time.time() * 1000)
            if key == "population":
                raw = download(
                    "https://www.stat.gov.az/source/demoqraphy/az/001_23.xls"
                )
                ages = {}
                payload = dict(
                    table=key,
                    checked=checked,
                    regions=population(xlrd.open_workbook(file_contents=raw), ages),
                    ages=ages,
                )
            elif key == "news":
                payload = dict(
                    items=releases(download("https://www.stat.gov.az/")),
                    checked=checked,
                )
            else:
                data = extract(
                    xlrd.open_workbook(file_contents=download(url)), rules[key]
                )
                payload = dict(table=key, checked=checked, series=data)
            code = 200
        except Exception as error:
            print(key, type(error).__name__, str(error)[:120])
            payload = dict(error="DSK table unavailable or changed")
            code = 502
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header(
            "Cache-Control",
            (NEWS_CACHE if key == "news" else OK_CACHE) if code == 200 else ERROR_CACHE,
        )
        self.end_headers()
        self.wfile.write(json.dumps(payload).encode())

