const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { readTracker } = require("../app/api/goals/tally.ts");
const { archive } = require("../app/goals-data.ts");

// Synthetic scores stay in this test. No writes or calls to ESPN.
function article(total, latest) {
  return `<title>Cristiano Ronaldo goal tracker: Road to 1,000</title>
    <script>{"dateModified":"2024-01-01T12:00:00Z"}</script>
    <strong>Games played:</strong> 1,300
    <strong>Goals:</strong> ${total} <strong>Ratio</strong>: 0.73
    <h2>Goal No. ${latest} | Match</h2>`;
}
const baseline = { goals: 990, asOf: "2023-01-01" };
assert.equal(readTracker(article("999", "998, 999"), baseline).goals, 999);
assert.equal(readTracker(article("1,000", "999, 1,000"), baseline).goals, 1000);
assert.throws(() => readTracker(article("1,000", 999), baseline));
assert.throws(() => readTracker(article(989, 989), baseline));
assert.throws(() => readTracker(article("", ""), baseline));
assert.throws(() =>
  readTracker(article(999, 999), { ...baseline, asOf: "2025-01-01" }),
);

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  try {
    for (const width of [390, 1440]) {
      const p = await browser.newPage({
        viewport: { width, height: 900 },
        reducedMotion: width === 390 ? "reduce" : "no-preference",
      });
      p.setDefaultTimeout(10000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      let goals = 999;
      await p.route("**/api/goals", (route) =>
        route.fulfill({
          json: goals ? { ...archive, goals, checkedAt: Date.now() } : archive,
        }),
      );
      await p.clock.install();
      await p.goto(process.env.BASE || "http://localhost:3000");
      await p.locator(".goalBall strong", { hasText: "999" }).waitFor();
      await p.locator(".goalJump").click();
      await p.waitForURL("**/#goals");
      await p.locator(".goalScene.entered").waitFor();
      const ball = p.locator(".goalBall");
      for (const direction of ["Left", "Right"]) {
        await ball.click();
        assert.equal(
          await ball.locator(".shoot" + direction + " strong").textContent(),
          "999",
        );
      }
      assert.match(
        await p.locator(".goalDetails p").textContent(),
        /One goal to go/,
      );
      goals = 1000;
      await p.clock.fastForward(61000);
      await p.locator("#goals.achieved").waitFor();
      assert.equal(await ball.locator("strong").textContent(), "1,000");
      assert.match(await p.locator(".goalJump").textContent(), /1,000/);
      goals = null;
      await p.locator(".goalSource button").click();
      await p.locator(".goalLast", { hasText: "Last verified" }).waitFor();
      assert.equal(await ball.locator("strong").textContent(), "1,000");
      for (const language of ["Português", "Español"]) {
        await p.locator(".tools .relative > button").click();
        await p.getByText(language, { exact: true }).click();
        assert.equal(await ball.locator("strong").textContent(), "1.000");
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
      assert.deepEqual(errors, []);
      console.log(width, "counter passed");
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
