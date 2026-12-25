"use client";
import Link from "next/link";
import {
  useState,
  useMemo,
  useRef,
  useEffect,
  useLayoutEffect,
  useEffectEvent,
  type CSSProperties,
} from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Pause,
  Play,
  Plus,
  Minus,
  RotateCcw,
  Search,
  ZoomIn,
} from "lucide-react";
import { api } from "./client";
import { Entry, country } from "./data";
import {
  drawPreview,
  layout,
  exampleName,
  portrait,
  script,
  type Slot,
} from "./gallery-layout";

type Open = (entry: Entry) => void;
const tile = (r: Entry) => "/api?mode=media&size=tile&id=" + r.id;
function autograph(index: number, name: string) {
  const size = Math.min(
    index % 4 === 2 ? 74 : 95,
    Math.max(47, 600 / (name.length + 1)),
  );
  return (
    <svg viewBox="0 0 220 100" className="inkName" aria-hidden="true">
      <text
        x="110"
        y="66"
        fontFamily={script(index) + ", cursive"}
        fontSize={size}
        textAnchor="middle"
        fill="currentColor"
        textLength={name.length > 3 ? 198 : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        {name}
      </text>
    </svg>
  );
}
function position(s: Slot): CSSProperties {
  return {
    left: s.x / 10 + "%",
    top: s.y / 10 + "%",
    width: s.width / 10 + "%",
    height: s.height / 10 + "%",
    rotate: s.angle + "deg",
  };
}
function sampleFace(i: number) {
  const p = portrait(i);
  return (
    <span
      className="sampleFace"
      style={{
        backgroundPosition:
          ((p % 8) * 100) / 7 + "% " + (Math.floor(p / 8) * 100) / 7 + "%",
      }}
    />
  );
}
function print(index: number, row?: Entry) {
  return row ? (
    <img src={tile(row)} loading="lazy" alt={row.name} />
  ) : (
    sampleFace(index)
  );
}
function Exhibition({
  rows,
  jersey,
  read,
  examples,
  advance,
}: {
  rows: Entry[];
  jersey: boolean;
  read: Open;
  examples: number;
  advance?: () => void;
}) {
  const count = examples || rows.length;
  const slots = useMemo(() => layout(count, jersey), [count, jersey]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  const root = useRef<HTMLDivElement>(null);
  const [drawingError, failed] = useState(false);
  const [index, pick] = useState(() =>
    Math.floor(Math.random() * Math.max(1, count)),
  );
  const [paused, pause] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [visible, watch] = useState(false);
  const [holding, hold] = useState(false);
  const [level, zoom] = useState(0);
  const scale = [1, 1.6, 2.5, 4, 6, 10, 16][level];
  const order = useRef<number[]>([]);
  const shuffled = useRef(false);
  const drag = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
    moved: boolean;
  } | null>(null);
  const spot = slots[index];
  const current = examples ? undefined : rows[index];
  const canPlay = count > 1 || !!advance;
  const playing = !paused && !holding && visible && canPlay;
  useEffect(() => {
    const monitor = new IntersectionObserver(([entry]) =>
      watch(entry.isIntersecting),
    );
    monitor.observe(root.current!);
    return () => monitor.disconnect();
  }, []);
  useEffect(() => {
    if (!examples) return;
    let active = true;
    drawPreview(canvas.current!, slots, jersey, () => active).catch(() => {
      if (active) failed(true);
    });
    return () => {
      active = false;
    };
  }, [examples, slots, jersey]);
  function next() {
    if (order.current.length === 0) {
      const bag = Array.from({ length: count }, (_, i) => i).filter(
        (i) => i !== index,
      );
      for (let i = bag.length - 1; i > 0; i--) {
        const k = Math.floor(Math.random() * (i + 1));
        [bag[k], bag[i]] = [bag[i], bag[k]];
      }
      order.current = bag;
      shuffled.current = true;
    }
    const n = order.current.pop();
    if (n !== undefined) pick(n);
  }
  // Shuffle locally, with no requests on each tick. Move through the archive
  // in bounded batches once every member of a batch has been featured.
  const tick = useEffectEvent(() => {
    if (document.hidden || !root.current?.getClientRects().length) return;
    if (
      advance &&
      (count === 1 || (shuffled.current && order.current.length === 0))
    )
      advance();
    else next();
  });
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [playing]);
  useEffect(() => {
    function visibility() {
      const rect = root.current?.getBoundingClientRect();
      watch(
        !document.hidden &&
          !!rect &&
          rect.height > 0 &&
          rect.bottom > 0 &&
          rect.top < innerHeight,
      );
    }
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);
  const center = useRef({ x: 0.5, y: 0.5 });
  function adjust(to: number) {
    const el = frame.current!;
    center.current = {
      x: (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth,
      y: (el.scrollTop + el.clientHeight / 2) / el.scrollHeight,
    };
    zoom(to);
    if (to > 0) pause(true);
  }
  useLayoutEffect(() => {
    const v = frame.current!;
    v.scrollTo(
      center.current.x * v.scrollWidth - v.clientWidth / 2,
      center.current.y * v.scrollHeight - v.clientHeight / 2,
    );
  }, [level]);
  function selectExample(x: number, y: number) {
    let nearest = -1,
      distance = Infinity;
    slots.forEach(({ x: cx, y: cy, width, height }, i) => {
      const dx = Math.abs(cx - x) / width,
        dy = Math.abs(cy - y) / height;
      if (dx < 0.58 && dy < 0.59 && dx + dy < distance) {
        distance = dx + dy;
        nearest = i;
      }
    });
    if (nearest >= 0) {
      order.current = [];
      pick(nearest);
      pause(true);
    }
  }
  return (
    <div className="exhibition" ref={root}>
      <div className="galleryWindow">
        <div
          ref={frame}
          className={"viewer" + (level ? " enlarged" : "")}
          tabIndex={0}
          aria-label={jersey ? "Signed jersey" : "Photo mosaic"}
          onPointerDown={(e) => {
            drag.current = null;
            if (level && e.pointerType === "mouse" && e.button === 0) {
              const el = e.currentTarget;
              drag.current = {
                x: e.clientX,
                y: e.clientY,
                left: el.scrollLeft,
                top: el.scrollTop,
                moved: false,
              };
            }
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || !(e.buttons & 1)) return;
            const dx = e.clientX - d.x,
              dy = e.clientY - d.y;
            if (Math.abs(dx) + Math.abs(dy) > 5) {
              d.moved = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              e.currentTarget.scrollTo(d.left - dx, d.top - dy);
            }
          }}
          onClickCapture={(e) => {
            if (drag.current?.moved && e.detail) {
              e.preventDefault();
              e.stopPropagation();
            }
            drag.current = null;
          }}
        >
          <div
            className={jersey ? "shirt" : "seven"}
            style={{ width: scale * 100 + "%" }}
          >
            {jersey && (
              <img
                className="kit"
                draggable={false}
                alt="Red Ronaldo number 7 shirt on a hanger"
                src="/tribute/jersey.webp"
              />
            )}
            {!jersey && !examples && count < 18 && (
              <div className="vacantSeven" aria-hidden>
                {layout(100, false).map((s, i) => (
                  <i style={position(s)} key={i} />
                ))}
              </div>
            )}
            {examples ? (
              <canvas
                ref={canvas}
                aria-label="Illustrative crowd preview"
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  selectExample(
                    ((e.clientX - r.left) * 1000) / r.width,
                    ((e.clientY - r.top) * 1000) / r.height,
                  );
                }}
              />
            ) : (
              rows.map((r, i) => (
                <button
                  className={jersey ? "inkSlot" : "photoSlot"}
                  key={r.id}
                  style={position(slots[i])}
                  aria-label={"Open " + r.name + " · #" + r.position}
                  title={r.name + " · #" + r.position}
                  onClick={() => read(r)}
                >
                  {jersey ? autograph(i, r.name) : print(i, r)}
                </button>
              ))
            )}
            {spot && count > 1 && (
              <span className="spotMark" style={position(spot)} />
            )}
          </div>
        </div>
        <div className="zoomTools">
          <button
            aria-label="Zoom out"
            disabled={!level}
            onClick={() => adjust(level - 1)}
          >
            <Minus size={17} />
          </button>
          <span>{scale}×</span>
          <button
            aria-label="Zoom in"
            disabled={level === 6}
            onClick={() => adjust(level + 1)}
          >
            <Plus size={17} />
          </button>
          <button
            aria-label="Reset view"
            title="Reset view"
            disabled={!level}
            onClick={() => adjust(0)}
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>
      <div className="spotDesk">
        <div className="lineup">
          <span className="eyebrow">
            <i />
            {examples ? "Preview spotlight" : "Fan spotlight"}
          </span>
          {canPlay && (
            <div className="spotPlay">
              <button
                className="round"
                title={paused ? "Play" : "Pause"}
                aria-label={paused ? "Play spotlight" : "Pause spotlight"}
                onClick={() => pause(!paused)}
              >
                {paused ? <Play size={16} /> : <Pause size={16} />}
              </button>
              <button
                className="round"
                title="Next random fan"
                aria-label="Shuffle spotlight"
                onClick={() => (count === 1 ? advance?.() : next())}
              >
                <Shuffle size={16} />
              </button>
            </div>
          )}
        </div>
        {drawingError ? (
          <p>Preview unavailable. Try the live view.</p>
        ) : !count ? (
          <p>
            The first approved {jersey ? "signature" : "photo"} will appear
            here.
          </p>
        ) : (
          <>
            <button
              type="button"
              className={"featureFan" + (jersey ? " featureInk" : "")}
              onPointerEnter={(e) => {
                if (current && e.pointerType === "mouse") hold(true);
              }}
              onPointerLeave={() => hold(false)}
              onFocus={() => {
                if (current) hold(true);
              }}
              onBlur={() => hold(false)}
              onClick={() => {
                if (current) read(current);
                else pause(!paused);
              }}
              aria-label={
                current
                  ? "Open featured contribution"
                  : paused
                    ? "Resume preview"
                    : "Pause preview"
              }
            >
              <span className="featurePrint" key={index}>
                {jersey
                  ? autograph(index, current?.name || exampleName(index))
                  : print(index, current)}
              </span>
              <span className="featureDetails">
                <small className="kicker">
                  {current
                    ? "#" + current.position + " · " + country(current.country)
                    : "Sample " +
                      (index + 1).toLocaleString() +
                      " of " +
                      examples.toLocaleString()}
                </small>
                <b>
                  {current
                    ? current.name
                    : jersey
                      ? exampleName(index)
                      : "Illustrative portrait"}
                </b>
                {current && (
                  <span className="textLink">
                    Open contribution <ArrowUpRight size={16} />
                  </span>
                )}
              </span>
            </button>
            {canPlay && (
              <small className="tickLabel">
                {paused || holding
                  ? "Spotlight paused"
                  : "Random pick every second"}
              </small>
            )}
          </>
        )}
        <div className="viewHint">
          <ZoomIn size={17} />
          <small>
            {level
              ? "Drag or scroll to explore."
              : examples
                ? "Select a sample to pause on it."
                : "Open any " +
                  (jersey ? "signature" : "print") +
                  " to meet the fan."}
          </small>
        </div>
      </div>
    </div>
  );
}

export function Gallery({
  rows,
  jersey,
  read,
  total,
}: {
  rows: Entry[];
  jersey: boolean;
  read: Open;
  total?: number;
}) {
  const [preview, switchView] = useState(rows.length < 7);
  const [examples, capacity] = useState(100);
  const [search, find] = useState("");
  const [message, notify] = useState("");
  const [batch, display] = useState<Entry[] | null>(null);
  const [cursors, remember] = useState<number[]>([]);
  const [loading, wait] = useState(false);
  const current = batch || rows;
  const kind = jersey ? "Signature" : "Photo";
  const count = total ?? rows.length;
  const older =
    current.length === 100 &&
    (total === undefined || count > (cursors.length + 1) * 100);
  const gallery = useRef<HTMLDivElement>(null);
  const [stopAuto, stop] = useState(false);
  const results = current.filter((r) =>
    [r.name, country(r.country), "#" + r.position]
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  async function getPage(before: number) {
    return (await api("wall&kind=" + kind + "&before=" + before)) as Entry[];
  }
  async function change(next: number[]) {
    if (loading) return;
    wait(true);
    notify("");
    try {
      const before = next.at(-1);
      const page = before ? await getPage(before) : null;
      if (page && !page.length) {
        notify("You’ve reached the earliest contributions.");
        stop(true);
        return;
      }
      remember(next);
      display(page);
    } catch {
      notify("Couldn’t load this group. Please try again.");
      stop(true);
    } finally {
      wait(false);
    }
  }
  function move() {
    if (older) change([...cursors, current.at(-1)!.position]);
    else change([]);
  }
  async function locate() {
    const pos = Number(search.trim().replace(/^#/, ""));
    wait(true);
    try {
      const result =
        current.find((r) => r.position === pos) || (await getPage(pos + 1))[0];
      if (result?.position === pos) read(result);
      else notify("No public " + kind.toLowerCase() + " at that position.");
    } catch {
      notify("Couldn’t look up that position. Please try again.");
    } finally {
      wait(false);
    }
  }
  const numeric = /^#?[1-9][0-9]{0,9}$/.test(search.trim());
  const liveLabel = jersey ? "signature" : "photo";
  return (
    <div className="galleryStage" ref={gallery}>
      <div className="galleryBar">
        <div className="galleryModes" role="group" aria-label="Gallery view">
          <button aria-pressed={!preview} onClick={() => switchView(false)}>
            <i />
            Live collection · {count.toLocaleString()}
          </button>
          <button aria-pressed={preview} onClick={() => switchView(true)}>
            Crowd preview
          </button>
        </div>
        {preview ? (
          <div className="density" role="group" aria-label="Preview size">
            {[100, 1000, 10000].map((n) => (
              <button
                key={n}
                aria-pressed={n === examples}
                onClick={() => capacity(n)}
              >
                {n.toLocaleString("en-US")}
              </button>
            ))}
          </div>
        ) : (
          <span className="kicker">
            {count.toLocaleString()} approved {liveLabel}
            {count === 1 ? "" : "s"}
          </span>
        )}
      </div>
      {preview && (
        <small className="demoNote">
          Simulation · {examples.toLocaleString()}{" "}
          {jersey
            ? "sample signatures with fictional names"
            : "prints using repeated AI portraits"}
          . Excluded from live totals.
        </small>
      )}
      <Exhibition
        key={preview ? examples : current[0]?.id || "empty"}
        rows={current}
        read={read}
        jersey={jersey}
        examples={preview ? examples : 0}
        advance={
          !preview &&
          !search &&
          !loading &&
          !stopAuto &&
          (older || cursors.length)
            ? move
            : undefined
        }
      />
      <div className="liveDesk">
        <div>
          <div className="eyebrow">
            <i />
            Live collection
          </div>
          <h3>
            Find your place<span>.</span>
          </h3>
          <p>
            {count.toLocaleString()} approved {liveLabel}
            {count === 1 ? "" : "s"}. Search the names in this group or enter a
            position to look across the entire collection.
          </p>
          <Link className="textLink" href="/fan-passport">
            My Fan Passport <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="galleryFinder">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (numeric) locate();
              else if (search.trim() && results.length === 1) read(results[0]);
            }}
          >
            <label>
              <Search size={18} />
              <input
                type="search"
                maxLength={60}
                placeholder="Fan name, country or #position"
                aria-label="Find contribution"
                value={search}
                onChange={(e) => {
                  find(e.target.value);
                  notify("");
                }}
              />
            </label>
            {numeric && (
              <button type="submit" disabled={loading} className="textLink">
                Look up position #{search.trim().replace(/^#/, "")}{" "}
                <ArrowRight size={16} />
              </button>
            )}
          </form>
          {message && <small role="status">{message}</small>}
          {results.length ? (
            <div className="liveList" key={current[0]?.id}>
              {results.map((r) => (
                <button key={r.id} onClick={() => read(r)}>
                  {jersey ? (
                    <span className="signedThumb">{r.name.slice(0, 1)}</span>
                  ) : (
                    <img src={tile(r)} loading="lazy" alt="" />
                  )}
                  <span>
                    <b>{r.name}</b>
                    <small>{country(r.country)}</small>
                  </span>
                  <small>#{r.position}</small>
                  <ArrowUpRight size={16} />
                </button>
              ))}
            </div>
          ) : (
            <small>
              {search
                ? "No matches in this group."
                : "New contributions appear after approval."}
            </small>
          )}
          {(older || !!cursors.length) && (
            <div className="batchTools">
              <button
                className="chip"
                disabled={loading || !cursors.length}
                onClick={() => change(cursors.slice(0, -1))}
              >
                <ChevronLeft size={15} /> Newer
              </button>
              <small>Group {cursors.length + 1}</small>
              <button
                className="chip"
                disabled={loading || !older}
                onClick={move}
              >
                Older <ChevronRight size={15} />
              </button>
            </div>
          )}
          {preview && !!count && (
            <button
              className="textLink"
              onClick={() => {
                switchView(false);
                gallery.current?.scrollIntoView({ block: "start" });
              }}
            >
              See the live {jersey ? "jersey" : "mosaic"}{" "}
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
