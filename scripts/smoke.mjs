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
  await page.goto(process.env.URL || "http://localhost:5173");
  await page.locator("h1").waitFor();
  const click = (s) => page.locator(s).first().click();
  assert.equal(await page.locator(".kpi").count(), 4);
  const svgDownload = page.waitForEvent("download");
  await click('[aria-label="Qrafiki SVG kimi yüklə"]');
  const file = await svgDownload;
  assert.match(file.suggestedFilename(), /\.svg$/);
  const svg = (await import("node:fs")).readFileSync(await file.path(), "utf8");
  assert.ok(svg.includes("Dünya Bankı") && svg.includes("SP.POP.TOTL"));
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
  assert.match(await page.locator(".mapread").textContent(), /806 188/);
  await click(".zoom");
  await click('[aria-label="Sütun"]');
  await page.locator(".recharts-bar").waitFor();
  await click('[aria-label="Cədvəl"]');
  await page.locator(".plot td").first().waitFor();
  await page.selectOption('[aria-label="İl"]', "2023");
  await click('[aria-label="Seçilmiş"]');
  await click("summary");
  const event = page.waitForEvent("download");
  await click(".popup button");
  assert.equal((await event).suggestedFilename(), "Azerdash.csv");
  for (const nav of await page.locator("nav button").all()) {
    await nav.click();
    console.log(await page.locator("h1").textContent());
    if (await page.locator(".cards").count())
      assert.ok((await page.locator(".records tbody tr").count()) > 0);
  }
  await page
    .getByRole("button", { name: "Təhlil", exact: true })
    .first()
    .click();
  assert.equal(
    await page.locator(".labfields select").nth(1).inputValue(),
    "SP.POP.TOTL",
  );
  await page.selectOption('[aria-label="Korrelyasiya üsulu"]', "delta");
  assert.equal(await page.locator(".lab tbody tr").count(), 10);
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
  for (const nav of await page.locator("nav button").all()) {
    await click(".mobile");
    await nav.click();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      await page.locator("h1").textContent(),
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
