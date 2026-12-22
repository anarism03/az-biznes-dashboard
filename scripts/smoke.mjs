import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ executablePath: process.env.CHROME });
try {
  const page = await browser.newPage({
    viewport: { width: 1350, height: 850 },
  });
  page.setDefaultTimeout(5500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e));
  await page.route("https://api.worldbank.org/**", (r) => r.abort());
  await page.route("https://api.open-meteo.com/**", (r) => r.abort());
  await page.route("**/api/series?**", (r) => r.abort());
  await page.route("https://**/*", (r) =>
    new URL(r.request().url()).hostname === "azerdash.vercel.app"
      ? r.continue()
      : r.abort(),
  );
  await page.route("**/rates/*", (r) => r.abort());
  await page.goto(process.env.URL || "http://localhost:5173");
  await page.locator("h1").waitFor();
  const click = (s) => page.locator(s).first().click();
  assert.equal(await page.locator(".kpi").count(), 4);
  const svgDownload = page.waitForEvent("download");
  await click('[aria-label="Qrafiki SVG kimi yüklə"]');
  const file = await svgDownload;
  assert.match(file.suggestedFilename(), /\.svg$/);
  const svg = (await import("node:fs")).readFileSync(await file.path(), "utf8");
  assert.ok(
    svg.includes("Dövlət Statistika Komitəsi") && svg.includes("001_4-6"),
  );
  assert.ok(
    await page.evaluate(
      (text) =>
        !new DOMParser()
          .parseFromString(text, "image/svg+xml")
          .querySelector("parsererror"),
      svg,
    ),
  );
  await click(".zoom");
  assert.match(await page.locator(".mapread").textContent(), /2 356 162/);
  await click(".zoom");
  await click('[aria-label="Sütun"]');
  await page.locator(".recharts-bar").waitFor();
  await click('[aria-label="Cədvəl"]');
  await page.locator(".plot td").first().waitFor();
  await page.selectOption('[aria-label="İl"]', "2023");
  await click('[aria-label="Seçilmişlərə əlavə et"]');
  await click("summary");
  const event = page.waitForEvent("download");
  await click(".popup button");
  assert.equal((await event).suggestedFilename(), "Azerdash.csv");
  // Sidebar themes are collapsible; open them all so every topic can be visited.
  const closed = page.locator('.navhead[aria-expanded="false"]');
  while (await closed.count()) await closed.first().click();
  for (const nav of await page.locator("aside nav a").all()) {
    await nav.click();
    const section = await page.locator("h1").textContent();
    console.log(section);
    assert.doesNotMatch(
      await page.locator("article").innerText(),
      /—|NaN|undefined|Infinity/,
      section,
    );
    if (["Səhiyyə", "Enerji", "Ekologiya"].includes(section)) {
      assert.equal(await page.locator('[aria-label="İl"]').inputValue(), "");
      const first = page.locator(".kpi").first();
      assert.match(
        await first.innerText(),
        section === "Səhiyyə" ? /34 776/ : /2025/,
      );
      await page.selectOption('[aria-label="İl"]', "2025");
      for (const y of await page
        .locator(".records tbody td:nth-child(2)")
        .allTextContents())
        assert.equal(y, "2025");
    }
    if (section === "Məzənnələr") {
      await page.fill('[aria-label="Məbləğ"]', "100");
      assert.match(await page.locator(".fxResult").innerText(), /170 ₼/);
      assert.match(
        await page.locator(".fx table").innerText(),
        /Birləşmiş Ərəb Əmirlikləri/,
      );
      await page.fill('[aria-label="Valyuta axtar"]', "Gürcüstan");
      assert.match(await page.locator(".fx tbody").innerText(), /🇬🇪.*GEL/s);
      assert.equal(await page.locator(".fx tbody tr").count(), 1);
    }
    if (await page.locator(".kpi").count())
      assert.ok((await page.locator(".records tbody tr").count()) > 0);
  }
  await page
    .getByRole("link", { name: "Təhlil", exact: true })
    .first()
    .click();
  assert.equal(
    await page.locator(".labfields select").nth(1).inputValue(),
    "SP.POP.TOTL",
  );
  await page.selectOption('[aria-label="Korrelyasiya üsulu"]', "delta");
  assert.equal(await page.locator(".lab tbody tr").count(), 10);
  await page
    .getByRole("link", { name: "Əməkhaqqı", exact: true })
    .first()
    .click();
  await page.locator('[aria-label="Aylıq maaş"]').fill("1250");
  await page
    .locator(".salaries p")
    .last()
    .filter({ hasText: "Fərq" })
    .waitFor();
  await click(".ev");
  await page.locator(".entry a").first().waitFor();
  assert.match(
    await page.locator(".entry a").first().getAttribute("href"),
    /google.com/,
  );
  await click(".find");
  await page.fill("dialog input", "Gənclər");
  await click("dialog>button");
  assert.match(await page.locator(".trend h2").textContent(), /Gənclər/);
  await page.setViewportSize({ width: 375, height: 820 });
  for (const nav of await page.locator("aside nav a").all()) {
    await click(".mobile");
    await nav.click();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      await page.locator("h1").textContent(),
    );
  }
  await page.route("**/rates/*", (r) => {
    const date = r.request().url().split("/").pop().slice(0, -4);
    const eur = date === "02.01.2024" ? "2" : "1.8";
    return r.fulfill({
      contentType: "application/xml",
      body: `<ValCurs Date="${date}"><Valute Code="USD"><Nominal>1</Nominal><Value>1.7</Value></Valute><Valute Code="EUR"><Nominal>1</Nominal><Value>${eur}</Value></Valute><Valute Code="JPY"><Nominal>100</Nominal><Value>1</Value></Valute></ValCurs>`,
    });
  });
  await click(".mobile");
  await page.locator("aside nav a").filter({ hasText: "Məzənnələr" }).click();
  await page.fill('[aria-label="Tarix"]', "2024-01-02");
  await page.fill('[aria-label="Müqayisə tarixi"]', "2024-01-01");
  await page.selectOption('[aria-label="İlkin valyuta"]', "EUR");
  await page.locator(".fx p b").filter({ hasText: "Fərq +20 AZN" }).waitFor();
  await page.selectOption('[aria-label="Hədəf valyuta"]', "JPY");
  assert.match(await page.locator(".fxResult").innerText(), /20 000 ¥/);
  // English and Russian: same routes behind a prefix, translated interface and data names.
  await page.setViewportSize({ width: 1280, height: 900 });
  const base = process.env.URL || "http://localhost:5173";
  for (const [lang, title, name] of [
    ["en", "Indicators", /Youth unemployment/],
    ["ru", "Показатели", /Безработица среди молодёжи/],
  ]) {
    await page.goto(base + "/" + lang + "/gostericiler");
    await page.locator("h1").filter({ hasText: title }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.lang), lang);
    assert.match(await page.locator(".records").innerText(), name);
    assert.equal(
      await page.locator('.langs a[aria-current]').textContent(),
      lang.toUpperCase(),
    );
    assert.match(
      await page.locator('aside nav a').nth(4).getAttribute("href"),
      new RegExp("^/" + lang + "/xerite$"),
    );
    assert.doesNotMatch(
      await page.locator("article").innerText(),
      /NaN|undefined|Infinity/,
    );
  }
  for (const prefix of ["", "/en", "/ru"]) {
    await page.goto(base + prefix + "/xerite?l=charging_station");
    const ev = page.locator(".evLayer");
    await ev.locator(".evGroup").first().waitFor();
    await ev.locator("input").fill("charge.az xankendi");
    await ev.locator(".evItem").first().click();
    const detail = ev.locator(".evDetail");
    await detail.waitFor();
    assert.match(await detail.innerText(), /Şah Əsəri Hotel/);
    assert.match(await detail.locator(".evActions a").first().getAttribute("href"),
      /google.com\/maps\/dir\/.*destination=39.802165,46.756897/);
    assert.equal(new URL(page.url()).searchParams.get("station"), "474535");
    await detail.locator(".evHeart").click();
    await page.reload();
    await ev.locator(".evDetail").waitFor();
    assert.equal(await ev.locator(".evDetail .evHeart").getAttribute("aria-pressed"), "true");
    await ev.locator(".evDetail .evHeart").click();
    await ev.locator("input").fill("gofar");
    await ev.locator(".evTools button").first().click();
    await ev.locator(".evFilters select").nth(3).selectOption("100");
    assert.ok(await ev.locator(".evItem").count() > 0);
    assert.equal(await ev.locator(".evDetail").count(), 0);
  }
  for (const [prefix, name, title, solar] of [
    ["", "Elektrik stansiyaları", "Quraşdırılmış güc", "Günəş"],
    ["/en", "Power plants", "Installed capacity", "Solar"],
    ["/ru", "Электростанции", "Установленная мощность", "Солнце"],
  ]) {
    await page.goto(base + prefix + "/xerite?l=power");
    await page.getByRole("tab", {name, selected:true}).waitFor();
    const panel = page.locator(".powerLayer");
    assert.ok((await panel.innerText()).includes(title));
    assert.equal(await panel.locator(".plantRanks button").count(), 10);
    if (!prefix) {
      const dot = panel.locator('[data-id="simal-2"] .plantDot');
      const before = (await dot.boundingBox()).width;
      await panel.locator("select").selectOption("simal-2");
      await panel.locator(".countryMap.panning").waitFor();
      await page.waitForFunction(() => document.querySelector(".countryMap").viewBox.baseVal.width < 50);
      assert.ok(Math.abs((await dot.boundingBox()).width - before) < 0.25);
      await panel.locator('[data-fuel="wind"]').click();
      assert.equal(await panel.locator('[data-id="xizi-abseron"]').count(), 2);
      assert.match(await panel.locator(".powerTip").innerText(), /290 MW/);
      await panel.locator('[data-id="xizi-abseron"]').first().press("Enter");
      assert.match(await panel.locator(".plantInfo").innerText(), /240 MW.*2026/s);
    }
    await panel.getByRole("button", {name:new RegExp(solar)}).click();
    assert.equal(new URL(page.url()).searchParams.get("fuel"), "solar");
    assert.equal(await panel.locator(".plantPin").count(), 3);
    const pin = panel.locator('[data-id="qaradag"]');
    await pin.hover();
    assert.match(await panel.locator(".powerTip").innerText(), /Qaradağ GES.*230 MW.*2023/s);
    await pin.click();
    await panel.locator(".plantInfo").waitFor();
    assert.equal(new URL(page.url()).searchParams.get("plant"), "qaradag");
    assert.match(await panel.locator(".plantInfo").innerText(), /Bakı/);
    await page.reload();
    await panel.locator(".plantInfo").waitFor();
    assert.equal(await panel.locator(".plantPin").count(), 3);
  }
  await page.goto(base + "/en/sahe/ehali");
  assert.match(await page.locator(".kpi").first().innerText(), /\d,\d{3}/);
  await page.locator('.langs a', { hasText: "AZ" }).click();
  await page.locator("h1").filter({ hasText: "Əhali" }).waitFor();
  assert.equal(new URL(page.url()).pathname, "/sahe/ehali");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
