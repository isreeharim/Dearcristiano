"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, RefreshCw } from "lucide-react";
import { archive, target, tracker, type Tally } from "./goals-data";
import "./goals.css";

const copy = {
  EN: {
    road: "Road to",
    achieved: "Beyond",
    label: "Career goals",
    goals: "goals",
    one: "One goal to go",
    left: "goals to go",
    won: "1,000 goals. History made.",
    kick: "Shoot at goal",
    refresh: "Refresh score",
    snapshot: "Last verified",
    date: "Auto updates",
    source: "View goal tracker",
    format: "en-GB",
  },
  PT: {
    road: "Rumo aos",
    achieved: "Além dos",
    label: "Golos na carreira",
    goals: "golos",
    one: "Falta um golo",
    left: "golos em falta",
    won: "1.000 golos. Fez-se história.",
    kick: "Rematar à baliza",
    refresh: "Atualizar total",
    snapshot: "Última verificação",
    date: "Atualização automática",
    source: "Ver registo de golos",
    format: "pt-BR",
  },
  ES: {
    road: "Rumbo a",
    achieved: "Más de",
    label: "Goles en su carrera",
    goals: "goles",
    one: "Falta un gol",
    left: "goles por marcar",
    won: "1.000 goles. Hizo historia.",
    kick: "Tirar a puerta",
    refresh: "Actualizar total",
    snapshot: "Última verificación",
    date: "Actualización automática",
    source: "Ver registro de goles",
    format: "es-AR",
  },
};
type Language = keyof typeof copy;

export function useTally() {
  const [score, setScore] = useState(archive);
  const [loading, setLoading] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const refresh = useCallback(async () => {
    if (pending.current || document.hidden) return;
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    try {
      const res = await fetch("/api/goals", {
        signal: AbortSignal.any([
          controller.signal,
          AbortSignal.timeout(11000),
        ]),
      });
      if (!res.ok) throw new Error();
      const data: Tally = await res.json();
      if (!data.checkedAt || Date.now() - data.checkedAt > 180000) {
        data.checkedAt = null;
      }
      setScore((prev) =>
        Number.isInteger(data.goals) &&
        data.goals >= prev.goals &&
        Date.parse(data.asOf) >= Date.parse(prev.asOf)
          ? data
          : { ...prev, checkedAt: null },
      );
    } catch {
      if (!controller.signal.aborted)
        setScore((prev) => ({ ...prev, checkedAt: null }));
    } finally {
      if (!controller.signal.aborted) {
        pending.current = null;
        setLoading(false);
      }
    }
  }, []);
  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      pending.current?.abort();
      pending.current = null;
    };
  }, [refresh]);
  return { score, loading, refresh };
}

export function GoalJump({ lang, goals }: { lang: Language; goals: number }) {
  const t = copy[lang];
  return (
    <a href="#goals" className="goalJump">
      <span aria-hidden="true" />
      <strong>
        {goals.toLocaleString(t.format)}{" "}
        <b>/ {target.toLocaleString(t.format)}</b>
      </strong>
      {t.goals} <ArrowDown size={14} />
    </a>
  );
}

// Isolate the static Madrid portrait in the lower-left frame of the Legacy artwork.
function Portrait() {
  return (
    <svg className="goalPortrait" aria-hidden="true" viewBox="0 0 768 512">
      <defs>
        <clipPath id="madrid-frame">
          <path d="M1 186Q7 189 9 198Q16 184 24 207L27 205L28 173Q31 160 42 168L46 208L65 194Q75 191 74 201L53 225L60 237L83 220Q95 216 91 229L64 254Q75 253 86 267Q116 280 166 286L191 280L207 270L234 260L256 243L277 224L293 223L319 212L339 199L346 191L350 173L345 154L330 134Q319 130 319 109L313 86L320 64L329 44L344 39L350 26L364 16L383 12L400 20L417 26L424 46L439 69L441 86L448 101L450 141Q448 154 438 162Q435 170 434 222Q488 225 495 263L514 274L549 286Q589 279 624 282L678 269L691 241L707 218Q711 199 717 207Q721 213 710 245L713 250L757 239Q770 236 768 245L732 260L760 256Q771 258 762 268L733 278L761 276Q770 279 762 285L737 292L761 291Q771 294 761 299L683 315L663 325L564 356L486 359L478 408L475 466L463 512H273L283 491L260 397L245 361L146 369L54 317Q36 308 25 266L10 248Z" />
        </clipPath>
      </defs>
      <image
        href="/legacy/early.webp"
        width="1536"
        height="1024"
        y="-512"
        clipPath="url(#madrid-frame)"
      />
    </svg>
  );
}

export function GoalCounter({
  lang,
  score,
  refresh,
  loading,
}: { lang: Language } & ReturnType<typeof useTally>) {
  const t = copy[lang],
    left = Math.max(target - score.goals, 0);
  const stage = useRef<HTMLElement>(null);
  const [entered, setEntered] = useState(false);
  const [shot, setShot] = useState(0);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);
  const number = score.goals.toLocaleString(t.format);
  const date = new Date(score.asOf).toLocaleDateString(t.format, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return (
    <section
      id="goals"
      aria-labelledby="goal-title"
      ref={stage}
      className={
        "goalScene" + (entered ? " entered" : "") + (!left ? " achieved" : "")
      }
    >
      <div className="goalPitch">
        <div
          className={
            "goalLights " + (!shot ? "" : shot % 2 ? "litLeft" : "litRight")
          }
          aria-hidden="true"
        />
        <p className="goalLabel">{t.label}</p>
        <h2 id="goal-title">
          <span>
            {left ? t.road : score.goals === target ? "Cristiano" : t.achieved}
          </span>{" "}
          <span>{target.toLocaleString(t.format)}</span>
        </h2>
        <Portrait />
        <div className="goalSpot">
          <button
            className="goalBall"
            aria-label={t.kick}
            title={t.kick}
            onClick={() => setShot((n) => n + 1)}
          >
            <span
              key={score.goals + "-" + shot}
              className={
                shot ? (shot % 2 ? "shootLeft" : "shootRight") : "kickoff"
              }
              aria-hidden="true"
            >
              <strong className={left ? "" : "fourDigits"}>{number}</strong>
              <small>{t.goals}</small>
            </span>
          </button>
        </div>
      </div>
      <div className="goalDetails">
        <p role="status" aria-atomic="true">
          <span className="sr-only">
            {t.label} {number}.{" "}
          </span>
          {left === 0 ? (
            t.won
          ) : left === 1 ? (
            t.one
          ) : (
            <>
              <strong>{left}</strong> {t.left}
            </>
          )}
        </p>
        <progress
          max={target}
          value={Math.min(target, score.goals)}
          aria-label={t.label}
        />
        <div className="goalSource">
          <a
            href={tracker}
            target="_blank"
            rel="noreferrer"
            aria-label={t.source + " · ESPN"}
          >
            ESPN <ArrowUpRight size={13} />
          </a>
          <span className="goalLast">
            {score.checkedAt ? (
              <>
                <i aria-hidden="true" />
                {t.date}
              </>
            ) : (
              t.snapshot
            )}{" "}
            · <time dateTime={score.asOf}>{date}</time>
          </span>
          <button
            aria-busy={loading}
            disabled={loading}
            aria-label={t.refresh}
            title={t.refresh}
            onClick={refresh}
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}
