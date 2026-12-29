"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Feather,
  Plus,
  Search,
  Trophy,
} from "lucide-react";
import { matches as tickets } from "../matches";
import { scenes } from "../postcards/scenes";
import { chapters, honours } from "./chapters";
import { events } from "./events";
import sources from "./sources.json";
import { age } from "../data";
import { downloadEra } from "../story";
import { SiteBar, NextPage, End } from "../site";
import { journey } from "../destinations";
const two = (n: number) => String(n).padStart(2, "0");
const format = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
function dateText(day: string) {
  return format.format(new Date(day));
}
function Art({ i }: { i: number }) {
  return (
    <span
      aria-hidden
      className="frame"
      style={{
        backgroundImage: "url(/legacy/" + (i < 4 ? "early" : "late") + ".webp)",
        backgroundPosition:
          (i % 2 ? "100%" : "0%") + " " + (i % 4 > 1 ? "100%" : "0%"),
      }}
    />
  );
}
function write(date: string) {
  return (
    <Link href={"/write#write-" + date} className="ink">
      <Feather size={16} /> Write about this moment
    </Link>
  );
}
function norm(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}
export default function Legacy() {
  const [current, pick] = useState(0),
    [team, filter] = useState(""),
    [term, search] = useState(""),
    [limit, expand] = useState(10),
    [birth, setBirth] = useState(""),
    [personal, show] = useState(false),
    [reverse, flip] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const selected = chapters[current],
    highlight = events.find((e) => e[0] === selected.date)!;
  const scene = scenes.find((s) => s.date === highlight[0]);
  const matches = events.filter(
    ([d, t, s, i]) =>
      (!team || team === String(i)) &&
      norm(
        [d, dateText(d), t, s, chapters[i].club, chapters[i].name].join(" "),
      ).includes(norm(term)),
  );
  if (reverse) matches.reverse();
  function reveal(id: string) {
    const el = document.getElementById(id);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "start" });
  }
  function story(i: number) {
    pick(i);
    reveal("story");
  }
  function focusArchive() {
    filter(String(current));
    search("");
    expand(10);
    flip(false);
    reveal("timeline");
  }
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>(".readingProgress")!;
    const update = () => {
      bar.style.transform =
        "scaleX(" +
        window.scrollY /
          Math.max(1, document.documentElement.scrollHeight - innerHeight) +
        ")";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <main className="legacy" id="top">
      <div aria-hidden className="readingProgress" />
      <SiteBar active="The Legacy" />
      <section className="prologue">
        <div className="cup">
          <Image
            fill
            priority
            unoptimized
            src="/legacy/cup.webp"
            alt="Illustration of Cristiano Ronaldo kissing the European Championship trophy"
          />
        </div>
        <div className="opening">
          <div className="eyebrow">
            <i />
            Cristiano Ronaldo
          </div>
          <h1>
            The <em>Legacy</em>
          </h1>
          <p>
            From a boy playing in Funchal to the captain who lifted Portugal’s
            first European trophy.
          </p>
          <div className="begin">
            <button className="primary" onClick={() => story(0)}>
              Begin the journey <ArrowDown size={18} />
            </button>
            <a href="#timeline">
              Explore timeline <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
        <div className="caption">
          Saint-Denis, France &nbsp; / &nbsp; 10 July 2016
        </div>
      </section>
      <section id="chapters" className="reel">
        <div className="reelHead">
          <div className="eyebrow">Seven chapters</div>
          <span />
          <div className="mobileArrows">
            {[-1, 1].map((dir) => (
              <button
                key={dir}
                aria-label={
                  dir === 1 ? "Scroll chapters forward" : "Scroll chapters back"
                }
                onClick={() =>
                  row.current?.scrollBy({
                    left: dir * row.current.clientWidth * 0.8,
                  })
                }
              >
                {dir === 1 ? (
                  <ChevronRight size={19} />
                ) : (
                  <ChevronLeft size={19} />
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="strip" ref={row}>
          {chapters.map((ch, i) => (
            <button
              className="film"
              key={i}
              onClick={() => story(i)}
              aria-label={"Chapter " + (i + 1) + ", " + ch.club}
            >
              <Art i={i} />
              <span className="filmNo">{two(i + 1)}</span>
              <span className="filmLabel">
                {ch.name}
                <small>{ch.years}</small>
              </span>
            </button>
          ))}
        </div>
      </section>
      <section id="story" tabIndex={-1} className="legacyBlock">
        <div className="storyTools">
          <a href="#chapters" className="eyebrow">
            <ArrowUp size={14} />
            Chapter {two(current + 1)} / 07
          </a>
          <div className="storyDots">
            {chapters.map((ch, i) => (
              <button
                key={ch.name}
                aria-label={"Read " + ch.club}
                aria-pressed={current === i}
                onClick={() => story(i)}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button
              className="circle"
              disabled={!current}
              aria-label="Previous chapter"
              onClick={() => story(current - 1)}
            >
              <ArrowLeft size={19} />
            </button>
            <button
              className="circle"
              aria-label={current === 6 ? "Go to timeline" : "Next chapter"}
              onClick={() =>
                current === 6 ? reveal("timeline") : story(current + 1)
              }
            >
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
        <div key={current} className="spread">
          <div className="plate">
            <div className="portrait">
              <Art i={current} />
            </div>
            <div className="chapterFigures">
              {selected.stats.map(([n, l]) => (
                <div key={l}>
                  <b>{n}</b>
                  <small>{l}</small>
                </div>
              ))}
            </div>
          </div>
          <div className="chapterBody">
            <div className="eyebrow" aria-live="polite">
              {selected.club} &nbsp; / &nbsp; {selected.years}
            </div>
            <h2>{selected.title}</h2>
            {selected.story.map((s) => (
              <p key={s}>{s}</p>
            ))}
            <button className="ink" onClick={focusArchive}>
              See all {matchesFor(current)} moments <ArrowDown size={16} />
            </button>
          </div>
        </div>
        <div className="remember">
          <div>
            <small className="eyebrow">
              Do you remember? &nbsp; / &nbsp; {dateText(highlight[0])}
            </small>
            <h3>{highlight[1]}</h3>
            <p>{highlight[2]}</p>
            {write(highlight[0])}
            {tickets.some(([date]) => date === highlight[0]) && (
              <Link
                className="ink postcardLink"
                href={"/#match-" + highlight[0]}
              >
                Keep the match ticket <ArrowUpRight size={16} />
              </Link>
            )}
            {scene && (
              <Link
                className="ink postcardLink"
                href={"/postcards#" + scene.id}
              >
                Make a postcard <ArrowUpRight size={16} />
              </Link>
            )}
          </div>
          <button
            className="secondary"
            onClick={() =>
              current === 6 ? reveal("timeline") : story(current + 1)
            }
          >
            {current === 6
              ? "Full timeline"
              : "Next · " + chapters[current + 1].name}
            <ArrowRight size={18} />
          </button>
        </div>
      </section>
      <section id="timeline" tabIndex={-1} className="legacyBlock">
        <div className="eyebrow">
          <i />
          The career timeline &nbsp; / &nbsp; 1985 – 2026
        </div>
        <div className="sectionTop">
          <h2>
            {events.length} moments<span>.</span>
          </h2>
          <button
            className="secondary"
            aria-expanded={personal}
            onClick={() => show(!personal)}
          >
            <CalendarDays size={18} />
            My age at each moment
            <ChevronDown size={16} />
          </button>
        </div>
        {personal && (
          <div className="birthbox">
            <label>
              Your date of birth
              <input
                type="date"
                min="1900-01-01"
                max={new Date().toISOString().slice(0, 10)}
                value={birth}
                onChange={(e) => setBirth(e.target.value)}
              />
            </label>
            <p>
              Your birthday stays on this device.{" "}
              {birth && birth >= "1900-01-01" && birth <= events.at(-1)![0] && (
                <button className="ink" onClick={() => downloadEra(birth)}>
                  Download your story card ↓
                </button>
              )}
            </p>
            <button
              className="ink"
              onClick={() => {
                setBirth("");
                show(false);
              }}
            >
              Clear
            </button>
          </div>
        )}
        <div className="filters">
          <label>
            <Search size={18} />
            <input
              type="search"
              value={term}
              aria-label="Search timeline"
              placeholder="Search a year, team or moment"
              onChange={(e) => {
                search(e.target.value);
                expand(10);
              }}
            />
          </label>
          <select
            aria-label="Filter chapters"
            value={team}
            onChange={(e) => {
              filter(e.target.value);
              expand(10);
            }}
          >
            <option value="">All chapters</option>
            {chapters.map((c, i) => (
              <option key={i} value={i}>
                {c.club}
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              flip(!reverse);
              expand(10);
            }}
          >
            {reverse ? <ArrowUp size={15} /> : <ArrowDown size={15} />}
            {reverse ? "Newest first" : "Oldest first"}
          </button>
        </div>
        <div className="results">
          <small role="status">
            {matches.length} {matches.length === 1 ? "moment" : "moments"}
          </small>
          {(term || team) && (
            <button
              className="ink"
              onClick={() => {
                search("");
                filter("");
                expand(10);
              }}
            >
              Clear filters ×
            </button>
          )}
        </div>
        <div className="dates">
          {!matches.length && (
            <p>No moments found. Try a different year, club or opponent.</p>
          )}
          {matches.slice(0, limit).map(([d, t, b, i]) => (
            <details key={d} name="moments">
              <summary>
                <time dateTime={d}>{dateText(d)}</time>
                <strong>{t}</strong>
                <small>{chapters[i].club}</small>
                {birth && personal && (
                  <span className="yourAge">
                    {d < birth
                      ? "Before you were born"
                      : "Age " + age(birth, d)}
                  </span>
                )}
                <Plus size={20} />
              </summary>
              <div className="match">
                <p>{b}</p>
                {write(d)}
              </div>
            </details>
          ))}
        </div>
        {matches.length > limit && (
          <button
            className="secondary loadDates"
            onClick={() => expand(limit + 15)}
          >
            Show {Math.min(15, matches.length - limit)} more moments
            <ChevronDown size={17} />
          </button>
        )}
      </section>
      <section id="honours" className="legacyBlock">
        <div className="eyebrow">
          <i />
          The trophy cabinet
        </div>
        <h2>
          Honours & records<span>.</span>
        </h2>
        <div className="spread awards">
          <div className="plate">
            <div className="portrait">
              <Art i={7} />
            </div>
            <p>
              “While you were creating history, you were creating our
              childhood.”
            </p>
          </div>
          <div>
            {honours.map(([title, years, description]) => (
              <div className="award" key={title}>
                <Trophy size={20} />
                <div>
                  <h3>{title}</h3>
                  <small>{years}</small>
                  <p>{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="endnote">
        <div className="eyebrow justify-center">With love, the world</div>
        <h2>Which moment was yours?</h2>
        <Link className="primary" href="/write#write">
          <Feather size={18} />
          Write Your Letter
        </Link>
      </div>
      <div className="credits">
        <details>
          <summary>
            Sources & illustration credits <Plus size={18} />
          </summary>
          <p>
            Selected milestones through December 2026. The opening scene and
            chapter portraits are AI-generated illustrations. Career figures
            refer to the periods shown. The Madrid goal tally follows the club’s
            own attribution.
          </p>
          <div>
            {sources.map(([label, url]) => (
              <a key={url} target="_blank" rel="noopener noreferrer" href={url}>
                {label}
                <ArrowUpRight size={14} />
              </a>
            ))}
          </div>
        </details>
        <div className="signoff">
          Cristiano Ronaldo · Career archive
          <a href="#top">
            Back to top <ArrowUp size={16} />
          </a>
        </div>
      </div>
      <NextPage item={journey[2]} />
      <End />
    </main>
  );
}
function matchesFor(index: number) {
  return events.filter((e) => e[3] === index).length;
}
