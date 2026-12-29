const fs = require("fs"),
  assert = require("node:assert/strict");
const url = "http://localhost:3000";
let cookie = "",
  key = fs
    .readFileSync(".env.local", "utf8")
    .match(/^ADMIN_SECRET=(.+)$/m)[1]
    .trim();
async function api(mode, params, admin = false, code = 200) {
  const headers = { "x-tribute": "1", cookie };
  if (admin) headers["x-admin"] = key;
  const data = new FormData();
  for (const k in params) data.set(k, params[k]);
  const r = await fetch(url + "/api?mode=" + mode, {
    headers,
    method: params ? "POST" : "GET",
    body: params ? data : undefined,
  });
  if (r.headers.get("set-cookie"))
    cookie = r.headers.get("set-cookie").split(";")[0];
  const json = await r.json();
  assert.equal(r.status, code, JSON.stringify(json).slice(0, 80));
  return json;
}
(async () => {
  assert(
    !process.env.TRIBUTE_EDGE &&
      !process.env.DATABASE_URL &&
      !/^(TRIBUTE_EDGE|DATABASE_URL)=.+/m.test(
        fs.readFileSync(".env.local", "utf8"),
      ),
    "Run against a clean local server only",
  );
  fs.mkdirSync("scratch", { recursive: true });
  require("node:child_process").execFileSync(require("ffmpeg-static"), [
    "-loglevel",
    "error",
    "-y",
    "-f",
    "lavfi",
    "-i",
    "color=red:s=240x240:d=7",
    "-vcodec",
    "libx264",
    "-metadata",
    "comment=remove-this-test-metadata",
    "scratch/test.mp4",
  ]);
  await api("admin", null, false, 403);
  let base = await api("stats");
  const data = {
    consent: "on",
    name: "QA",
    country: "IN",
    kind: "Letter",
    body: "Thank you",
    memory: "EURO 2016",
  };
  const file = new Blob([fs.readFileSync("public/hero.webp")], {
    type: "image/webp",
  });
  const media = () =>
    fs
      .readdirSync(process.env.LOCAL_DATA_DIR || ".data")
      .filter((f) => /\.(webp|mp4)$/.test(f))
      .sort();
  let backup;
  await api("wall&before=invalid", null, false, 400);
  await api("wall&country=invalid", null, false, 400);
  await api("user", { ...data, consent: "off" }, false, 400);
  const beforeJoin = media();
  await api("user", { ...data, action: "join", kind: "Photo", file });
  try {
    const initial = (await api("me")).fan;
    assert(initial);
    backup = (await api("user", { action: "backup" })).code;
    assert(backup.startsWith("DC7-"));
    await api("user", { action: "recover", code: backup }, false, 409);
    cookie = "";
    await api(
      "user",
      { action: "recover", code: backup.slice(0, -10) + "abcdefghij" },
      false,
      400,
    );
    await api("user", { action: "recover", code: backup });
    assert.equal((await api("me")).fan.id, initial.id);
    assert.deepEqual(media(), beforeJoin);
    await api("user", { ...data, action: "join", kind: "Video" });
    assert.deepEqual((await api("me")).rows, []);
    for (const kind of ["Photo", "Video"]) {
      const result = await api("user", { ...data, kind }, false, 400);
      assert.equal(result.error, "Please choose a file.");
    }
    await api("user", { ...data, file });
    let { fan, rows } = await api("me");
    assert(fan);
    assert.equal(rows[0].media, "webp");
    let id = rows[0].id;
    assert.equal((await api("wall&id=" + id)).length, 0);
    assert((await api("admin", null, true)).rows.some((e) => e.id === id));
    await api("admin&id=" + id, { action: "approved" }, true);
    assert.equal((await api("wall&id=" + id))[0].body, data.body);
    assert.equal((await api("stats")).letters, base.letters + 1);
    await api("user", { ...data, kind: "Signature" });
    await api("user", { ...data, kind: "Signature" }, false, 400);
    await api("user", { ...data, kind: "Capsule" });
    let cap = (await api("me")).rows[0].id;
    await api("admin&id=" + cap, { action: "approved" }, true);
    assert.equal((await api("wall&id=" + cap)).length, 0);
    await api(
      "user",
      { ...data, kind: "Video", file: new Blob(["bad"]) },
      false,
      400,
    );
    await api("user", {
      ...data,
      kind: "Video",
      file: new Blob([fs.readFileSync("scratch/test.mp4")], {
        type: "video/mp4",
      }),
    });
    const video = (await api("me")).rows.find((r) => r.kind === "Video");
    const output = await fetch(url + "/api?mode=media&id=" + video.id, {
      headers: { cookie },
    });
    assert.equal(output.status, 200);
    assert(
      !Buffer.from(await output.arrayBuffer()).includes(
        "remove-this-test-metadata",
      ),
    );
    assert.equal(
      (await fetch(url + "/api?mode=media&id=" + video.id)).status,
      404,
    );
    console.log("Approved letter, signature, capsule, video checks passed");
  } finally {
    await api("user", { action: "erase" });
  }
  cookie = "";
  await api("user", { action: "recover", code: backup }, false, 400);
  assert.deepEqual(await api("stats"), base);
  assert.deepEqual(beforeJoin, media());
  console.log("Deletion confirmed");
})();
