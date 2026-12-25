const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const base = "http://localhost:3000";
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const loc = (s) => p.locator(s),
      click = (s) => loc(s).first().click();
    p.setDefaultTimeout(12000);
    for (const path of ["write", "final-letter"]) {
      await p.goto(base + "/" + path);
      if (path === "final-letter") await click(".coverActions .primary");
      const text = "Draft for " + path;
      await loc("textarea").fill(text);
      if (path === "write") await loc("input[name=memory]").fill("Paris");
      await click(".draftTools button");
      await p.getByText("Draft saved").waitFor();
      await p.goto(base + "/fan-passport");
      await click(".draftLink");
      await p.waitForFunction(
        (text) => document.querySelector("textarea")?.value === text,
        text,
      );
      if (path === "write")
        assert.equal(await loc("input[name=memory]").inputValue(), "Paris");
      p.once("dialog", (d) => d.accept());
      await p.getByText("Discard saved copy").click();
      await p.getByText("Save draft", { exact: true }).waitFor();
    }
    console.log("Both drafts saved, resumed and removed");
    await p.goto(base + "/my-ronaldo-era");
    await loc(".eraControls input").fill("2000-03-01");
    await click(".eraControls .primary");
    await loc(".storyOptions .primary:enabled").waitFor();
    assert.equal(await loc(".storyList [aria-pressed=true]").count(), 7);
    for (const width of [1280, 390, 320]) {
      await p.setViewportSize({ width, height: 844 });
      await p.waitForTimeout(150);
      assert(
        await loc(".storyEditor").evaluate(
          (e) => e.scrollWidth <= e.clientWidth,
        ),
      );
      if (process.env.VISUAL)
        await p.screenshot({ path: "scratch/editor" + width + ".jpg" });
    }
    await click(".storyOptions .textLink");
    await loc(".storyOptions input").fill("Wolfsburg");
    await click(".storyList button");
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      click(".storyOptions .primary"),
    ]);
    const path = await file.path();
    const image = fs.readFileSync(path);
    assert.equal(image.readUInt32BE(16), 1080);
    assert.equal(image.readUInt32BE(20), 1920);
    if (process.env.VISUAL) await file.saveAs("scratch/single.png");
    assert.equal(await loc(".storyList button[aria-pressed=true]").count(), 1);
    await p.keyboard.press("Escape");
    assert.deepEqual(errors, []);
    console.log(
      "Story editor, filtering and custom 1080 × 1920 download passed",
    );
  } finally {
    await b.close();
  }
})();
