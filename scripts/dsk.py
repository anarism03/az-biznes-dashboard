"""Generate reviewed row labels and fallback series from official .xls workbooks."""

import json, sys, xlrd
from pathlib import Path
from functools import lru_cache

sys.path.insert(0, str(Path.cwd()))
from api.series import extract, clean

root = Path(sys.argv[1])
rules = {}
extra = []


@lru_cache
def book(key):
    return xlrd.open_workbook(str(root / (key.replace("/", "-") + ".xls")))


def add(key, group, code, row, name, unit, index=0, head=3, col=1, existing=False):
    table = book(key).sheet_by_index(index)
    label = clean(table.cell_value(row if row >= 0 else head, col))
    rules.setdefault(key, {}).setdefault(code, []).append(
        [index, row, head, col, label]
    )
    if not existing:
        extra.append(
            dict(
                code=code,
                group=group,
                name=(name or label.replace(";", ",")),
                unit=unit,
                updated="DSK",
                table=key,
            )
        )


for key, codes, rows in [
    (
        "025_1",
        "cars passenger ev hybrid private autos plug bus truck special moto trailer per1000 density pc household",
        [5, 6, 9, 10, 7, 4, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21],
    ),
    ("007_1", "first firstcar firsttruck firstbus", [4, 5, 6, 7]),
    ("026_1", "new recent old10 old20", [6, 7, 8, 9]),
    ("027_1", "petrol diesel gas ebus", [7, 8, 9, 17]),
    ("024_1", "roadload tonkm trips passkm revenue expenses", [4, 6, 8, 12, 16, 19]),
]:
    for code, row in zip(codes.split(), rows, strict=True):
        add("transport/" + key, "", code, row, "", "", existing=True)
        if key == "024_1":
            add(
                "transport/" + key,
                "",
                code,
                row if row <= 8 else row - 1 if row == 12 else row - 2,
                "",
                "",
                index=1,
                existing=True,
            )
for i, file in enumerate(["030_0", "030_3"]):
    for row in [4, 5, 6, 7, 11, 16, 23, 34, 40, 46, 53, 61, 66, 73, 79]:
        add("transport/" + file, "", str(row), row, "", "", existing=True)
for row in range(4, 91):
    add("transport/028_1", "", str(row), row, "", "", index=1, existing=True)
for col, name in [
    (2, "Əhalinin sayı · DSK"),
    (5, "Şəhər əhalisi · DSK"),
    (6, "Kənd əhalisi · DSK"),
]:
    add(
        "demoqraphy/001_4-6",
        "Əhali",
        "pop" + str(col),
        -col,
        name,
        "min nəfər",
        head=4 if col == 2 else 5,
        col=col,
    )
for row, name in [
    (6, "İşçi qüvvəsi"),
    (7, "Məşğul əhali"),
    (11, "İşsiz əhali"),
    (14, "Məşğul qadınlar"),
    (15, "Muzdlu işçilər"),
    (17, "Neft-qaz sektorunda muzdlu işçilər"),
    (18, "Qeyri-neft sektorunda muzdlu işçilər"),
]:
    add(
        "labour/001_1",
        "Əmək bazarı",
        "work" + str(row),
        row,
        name + " · DSK",
        "min nəfər",
        1,
        5,
        2,
    )
for row in range(7, 27):
    add(
        "labour/004_2-3",
        "Əməkhaqqı",
        "salary" + str(row),
        row,
        "Orta aylıq nominal əməkhaqqı" if row == 7 else None,
        "₼",
        0,
        6,
        2,
    )
    add(
        "labour/002_1-2",
        "Məşğulluq",
        "jobs" + str(row),
        row + 1,
        "Məşğul əhali · bütün sahələr" if row == 7 else None,
        "min nəfər",
        0,
        7,
        2,
    )
for row in [4, 15, 10, 16, 5, 6, 7, 8, 9, *range(11, 15), *range(17, 42)]:
    add(
        "industry/004-007-008",
        "Zavod və müəssisələr",
        "plant" + str(row),
        row,
        "Sənaye müəssisələri" if row == 4 else None,
        "müəssisə",
    )
for file, group, unit, id in [
    ("006_2", "Sənayedə maaş", "₼", "pay"),
    ("006", "Sənayedə işçilər", "nəfər", "staff"),
]:
    for row in [4, 16, 8, 54, *[i for i in range(6, 70, 2) if i not in [16, 8, 54]]]:
        add("industry/" + file, group, id + str(row), row, None, unit)
for row in [
    2,
    107,
    8,
    26,
    3,
    4,
    5,
    11,
    14,
    17,
    29,
    101,
    104,
    110,
    113,
    119,
    122,
    125,
    131,
    140,
    152,
    155,
    161,
    167,
    176,
    179,
]:
    add("construction/6", "İnvestisiyalar", "cap" + str(row), row, None, "min ₼", 6, 1)


def transport(file, group, rows):
    for row, name, unit in rows:
        add("transport/" + file, group, "az" + file + "_" + str(row), row, name, unit)


transport(
    "016_1",
    "Gəmiçilik",
    [
        (36, "Gəmilərin sayı", "ədəd"),
        (4, "Dənizlə yük daşınması", "min ton"),
        (14, "Dənizlə sərnişin daşınması", "min nəfər"),
        (38, "Dedveyt tutumu", "min ton"),
        (37, "Tam registr tutumu", "min ton"),
        (39, "Gəmilərin sərnişin tutumu", "yer"),
        (5, "Xarici əlaqə · yük", "min ton"),
        (6, "İdxal", "min ton"),
        (7, "İxrac", "min ton"),
        (8, "Tranzit", "min ton"),
        (10, "Kabotaj", "min ton"),
        (11, "Yük dövriyyəsi", "mln ton-km"),
        (17, "Sərnişin dövriyyəsi", "mln sərnişin-km"),
        (20, "Yükün orta məsafəsi", "km"),
        (22, "Daşınma gəliri", "min ₼"),
        (29, "Daşınma xərcləri", "min ₼"),
        (32, "Orta işçi sayı (2025 ilkin)", "nəfər"),
        (33, "Orta aylıq maaş (2025 ilkin)", "₼"),
        (34, "İnvestisiya", "min ₼"),
    ],
)
transport(
    "018_1",
    "Metro və dəmir yolu",
    [
        (9, "Metro sərnişinləri", "mln nəfər"),
        (6, "Metro stansiyaları", "ədəd"),
        (7, "Metro xətləri", "km"),
        (8, "Metro vaqonları", "ədəd"),
        (12, "Vaqonun orta gündəlik yürüşü", "km"),
        (15, "Metro reysləri", "min reys"),
        (18, "Depolar", "ədəd"),
    ],
)
transport(
    "015_1",
    "Metro və dəmir yolu",
    [
        (4, "Dəmir yolu xətləri", "km"),
        (5, "Elektrikləşdirilmiş xətlər", "km"),
        (6, "Dəmir yolu ilə yük", "min ton"),
        (14, "Dəmir yolu sərnişinləri", "min nəfər"),
        (10, "Dəmir yolu yük dövriyyəsi", "mln ton-km"),
        (22, "Dəmir yolu gəlirləri", "min ₼"),
    ],
)
transport(
    "017_1",
    "Aviasiya",
    [
        (4, "Hava sərnişinləri · DSK", "min nəfər"),
        (5, "Beynəlxalq sərnişinlər", "min nəfər"),
        (6, "Daxili sərnişinlər", "min nəfər"),
        (10, "Hava yükü", "min ton"),
        (13, "Hava yük dövriyyəsi", "mln ton-km"),
        (18, "Aviasiya gəlirləri", "min ₼"),
        (25, "Aviasiya xərcləri", "min ₼"),
    ],
)
transport(
    "020_1",
    "Boru kəmərləri",
    [
        (4, "Magistral kəmərlər", "km"),
        (5, "Neft kəmərləri", "km"),
        (6, "Qaz kəmərləri", "km"),
        (7, "Nəql edilmiş yük", "min ton"),
        (16, "Yük nəqli gəliri", "min ₼"),
        (19, "Yük nəqli xərcləri", "min ₼"),
    ],
)
transport(
    "021_1",
    "Yol təhlükəsizliyi",
    [
        (4, "Yol-nəqliyyat hadisələri", "hadisə"),
        (42, "Həlak olanlar", "nəfər"),
        (51, "Yaralananlar", "nəfər"),
        (6, "Avtomagistral yollarda hadisələr", "hadisə"),
        (7, "Yaşayış məntəqələrində hadisələr", "hadisə"),
        (28, "Gündüz", "hadisə"),
        (29, "Toran vaxtı", "hadisə"),
        (30, "Gecə", "hadisə"),
    ],
)
for row in range(4, 39):
    add("industry/010", "Sənaye məhsulu", "volume" + str(row), row, None, "mln ₼")
prod = book("industry/018").sheet_by_index(0)
for row in [4, 6, 8, 153, *range(9, 153), *range(155, 162)]:
    text = clean(prod.cell_value(row, 1))
    if row == 42 or not isinstance(prod.row_values(row)[-1], float):
        continue
    if 155 <= row <= 159:
        title, unit = text, "milyon kVt-saat"
    else:
        title, unit = text.rsplit(", ", 1)
    group = (
        "Qida və içki istehsalı"
        if 18 <= row <= 51
        else "Avadanlıq və məhsullar" if 103 <= row <= 152 else "Xammal və enerji"
    )
    add("industry/018", group, "product" + str(row), row, title, unit)
for row in [6, *range(8, 24)]:
    add(
        "healthcare/001_1_2",
        "Səhiyyə",
        "doctor" + str(row),
        row,
        (
            "Həkimlər · ilin əvvəli"
            if row == 6
            else "Həkimlər · "
            + clean(book("healthcare/001_1_2").sheet_by_index(0).cell_value(row, 1))
        ),
        "nəfər",
        head=4,
    )
for row, name, unit in [
    (9, "Xəstəxana müəssisələri", "ədəd"),
    (7, "Orta tibb işçiləri", "min nəfər"),
    (10, "Xəstəxana çarpayıları", "min yer"),
    (6, "Hər 10 min nəfərə həkim", "nəfər"),
    (8, "Hər 10 min nəfərə orta tibb işçisi", "nəfər"),
    (11, "Hər 10 min nəfərə çarpayı", "yer"),
    (13, "Uşaq çarpayıları", "min yer"),
    (14, "Hamilə və zahı qadınlar üçün çarpayılar", "min yer"),
    (18, "Uşaq poliklinikaları və ambulatoriyaları", "ədəd"),
]:
    add("healthcare/001_1_1", "Səhiyyə", "health" + str(row), row, name, unit, head=4)
for row, name, unit in [
    (4, "Ümumi enerji təchizatı", "min NET"),
    (5, "İlkin enerji istehsalı", "min NET"),
    (14, "Adambaşına enerji istehlakı", "NET"),
    (20, "Ailə xərclərində elektrikin payı", "%"),
    (21, "Ev təsərrüfatının elektrik sərfi", "kVt·s"),
    (22, "Energetikanın atmosferə emissiyaları", "min ton"),
]:
    add("balance_fuel/001_2", "Enerji", "power" + str(row), row, name, unit)
for row in [6, 8, 10, 12, 14, 15]:
    add(
        "balance_fuel/001_5",
        "Enerji",
        "renew" + str(row),
        row,
        "Bərpa olunan təchizatın payı" if row == 15 else None,
        "%" if row == 15 else "min NET",
    )
for row in [5, 7, 8, 9, 10, 11, 12, 13]:
    add(
        "environment/az001",
        "Ekologiya",
        "emission" + str(row),
        row,
        {
            5: "Stasionar mənbələrin emissiyaları",
            13: "Stasionar emissiyalar · adambaşına",
        }.get(row),
        "kq" if row == 13 else "min ton",
        head=4,
        col=0,
    )
for row, name in [
    (6, "Götürülən şirin su"),
    (8, "Yerüstü su mənbələri"),
    (9, "Yeraltı su mənbələri"),
    (16, "Nəql zamanı itən su"),
    (17, "Ümumi su istehlakı"),
    (19, "Ev təsərrüfatlarında su istehlakı"),
]:
    add(
        "environment/az004",
        "Ekologiya",
        "water" + str(row),
        row,
        name,
        "mln m³",
        head=5,
        col=0,
    )
for row in [6, 8, 9, 10, 11, 12, 14]:
    add(
        "environment/az007",
        "Ekologiya",
        "waste" + str(row),
        row,
        "Tullantılar · "
        + clean(book("environment/az007").sheet_by_index(0).cell_value(row, 0)),
        "min ton",
        head=5,
        col=0,
    )
for row in [6, 8, 9, 10, 11]:
    add(
        "environment/az010",
        "Ekologiya",
        "park" + str(row),
        row,
        "Qorunan torpaqların payı" if row == 11 else None,
        "%" if row == 11 else "km²",
        head=5,
        col=0,
    )

results = {key: extract(book(key), items) for key, items in rules.items()}
for m in extra:
    m["values"] = results[m["table"]][m["code"]]
    assert m["values"], m
for m in json.load(open("src/data/transport.json")):
    assert results["transport/" + m["file"]][m["code"]] == m["values"], m["code"]
print(len(extra), len(rules))
Path("dsk_rules.json").write_text(json.dumps(rules, ensure_ascii=False))
Path("src/data/national.json").write_text(json.dumps(extra, ensure_ascii=False))
