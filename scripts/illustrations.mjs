import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ executablePath: process.env.CHROME });
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 780 } });
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err));
  const base = process.env.URL || "http://localhost:5173";
  const origin = new URL(base).origin;
  await page.route("**/*", (r) =>
    r.request().url().startsWith(origin) ? r.continue() : r.abort(),
  );
  const loaded = new Set();
  page.on("response", (r) => {
    if (r.url().endsWith(".webp") && r.ok())
      loaded.add(r.url().split("/").pop().split(/[-.]/)[0]);
  });
  const check = async (sel) => {
    await page.locator(sel).first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator(sel + " .spotArt").count(), 8);
    assert.equal(
      await page
        .locator(sel + " .spotArt")
        .evaluateAll(
          (elements) =>
            new Set(
              elements.map((el) => getComputedStyle(el).backgroundPosition),
            ).size,
        ),
      8,
    );
    for (const width of [320, 375, 768, 830, 970, 1060, 1350]) {
      await page.setViewportSize({ width, height: 780 });
      assert.ok(
        await page.evaluate(
          (s) =>
            document.documentElement.scrollWidth <= innerWidth + 1 &&
            [...document.querySelectorAll(s + " button")].every(
              (b) => b.scrollWidth <= b.clientWidth + 1 && b.clientHeight >= 44,
            ),
          sel,
        ),
        sel + " @" + width,
      );
    }
    const buttons = page.locator(sel + " button");
    for (let i = 0; i < 8; i++) {
      await buttons.nth(i).click();
      assert.equal(await buttons.nth(i).getAttribute("aria-pressed"), "true");
      assert.equal(
        await page.locator(sel + ' [aria-pressed="true"]').count(),
        1,
      );
      assert.ok(
        await page
          .locator(sel === ".professions" ? ".topics b" : ".resources .mineral")
          .count(),
      );
    }
  };
  await page.goto(base + "/?check=art" + Date.now());
  await page.locator("img.skyline").evaluate((img) => img.decode());
  await check(".professions");
  await page.setViewportSize({ width: 375, height: 780 });
  await page.locator('[aria-label="Tünd tema"]').click();
  await page.locator(".explore").screenshot({ path: "/tmp/az-jobs-dark.png" });
  await page.goto(
    base + "/?s=" + encodeURIComponent("Xəritə") + "&l=resources",
  );
  await check(".resourceTabs");
  await page.setViewportSize({ width: 375, height: 780 });
  await page
    .locator(".resourceTabs")
    .screenshot({ path: "/tmp/az-res-dark.png" });
  await page.goto(base + "/sahe/enerji");
  await page.locator(".topicArt").waitFor();
  await page.waitForLoadState("load");
  assert.deepEqual(loaded, new Set(["baku", "poster", "professions", "resources", "topics"]));
  assert.deepEqual(errors, []);
  console.log(
    "All illustration sheets loaded. Checked 16 buttons and seven viewport sizes.",
  );
} finally {
  await browser.close();
}
