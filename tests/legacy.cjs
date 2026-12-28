const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  try {
    for (const width of [390, 1440]) {
      const p = await b.newPage({
        viewport: { width, height: 844 },
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(17000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text().slice(0, 270));
      });
      const loc = (a) => p.locator(a),
        click = (a) => loc(a).first().click();
      await p.goto(process.env.BASE || "http://localhost:3000");
      await p.waitForTimeout(900);
      for (const index of [1, 2, 3, 0]) {
        const cover = loc(".print").nth(index);
        await cover.click();
        assert.equal(await cover.getAttribute("aria-pressed"), "true");
        const image = loc(".hero .art img");
        await image.evaluate((el) => el.decode());
        assert(
          (await image.getAttribute("alt")).includes(
            await cover.getAttribute("aria-label"),
          ),
        );
      }
      await click("button.sound");
      await p.waitForFunction(() => !document.querySelector("audio").paused);
      await click(".actions .secondary");
      await p.waitForURL("**/legacy");
      await click(".begin button");
      assert.equal(
        await loc(".chapterBody h2").textContent(),
        "The boy from Funchal",
      );
      assert(await p.evaluate(() => !document.querySelector("audio").paused));
      await click("button.sound");
      for (let i = 0; i < 7; i++) {
        await loc(".film").nth(i).click();
        await p.waitForFunction(
          (i) =>
            document.querySelectorAll(".storyDots button")[i].ariaPressed ===
            "true",
          i,
        );
      }
      await click(".chapterBody .ink");
      assert.equal(await loc(".filters select").inputValue(), "6");
      await click(".results button");
      await click(".loadDates");
      assert.equal(await loc(".dates details").count(), 25);
      await loc("input[type=search]").fill("Wolfsburg");
      await click(".sectionTop button");
      await loc("input[type=date]").fill("2000-04-13");
      assert.equal(await loc(".yourAge").textContent(), "Age 15");
      await click(".dates summary");
      await click(".match a");
      await loc("input[name=memory]").waitFor();
      assert.equal(
        await loc("input[name=memory]").inputValue(),
        "The Wolfsburg comeback",
      );
      await click(".siteBar .brand");
      await click(".actions .secondary");
      await p.waitForURL("**/legacy");
      await click(".sectionTop button");
      await loc("input[type=date]").fill("2000-04-13");
      const [file] = await Promise.all([
        p.waitForEvent("download"),
        click(".birthbox p button"),
      ]);
      assert.equal(file.suggestedFilename(), "Dear-Cristiano.png");
      await click(".siteBar .brand");
      await p.waitForURL((process.env.BASE || "http://localhost:3000") + "/");
      await click('.tileGrid a[href="/my-ronaldo-era"]');
      await loc("input[type=date]").fill("1990-01-01");
      await loc(".eraCopy").waitFor();
      await click(' .coverActions a[href="/legacy"]');
      await p.waitForURL("**/legacy");
      await loc(".prologue").waitFor();
      assert.notEqual(
        await p.evaluate(() => getComputedStyle(document.body).overflow),
        "hidden",
      );
      assert.deepEqual(errors, []);
      console.log(width, "Legacy flow passed");
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
