import {
  createCipheriv,
  createDecipheriv,
  hkdfSync,
  randomBytes,
} from "node:crypto";
import type { NextResponse } from "next/server";

export const supporterFormat = /^[0-9a-f-]{72}$/;
export function remember(response: NextResponse, value: string) {
  response.cookies.set("supporter", value, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 31536000,
    path: "/",
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}

// A backup is a bearer credential. Keep its contents opaque and bind it to this deployment.
function key() {
  const source =
    process.env.PASSPORT_SECRET ||
    (process.env.VERCEL_ENV === "production"
      ? undefined
      : process.env.TRIBUTE_KEY || process.env.ADMIN_SECRET);
  if (!source || source.length < 32) throw Error("Missing passport secret");
  return hkdfSync(
    "sha256",
    source,
    process.env.VERCEL_ENV || "local",
    "dearcristiano/passport/v1",
    32,
  );
}
export function issueBackup(value: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([
    cipher.update(JSON.stringify([value, Date.now()]), "utf8"),
    cipher.final(),
  ]);
  return (
    "DC7-" +
    Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url")
  );
}
export function openBackup(code: string) {
  if (!/^DC7-[A-Za-z0-9_-]{100,240}$/.test(code)) return null;
  const data = Buffer.from(code.slice(4), "base64url");
  const decipher = createDecipheriv("aes-256-gcm", key(), data.subarray(0, 12));
  try {
    decipher.setAuthTag(data.subarray(12, 28));
    const [cookie, created] = JSON.parse(
      Buffer.concat([
        decipher.update(data.subarray(28)),
        decipher.final(),
      ]).toString("utf8"),
    );
    return supporterFormat.test(cookie) && Date.now() - created < 365 * 86400000
      ? (cookie as string)
      : null;
  } catch {
    return null;
  }
}
