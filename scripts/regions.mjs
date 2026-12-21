import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const local = JSON.parse(readFileSync("src/data/population.json", "utf8"));
const resources = JSON.parse(readFileSync("src/data/resources.json", "utf8"));
const map = JSON.parse(readFileSync("src/data/map.json", "utf8"));
const districts = new Set(
  map.regions.map((r) => r.name.replace(/ rayonu$/, "")),
);
assert.equal(districts.size, 75);
for (const record of resources) {
  assert.ok(record.places.length && record.material && record.name);
  assert.equal(new URL(record.source).protocol, "https:");
  assert.ok(
    record.places.every(
      (place) => districts.has(place) || place === "Xəzər dənizi",
    ),
  );
}
assert.equal(local.regions.Azərbaycan[2026].total, 10262351);
const keys = Object.keys(local.regions).filter((n) =>
  districts.has(n.replace(/ rayonu$/, "")),
);
assert.equal(keys.length, 75);
for (const [year, total] of Object.entries(local.regions.Azərbaycan)) {
  for (const k of Object.keys(total)) {
    assert.equal(
      keys.reduce((s, n) => s + (local.regions[n][year]?.[k] || 0), 0),
      total[k],
    );
  }
}
const browser = await chromium.launch({ executablePath: process.env.CHROME });
try {
  const ctx = await browser.newContext({
    viewport: { width: 375, height: 810 },
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.setDefaultTimeout(8000);
  const url =
    (process.env.URL || "http://localhost:5173") +
    "/?s=" +
    encodeURIComponent("Xəritə");
  const time = new Date("2026-12-21T10:00:00Z");
  await page.clock.install({ time });
  let loads = 0;
  await ctx.route("https://**/*", (r) => r.abort());
  await ctx.route("**/api/series?table=population", (r) => {
    loads++;
    return r.fulfill({
      json: { ...local, checked: time.getTime(), table: "population" },
    });
  });
  await page.goto(url);
  const content = (sel) => page.locator(sel).innerText();
  const select = (label, value) =>
    page.getByLabel(label, { exact: true }).selectOption(value);
  const fits = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
  await page.locator(".syncTime").filter({ hasText: "Son yeniləmə" }).waitFor();
  assert.match(await content(".mapread"), /10 262 351/);
  await select("Xəritə üzrə seçim", "Bakı");
  assert.equal(await page.locator(".bakuList button").count(), 12);
  await select("Müqayisə bölgəsi", "Gəncə");
  assert.match(await content(".rankingsGrid table"), /Gəncə/);
  await select("Demoqrafik göstərici", "density");
  assert.match(await content(".regionSummary"), /nəfər\/km²/);
  await select("Əhali ili", "2024");
  await select("Xəritə üzrə seçim", "Ağdərə rayonu");
  assert.match(await content(".regionSummary"), /2025-ci ildən/);
  await select("Əhali ili", "2026");
  assert.match(await content(".regionSummary"), /12 173/);
  await fits();
  await page.locator(".atlasNav button").nth(1).click();
  await page.locator(".resourceTabs button").nth(1).click();
  assert.match(await content(".regionSummary"), /Qızılbulaq/);
  await select("Xəritə üzrə seçim", "");
  assert.match(await content(".regionSummary"), /15 qeyd · 10 yataq/);
  await page.getByLabel("Yalnız yataqlar").check();
  assert.equal(await page.locator(".mineral").count(), 10);
  await page.getByLabel("Sərvət axtar").fill("covdar");
  assert.equal(await page.locator(".mineral").count(), 1);
  assert.match(await content(".mineral"), /Daşkəsən/);
  await fits();
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await page.waitForTimeout(300);
  assert.equal((await page.locator("header").boundingBox()).y, 0);
  assert.ok(await page.evaluate(() => scrollY > 150));
  await page.locator(".atlasNav button").first().click();
  const button = page.locator(".refresh");
  const initial = await content(".syncTime");
  for (let i = 0; i < 5; i++) {
    await page.clock.fastForward(2000);
    await button.click();
    // Wait for this click to be counted, not just for the old "connected" state.
    await page.waitForFunction(
      (left) =>
        document.querySelector(".refresh").innerText.includes(left) &&
        document.querySelector(".signal").innerText.includes("Serverə qoşulub"),
      i < 4 ? 4 - i + "/5" : "Gözləyin",
    );
    assert.match(
      await content(".syncTime"),
      /Əl ilə yeniləmə.*[0-9]{2}:[0-9]{2}:[0-9]{2}/,
    );
  }
  assert.notEqual(initial, await content(".syncTime"));
  assert.ok(await button.isDisabled());
  assert.match(await button.innerText(), /Gözləyin/);
  assert.equal(loads, 7);
  await page.reload();
  await page.locator(".signal.connected").waitFor();
  assert.ok(await button.isDisabled());
  await page.goto(url + "&l=resources");
  await page.locator(".resources").waitFor();
  assert.ok(await button.isDisabled());
  await page.clock.fastForward(601000);
  await page.waitForFunction(
    () => !document.querySelector(".refresh").disabled,
  );
  await page.setViewportSize({ width: 1300, height: 780 });
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await page.waitForTimeout(300);
  assert.equal((await page.locator("header").boundingBox()).y, 0);
  await fits();
  const layerParam = () => new URL(page.url()).searchParams.get("l");
  for (const id of ["school", "charging_station", "hospital"]) {
    await page.goto(url + "&l=" + id);
    await page.locator('.subTabs [aria-selected="true"] small').waitFor();
    await page.locator(".poiList .entry").first().waitFor();
    assert.equal(layerParam(), id);
  }
  await page.getByRole("tab", { name: "Nəqliyyat" }).click();
  assert.equal(layerParam(), "fuel");
  await page.keyboard.press("ArrowRight");
  assert.equal(layerParam(), "bank");
  await page.getByRole("tab", { name: "Statistika" }).click();
  assert.equal(layerParam(), "population");
  await page.getByRole("tab", {name:"Elektrik stansiyaları"}).click();
  await page.locator(".poiList .entry").first().waitFor();
  assert.equal(layerParam(), "power");
  await page.goto(url + "&l=pharmacy");
  await page.getByRole("button", { name: "10 min nəfərə" }).click();
  assert.equal(new URL(page.url()).searchParams.get("per"), "1");
  await page.locator(".rateRanking li").first().waitFor();
  assert.equal(await page.locator(".rateRanking ol").first().locator("li").count(), 10);
  assert.match(await content(".mapread"), /10 min nəfərə/);
  assert.match(await content(".rateRanking .note"), /Xankəndi/);
  await page.goto(url + "&l=museum");
  await page.locator(".poiList .entry").first().waitFor();
  for (let i = 0; i < 3; i++) {
    await page.getByLabel("Yaxınlaşdır", { exact: true }).click();
    await page.waitForTimeout(500);
  }
  assert.ok((await page.locator(".poiPoint, .poiCluster").count()) > 0);
  await page.locator(".poiList .entry .link").first().click();
  await page.locator(".poiCard").waitFor();
  assert.match(await content(".poiCard"), /Yol göstər[\s\S]*Google Maps[\s\S]*Apple Maps[\s\S]*Yandex Maps/);
  await fits();
  const base = process.env.URL || "http://localhost:5173";
  await ctx.grantPermissions(["geolocation"]);
  await ctx.setGeolocation({ latitude: 40.3777, longitude: 49.8920 });
  const sent = [];
  page.on("request", (r) => sent.push(r.url()));
  await page.goto(base + "/xerite?l=pharmacy");
  await page.locator(".poiList .entry").first().waitFor();
  await page.getByRole("button", { name: "Yaxınımda" }).click();
  await page.locator(".poiList [role=status]", { hasText: "ən yaxın 20" }).waitFor();
  assert.equal(await page.locator(".poiList .entry").count(), 20);
  const kms = (await page.locator(".poiList .entry small").allInnerTexts()).map((x) => Number(/([\d.]+) km/.exec(x)[1]));
  assert.deepEqual(kms, [...kms].sort((a, b) => a - b));
  assert.ok(kms[0] < 2, "nearest pharmacy to central Baku is close");
  assert.ok(!sent.some((u) => /40\.37|49\.89/.test(u)), "coordinates stay in the browser");
  await page.getByLabel("İndi açıqdır").check();
  const open = await page.locator(".poiList .entry").count();
  assert.ok(open > 0 && open <= 20);
  assert.equal(await page.locator(".poiList .entry .openBadge.on").count(), open);
  await fits();
  await page.goto(base + "/rayon/seki");
  await page.locator(".kpis").waitFor();
  assert.match(await content(".districtHead h2"), /Şəki rayonu/);
  assert.match(await page.title(), /Şəki rayonu/);
  assert.match(await page.locator('meta[property="og:description"]').getAttribute("content"), /185 204/);
  assert.equal(await page.locator(".neighbors tbody tr").count(), 6);
  await page.locator(".neighbors .link", { hasText: "Qax rayonu" }).click();
  await page.waitForURL(/\/rayon\/qax$/);
  await fits();
  await page.goto(base + "/rayon/seki");
  await page.getByRole("button", { name: "Müqayisə et" }).click();
  await page.waitForURL(/\/muqayise\?a=seki&b=agdas$/);
  await page.locator(".compareTable tbody tr").nth(5).waitFor();
  assert.match(await content(".compareTable thead"), /Şəki rayonu[\s\S]*Ağdaş rayonu/);
  assert.match(await content(".compareTable tbody tr:first-child"), /185 204[\s\S]*108 053[\s\S]*\+71%/);
  await page.getByLabel("Yerlərini dəyiş").click();
  await page.waitForURL(/a=agdas&b=seki$/);
  await page.goto(base + "/ru/muqayise?a=xyz&b=quba");
  assert.match(await content(".compareTable thead"), /Губинский|Quba/);
  await fits();
  await page.goto(base + "/en/rayon");
  await page.locator(".districtIndex li").first().waitFor();
  assert.equal(await page.locator(".districtIndex li").count(), 75);
  await page.getByLabel("Search districts").fill("quba");
  await page.locator(".districtIndex a").first().click();
  await page.waitForURL(/\/en\/rayon\/quba$/);
  await fits();
  const catalog = page.locator("nav a small").first();
  assert.match(await catalog.getAttribute("aria-label"), /^\d+ statistical indicators$/);
  await page.goto(base + "/rayon/seki");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.locator(".kpis").waitFor();
  await ctx.setOffline(true);
  await page.goto(base + "/rayon/quba");
  await page.locator(".kpis").waitFor();
  await page.goto(base + "/");
  await page.waitForFunction(() => /Oflayn — son nüsxə|Offline — last copy/.test(document.querySelector(".syncbar")?.textContent ?? ""));
  await ctx.setOffline(false);
  assert.deepEqual(errors, []);
  console.log(
    "Verified population totals, deposits, comparison, layout, sticky header, timestamps, five-request quota, expiry and map layers.",
  );
} finally {
  await browser.close();
}
