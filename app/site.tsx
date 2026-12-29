"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Menu, X, Feather } from "lucide-react";
import { SoundButton } from "./sound";
import { journey, Destination } from "./destinations";
import { FanSpotlight } from "./keepsakes";
import type { Stats } from "./data";
export function useStats(enabled = true) {
  const [stats, set] = useState<Stats>();
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    let running = false;
    async function load() {
      if (document.hidden || running) return;
      running = true;
      try {
        const r = await fetch("/api?mode=stats", {
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(10000),
          ]),
        });
        if (r.ok) set(await r.json());
        else set(undefined);
      } catch {
        if (!controller.signal.aborted) set(undefined);
      } finally {
        running = false;
      }
    }
    load();
    document.addEventListener("visibilitychange", load);
    const timer = setInterval(load, 20000);
    return () => {
      controller.abort();
      document.removeEventListener("visibilitychange", load);
      clearInterval(timer);
    };
  }, [enabled]);
  return stats;
}
export function Photo({ art }: { art: number }) {
  if (art === 0)
    return (
      <span aria-hidden className="sceneArt art0">
        <span className="noteSheet">
          Dear Cristiano,
          <br />
          You gave us a lifetime of memories.
          <br />
          Now it’s our turn to give you something back.
          <br />
          <br />
          With love,
          <br />
          The World.
        </span>
        <span className="notePicture" />
      </span>
    );
  return (
    <span
      aria-hidden
      className={"sceneArt art" + art}
      style={{
        backgroundImage:
          "url(" +
          (art === 8
            ? "/legacy/cup.webp"
            : art === 9
              ? "/hero.webp"
              : "/tribute/" + (art < 4 ? "world" : "fans") + ".webp") +
          ")",
        backgroundPosition:
          art >= 8
            ? "center"
            : (art % 2 ? "100%" : "0%") + " " + (art % 4 >= 2 ? "100%" : "0%"),
      }}
    />
  );
}
export function Brand() {
  return (
    <Link className="brand" href="/">
      <img src="/icon.svg" width={34} height={40} alt="" />
      Dear Cristiano
    </Link>
  );
}
export function SiteBar({ active }: { active: string }) {
  const menu = useRef<HTMLDialogElement>(null);
  const jumps =
    active === "The Legacy" &&
    ["Chapters", "Timeline", "Honours"].map((name) => (
      <a
        key={name}
        href={"#" + name.toLowerCase()}
        onClick={() => menu.current?.close()}
      >
        {name}
      </a>
    ));
  return (
    <div className="siteBar">
      <a className="skip" href="#mainContent">
        Skip navigation
      </a>
      <Brand />
      <div className="shortcuts">
        {jumps ||
          [0, 1, 2, 8].map((i) => (
            <Link
              key={i}
              href={"/" + journey[i].slug}
              aria-current={active === journey[i].name ? "page" : undefined}
            >
              {journey[i].name}
            </Link>
          ))}
      </div>
      <div className="siteTools">
        <SoundButton />
        <button
          className="round"
          aria-label="All experiences"
          onClick={() => menu.current?.showModal()}
        >
          <Menu size={19} />
        </button>
      </div>
      <dialog
        ref={menu}
        className="directory"
        aria-label="All experiences"
        onClick={(e) => {
          if (e.target === menu.current) menu.current.close();
        }}
      >
        <div>
          <div className="lineup">
            <Brand />
            <button
              className="round"
              aria-label="Close menu"
              onClick={() => menu.current?.close()}
            >
              <X size={20} />
            </button>
          </div>
          {jumps && <div className="chapterLinks">{jumps}</div>}
          <div className="directoryLinks">
            {journey.map((d, i) => (
              <Link
                key={d.slug}
                href={"/" + d.slug}
                onClick={() => menu.current?.close()}
                aria-current={d.name === active ? "page" : undefined}
              >
                <span>{number(i)}</span>
                {d.name}
                <ArrowUpRight size={18} />
              </Link>
            ))}
            <Link
              href="/postcards"
              aria-current={active === "Postcards" ? "page" : undefined}
              onClick={() => menu.current?.close()}
            >
              <span>{number(journey.length)}</span>Postcards{" "}
              <ArrowUpRight size={18} />
            </Link>
          </div>
          <Link
            className="primary"
            href="/write"
            onClick={() => menu.current?.close()}
          >
            <Feather size={16} />
            Write Your Letter
          </Link>
        </div>
      </dialog>
      <span
        id="mainContent"
        tabIndex={-1}
        style={{ position: "absolute", bottom: 0 }}
      />
    </div>
  );
}
export const number = (i: number) => String(i + 1).padStart(2, "0");
function Contents() {
  const [selected, preview] = useState(0);
  const item = journey[selected];
  return (
    <section className="contentsBook" aria-label="Explore the tribute">
      <div className="bookHead">
        <h3>
          Inside the <em>tribute</em>
        </h3>
        <Link href="/write" className="textLink">
          Write Your Letter <Feather size={17} />
        </Link>
      </div>
      <div className="indexSpread">
        <div className="indexPicture">
          <Link href={"/" + item.slug} aria-label={item.name}>
            <Photo art={item.art} />
          </Link>
          <p>{item.lead}</p>
        </div>
        <div className="tileGrid">
          {journey.slice(0, 9).map((d, i) => (
            <Link
              key={d.slug}
              href={"/" + d.slug}
              onFocus={() => preview(i)}
              onMouseEnter={() => preview(i)}
              className={i === selected ? "selected" : ""}
            >
              <small>{number(i)}</small>
              {d.name}
              <ArrowUpRight size={21} />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Totals({
  stats,
  labels,
}: {
  stats?: Stats;
  labels?: string[];
}) {
  const counters: [keyof Stats, string, string][] = [
    ["total", labels?.[0] ?? "Contributions", "statistics"],
    ["countries", labels?.[1] ?? "Countries", "fan-earth"],
    ["letters", labels?.[2] ?? "Letters", "letters"],
    ["photos", "Photographs", "infinite-seven"],
    ["videos", "Videos", "seven-seconds"],
    ["signatures", "Signatures", "global-jersey"],
  ];
  return (
    <div className={"totals" + (labels ? " compactTotals" : "")}>
      {counters.slice(0, labels ? 3 : 6).map(([key, name, slug]) => (
        <Link key={key} href={"/" + slug}>
          <strong>{stats ? stats[key].toLocaleString() : "—"}</strong>
          <span>
            {name} <ArrowUpRight size={15} />
          </span>
        </Link>
      ))}
    </div>
  );
}
export function HomeIndex({
  stats,
  quote,
  from,
  label,
  read,
  labels,
  children,
}: {
  stats?: Stats;
  quote: string;
  from: string;
  label: string;
  read: string;
  labels: string[];
  children: React.ReactNode;
}) {
  return (
    <div id="world" className="homeIndex">
      <section className="dispatch">
        <div className="dedication">
          <div>
            <span className="eyebrow">{from}</span>
            <h2>“{quote}”</h2>
            <Link href="/letters">
              {read} <ArrowRight size={19} />
            </Link>
          </div>
          <figure aria-hidden="true">
            <div />
            <figcaption>Madeira, Portugal</figcaption>
            <img width="200" height="109" src="/postmark.svg" alt="" />
          </figure>
        </div>
        <div className="homeNumbers">
          <Link href="/statistics">
            <i />
            {label}
            <ArrowUpRight size={15} />
          </Link>
          <Totals stats={stats} labels={labels} />
        </div>
      </section>
      <FanSpotlight />
      {children}
      <Contents />
    </div>
  );
}
export function NextPage({ item }: { item: Destination }) {
  const i = journey.indexOf(item);
  const next = journey[(i + 1) % journey.length];
  return (
    <Link href={"/" + next.slug} className="nextPage">
      <div className="bleed">
        <Photo art={next.art} />
      </div>
      <span>
        <small className="eyebrow">
          <i />
          Continue exploring
        </small>
        <strong>
          {next.name} <ArrowRight />
        </strong>
      </span>
    </Link>
  );
}
export function End() {
  return (
    <footer className="siteEnd">
      <Brand />
      <small>
        Independent fan-made tribute. No official affiliation with Cristiano
        Ronaldo.
      </small>
      <Link href="/privacy">Privacy & credits</Link>
    </footer>
  );
}
