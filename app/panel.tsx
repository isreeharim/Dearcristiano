import { useEffect, useState } from "react";
import Link from "next/link";
import { events } from "./legacy/events";
import { motion } from "framer-motion";
import { ArrowLeft, Download, Feather, Share2 } from "lucide-react";
import dynamic from "next/dynamic";
import { Timeline, download } from "./cards";
import { Gallery } from "./gallery";
import { api, fields, privateMedia } from "./client";
import { Entry, Kind, Profile, Stats, countries, country } from "./data";
const Globe = dynamic(() => import("./globe"), {
  ssr: false,
  loading: () => <p>Loading globe…</p>,
});
const types: Record<string, Kind> = {
  Letters: "Letter",
  "The Infinite Seven": "Photo",
  "Seven Seconds": "Video",
  "The Global Jersey": "Signature",
  "The Final Letter": "Capsule",
};
const ctas = {
  Letter: "Write Your Letter",
  Photo: "Add your photo",
  Video: "Upload a video",
  Signature: "Sign the jersey",
  Capsule: "Seal a message",
};
const hints = {
  Letter: "A growing collection of letters from around the world.",
  Photo:
    "One number, thousands of possible memories. Each approved photo fills a tile.",
  Video: "Seven seconds to tell Cristiano what he means to you.",
  Signature:
    "Add your name to the No. 7. Every signature has a unique position.",
  Capsule:
    "A time capsule for retirement day. Only moderators can read your message until an official announcement and manual release.",
};
function Media({ row, secret = "" }: { row: Entry; secret?: string }) {
  const [src, set] = useState("");
  useEffect(() => {
    if (!row.media) return;
    if (!secret && row.status === "approved") {
      set("/api?mode=media&id=" + row.id);
      return;
    }
    let active = true,
      url = "";
    privateMedia(row.id, secret)
      .then((s) => {
        url = s;
        if (active) set(s);
        else URL.revokeObjectURL(s);
      })
      .catch(() => set("error"));
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [row.id, secret]);
  return !src ? null : src === "error" ? (
    <small>Unavailable</small>
  ) : row.media === "mp4" ? (
    <video src={src} controls playsInline />
  ) : (
    <img src={src} alt={"Shared by " + row.name} />
  );
}
export default function Panel({
  view,
  open,
  stats,
  letter,
}: {
  view: string;
  open: (v: string) => void;
  stats?: Stats;
  letter: string;
}) {
  const [fan, setFan] = useState<Profile>(),
    [mine, setMine] = useState<Entry[]>([]),
    [rows, setRows] = useState<Entry[]>([]),
    [detail, read] = useState<Entry>(),
    [form, write] = useState<Kind>(),
    [busy, setBusy] = useState(false),
    [msg, note] = useState(""),
    [region, select] = useState(""),
    [earth, map] = useState<{ country: string; count: number }[]>([]),
    [release, setRelease] = useState(""),
    [loaded, ready] = useState(false),
    [more, next] = useState(false),
    [secret, auth] = useState(""),
    [status, filter] = useState("pending"),
    [analytics, counts] = useState<{ status: string; total: number }[]>([]);
  const kind = types[view],
    writing = view === "Write" ? "Letter" : form,
    passport = view === "Fan Passport",
    admin = view === "Admin";
  const join = passport && !fan;
  function fail(e: Error) {
    note(e.message);
  }
  function top() {
    document.querySelector("dialog")?.scrollTo(0, 0);
  }
  async function run(work: () => Promise<void>) {
    note("");
    setBusy(true);
    try {
      await work();
    } catch (e) {
      fail(e as Error);
    } finally {
      setBusy(false);
    }
  }
  async function load(before = 0) {
    const page = before ? "&before=" + before : "";
    if (admin) {
      if (!secret) return;
      const data = await api(
        "admin&status=" + status + page,
        undefined,
        secret,
      );
      counts(data.analytics);
      setRows(before ? [...rows, ...data.rows] : data.rows);
      next(data.rows.length === 50);
    } else if (kind || view === "Fan Earth" || view === "Read") {
      const list = await api(
        "wall&kind=" +
          (kind || "") +
          "&country=" +
          region +
          (view === "Read" ? "&id=" + encodeURIComponent(letter) : "") +
          page,
      );
      if (view === "Read") read(list[0]);
      setRows(before ? [...rows, ...list] : list);
      next(list.length === 100);
    }
  }
  async function profile() {
    const d = await api("me");
    setFan(d.fan);
    setMine(d.rows);
  }
  useEffect(() => {
    run(async () => {
      if (kind || passport || writing) await profile();
      if (view === "Fan Earth") map(await api("earth"));
      if (kind === "Capsule" || admin)
        setRelease((await api("release"))?.announcement || "");
      await load();
      ready(true);
    });
  }, [region, status, secret]);
  function show(r?: Entry) {
    note("");
    read(r);
    top();
  }
  function action(action: string, id = "", data = fields({ action })) {
    return api((admin ? "admin" : "user") + "&id=" + id, data, secret);
  }
  function moderate(a: string, r: Entry) {
    run(async () => {
      await action(a, r.id);
      await load();
      note("Updated.");
    });
  }
  function remove(id = "") {
    if (
      confirm(
        id
          ? "Delete this contribution permanently?"
          : "Delete your passport and every contribution permanently?",
      )
    )
      run(async () => {
        await action(id ? "delete" : "erase", id);
        await profile();
        read(undefined);
        note("Deleted.");
        top();
      });
  }
  const title = detail
    ? detail.kind === "Letter"
      ? "Dear Cristiano,"
      : detail.kind
    : writing
      ? ctas[writing]
      : view === "Read"
        ? "Letter"
        : view;
  const cards = (items: Entry[]) => (
    <div className="rows">
      {items.map((r) => (
        <button key={r.id} onClick={() => show(r)}>
          <span>
            <b>
              {r.name} · {country(r.country)}
            </b>
            <small>
              {r.kind} #{r.position} {passport ? " / " + r.status : ""}
            </small>
            <span className="line-clamp-2">{r.body || r.memory}</span>
          </span>
          <span className="ml-auto">↗</span>
        </button>
      ))}
    </div>
  );
  return (
    <motion.div
      className="panel"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {(form || detail) && view !== "Read" ? (
        <button
          className="eyebrow"
          onClick={() => {
            if (detail) show();
            else {
              write(undefined);
              note("");
            }
          }}
        >
          <ArrowLeft size={16} /> Back
        </button>
      ) : (
        <div className="eyebrow">
          <i />
          Dear Cristiano
        </div>
      )}
      <h3>{title}</h3>
      {busy && <small role="status">Loading…</small>}
      {msg && (
        <p className="notice" role="status">
          {msg}
        </p>
      )}
      {detail ? (
        <article>
          <Media row={detail} />
          {detail.memory && (
            <p>
              <small>Favourite memory</small>
              {detail.memory}
            </p>
          )}
          <p className="whitespace-pre-wrap">{detail.body}</p>
          <h4 className="script">{detail.name}</h4>
          <small>
            {country(detail.country)} · #{detail.position} ·{" "}
            {detail.created.slice(0, 10)} · {detail.status}
          </small>
          <div className="flex flex-wrap gap-2">
            {detail.status === "approved" && detail.kind === "Letter" && (
              <>
                <button
                  className="chip"
                  onClick={() =>
                    run(async () => {
                      const url = location.origin + "/letters/" + detail.id;
                      if (navigator.share)
                        await navigator.share({ title: "Dear Cristiano", url });
                      else {
                        await navigator.clipboard.writeText(url);
                        note("Letter link copied.");
                      }
                    })
                  }
                >
                  <Share2 size={16} /> Share letter
                </button>
                <button
                  className="chip"
                  onClick={() =>
                    download("With love from " + country(detail.country), [
                      detail.body.slice(0, 135) +
                        (detail.body.length > 135 ? "…" : ""),
                      detail.name,
                    ])
                  }
                >
                  <Download size={16} /> Social card
                </button>
              </>
            )}
            {passport ? (
              <button className="chip" onClick={() => remove(detail.id)}>
                Delete
              </button>
            ) : (
              <button
                className="chip"
                onClick={() =>
                  run(async () => {
                    await action("report", detail.id);
                    note("Sent for review.");
                    top();
                  })
                }
              >
                Report
              </button>
            )}
          </div>
        </article>
      ) : writing || join ? (
        loaded && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              run(async () => {
                await action("", "", data);
                if (passport) {
                  await profile();
                  note("Your passport is ready.");
                } else open("Submitted");
              });
            }}
          >
            {!fan ? (
              <div className="grid sm:grid-cols-2 gap-3">
                <label>
                  Display name
                  <input
                    name="name"
                    required
                    maxLength={45}
                    placeholder="Your name"
                  />
                </label>
                <label>
                  Country
                  <select required name="country" defaultValue="">
                    <option value="" disabled>
                      Select country
                    </option>
                    {countries.map((c) => (
                      <option key={c} value={c}>
                        {country(c)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            ) : (
              <p>
                From {fan.name}, {country(fan.country)}
              </p>
            )}
            <input
              type="hidden"
              name="action"
              value={join ? "join" : "submit"}
            />
            <input type="hidden" name="kind" value={writing || ""} />
            {writing === "Letter" && (
              <label>
                Favourite memory
                <input
                  name="memory"
                  defaultValue={
                    typeof window === "undefined"
                      ? ""
                      : (events.find(
                          (e) => "#write-" + e[0] === window.location.hash,
                        )?.[1] ?? "")
                  }
                  required
                  maxLength={300}
                  placeholder="The moment you’ll never forget"
                />
              </label>
            )}
            {(writing === "Letter" || writing === "Capsule") && (
              <label>
                Dear Cristiano,
                <textarea
                  rows={6}
                  required
                  name="body"
                  maxLength={3000}
                  placeholder="I still remember…"
                />
              </label>
            )}
            {writing && ["Video", "Photo", "Letter"].includes(writing) && (
              <label>
                {writing === "Video"
                  ? "7-second MP4 · H.264 · up to 4 MB"
                  : "Photograph " +
                    (writing === "Letter" ? "(optional)" : "") +
                    " · JPG, PNG or WebP · up to 4 MB"}
                <input
                  name="file"
                  required={writing !== "Letter"}
                  type="file"
                  accept={
                    writing === "Video"
                      ? "video/mp4"
                      : "image/jpeg,image/png,image/webp"
                  }
                />
              </label>
            )}
            {writing === "Signature" && (
              <p>Your display name will appear on the jersey.</p>
            )}
            <small>
              Use a nickname for privacy. Your passport and deletion controls
              are tied to this browser. Keep its site data. Please omit private
              details and location metadata.
            </small>
            <label className="check">
              <input type="checkbox" name="consent" required />I consent to
              storage and public display of my name, country and approved
              contributions. I have permission to share any media.
            </label>
            <button className="primary" disabled={busy}>
              {join
                ? "Create passport"
                : writing === "Signature"
                  ? "Sign the jersey"
                  : writing === "Capsule"
                    ? "Seal message"
                    : "Submit for review"}
            </button>
            {msg && <small>{msg}</small>}
          </form>
        )
      ) : (
        <>
          {view === "Submitted" && (
            <>
              <p>
                Thank you for adding your voice. Your contribution is waiting
                for moderation.
              </p>
              <button className="primary" onClick={() => open("Fan Passport")}>
                View Fan Passport
              </button>
            </>
          )}
          {view === "Read" && loaded && (
            <p>This contribution is unavailable or awaiting review.</p>
          )}
          {passport && fan && (
            <>
              <div className="passportCard">
                <small>Supporter · {fan.id.toUpperCase()}</small>
                <h4>{fan.name}</h4>
                <p>
                  {country(fan.country)} · Joined {fan.created.slice(0, 10)}
                </p>
              </div>
              <button
                className="chip"
                onClick={() =>
                  download("Fan Passport", [
                    fan.name,
                    country(fan.country)!,
                    "Joined " + fan.created.slice(0, 10),
                    "ID " + fan.id,
                  ])
                }
              >
                Download fan card
              </button>
              <h4>My contributions</h4>
              {mine.length ? (
                cards(mine)
              ) : (
                <button onClick={() => open("Write")}>
                  Write your first letter ↗
                </button>
              )}
              <button className="chip" onClick={() => remove()}>
                Delete passport & contributions
              </button>
            </>
          )}
          {view === "My Ronaldo Era" && (
            <>
              <Timeline />
              <Link className="chip" href="/legacy">
                Explore the Legacy ↗
              </Link>
            </>
          )}
          {view === "Statistics" && stats && (
            <>
              <p>
                Public contributions · updated every 20 seconds. Photos attached
                to letters count in both categories.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(stats).map(([k, v]) => (
                  <div className="stat" key={k}>
                    <h4>{v.toLocaleString()}</h4>
                    {k}
                  </div>
                ))}
              </div>
            </>
          )}
          {view === "Privacy" && (
            <>
              <p>
                Independent fan project. No endorsement by Cristiano Ronaldo,
                his clubs or national team. The cover is an AI-generated
                illustration. Globe data from Natural Earth via World Atlas and
                Gavin Rehkemper’s country centroids.
              </p>
              <p>
                Only your chosen country is mapped. Birth dates stay on your
                device. We store your browser identity, display name, country,
                submissions and moderation status. Short-lived request limits
                use hashed identifiers. Moderators review contributions before
                publication. Videos may contain metadata.
              </p>
              <p>
                Delete content or erase your data in Fan Passport on the
                original browser. Downloaded copies cannot be recalled.
              </p>
              <button className="chip" onClick={() => open("Fan Passport")}>
                Manage my data
              </button>
            </>
          )}
          {kind && (
            <>
              {release ? (
                <a href={release}>Official announcement ↗</a>
              ) : (
                <>
                  <p>{hints[kind]}</p>
                  <button
                    className="primary"
                    onClick={() => {
                      write(kind);
                      top();
                    }}
                  >
                    <Feather size={17} />
                    {ctas[kind]}
                  </button>
                </>
              )}
              {kind === "Photo" || kind === "Signature" ? (
                <Gallery
                  rows={rows}
                  jersey={kind === "Signature"}
                  read={show}
                />
              ) : rows.length ? (
                cards(rows)
              ) : (
                loaded &&
                kind !== "Capsule" && (
                  <small>No approved contributions yet.</small>
                )
              )}
            </>
          )}
          {view === "Fan Earth" && (
            <>
              <p>
                {earth.length} participating countries. Drag the globe and
                select a red marker, or choose a country below.
              </p>
              {loaded && (
                <Globe marks={earth.map((e) => e.country)} choose={select} />
              )}
              <select
                aria-label="Choose country"
                value={region}
                onChange={(e) => select(e.target.value)}
              >
                <option value="">All countries</option>
                {countries.map((c) => (
                  <option value={c} key={c}>
                    {country(c)} ·{" "}
                    {earth.find((e) => e.country === c)?.count || 0}
                  </option>
                ))}
              </select>
              {rows.length ? cards(rows) : <p>No public memories here yet.</p>}
              <button className="chip" onClick={() => open("Write")}>
                Write your letter
              </button>
            </>
          )}
          {admin &&
            (!secret ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  auth(String(new FormData(e.currentTarget).get("key")));
                }}
              >
                <input
                  type="password"
                  name="key"
                  placeholder="Administrator key"
                  required
                />
                <button className="primary">Sign in</button>
              </form>
            ) : (
              <>
                <button
                  onClick={() => {
                    auth("");
                    setRows([]);
                    note("");
                  }}
                >
                  Sign out
                </button>
                <p>
                  {analytics.map((s) => s.status + " " + s.total).join(" · ")}
                </p>
                <select value={status} onChange={(e) => filter(e.target.value)}>
                  {["pending", "approved", "reported", "rejected"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                {rows.map((r) => (
                  <article key={r.id}>
                    <b>
                      {r.name} · {country(r.country)} · {r.kind} #{r.position}
                    </b>
                    <small>
                      {r.reports} reports · {r.status}
                    </small>
                    <Media row={r} secret={secret} />
                    <p>{r.memory}</p>
                    <p>{r.body}</p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "approved",
                        "rejected",
                        (r as any).banned ? "restore" : "ban",
                      ].map((a, i) => (
                        <button
                          className="chip"
                          key={a}
                          onClick={() => moderate(a, r)}
                        >
                          {["Approve", "Reject", a + " fan"][i]}
                        </button>
                      ))}
                    </div>
                  </article>
                ))}
                {!release && loaded && (
                  <details>
                    <summary>Release retirement capsule</summary>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const d = new FormData(e.currentTarget);
                        if (
                          confirm(
                            "Publish all approved capsule messages permanently?",
                          )
                        )
                          run(async () => {
                            await action("", "", d);
                            setRelease("released");
                            note("Released.");
                          });
                      }}
                    >
                      <input type="hidden" name="action" value="release" />
                      <label>
                        Verified retirement announcement on fpf.pt or
                        cristianoronaldo.com
                        <input type="url" name="source" required />
                      </label>
                      <input
                        placeholder="Type RELEASE"
                        required
                        name="confirm"
                      />
                      <button>Release permanently</button>
                    </form>
                  </details>
                )}
              </>
            ))}
          {more && (
            <button
              className="chip"
              disabled={busy}
              onClick={() => run(() => load(rows.at(-1)!.position))}
            >
              Load more
            </button>
          )}
        </>
      )}
    </motion.div>
  );
}
