const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const fs = require("node:fs/promises");
const base = process.env.BASE || "http://127.0.0.1:3000";

async function download(page, id) {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Save postcard" }).click(),
  ]);
  assert.equal(file.suggestedFilename(), "Dear-Cristiano-" + id + ".png");
  const bytes = await fs.readFile(await file.path());
  assert.equal(bytes.toString("ascii", 1, 4), "PNG");
  assert.equal(bytes.readUInt32BE(16), 1080);
  assert.equal(bytes.readUInt32BE(20), 1620);
  return bytes;
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  try {
    const errors = [];
    const page = await browser.newPage({
      reducedMotion: "reduce",
      viewport: { width: 390, height: 844 },
    });
    page.on("pageerror", (e) => errors.push(e.message));
    const films = new Set();
    const note = "Private test note 1945";
    const sent = [];
    page.on("request", (req) => {
      if (req.url().endsWith(".mp4")) films.add(req.url().split("/").pop());
      if (decodeURI(req.url()).includes(note) || req.postData()?.includes(note))
        sent.push(req.url());
    });
    await page.goto(base + "/postcards#eye");
    await page.waitForSelector('video[src$="eye.mp4"]');
    for (const width of [320, 768, 1024, 1440, 390]) {
      await page.setViewportSize({ width, height: 844 });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "Overflow at " + width,
      );
    }
    assert.equal(films.size, 0);
    const input = page.locator("#postcardNote");
    await input.fill("");
    assert(await page.getByText("Save postcard").isDisabled());
    await input.fill(note);
    const poster = await download(page, "eye");
    assert.equal(films.size, 0);
    for (const [id, name] of [
      ["eye", "The eye"],
      ["heart", "The heart"],
      ["lily", "The lily"],
      ["paris", "Paris"],
    ]) {
      await page.getByRole("button", { name, exact: true }).click();
      await page.getByLabel("Play film").click();
      await page.waitForFunction(
        () => document.querySelector("video")?.currentTime > 0.05,
      );
      await page.getByLabel("Pause film").click();
      assert(await page.locator("video").evaluate((v) => v.paused));
      await page.getByLabel("Choose a frame").fill("5.25");
      await page.waitForFunction(() => {
        const v = document.querySelector("video");
        return v.paused && !v.seeking && Math.abs(v.currentTime - 5.25) < 0.05;
      });
      assert(films.has(id + ".mp4"));
      if (id === "eye") assert(!poster.equals(await download(page, id)));
    }
    await page.getByText("The eye", { exact: true }).click();
    assert.equal(await input.inputValue(), note);
    await page.getByLabel("Restore original note").click();
    assert.notEqual(await input.inputValue(), note);
    await page.getByRole("button", { name: "Paris" }).click();
    await page.locator(".postcardActions a").click();
    await page.waitForFunction(
      () => document.querySelector('[name="memory"]')?.value === "For Portugal",
    );
    assert.deepEqual(sent, []);
    await page.close();

    const desktop = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    desktop.on("pageerror", (e) => errors.push(e.message));
    await desktop.goto(base + "/legacy");
    await desktop.locator(".begin button").first().click();
    await desktop.locator(".remember .postcardLink").click();
    await desktop.waitForURL("**/postcards#eye");
    await desktop.waitForSelector('[aria-label="Pause film"]');
    await desktop.route("**/*.mp4", (route) => route.abort());
    await desktop.getByText("The lily", { exact: true }).click();
    await desktop.waitForSelector(".projectionScreen img");
    await download(desktop, "lily");
    await desktop.locator(".filmCredit").click();
    await desktop.waitForSelector(".privacy #postcards");
    const saver = await browser.newPage();
    await saver.addInitScript(() =>
      Object.defineProperty(navigator, "connection", {
        value: { saveData: true },
      }),
    );
    await saver.goto(base);
    await saver.locator("nav a[href='/postcards']").click();
    await saver.waitForSelector('video[src$="paris.mp4"]');
    await saver.waitForFunction(() => document.fonts.status === "loaded");
    assert(
      await saver
        .locator("video")
        .evaluate((v) => v.paused && v.readyState === 0),
    );
    assert.deepEqual(errors, []);
    console.log(
      "Postcard films, stills, notes, navigation and PNG downloads passed",
    );
  } finally {
    await browser.close();
  }
})();
