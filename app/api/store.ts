import postgres from "postgres";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { cleanVideo } from "./video";
const url = process.env.DATABASE_URL;
export const remote = !!url;
export const supa = url
  ? createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    )
  : null;
const pg = url
  ? postgres(url, { prepare: false, max: 3, ssl: "require" })
  : null;
const local = process.env.LOCAL_DATA_DIR || ".data";
let db: DatabaseSync;
export async function query(
  sql: string,
  args: (string | number)[] = [],
): Promise<any[]> {
  if (pg && process.env.TRIBUTE_EDGE) throw Error("Select one data adapter");
  if (process.env.TRIBUTE_EDGE)
    return edge("", { method: "POST", body: JSON.stringify({ sql, args }) });
  if (pg) {
    let n = 0;
    return pg.unsafe(
      sql.replace(/\?/g, () => "$" + ++n),
      args,
    );
  }
  if (process.env.VERCEL || process.env.NEXT_PUBLIC_SUPABASE_URL)
    throw Error("Missing database configuration");
  if (!db) {
    fs.mkdirSync(local, { recursive: true });
    db = new DatabaseSync(local + "/tribute.db");
    db.exec(
      "pragma foreign_keys=ON;pragma journal_mode=WAL;pragma busy_timeout=3000;",
    );
    if (!db.prepare("select name from sqlite_master where name='fans'").get())
      db.exec(
        "begin;" +
          fs
            .readFileSync("supabase/migrations/001_tribute.sql", "utf8")
            .split("-- Supabase")[0]
            .replace(
              "serial primary key",
              "integer primary key autoincrement",
            ) +
          "commit;",
      );
  }
  return db.prepare(sql).all(...args);
}
const bucket = supa?.storage.from("tributes");
export async function upload(file: File, id: string, video: boolean) {
  if (file.size > 4000000) throw Error("size");
  let bytes = Buffer.from(await file.arrayBuffer());
  const ext = video ? "mp4" : "webp";
  if (video) {
    if (file.type !== "video/mp4") throw Error("format");
    bytes = Buffer.from(await cleanVideo(bytes));
  } else {
    const input = sharp(bytes, { limitInputPixels: 25000000 });
    if (!["jpeg", "png", "webp"].includes((await input.metadata()).format))
      throw Error("format");
    bytes = Buffer.from(
      await input
        .rotate()
        .resize({
          width: 1200,
          height: 1200,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp()
        .toBuffer(),
    );
  }
  const path = id + "." + ext;
  if (process.env.TRIBUTE_EDGE) {
    await edge("?path=" + path, {
      method: "POST",
      body: new Uint8Array(bytes),
    });
    return ext;
  }
  if (bucket) {
    const { error } = await bucket.upload(path, bytes, {
      contentType: video ? "video/mp4" : "image/webp",
    });
    if (error) throw error;
  } else fs.writeFileSync(local + "/" + path, bytes);
  return ext;
}
export async function remove(path: string) {
  if (process.env.TRIBUTE_EDGE) {
    await edge("?path=" + path, { method: "DELETE" });
    return;
  }
  if (bucket) {
    const { error } = await bucket.remove([path]);
    if (error) throw error;
  } else fs.rmSync(local + "/" + path, { force: true });
}
export async function asset(path: string, authenticated = false) {
  async function serve(signed: string) {
    if (!authenticated) return Response.redirect(signed);
    // Never forward moderator or fan credentials on a cross-origin redirect.
    const res = await fetch(signed, {
      signal: AbortSignal.timeout(12000),
      cache: "no-store",
    });
    if (!res.ok) throw Error("Media unavailable");
    return new Response(res.body, {
      headers: {
        "Content-Type": path.endsWith("mp4") ? "video/mp4" : "image/webp",
        "Cache-Control": "private,no-store",
      },
    });
  }
  if (process.env.TRIBUTE_EDGE)
    return serve((await edge("?path=" + path)).signedUrl);
  if (bucket) {
    const { data, error } = await bucket.createSignedUrl(path, 120);
    if (error) throw error;
    return serve(data.signedUrl);
  }
  return new Response(fs.readFileSync(local + "/" + path), {
    headers: {
      "Content-Type": path.endsWith("mp4") ? "video/mp4" : "image/webp",
      "Cache-Control": "private,no-store",
    },
  });
}
async function edge(path = "", init: RequestInit = {}) {
  const res = await fetch(process.env.TRIBUTE_EDGE! + path, {
    ...init,
    headers: { "x-key": process.env.TRIBUTE_KEY! },
    signal: AbortSignal.timeout(12000),
    cache: "no-store",
  });
  if (!res.ok) throw Error("Storage unavailable " + res.status);
  return res.json();
}
