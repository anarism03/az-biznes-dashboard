"""API tests without network: World Bank and DSK responses are mocked."""

import importlib.util, io, json, sys, unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parent.parent


def load(name):
    spec = importlib.util.spec_from_file_location(name, ROOT / "api" / (name + ".py"))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


wdi = load("wdi")
series = load("series")


class Response(io.BytesIO):
    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


def world_bank(code, rows):
    return Response(json.dumps([{"lastupdated": "2026-12-01"}, [
        {"indicator": {"id": code}, "countryiso3code": "AZE", "date": d, "value": v}
        for d, v in rows
    ]]).encode())


class WorldBankProxy(unittest.TestCase):
    def test_only_whitelisted_codes(self):
        self.assertEqual(wdi.parse_codes("/api/wdi?codes=SP.POP.TOTL"), ["SP.POP.TOTL"])
        self.assertIsNone(wdi.parse_codes("/api/wdi?codes=EVIL"))
        self.assertIsNone(wdi.parse_codes("/api/wdi?codes="))
        many = ",".join(sorted(wdi.ALLOWED)[: wdi.MAX_CODES + 1])
        self.assertIsNone(wdi.parse_codes("/api/wdi?codes=" + many))

    def test_filters_rows(self):
        rows = [("2024", 10.5), ("1999", 1), ("2025", None), ("3000", 2)]
        with mock.patch.object(wdi, "urlopen", return_value=world_bank("SP.POP.TOTL", rows)):
            result = wdi.indicator("SP.POP.TOTL")
        self.assertEqual(result, {"values": {"2024": 10.5}, "updated": "2026-12-01"})

    def test_one_failure_does_not_fail_the_batch(self):
        def fake(url, timeout):
            if "SP.POP.GROW" in url:
                raise OSError("down")
            return world_bank("SP.POP.TOTL", [("2024", 1)])

        with mock.patch.object(wdi, "urlopen", side_effect=fake), mock.patch.object(wdi.time, "sleep"):
            got, failed = wdi.collect(["SP.POP.GROW", "SP.POP.TOTL"])
        self.assertEqual(list(got), ["SP.POP.TOTL"])
        self.assertEqual(failed, ["SP.POP.GROW"])


class DskTables(unittest.TestCase):
    def test_numbers_skips_footnotes_and_placeholders(self):
        pairs = [("2023", "1 234,5"), ("2024*", "-"), ("2025.0", "7*"), ("Cəmi", "9")]
        self.assertEqual(series.numbers(pairs), {"2023": 1234.5, "2025": 7.0})

    def test_population_keeps_sex_specific_age_bands(self):
        sheets = []
        header = ["", "", ""] + [f"{n}-{n+4}" for n in range(0, 90, 5)] + ["90+"]
        for title, v in (("bütün əhali", 3.), ("kişilər", 1.), ("qadınlar", 2.),
                         ("şəhər yerləri", 2.), ("kənd yerləri", 1.)):
            sheet = mock.Mock()
            sheet.name = f"01.01.2026 il ({title})"
            sheet.nrows = 2
            sheet.row_values.side_effect = [header, ["", "Bakı", v*19] + [v]*19].__getitem__
            sheets.append(sheet)
        book = mock.Mock()
        book.sheets.return_value = sheets
        ages = {}
        self.assertEqual(series.population(book, ages)["Bakı"][2026]["total"], 57)
        self.assertEqual(ages["Bakı"][2026]["female"], [2]*19)
        header[-1] = "unknown"
        with self.assertRaises(ValueError):
            series.population(book, {})

    def test_rules_loaded_once(self):
        self.assertIn("transport/025_1", series.RULES)


if __name__ == "__main__":
    unittest.main()
