import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { asset, query, remote, remove, supa, upload } from "./store";
import { countries, kinds, Kind } from "../data";
import { hash, staff } from "./staff";
import { remember, supporterFormat, issueBackup, openBackup } from "./passport";
const error = (message: string, status = 400) =>
  NextResponse.json(
    { error: message },
    { status, headers: { "Cache-Control": "private, no-store" } },
  );
const select =
  "select t.*,f.name,f.country from tributes t join fans f on t.owner=f.id ";
const visible =
  "t.status='approved' and f.banned=0 and (t.kind!='Capsule' or exists(select 1 from capsule))";
const now = () => new Date().toISOString();
async function quota(key: string, max: number) {
  const window = Math.floor(Date.now() / 600000);
  if (Math.random() < 0.01)
    await query("delete from quotas where expires<?", [window]);
  const [row] = await query(
    "insert into quotas values(?,1,?) on conflict(key_id) do update set hits=quotas.hits+1 returning hits",
    [hash(key + window), window],
  );
  return row.hits <= max;
}
async function handle(req: NextRequest) {
  const get = (key: string) => req.nextUrl.searchParams.get(key) || "",
    mode = get("mode"),
    id = get("id");
  const post = req.method === "POST";
  const send = (value: unknown) =>
    NextResponse.json(value, {
      headers: { "Cache-Control": "private, no-store" },
    });
  if (post && req.headers.get("x-tribute") !== "1")
    return error("Invalid request", 403);
  if (post && mode !== "admin" && mode !== "user")
    return error("Invalid action.");
  if (
    req.headers.get("sec-fetch-site") === "cross-site" &&
    (post || mode === "me" || mode === "admin")
  )
    return error("Invalid origin.", 403);
  const credential = req.headers.get("x-admin") || "";
  if (credential && mode !== "admin" && mode !== "media")
    return error("Invalid request.", 403);
  if (post || mode === "admin" || credential) {
    const ip = process.env.VERCEL ? req.headers.get("x-real-ip") : "local";
    if (!(await quota("requests" + ip, 80)))
      return error("Please try again in ten minutes.", 429);
  }
  const admin = await staff(credential);
  if ((mode === "admin" || credential) && !admin)
    return error("Administrator access required.", 403);
  if (!post && mode === "staff-mode")
    return send({
      mfa:
        process.env.VERCEL_ENV === "production" ||
        !!(process.env.MODERATOR_IDS || process.env.PUBLISHER_IDS),
    });
  if (
    get("before") &&
    (!/^\d{1,10}$/.test(get("before")) || Number(get("before")) > 2147483647)
  )
    return error("Invalid position.");
  if (id && !/^[a-f0-9-]{36}$/.test(id)) return error("Not found", 404);
  if (!post && mode === "stats") {
    const [s] = await query(
      `select count(*) as total,count(distinct country) as countries,count(case when kind='Letter' then 1 end) as letters,count(case when media='webp' then 1 end) as photos,count(case when kind='Video' then 1 end) as videos,count(case when kind='Signature' then 1 end) as signatures from tributes t join fans f on t.owner=f.id where ` +
        visible,
    );
    return NextResponse.json(
      Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Number(v)])),
      { headers: { "Cache-Control": "public,s-maxage=10" } },
    );
  }
  if (!post && mode === "earth")
    return NextResponse.json(
      await query(
        "select country,count(*) as count from tributes t join fans f on t.owner=f.id where " +
          visible +
          " group by country order by count(*) desc",
      ),
      { headers: { "Cache-Control": "public,s-maxage=10" } },
    );
  if (!post && mode === "wall") {
    const filter = get("kind"),
      args: (string | number)[] = [];
    if (
      (filter && !kinds.includes(filter as Kind)) ||
      (get("country") && !countries.includes(get("country")))
    )
      return error("Invalid filter.");
    let sql = select + "where " + visible;
    if (id) {
      sql += " and t.id=?";
      args.push(id);
    }
    if (filter === "Photo") sql += " and media='webp'";
    else if (filter) {
      sql += " and kind=?";
      args.push(filter);
    }
    if (get("country")) {
      sql += " and country=?";
      args.push(get("country"));
    }
    if (get("before")) {
      sql += " and position<?";
      args.push(Number(get("before")));
    }
    const rows = await query(sql + " order by position desc limit 100", args);
    const requested = Number(get("limit"));
    const limit =
      Number.isInteger(requested) && requested > 0
        ? Math.min(requested, 100)
        : 100;
    return send(rows.slice(0, limit).map(({ owner, ...r }) => r));
  }
  if (!post && mode === "release")
    return send((await query("select * from capsule"))[0] || null);
  if (!post && mode === "admin") {
    const status = get("status") || "pending";
    return send({
      canPublish: admin?.publish,
      rows: await query(
        `select t.*,f.name,f.country,f.banned,(select count(*) from reports r where r.id=t.id) as reports from tributes t join fans f on f.id=t.owner where ` +
          (status === "reported"
            ? "exists(select 1 from reports r where r.id=t.id)"
            : "status=?") +
          " and position<? order by position desc limit 50",
        [
          ...(status === "reported" ? [] : [status]),
          Number(get("before")) || 2147483647,
        ],
      ),
      analytics: await query(
        "select status,count(*) as total from tributes group by status",
      ),
    });
  }
  if (!post && mode === "media") {
    const [row] = await query(select + "where t.id=? and " + visible, [id]);
    if (row?.media === "webp" && get("size") === "tile") {
      // Public photos only. Keep full-resolution originals out of the grid.
      const image = await asset(row.id + ".webp", true);
      const thumb = await sharp(await image.arrayBuffer())
        .resize(192, 192, { fit: "cover" })
        .webp({ quality: 82 })
        .toBuffer();
      return new Response(new Uint8Array(thumb), {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "private, max-age=60",
        },
      });
    }
    if (row?.media)
      return asset(
        row.id + "." + row.media,
        !!credential ||
          req.headers.has("authorization") ||
          req.headers.has("x-tribute"),
      );
  }
  let user = "",
    fresh = "";
  if (!admin) {
    if (remote) {
      const token = req.headers.get("authorization")?.slice(7);
      if (token) user = (await supa!.auth.getUser(token)).data.user?.id || "";
    } else {
      const cookie = req.cookies.get("supporter")?.value;
      if (cookie && supporterFormat.test(cookie)) user = hash(cookie);
      else if (post) {
        fresh = randomUUID() + randomUUID();
        user = hash(fresh);
      }
    }
  }
  const [fan] = user
    ? await query("select * from fans where id=?", [user])
    : [];
  if (!post) {
    if (mode === "me")
      return send({
        fan: fan ? { ...fan, id: hash(user).slice(0, 14) } : null,
        rows: fan
          ? await query(select + "where owner=? order by position desc", [user])
          : [],
      });
    if (mode === "media" && (admin || user)) {
      const [r] = await query(
        "select * from tributes where id=? and (?=1 or owner=?)",
        [id, Number(!!admin), user],
      );
      if (r?.media) return asset(r.id + "." + r.media, true);
    }
    return error("Not found", 404);
  }
  if (Number(req.headers.get("content-length")) > 4200000)
    return error("Maximum upload size is 4 MB.");
  const type = req.headers.get("content-type") || "";
  if (
    !/^(multipart\/form-data|application\/x-www-form-urlencoded)(;|$)/i.test(
      type,
    ) ||
    !req.body
  )
    return error("Please send a form.", 415);
  const reader = req.body.getReader();
  let size = 0;
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 4200000) {
      await reader.cancel();
      return error("Maximum upload size is 4 MB.", 413);
    }
    chunks.push(new Uint8Array(value));
  }
  const form = await new Response(new Blob(chunks), {
    headers: { "Content-Type": type },
  })
    .formData()
    .catch(() => null);
  if (!form) return error("Invalid form.");

  const field = (k: string) => String(form.get(k) || "").trim();
  const action = field("action");
  if (admin) {
    if (action !== "release" && !id) return error("Select a contribution.");
    if (action === "release") {
      if (!admin.publish) return error("Publisher access required.", 403);
      if (field("source").length > 2048 || !URL.canParse(field("source")))
        return error("Invalid announcement URL.");
      if (
        !/^https:\/\/(www\.)?(cristianoronaldo\.com|fpf\.pt)\/.+/.test(
          field("source"),
        ) ||
        field("confirm") !== "RELEASE"
      )
        return error(
          "Confirm the release and supply the official announcement URL.",
        );
      await query("insert into capsule values(1,?,?) on conflict do nothing", [
        field("source"),
        now(),
      ]);
    } else if (action === "ban" || action === "restore")
      await query(
        "update fans set banned=? where id=(select owner from tributes where id=?)",
        [Number(action === "ban"), id],
      );
    else if (["approved", "rejected"].includes(action)) {
      await query("update tributes set status=? where id=?", [action, id]);
      await query("delete from reports where id=?", [id]);
    } else return error("Invalid action");
    console.info(
      JSON.stringify({
        event: "moderation",
        at: now(),
        actor: admin.id,
        action,
        id,
      }),
    );
    return send({ ok: true });
  }
  if (!user) return error("Sign in again.", 401);
  if (action === "backup" && !remote) {
    if (!fan || fresh) return error("Create a passport first.");
    return send({ code: issueBackup(req.cookies.get("supporter")!.value) });
  }
  if (action === "recover" && !remote) {
    if (fan) return error("This browser already has a passport.", 409);
    const original = openBackup(field("code"));
    if (
      !original ||
      !(await query("select * from fans where id=?", [hash(original)])).length
    )
      return error("This recovery code is invalid or has expired.");
    return remember(send({ ok: true }), original);
  }
  if (action === "delete" || action === "erase") {
    if (!fan || (action === "delete" && !id)) return error("Not found", 404);
    const rows = await query(
      "select * from tributes where owner=?" +
        (action === "delete" ? " and id=?" : ""),
      action === "delete" ? [user, id] : [user],
    );
    for (const r of rows) if (r.media) await remove(r.id + "." + r.media);
    if (action === "erase") {
      await query("delete from reports where reporter=?", [user]);
      await query("delete from fans where id=?", [user]);
      if (supa) {
        const { error: e } = await supa.auth.admin.deleteUser(user);
        if (e) throw e;
      }
    } else
      await query("delete from tributes where id=? and owner=?", [id, user]);
    const result = send({ ok: true });
    if (action === "erase") result.cookies.delete("supporter");
    return result;
  }
  if (fan?.banned) return error("Account suspended.", 403);
  if (action === "report") {
    if (
      !id ||
      !(await query(select + "where t.id=? and " + visible, [id])).length
    )
      return error("Not found", 404);
    await query("insert into reports values(?,?) on conflict do nothing", [
      id,
      user,
    ]);
    const result = send({ ok: true });
    return fresh ? remember(result, fresh) : result;
  }
  if (action && action !== "join" && action !== "submit")
    return error("Invalid action.");
  // A second device can still hold an erased passport cookie. Never reuse its identity.
  if (!remote && !fan && !fresh) {
    fresh = randomUUID() + randomUUID();
    user = hash(fresh);
  }
  if (!(await quota(user, 12)))
    return error("Please try again in ten minutes.", 429);
  const name = field("name"),
    country = field("country"),
    kind = field("kind") as Kind,
    body = field("body"),
    memory = field("memory"),
    file = form.get("file");
  if (
    field("consent") !== "on" ||
    (!fan && (!name || name.length > 45 || !countries.includes(country)))
  )
    return error("Please provide your details and consent.");
  if (
    action !== "join" &&
    (!kinds.includes(kind) ||
      body.length > 3000 ||
      memory.length > 300 ||
      (["Letter", "Capsule"].includes(kind) && !body) ||
      (kind === "Letter" && !memory))
  )
    return error("Please check your message and memory.");
  if (
    action !== "join" &&
    kind === "Signature" &&
    (
      await query(
        "select id from tributes where owner=? and kind='Signature'",
        [user],
      )
    ).length
  )
    return error("You have already signed the jersey.");
  if (
    action !== "join" &&
    kind === "Capsule" &&
    (await query("select * from capsule")).length
  )
    return error("The capsule has been opened.");
  const uuid = randomUUID();
  let media = "";
  // Joining creates no tribute row, so an upload here would be orphaned.
  if (
    action !== "join" &&
    file instanceof File &&
    file.size &&
    ["Photo", "Letter", "Video"].includes(kind)
  ) {
    try {
      media = await upload(file, uuid, kind === "Video");
    } catch {
      return error(
        "Check the file format, size and duration. Please try another file.",
      );
    }
  } else if (action !== "join" && (kind === "Video" || kind === "Photo"))
    return error("Please choose a file.");
  try {
    if (!fan)
      await query(
        "insert into fans(id,name,country,created) values(?,?,?,?) on conflict do nothing",
        [user, name, country, now()],
      );
    if (action !== "join")
      await query(
        "insert into tributes(id,owner,kind,body,memory,created,media) values(?,?,?,?,?,?,?)",
        [uuid, user, kind, body, memory, now(), media],
      );
  } catch (e) {
    if (media) await remove(uuid + "." + media);
    throw e;
  }
  const result = send({ ok: true });
  return fresh ? remember(result, fresh) : result;
}
async function route(req: NextRequest) {
  try {
    return await handle(req);
  } catch (e) {
    console.error("Tribute API", e instanceof Error ? e.name : "error");
    return error("Service unavailable. Please try again.", 503);
  }
}
export { route as GET, route as POST };
