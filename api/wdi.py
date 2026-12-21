"""World Bank WDI proxy: one cached request per page instead of one browser request per indicator.

Only indicator codes listed in scripts/series.txt are accepted, so the endpoint cannot be used
to fetch arbitrary URLs. Responses are cached on the CDN, which keeps traffic to the World Bank
API flat however many people open the site.
"""

from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from urllib.request import urlopen
import json, math, re, time

ROOT = Path(__file__).resolve().parent.parent
ALLOWED = {
    line.split("|", 1)[0].strip()
    for line in (ROOT / "scripts" / "series.txt").read_text(encoding="utf-8").splitlines()
    if "|" in line
}
MAX_CODES = 40
OK_CACHE = "public, max-age=0, s-maxage=21600, stale-while-revalidate=86400, stale-if-error=604800"
PARTIAL_CACHE = "public, max-age=0, s-maxage=600, stale-while-revalidate=3600"
ERROR_CACHE = "public, max-age=0, s-maxage=60"


def indicator(code):
    url = (
        "https://api.worldbank.org/v2/country/AZE/indicator/"
        + code
        + "?format=json&per_page=100"
    )
    for attempt in range(2):
        try:
            with urlopen(url, timeout=8) as response:
                raw = response.read(2_000_001)
            break
        except OSError:
            if attempt:
                raise
            time.sleep(0.4)
    if len(raw) > 2_000_000:
        raise ValueError("oversized response")
    meta, rows = json.loads(raw)
    updated = meta.get("lastupdated", "")
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", updated) or not isinstance(rows, list):
        raise ValueError("unexpected format")
    year_now = time.gmtime().tm_year
    values = {}
    for r in rows:
        value, year = r.get("value"), str(r.get("date", ""))
        if (
            (r.get("indicator") or {}).get("id") == code
            and r.get("countryiso3code") == "AZE"
            and year.isdigit()
            and 2000 <= int(year) <= year_now
            and isinstance(value, (int, float))
            and math.isfinite(value)
        ):
            values[year] = value
    return dict(values=values, updated=updated)


def parse_codes(path):
    raw = parse_qs(urlparse(path).query).get("codes", [""])[0]
    codes = sorted({c for c in raw.split(",") if c})
    if not codes or len(codes) > MAX_CODES or not set(codes) <= ALLOWED:
        return None
    return codes


def collect(codes):
    series, failed = {}, []

    def run(code):
        try:
            return code, indicator(code)
        except Exception as error:  # one broken indicator must not fail the batch
            print("wdi", code, type(error).__name__, str(error)[:120])
            return code, None

    with ThreadPoolExecutor(8) as pool:
        for code, result in pool.map(run, codes):
            if result is None:
                failed.append(code)
            else:
                series[code] = result
    return series, failed


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        codes = parse_codes(self.path)
        if codes is None:
            self.send_error(400, "Unknown or too many indicator codes")
            return
        series, failed = collect(codes)
        code = 200 if series else 502
        payload = (
            dict(checked=int(time.time() * 1000), series=series, failed=failed)
            if series
            else dict(error="World Bank API unavailable")
        )
        body = json.dumps(payload).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        # A partial answer is cached briefly so the missing indicators are retried soon.
        cache = ERROR_CACHE if code != 200 else PARTIAL_CACHE if failed else OK_CACHE
        self.send_header("Cache-Control", cache)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

