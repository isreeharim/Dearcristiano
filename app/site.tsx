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
    async function load() {
      try {
        const r = await fetch("/api?mode=stats", { signal: controller.signal });
        if (r.ok) set(await r.json());
        else set(undefined);
      } catch {
        if (!controller.signal.aborted) set(undefined);
      }
    }
    load();
    const timer = setInterval(load, 20000);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [enabled]);
  return stats;
}
export function Photo({ art }: { art: number }) {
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
    </div>
  );
}
export const number = (i: number) => String(i + 1).padStart(2, "0");
export function FeatureTile({ index }: { index: number }) {
  const item = journey[index];
  return (
    <Link href={"/" + item.slug} className="experienceTile">
      <Photo art={item.art} />
      <span className="indexNo">{number(index)}</span>
      <span className="tileName">
        <span>
          <small>{item.label}</small>
          {item.name}
        </span>
        <ArrowUpRight size={23} />
      </span>
    </Link>
  );
}
export function Totals({
  stats,
  compact = false,
}: {
  stats?: Stats;
  compact?: boolean;
}) {
  const counters: [keyof Stats, string, string][] = [
    ["total", "Contributions", "statistics"],
    ["countries", "Countries", "fan-earth"],
    ["letters", "Letters", "letters"],
    ["photos", "Photographs", "infinite-seven"],
    ["videos", "Videos", "seven-seconds"],
    ["signatures", "Signatures", "global-jersey"],
  ];
  return (
    <div className={"totals" + (compact ? " compactTotals" : "")}>
      {counters.slice(0, compact ? 3 : 6).map(([key, name, slug]) => (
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
}: {
  stats?: Stats;
  quote: string;
  from: string;
}) {
  return (
    <section id="world" className="homeIndex">
      <div className="dedication">
        <span className="eyebrow">
          <i />
          {from}
        </span>
        <h2>“{quote}”</h2>
        <div className="hand">With love, The World.</div>
      </div>
      <FanSpotlight />
      <div className="bookHead">
        <h3>
          Explore the tribute<span>.</span>
        </h3>
        <span className="eyebrow">01 — 09</span>
      </div>
      <div className="tileGrid">
        {journey.slice(0, 9).map((d, i) => (
          <FeatureTile key={d.slug} index={i} />
        ))}
      </div>
      <div className="homeNumbers">
        <div>
          <div className="eyebrow">
            <i />
            Live statistics
          </div>
          <Link href="/statistics">
            The global tribute <ArrowRight size={22} />
          </Link>
        </div>
        <Totals stats={stats} compact />
      </div>
    </section>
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
