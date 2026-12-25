const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const base = "http://localhost:3000";
const env = fs.readFileSync(".env.local", "utf8");
assert(
  !process.env.TRIBUTE_EDGE &&
    !process.env.DATABASE_URL &&
    !/^(TRIBUTE_EDGE|DATABASE_URL)=.+/m.test(env),
  "Use a disposable local server only",
);
const secret = env.match(/^ADMIN_SECRET=(.+)$/m)[1].trim();
const name = "Local test " + Date.now();
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    args: ["--enable-unsafe-swiftshader"],
  });
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(12000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const loc = (a) => p.locator(a);
  const go = async (path) => {
    const r = await p.goto(base + "/" + path);
    assert.equal(r.status(), 200);
  };
  const click = (a) => loc(a).first().click();
  try {
    await go("letters");
    await loc(".wallTools").waitFor();
    await click(".memoryRow a");
    await loc(".compose input[name=memory]").waitFor();
    await p.waitForFunction(
      () => document.querySelector("input[name=memory]")?.value,
    );
    await click('[aria-label="Next prompt"]');
    await loc("input[name=name]").fill(name);
    await loc("select[name=country]").selectOption("PT");
    await loc("textarea").fill("A local memory of Moscow.");
    await loc("input[type=file]").setInputFiles("public/hero.webp");
    await loc(".upload img").waitFor();
    await loc("[name=consent]").check();
    await click(".paper .primary");
    await click(".sent .primary");
    await loc(".fanCard .status").waitFor();
    assert.equal(await loc(".fanCard .status").textContent(), "pending");
    const [download] = await Promise.all([
      p.waitForEvent("download"),
      click(".passActions button"),
    ]);
    assert.equal(download.suggestedFilename(), "Dear-Cristiano.png");
    console.log(
      "Prompt, media preview, pending letter and passport download passed",
    );
    await go("admin");
    await loc("input[type=password]").fill(secret);
    await click(".keyForm button");
    const article = loc(".reviewList article").filter({ hasText: name });
    await article.locator("img").waitFor();
    await article.getByText("Approve", { exact: true }).click();
    await article.waitFor({ state: "detached" });
    await click(".siteTools .round");
    await click('dialog a[href="/infinite-seven"]');
    await click(".galleryModes button");
    const mosaic = loc(".seven");
    await mosaic.waitFor();
    const width = (await mosaic.boundingBox()).width;
    await click('[aria-label="Zoom in"]');
    assert((await mosaic.boundingBox()).width > width);
    await loc(".seven button")
      .filter({ has: p.getByAltText(name) })
      .click();
    await loc(".reader img").waitFor();
    assert.equal(
      await loc(".letterText").textContent(),
      "A local memory of Moscow.",
    );
    await click(".reader .textLink");
    assert((await mosaic.boundingBox()).width > width);
    const letterId = await p.evaluate(
      async () => (await (await fetch("/api?mode=me")).json()).rows[0].id,
    );
    await go("letters/" + letterId);
    await loc(".reader img").waitFor();
    await click(".saveMemory");
    await click(".savedShortcut");
    await loc(".savedEntry a").filter({ hasText: name }).waitFor();
    await click(".savedEntry a");
    await loc(".reader img").waitFor();
    await click(".reader article a");
    await p.waitForFunction(
      () => document.querySelector(".mapCopy h3")?.textContent === "Portugal",
    );
    await loc(".kindFilters button").filter({ hasText: "Videos" }).click();
    await loc(".emptyState").waitFor();
    await loc(".kindFilters button").filter({ hasText: "Photos" }).click();
    console.log(
      "Bookmark retrieval, country link and contribution filters passed",
    );
    await loc(".fanCard").filter({ hasText: name }).waitFor();
    assert.equal(await loc(".mapCopy h3").textContent(), "Portugal");
    console.log(
      "Moderation, directory, gallery zoom, shared letter and country filter passed",
    );
    for (const page of [
      "global-jersey",
      "final-letter",
      "seven-seconds",
      "infinite-seven",
    ]) {
      await go(page);
      await loc("#collection h2").waitFor();
      await click(".coverActions .primary");
      await loc(".paper .byline").waitFor();
      if (page === "global-jersey")
        assert.equal(await loc(".signaturePreview .hand").textContent(), name);
      if (page === "final-letter")
        await loc("textarea").fill("Time capsule test.");
      if (page === "infinite-seven")
        await loc("input[type=file]").setInputFiles("public/hero.webp");
      if (page === "seven-seconds")
        await loc("input[type=file]").setInputFiles("scratch/test.mp4");
      await loc("[name=consent]").check();
      await click(".paper .primary");
      await loc(".sent").waitFor();
      console.log(page, "submitted");
    }
    await go("admin");
    await loc("input[type=password]").fill(secret);
    await click(".keyForm button");
    const sig = article.filter({ hasText: "Signature #" });
    await sig.getByText("Approve", { exact: true }).click();
    await sig.waitFor({ state: "detached" });
    await go("");
    await loc(".spotCard").filter({ hasText: name }).waitFor();
    const path = await loc(".spotCard").getAttribute("href");
    assert(path.startsWith("/memories/"));
    await click('[aria-label="Next memory"]');
    assert(
      (await loc(".spotCard").getAttribute("href")).startsWith("/letters/"),
    );
    if (process.env.VISUAL) {
      for (const width of [390, 1320]) {
        await p.setViewportSize({ width, height: 900 });
        await loc(".spotlight").scrollIntoViewIfNeeded();
        await p.waitForTimeout(250);
        await loc(".spotlight").screenshot({
          path: "scratch/spot" + width + ".jpg",
        });
      }
    }
    await go(path.slice(1));
    await loc(".reader .saveMemory").waitFor();
    await click(".saveMemory");
    console.log("Homepage spotlight and public signature links passed");
    await go("fan-passport");
    await loc(".historyList").waitFor();
    assert.equal(await loc(".fanCard").count(), 5);
    p.on("dialog", (d) => d.accept());
    await click(".historyList .textLink");
    await loc(".duo form").waitFor();
    assert.equal(await loc(".savedEntry").count(), 0);
    await go(path.slice(1));
    await p.getByText("This memory is unavailable", { exact: false }).waitFor();
    assert.deepEqual(errors, []);
    console.log("Passport erasure passed");
  } finally {
    await p.request.post(base + "/api?mode=user", {
      headers: { "x-tribute": "1" },
      form: { action: "erase" },
    });
    await b.close();
  }
})();
