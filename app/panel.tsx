"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowDown,
  ArrowUpRight,
  BookUser,
  Camera,
  Check,
  ChevronDown,
  Feather,
  Globe2,
  Lock,
  Search,
  Shirt,
  Video,
} from "lucide-react";
import dynamic from "next/dynamic";
import { End, SiteBar, Photo, NextPage, Totals, useStats } from "./site";
import { destination } from "./destinations";
import { Entry, Profile, Kind, country, countries } from "./data";
import { api, fields } from "./client";
import { events } from "./legacy/events";
import { Compose, Sent, Prompt } from "./compose";
import { Cards, CountrySelect, Read, Passport } from "./contributions";
import { Gallery } from "./gallery";
import { Timeline } from "./cards";
import { Moderation } from "./moderation";
const Globe = dynamic(() => import("./globe"), {
  ssr: false,
  loading: () => <p>Loading globe…</p>,
});
const types: Record<string, Kind> = {
  Letters: "Letter",
  Write: "Letter",
  "The Infinite Seven": "Photo",
  "Seven Seconds": "Video",
  "The Global Jersey": "Signature",
  "The Final Letter": "Capsule",
};
const icons = {
  Letter: Feather,
  Photo: Camera,
  Video: Video,
  Signature: Shirt,
  Capsule: Lock,
};
const memories = ["2008-05-21", "2016-07-10", "2018-04-03"].map((date) =>
  events.find((e) => e[0] === date)!,
);
function Memories() {
  return (
    <section className="inspire">
      <div className="eyebrow">
        <i />
        Start with a memory
      </div>
      <h3>Where were you?</h3>
      <div className="memoryRow">
        {memories.map(([d, title, , i]) => (
          <Link key={d} href={"/write#write-" + d}>
            <span
              className="memoryArt"
              style={{
                backgroundPosition:
                  (i % 2 ? "100%" : "0%") + " " + (i >= 2 ? "100%" : "0%"),
              }}
            />
            <span>
              <small className="kicker">{d.slice(0, 4)}</small>
              {title}
            </span>
            <ArrowUpRight size={18} />
          </Link>
        ))}
      </div>
    </section>
  );
}
function Capsule() {
  return (
    <div className="steps">
      {[
        [
          "Write",
          "Tell him what stayed with you long after the final whistle.",
        ],
        [
          "Seal",
          "Moderators review your message. Find your own copy in Fan Passport.",
        ],
        [
          "Open",
          "After an official retirement announcement, the team can open the capsule and publish approved messages.",
        ],
      ].map(([title, copy], i) => (
        <div key={title}>
          <small className="kicker">0{i + 1}</small>
          <h4>{title}</h4>
          <p>{copy}</p>
        </div>
      ))}
    </div>
  );
}
function SevenTips() {
  return (
    <div className="tips">
      <div>
        <div className="eyebrow">
          <i />
          Before you record
        </div>
        <h3>Recording your message</h3>
        <p>
          Find a quiet place, face the light and record a short message in your
          own language. Save it as a seven-second H.264 MP4 under 4 MB.
        </p>
      </div>
      <Prompt short />
    </div>
  );
}
function Privacy() {
  return (
    <section className="privacy">
      <div className="eyebrow">
        <i />
        Dear Cristiano
      </div>
      <h1>
        Privacy & credits<span>.</span>
      </h1>
      {[
        [
          "Your contribution",
          "We store your browser identity, display name, chosen country, submissions and moderation status. Approved contributions are public. Choose a nickname and leave private details out of your messages. Only submit media you have permission to share.",
        ],
        [
          "Your location",
          "Only the country you select appears on Fan Earth. We don’t need your device location. Your birth date stays on your device. We re-encode photos and videos and discard original file metadata. Check the picture and audio for identifying information before sharing.",
        ],
        [
          "Your control",
          "You can delete any contribution or erase your entire passport on the browser you used to join. In cookie mode you can save a private recovery code from Fan Passport. It grants full access for one year. Deleting the passport invalidates the code. Without it, clearing site data or switching devices can remove your access. Signed media links expire after two minutes. We cannot recall downloaded copies.",
        ],
        [
          "Drafts and saved memories",
          "Saving a draft keeps its text on this browser, including any details you type. Anyone using the same browser can reopen it. Bookmarks store links to public contributions. Discard drafts in the editor and remove bookmarks in Fan Passport. Erasing your passport also clears these items here.",
        ],
        [
          "Community review",
          "Moderators check submissions before publication. The Final Letter stays private to you and the review team until a manual release. Report concerns from the contribution page. Request limits use short-lived hashed identifiers.",
        ],
        [
          "Independent tribute",
          "Dear Cristiano is an independent, fan-made project with no endorsement by Cristiano Ronaldo, his clubs or the national team. The covers, chapter illustrations, shirt and sample portraits are AI-generated. Crowd previews use repeated illustrative portraits and fictitious names. They never count toward live totals. The homepage audio comes from a supplied video. The artwork is separate from the real fan collections.",
        ],
        [
          "Sources",
          "The map uses Natural Earth via World Atlas and Gavin Rehkemper’s country centroids. Visit The Legacy for career references. Typography includes Instrument Serif, Newsreader, Manrope, Oooh Baby, Caveat and Anton.",
        ],
      ].map(([title, copy]) => (
        <div key={title}>
          <h3>{title}</h3>
          <p>{copy}</p>
        </div>
      ))}
      <div id="postcards">
        <h3>Postcard films</h3>
        <p>
          Paris, One Minute Before Midnight (paris_new_year.py), The Eye
          (flower_eye.py), The Infinite Lily (infinite_lily.py) and The Heart
          (flower_heart.py) were rendered from four Python scripts. We adapted
          the fireworks for Portugal’s Euro 2016 win. The original files give no
          author name. The artwork is licensed under{" "}
          <a
            className="textLink"
            href="https://creativecommons.org/licenses/by-nc/4.0/"
          >
            CC BY-NC 4.0
          </a>
          . Credit the source when sharing and use it only for noncommercial
          purposes. Postcard notes and exports are processed on your device.
        </p>
      </div>
      <Link className="primary" href="/fan-passport">
        Manage my data <ArrowRight size={17} />
      </Link>
    </section>
  );
}
export default function Panel({
  view,
  letter = "",
  memoryRoute = false,
}: {
  view: string;
  letter?: string;
  memoryRoute?: boolean;
}) {
  const item = destination(view),
    kind = types[view],
    passport = view === "Fan Passport",
    earth = view === "Fan Earth",
    statsPage = view === "Statistics",
    era = view === "My Ronaldo Era",
    readOnly = view === "Read",
    write = view === "Write";
  const [useMap, showMap] = useState(false);
  useEffect(() => {
    if (!earth) return;
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    showMap(
      !connection?.saveData &&
        !["slow-2g", "2g"].includes(connection?.effectiveType || ""),
    );
  }, [earth]);
  const gallery = kind === "Photo" || kind === "Signature";
  const direct = gallery || passport || earth || statsPage || era;
  const stats = useStats(statsPage || earth || gallery);
  const [fan, setFan] = useState<Profile>(),
    [mine, setMine] = useState<Entry[]>([]),
    [rows, setRows] = useState<Entry[]>([]),
    [detail, read] = useState<Entry>(),
    [composing, create] = useState(write),
    [sent, finish] = useState(false),
    [region, setRegion] = useState(""),
    [filter, filterBy] = useState(""),
    [totals, setTotals] = useState<Record<string, number>>({}),
    [release, announce] = useState(""),
    [term, search] = useState(""),
    [busy, wait] = useState(true),
    [loaded, ready] = useState(false),
    [error, fail] = useState(""),
    [more, next] = useState(false),
    [attempt, retry] = useState(0);
  const returning = useRef(0);
  const previousFocus = useRef<HTMLElement | null>(null);
  const publicCount = region ? totals[region] || 0 : stats?.total;
  const countryCount = Object.keys(totals).length;
  const showCollection =
    !["Admin", "Privacy", "Read", "Write"].includes(view) && !sent;
  const sequence = useRef(0);
  const mineSignature = mine.find((r) => r.kind === "Signature");
  const Icon = kind
    ? icons[kind]
    : passport
      ? BookUser
      : earth
        ? Globe2
        : ArrowDown;
  function top() {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function show(entry: Entry) {
    returning.current = window.scrollY;
    previousFocus.current = document.activeElement as HTMLElement | null;
    read(entry);
    top();
  }
  function back() {
    read(undefined);
    create(false);
    requestAnimationFrame(() => {
      previousFocus.current?.focus({ preventScroll: true });
      window.scrollTo({ top: returning.current, behavior: "instant" });
    });
  }
  async function profile() {
    const data = await api("me");
    setFan(data.fan);
    setMine(data.rows);
  }
  async function load(before = 0) {
    const n = ++sequence.current;
    wait(true);
    fail("");
    try {
      const jobs: Promise<unknown>[] = [];
      if (!before) {
        if (passport || kind) jobs.push(profile());
        if (earth || statsPage)
          jobs.push(
            api("earth").then((data) => {
              if (n === sequence.current)
                setTotals(
                  Object.fromEntries(
                    data.map((r: { country: string; count: number }) => [
                      r.country,
                      Number(r.count),
                    ]),
                  ),
                );
            }),
          );
        if (kind === "Capsule")
          jobs.push(
            api("release").then((r) => announce(r?.announcement || "")),
          );
      }
      if ((kind && !write) || earth || readOnly)
        jobs.push(
          api(
            "wall&kind=" +
              (readOnly && !memoryRoute ? "Letter" : kind || filter) +
              "&country=" +
              region +
              (before ? "&before=" + before : "") +
              (readOnly ? "&id=" + encodeURIComponent(letter) : ""),
          ).then((data: Entry[]) => {
            if (n !== sequence.current) return;
            if (readOnly)
              read(
                memoryRoute || data[0]?.kind === "Letter" ? data[0] : undefined,
              );
            next(data.length === 100);
            setRows((prev) => (before ? [...prev, ...data] : data));
          }),
        );
      await Promise.all(jobs);
      if (n === sequence.current) ready(true);
    } catch (e) {
      if (n === sequence.current) fail((e as Error).message);
    } finally {
      if (n === sequence.current) wait(false);
    }
  }
  useEffect(() => {
    load();
    return () => {
      sequence.current++;
    };
  }, [view, region, letter, attempt, filter, memoryRoute]);
  useEffect(() => {
    if (
      view === "The Final Letter" &&
      location.hash === "#resume" &&
      loaded &&
      !release
    )
      create(true);
    if (passport && loaded && location.hash === "#saved")
      document.getElementById("saved")?.scrollIntoView();
  }, [loaded, view, passport, release]);
  useEffect(() => {
    if (!earth) return;
    function sync() {
      const code = new URLSearchParams(location.search).get("country") || "";
      setRegion(countries.includes(code) ? code : "");
    }
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [earth]);
  useEffect(() => {
    if (!statsPage) return;
    const refresh = () => {
      if (!document.hidden) retry((a) => a + 1);
    };
    const timer = setInterval(refresh, 20000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [statsPage]);
  function select(code: string) {
    if (earth) {
      const url = new URL(location.href);
      if (code) url.searchParams.set("country", code);
      else url.searchParams.delete("country");
      url.hash = "collection";
      history.replaceState(null, "", url);
    }
    setRegion(code);
    search("");
    if (code !== region) {
      setRows([]);
      next(false);
    }
  }
  function begin() {
    returning.current = window.scrollY;
    previousFocus.current = document.activeElement as HTMLElement | null;
    create(true);
    top();
  }
  const publicRows = rows.filter((r) =>
    [r.name, r.body, r.memory, country(r.country)]
      .join(" ")
      .toLowerCase()
      .includes(term.toLowerCase().trim()),
  );
  const isWall = earth || view === "Letters" || kind === "Video" || !!release;
  const primary =
    view === "Letters" ? (
      <Link href="/write" className="primary">
        <Feather size={17} />
        Write Your Letter
      </Link>
    ) : kind === "Signature" && mineSignature ? (
      <Link href="/fan-passport" className="primary">
        <Check size={17} />
        My signature · #{mineSignature.position}
      </Link>
    ) : kind && !release ? (
      <button className="primary" onClick={begin} disabled={!loaded}>
        <Icon size={18} />
        {item.action}
      </button>
    ) : (
      <a className="primary" href="#collection">
        <Icon size={17} />
        {release ? "Read messages" : item.action}
      </a>
    );
  const retryNote = error && (
    <p role="alert">
      {error}{" "}
      <button className="textLink" onClick={() => retry((a) => a + 1)}>
        Try again
      </button>
    </p>
  );
  return (
    <main className={"experience page-" + item.slug} id="start">
      <SiteBar active={view} />
      <div className="pageProgress" aria-hidden />
      {view === "Admin" ? (
        <Moderation />
      ) : view === "Privacy" ? (
        <Privacy />
      ) : sent ? (
        <Sent kind={kind} />
      ) : detail ? (
        <Read
          key={detail.id}
          row={detail}
          back={readOnly ? undefined : back}
          remove={
            passport
              ? async () => {
                  if (confirm("Permanently delete this contribution?")) {
                    await api(
                      "user&id=" + detail.id,
                      fields({ action: "delete" }),
                    );
                    await profile();
                    back();
                  }
                }
              : undefined
          }
        />
      ) : readOnly ? (
        <div className="pending">
          {retryNote ||
            (busy
              ? "Opening this memory…"
              : "This memory is unavailable or awaiting review.")}
          <Link
            href={memoryRoute ? "/fan-earth" : "/letters"}
            className="textLink"
          >
            {memoryRoute ? "Explore Fan Earth" : "Explore letters"}{" "}
            <ArrowRight size={17} />
          </Link>
        </div>
      ) : composing ? (
        loaded ? (
          <Compose
            view={view}
            kind={kind}
            fan={fan}
            close={write ? undefined : back}
            done={() => {
              finish(true);
              top();
            }}
          />
        ) : (
          <div className="pending">{retryNote || "Preparing your page…"}</div>
        )
      ) : null}
      {showCollection && (
        <div hidden={!!detail || composing}>
          <section className={direct ? "toolIntro" : "featureCover"}>
            {!direct && (
              <div className="bleed">
                <Photo art={item.art} />
              </div>
            )}
            <div className="coverText">
              <h1>{item.name}</h1>
              <p>
                {release
                  ? "The time capsule has opened. Read what supporters saved for this day."
                  : direct
                    ? item.note
                    : item.lead}
              </p>
            </div>
            {!passport && !statsPage && (
              <div className="coverActions">
                {kind && primary}
                {earth && (
                  <Link href="/statistics">
                    Live statistics <ArrowUpRight size={17} />
                  </Link>
                )}
                {era && (
                  <Link href="/legacy">
                    The Legacy <ArrowUpRight size={17} />
                  </Link>
                )}
                {!direct && !release && (
                  <a href="#collection">
                    {kind === "Letter"
                      ? "Read letters"
                      : kind === "Video"
                        ? "Watch messages"
                        : "How it works"}
                    <ArrowDown size={16} />
                  </a>
                )}
              </div>
            )}
          </section>
          <section id="collection" className="collection">
            {direct ? (
              <h2 className="sr-only">{item.heading}</h2>
            ) : (
              <div className="contentIntro">
                <h2>{release ? "Letters for the last day" : item.heading}</h2>
                {release ? (
                  <a className="textLink" href={release}>
                    Official announcement ↗
                  </a>
                ) : (
                  <p>{item.note}</p>
                )}
              </div>
            )}
            {retryNote}
            {busy && !loaded && (
              <small className="awaitCollection" role="status">
                Loading…
              </small>
            )}
            {loaded && (
              <>
                {passport && (
                  <Passport
                    fan={fan}
                    rows={mine}
                    reload={profile}
                    show={show}
                  />
                )}
                {era && <Timeline />}
                {kind === "Capsule" && !release && <Capsule />}
                {(kind === "Photo" || kind === "Signature") && (
                  <Gallery
                    rows={rows}
                    read={show}
                    total={
                      kind === "Signature" ? stats?.signatures : stats?.photos
                    }
                    jersey={kind === "Signature"}
                  />
                )}
                {statsPage && (
                  <>
                    <Totals stats={stats} />
                    <small className="liveNote">
                      <span />
                      Updated every 20 seconds
                    </small>
                    <div className="countryList">
                      <h3>Participating countries</h3>
                      {Object.keys(totals).length ? (
                        Object.entries(totals).map(([code, total]) => (
                          <Link
                            key={code}
                            href={"/fan-earth?country=" + code + "#collection"}
                          >
                            <span>
                              {country(code)} <ArrowUpRight size={14} />
                            </span>
                            <meter
                              min={0}
                              max={stats?.total || Math.max(total, 1)}
                              value={total}
                            />
                            <b>{total}</b>
                          </Link>
                        ))
                      ) : (
                        <p>
                          Countries appear here as contributions are approved.
                        </p>
                      )}
                    </div>
                    <Link className="textLink" href="/fan-earth">
                      Explore Fan Earth <ArrowRight size={16} />
                    </Link>
                  </>
                )}
                {earth && (
                  <div className="mapStage">
                    {useMap ? (
                      <Globe
                        marks={Object.keys(totals)}
                        choose={select}
                        region={region}
                      />
                    ) : (
                      <div className="earthLite">
                        <h3>Fans by country</h3>
                        {Object.entries(totals)
                          .slice(0, 7)
                          .map(([code, total]) => (
                            <button
                              key={code}
                              aria-pressed={region === code}
                              onClick={() => select(code)}
                            >
                              {country(code)}
                              <b>{total.toLocaleString()}</b>
                            </button>
                          ))}
                        {!Object.keys(totals).length && (
                          <p>Countries appear as memories are approved.</p>
                        )}
                      </div>
                    )}
                    <div className="mapCopy">
                      <div className="eyebrow">Viewing</div>
                      <h3>{country(region) || "The world"}</h3>
                      <p>
                        {publicCount?.toLocaleString() ?? "—"} public{" "}
                        {publicCount === 1 ? "contribution" : "contributions"}
                        {!region &&
                          " across " +
                            countryCount +
                            (countryCount === 1 ? " country" : " countries")}
                      </p>
                      <CountrySelect
                        region={region}
                        select={select}
                        totals={totals}
                      />
                      <small>Locations use the country each fan selects.</small>
                      <button className="chip" onClick={() => showMap(!useMap)}>
                        {useMap ? "Use lightweight view" : "Load 3D globe"}
                      </button>
                      <Link className="textLink" href="/write">
                        Add your story <ArrowUpRight size={16} />
                      </Link>
                    </div>
                  </div>
                )}
                {isWall && (
                  <>
                    {earth && (
                      <div
                        className="kindFilters"
                        aria-label="Filter by contribution type"
                        role="group"
                      >
                        {[
                          ["", "All memories"],
                          ["Letter", "Letters"],
                          ["Photo", "Photos"],
                          ["Video", "Videos"],
                          ["Signature", "Signatures"],
                        ].map(([code, label]) => (
                          <button
                            key={code}
                            className="chip"
                            aria-pressed={filter === code}
                            onClick={() => {
                              if (filter !== code) {
                                setRows([]);
                                next(false);
                                filterBy(code);
                              }
                            }}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="wallTools">
                      <label>
                        <Search size={17} />
                        <input
                          value={term}
                          aria-label="Search contributions"
                          placeholder="Search these memories"
                          type="search"
                          onChange={(e) => search(e.target.value)}
                        />
                      </label>
                      {!earth && (
                        <CountrySelect region={region} select={select} />
                      )}
                    </div>
                    {publicRows.length ? (
                      <Cards items={publicRows} show={show} />
                    ) : (
                      !busy &&
                      !error && (
                        <div className="emptyState">
                          <h4>
                            {term || region || filter
                              ? "No matching memories"
                              : kind === "Video"
                                ? "No public videos yet."
                                : earth
                                  ? "No public memories yet."
                                  : "No public letters yet."}
                          </h4>
                          <p>
                            {term || region || filter
                              ? "Try another name, country or type of memory."
                              : "New contributions appear here after moderation."}
                          </p>
                          {term || region || filter ? (
                            <button
                              className="textLink"
                              onClick={() => {
                                select("");
                                filterBy("");
                                search("");
                              }}
                            >
                              Clear filters
                            </button>
                          ) : (
                            !release && !earth && primary
                          )}
                        </div>
                      )
                    )}
                  </>
                )}
                {more && !gallery && (
                  <button
                    className="secondary moreRows"
                    disabled={busy}
                    onClick={() => load(rows.at(-1)?.position)}
                  >
                    Load more <ChevronDown size={16} />
                  </button>
                )}
              </>
            )}
            {view === "Letters" && <Memories />}
            {kind === "Video" && <SevenTips />}
          </section>
          <NextPage item={item} />
        </div>
      )}
      <End />
    </main>
  );
}
