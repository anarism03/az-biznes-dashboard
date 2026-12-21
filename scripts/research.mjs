import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const base = process.env.URL || "http://localhost:4174";
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    serviceWorkers: "block",
  });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem("motion", "on"));
  await page.route("https://**/*", (r) => r.abort());
  const open = async (path, sel) => {
    await page.goto(base + path, { waitUntil: "domcontentloaded" });
    await page.locator(sel).first().waitFor();
    await page.waitForFunction(() => !document.querySelector("#splash"));
    await page.evaluate(() => document.fonts.ready);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      path,
    );
  };
  await open("/", ".records");
  await page.emulateMedia({ media: "print" });
  await page.waitForTimeout(200);
  assert.deepEqual(
    await page
      .locator(".rv")
      .evaluateAll((els) =>
        els
          .filter((e) => getComputedStyle(e).opacity === "0")
          .map((e) => e.className),
      ),
    [],
  );
  assert.equal(await page.locator(".countFinal").first().isVisible(), true);
  assert.equal(await page.locator(".count").first().isVisible(), false);
  await page.emulateMedia({ media: "screen" });
  await open("/kalkulyatorlar", "#loan-rate");
  await page.fill("#loan-rate", "");
  assert.equal(
    await page.locator(".calc").last().locator(".answer strong").count(),
    0,
  );
  await page.fill("#loan-rate", "18");
  await page.fill("#loan-months", "0.6");
  assert.equal(
    await page.locator(".calc").last().locator(".answer strong").count(),
    0,
  );
  await page.selectOption("#infl-to", await page.inputValue("#infl-from"));
  await page.fill("#infl-amount", "abc");
  assert.doesNotMatch(await page.locator(".calc").first().innerText(), /NaN/);
  await open("/en/kalkulyatorlar", "#loan-sum");
  await page.fill("#loan-sum", "10,000");
  assert.match(await page.locator(".answer").last().innerText(), /361.52/);
  await open("/xerite?l=population", ".pyramidRow");
  await page.getByLabel("Xəritə üzrə seçim").selectOption("Bakı");
  await page.getByLabel("Əhali ili").selectOption("2023");
  await page.locator(".bakuPane").waitFor();
  assert.equal(await page.locator(".bakuPane path").count(), 12);
  assert.equal(await page.locator(".pyramidRow").count(), 19);
  await page.locator('.langs a[lang="en"]').click();
  await page.locator(".bakuPane").waitFor();
  assert.equal(new URL(page.url()).searchParams.get("r"), "Bakı");
  assert.equal(new URL(page.url()).searchParams.get("il"), "2023");
  await page.locator(".mapctl button").first().click();
  await page.locator(".mapExpanded").waitFor();
  assert.ok((await page.locator(".mapExpanded").boundingBox()).height >= 840);
  await page.keyboard.press("Escape");
  await page.locator(".mapExpanded").waitFor({ state: "detached" });
  await open("/tehlil?view=forecast", ".projectionPanel");
  assert.equal(await page.locator(".projectionPanel tbody tr").count(), 5);
  await page.selectOption(".projectionPanel select", "3");
  await page
    .locator(".projectionPanel tbody tr")
    .nth(3)
    .waitFor({ state: "detached" });
  await open("/ru/tehlil?view=countries", ".benchmarks .entry");
  assert.equal(await page.locator(".benchmarks .entry").count(), 4);
  await open("/tehlil?view=clusters&k=4", ".profileGroup");
  assert.equal(await page.locator(".profileGroup").count(), 4);
  assert.equal(await page.locator(".profileGroup a").count(), 75);
  await page.evaluate(() => localStorage.setItem("stars", "cars,ev"));
  await open("/secilmisler", ".boardTools");
  await page.locator(".boardTools select").first().selectOption("pop2");
  await page.reload();
  await page.locator(".kpi").first().waitFor();
  assert.match(await page.locator(".kpi").first().innerText(), /Əhali/);
  assert.deepEqual(errors, []);
  console.log(
    "Verified print with animations, financial inputs, regional filters, Baku map, age bands, research tools and personal dashboard.",
  );
} finally {
  await browser.close();
}
