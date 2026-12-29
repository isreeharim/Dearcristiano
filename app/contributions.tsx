"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Download,
  Flag,
  Share2,
  Trash2,
  BookUser,
  Globe,
  Play,
} from "lucide-react";
import { Entry, country, Profile, countries } from "./data";
import { api, privateMedia, fields } from "./client";
import { download } from "./cards";
import { Keepsakes, SaveMemory, publicPath, clearDevice } from "./keepsakes";
import { Recovery } from "./access";
import { Consent, Identity } from "./compose";

export function Media({
  row,
  secret = "",
  owned = false,
}: {
  row: Entry;
  secret?: string;
  owned?: boolean;
}) {
  const [src, set] = useState("");
  useEffect(() => {
    if (!row.media) return;
    if (!secret && !owned && row.status === "approved") {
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
      .catch(() => {
        if (active) set("error");
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [row.id, secret, owned]);
  return !src ? null : src === "error" ? (
    <small>Media unavailable</small>
  ) : row.media === "mp4" ? (
    <video src={src} controls playsInline preload="metadata" />
  ) : (
    <img src={src} alt={"Shared by " + row.name} />
  );
}
export function Cards({
  items,
  show,
  mine = false,
}: {
  items: Entry[];
  show: (r: Entry) => void;
  mine?: boolean;
}) {
  return (
    <div className="fanCards">
      {items.map((r) => (
        <button className="fanCard" key={r.id} onClick={() => show(r)}>
          <span className="lineup">
            <small className="kicker">
              {r.kind} · #{r.position}
            </small>
            {mine ? (
              <small className="status">{r.status}</small>
            ) : (
              <ArrowUpRight size={18} />
            )}
          </span>
          {!mine && r.media === "webp" && (
            <img loading="lazy" src={"/api?mode=media&id=" + r.id} alt="" />
          )}
          {r.kind === "Video" && (
            <span className="playMark">
              <Play size={18} /> 00:07
            </span>
          )}
          {(r.body || r.memory) && (
            <span className="excerpt line-clamp-4">{r.body || r.memory}</span>
          )}
          <span className="cardName">
            <span className="hand">{r.name}</span>
            <small>
              {country(r.country)} · {r.created.slice(0, 10)}
            </small>
          </span>
        </button>
      ))}
    </div>
  );
}
export function CountrySelect({
  region,
  select,
  totals,
}: {
  region: string;
  select: (c: string) => void;
  totals?: Record<string, number>;
}) {
  return (
    <select
      aria-label="Choose country"
      value={region}
      onChange={(e) => select(e.target.value)}
    >
      <option value="">All countries</option>
      {countries.map((c) => (
        <option key={c} value={c}>
          {country(c)}
          {totals ? " · " + (totals[c] || 0) : ""}
        </option>
      ))}
    </select>
  );
}
export function Read({
  row,
  back,
  remove,
}: {
  row: Entry;
  back?: () => void;
  remove?: () => Promise<void>;
}) {
  const [msg, note] = useState("");
  async function share() {
    const url = location.origin + publicPath(row);
    try {
      if (navigator.share)
        await navigator.share({ title: "Dear Cristiano", url });
      else {
        await navigator.clipboard.writeText(url);
        note("Link copied.");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") note(url);
    }
  }
  return (
    <section className="reader">
      {back ? (
        <button className="textLink" onClick={back}>
          <ArrowLeft size={16} /> Back to collection
        </button>
      ) : (
        <Link
          href={row.kind === "Letter" ? "/letters" : "/fan-earth"}
          className="textLink"
        >
          <ArrowLeft size={16} />{" "}
          {row.kind === "Letter" ? "All letters" : "Fan Earth"}
        </Link>
      )}
      <article className="paper">
        <div className="lineup">
          <small className="kicker">
            {row.kind} · #{row.position} · {row.status}
          </small>
          <small>{row.created.slice(0, 10)}</small>
        </div>
        <Media row={row} owned={!!remove} />
        {row.memory && (
          <p className="memory">
            <small>Favourite memory</small>
            {row.memory}
          </p>
        )}
        {row.body && (
          <>
            <h1 className="hand">Dear Cristiano,</h1>
            <p className="letterText">{row.body}</p>
          </>
        )}
        <p className="hand">{row.name}</p>
        <Link
          className="textLink"
          href={"/fan-earth?country=" + row.country + "#collection"}
        >
          {country(row.country)} <ArrowUpRight size={16} />
        </Link>
      </article>
      <div className="readerActions">
        {row.status === "approved" && (!remove || row.kind !== "Capsule") && (
          <>
            <SaveMemory id={row.id} />
            <button className="chip" onClick={share}>
              <Share2 size={16} /> Share{" "}
              {row.kind === "Letter" ? "letter" : "memory"}
            </button>
          </>
        )}
        {row.kind === "Letter" && row.status === "approved" && (
          <>
            <button
              className="chip"
              onClick={() =>
                download("With love from " + country(row.country), [
                  row.body.slice(0, 135) + (row.body.length > 135 ? "…" : ""),
                  row.name,
                ])
              }
            >
              <Download size={16} /> Social card
            </button>
          </>
        )}
        {remove ? (
          <button
            className="chip"
            onClick={() => remove().catch((e) => note(e.message))}
          >
            <Trash2 size={16} /> Delete
          </button>
        ) : (
          <button
            className="chip"
            onClick={async () => {
              try {
                await api("user&id=" + row.id, fields({ action: "report" }));
                note("Sent for review.");
              } catch (e) {
                note((e as Error).message);
              }
            }}
          >
            <Flag size={16} /> Report
          </button>
        )}
      </div>
      {msg && <p role="status">{msg}</p>}
      <Link className="textLink savedShortcut" href="/fan-passport#saved">
        Saved memories in Fan Passport <ArrowRight size={16} />
      </Link>
      {!remove && (
        <Link className="primary" href="/write">
          Write your own letter <ArrowRight size={17} />
        </Link>
      )}
    </section>
  );
}
export function Passport({
  fan,
  rows,
  reload,
  show,
}: {
  fan?: Profile;
  rows: Entry[];
  reload: () => Promise<void>;
  show: (r: Entry) => void;
}) {
  const [busy, set] = useState(false),
    [msg, note] = useState(""),
    [name, sign] = useState(""),
    [code, choose] = useState("");
  async function run(body: FormData) {
    set(true);
    note("");
    try {
      await api("user", body);
      if (body.get("action") === "erase") clearDevice();
      await reload();
      sign("");
      choose("");
      note(
        fan ? "Passport and contributions deleted." : "Your passport is ready.",
      );
    } catch (e) {
      note((e as Error).message);
    } finally {
      set(false);
    }
  }
  return (
    <>
      <div className="duo">
        <div className="passTicket">
          <div className="lineup">
            <span className="brand">
              <img src="/icon.svg" alt="" width={25} />
              Dear Cristiano
            </span>
            <Globe />
          </div>
          <div>
            <small>Supporter</small>
            <h4>{fan?.name || name || "Your name"}</h4>
            <p>{country(fan?.country || code) || "Your country"}</p>
          </div>
          <div className="lineup">
            <span>
              <small>Supporter ID</small>
              {fan?.id.toUpperCase() || "—"}
            </span>
            <span>
              <small>Joined</small>
              {fan?.created.slice(0, 10) || "—"}
            </span>
          </div>
        </div>
        {!fan ? (
          <form
            method="post"
            onChange={(e) =>
              choose(String(new FormData(e.currentTarget).get("country") || ""))
            }
            onSubmit={(e) => {
              e.preventDefault();
              run(new FormData(e.currentTarget));
            }}
          >
            <input type="hidden" name="action" value="join" />
            <Identity onName={sign} />
            <Consent />
            <button className="primary" disabled={busy}>
              <BookUser size={17} /> Create passport
            </button>
          </form>
        ) : (
          <div className="passActions">
            <div className="eyebrow">
              <i />
              Member since {fan.created.slice(0, 4)}
            </div>
            <h3>
              {rows.length}{" "}
              {rows.length === 1 ? "contribution" : "contributions"}
            </h3>
            <p>
              {rows.filter((r) => r.status === "approved").length} approved ·{" "}
              {rows.filter((r) => r.status === "pending").length} awaiting
              review
            </p>
            <button
              className="primary"
              onClick={() =>
                download("Fan Passport", [
                  fan.name,
                  country(fan.country)!,
                  "Joined " + fan.created.slice(0, 10),
                  "ID " + fan.id,
                ])
              }
            >
              <Download size={17} /> Download fan card
            </button>
          </div>
        )}
      </div>
      {msg && <p role="status">{msg}</p>}
      <Recovery member={!!fan} reload={reload} />
      {fan && (
        <div className="historyList">
          <h3>My contributions</h3>
          {rows.length ? (
            <Cards items={rows} mine show={show} />
          ) : (
            <Link href="/write" className="textLink">
              Write your first letter <ArrowRight size={16} />
            </Link>
          )}
          <div className="lineup">
            <small>
              Keep your browser data to retain access to this passport.
            </small>
            <button
              disabled={busy}
              className="textLink"
              onClick={() => {
                if (
                  confirm(
                    "Permanently delete your passport, all contributions and local drafts and bookmarks?",
                  )
                )
                  run(fields({ action: "erase" }));
              }}
            >
              Delete passport & contributions
            </button>
          </div>
        </div>
      )}
      <Link className="textLink" href="/#tickets">
        Make a souvenir match ticket <ArrowUpRight size={16} />
      </Link>
      <Keepsakes />
    </>
  );
}
