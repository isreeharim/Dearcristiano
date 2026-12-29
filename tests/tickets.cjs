const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { chromium } = require("playwright-core");
const { matches } = require("../app/matches.ts");
const { events } = require("../app/legacy/events.ts");
const base = "http://localhost:3000";
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 840 },
      reducedMotion: "reduce",
    });
    const errors = [];
    p.on("pageerror", (err) => errors.push(err.message));
    await p.goto(base + "/#match-2018-04-03");
    await p.waitForSelector(".ticketForm button:enabled");
    const link = p.locator(".ticketForm a");
    const note = "A private memory";
    assert.equal(await link.getAttribute("href"), "/write#write-2018-04-03");
    await p.fill("#ticketNote", note);
    await p.getByLabel("Next match").click();
    assert.equal(await p.inputValue("#ticketNote"), "");
    for (const [date, city] of matches) {
      assert(events.some((e) => e[0] === date));
      await p.getByLabel(city + " " + date, { exact: true }).click();
      assert.equal(await link.getAttribute("href"), "/write#write-" + date);
      assert.equal(
        await p.inputValue("#ticketNote"),
        date === "2018-04-03" ? note : "",
      );
      assert(!decodeURI(p.url()).includes(note));
    }
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      p.locator(".ticketForm button").click(),
    ]);
    const bytes = await fs.readFile(await file.path());
    assert.equal(bytes.readUInt32BE(16), 1680);
    assert.equal(bytes.readUInt32BE(20), 860);
    await link.click();
    await p.waitForFunction(
      () =>
        document.querySelector("input[name=memory]")?.value ===
        "Portugal again",
    );
    await p.addInitScript(() =>
      Object.defineProperty(navigator, "connection", {
        value: { saveData: true },
      }),
    );
    await p.goto(base + "/fan-earth");
    await p.locator(".earthLite").waitFor();
    assert.equal(await p.locator(".mapStage canvas").count(), 0);
    const sitemap = await p.request.get(base + "/sitemap.xml");
    const text = await sitemap.text();
    assert(
      text.includes("/letters") &&
        !text.includes("/admin") &&
        !text.includes("fan-passport"),
    );
    assert.match(
      sitemap.headers()["content-security-policy"],
      /frame-ancestors 'none'/,
    );
    assert.deepEqual(errors, []);
    console.log(
      "All seven ticket links, private notes, print size, data saving and sitemap passed",
    );
  } finally {
    await b.close();
  }
})();
