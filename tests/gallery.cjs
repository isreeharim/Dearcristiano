const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const base = process.env.BASE || "http://localhost:3000";
// Browser-only fixtures keep load tests separate from every real collection.
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  try {
    for (const jersey of [false, true]) {
      const p = await b.newPage({ viewport: { width: 390, height: 844 } });
      p.setDefaultTimeout(20000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      const name = jersey ? "global-jersey" : "infinite-seven";
      const loc = (s) => p.locator(s);
      const click = (s) => loc(s).first().click();
      let total = 3;
      await p.route("**/api?mode=stats", (route) =>
        route.fulfill({ json: { signatures: total, photos: total, total } }),
      );
      await p.route("**/api?mode=media*", (route) =>
        route.fulfill({ path: "public/hero.webp", contentType: "image/webp" }),
      );
      await p.route("**/api?mode=wall*", (route) => {
        const url = new URL(route.request().url());
        const top = Number(url.searchParams.get("before") || total + 1) - 1;
        return route.fulfill({
          json: Array.from({ length: Math.min(100, top) }, (_, i) => ({
            id: "local" + (top - i),
            country: "PT",
            kind: jersey ? "Signature" : "Photo",
            media: jersey ? "" : "webp",
            name: "Fan " + (top - i),
            position: top - i,
            created: "2025-02-05",
            status: "approved",
          })),
        });
      });
      await p.goto(base + "/" + name, { waitUntil: "domcontentloaded" });
      await loc(".viewer button").first().waitFor();
      assert.equal(await loc(".viewer button").count(), 3);
      await loc(".galleryModes button").last().click();
      await loc(".exhibition").scrollIntoViewIfNeeded();
      const spotlight = loc(".featureDetails small");
      const first = await spotlight.textContent();
      await p.waitForFunction(
        (prev) =>
          document.querySelector(".featureDetails small")?.textContent !== prev,
        first,
        { timeout: 3500 },
      );
      await click('[aria-label="Pause spotlight"]');
      const stopped = await spotlight.textContent();
      await p.waitForTimeout(1200);
      assert.equal(await spotlight.textContent(), stopped);
      await click('[aria-label="Shuffle spotlight"]');
      assert.notEqual(await spotlight.textContent(), stopped);
      await loc(".density button").last().click();
      await p.waitForFunction(
        () => document.querySelector(".viewer canvas")?.width === 3000,
      );
      await click('[aria-label="Zoom in"]');
      assert(
        await loc(".viewer").evaluate((el) => el.scrollWidth > el.clientWidth),
      );
      await loc(".galleryModes button").first().click();
      assert.equal(await loc(".viewer button").count(), 3);
      await loc(".exhibition").scrollIntoViewIfNeeded();
      const value = await spotlight.textContent();
      await p.waitForFunction(
        (prev) =>
          document.querySelector(".featureDetails small")?.textContent !== prev,
        value,
        { timeout: 3500 },
      );
      await click('[aria-label="Pause spotlight"]');
      total = 1000001;
      await p.emulateMedia({ reducedMotion: "reduce" });
      await p.reload({ waitUntil: "domcontentloaded" });
      await loc(".viewer button").first().waitFor();
      await loc('[aria-label="Play spotlight"]').waitFor();
      for (const width of [320, 390, 768, 1440]) {
        await p.setViewportSize({ width, height: 890 });
        assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
      }
      await loc(".batchTools button").last().click();
      await loc(".batchTools").getByText("Group 2").waitFor();
      assert.equal(await loc(".viewer button").count(), 100);
      await loc(".galleryFinder input").fill("#7");
      await click(".galleryFinder form button");
      await loc(".reader .paper").waitFor();
      assert((await loc(".reader").textContent()).includes("Fan 7"));
      assert.deepEqual(errors, []);
      console.log(
        name,
        "passed spotlight, pause, 10k demo, reduced motion, million-entry paging, position lookup and responsive checks",
      );
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
