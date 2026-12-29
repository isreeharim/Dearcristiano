const assert = require("node:assert/strict");
const { staff } = require("../app/api/staff.ts");
const { openBackup, issueBackup } = require("../app/api/passport.ts");
const { randomUUID, randomBytes } = require("node:crypto");
(async () => {
  const key = randomBytes(32).toString("hex");
  process.env.ADMIN_SECRET = key;
  delete process.env.MODERATOR_IDS;
  delete process.env.PUBLISHER_IDS;
  process.env.VERCEL_ENV = "production";
  assert.equal(await staff(key), null);
  process.env.PASSPORT_SECRET = randomBytes(32).toString("hex");
  const secret = randomUUID() + randomUUID();
  const code = issueBackup(secret);
  assert(!code.includes(secret));
  assert.equal(openBackup(code), secret);
  process.env.VERCEL_ENV = "preview";
  assert.equal(openBackup(code), null);
  assert((await staff(key)).publish);
  process.env.MODERATOR_IDS = randomUUID();
  assert.equal(await staff(key), null);
  console.log(
    "Production rejects shared keys, recovery files stay environment-specific",
  );
})();
