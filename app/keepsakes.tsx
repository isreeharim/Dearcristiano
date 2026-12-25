"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Bookmark,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  FilePenLine,
  Trash2,
} from "lucide-react";
import { api } from "./client";
import { country, Entry } from "./data";

const bookmarks = "dc:bookmarks";
const changes = "dc:storage";
const draftKey = (kind: string) => "dc:draft:" + kind;
type Draft = { body: string; memory: string; updated: string };

function readLocal(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}
function writeLocal(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(changes));
    return true;
  } catch {
    return false;
  }
}
function useLocal<T>(load: () => T, initial: T) {
  const [value, set] = useState(initial);
  useEffect(() => {
    function refresh() {
      set(load());
    }
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener(changes, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(changes, refresh);
    };
  }, [load]);
  return value;
}
function ids(): string[] {
  const raw = readLocal(bookmarks);
  return Array.isArray(raw)
    ? raw
        .filter((i) => typeof i === "string" && /^[a-f0-9-]{36}$/i.test(i))
        .slice(0, 40)
    : [];
}
function draft(kind: string): Draft | null {
  const value = readLocal(draftKey(kind));
  return typeof value?.body === "string" &&
    typeof value.memory === "string" &&
    typeof value.updated === "string"
    ? value
    : null;
}
const letterDraft = () => draft("Letter");
const capsuleDraft = () => draft("Capsule");
export function clearDraft(kind: string) {
  return writeLocal(draftKey(kind), null);
}
export function clearDevice() {
  writeLocal(bookmarks, null);
  clearDraft("Letter");
  clearDraft("Capsule");
}
export function DraftTools({
  kind,
  body,
  memory,
  restore,
}: {
  kind: string;
  body: string;
  memory: string;
  restore: (d: Draft) => void;
}) {
  const saved = useLocal(kind === "Letter" ? letterDraft : capsuleDraft, null);
  const [feedback, note] = useState("");
  const same = saved?.body === body && saved.memory === memory;
  return (
    <div className="draftTools">
      <div>
        <button
          type="button"
          className="textLink"
          disabled={same || !(body.trim() || memory.trim())}
          onClick={() => {
            if (
              saved &&
              !confirm("Replace your saved draft with the text in this form?")
            )
              return;
            note(
              writeLocal(draftKey(kind), {
                body,
                memory,
                updated: new Date().toISOString(),
              })
                ? ""
                : "Unable to save. Check your browser storage settings.",
            );
          }}
        >
          <FilePenLine size={16} />
          {same ? "Draft saved" : saved ? "Update draft" : "Save draft"}
        </button>
        {saved && (
          <>
            {!same && (
              <button
                type="button"
                className="textLink"
                onClick={() => {
                  if (
                    body.trim() &&
                    !confirm(
                      "Replace the text in this form with your saved draft?",
                    )
                  )
                    return;
                  restore(saved);
                  note("");
                }}
              >
                Resume draft
              </button>
            )}
            <button
              type="button"
              className="textLink"
              onClick={() => {
                if (confirm("Remove the saved draft from this browser?"))
                  note(
                    clearDraft(kind)
                      ? "Saved copy removed."
                      : "Could not remove the draft.",
                  );
              }}
            >
              <Trash2 size={14} />
              Discard saved copy
            </button>
          </>
        )}
      </div>
      <small role="status">
        {feedback ||
          (saved
            ? "Saved " + new Date(saved.updated).toLocaleString() + ". "
            : "")}{" "}
        Text only. Anyone using this browser can reopen a saved draft.
      </small>
    </div>
  );
}
export function onSubmitted(kind: string, body: string, memory: string) {
  const saved = draft(kind);
  if (saved?.body === body && saved.memory === memory) clearDraft(kind);
}
export function publicPath(row: Entry) {
  return (row.kind === "Letter" ? "/letters/" : "/memories/") + row.id;
}
export function SaveMemory({ id }: { id: string }) {
  const saved = useLocal(ids, []).includes(id);
  const [message, note] = useState("");
  return (
    <>
      <button
        className="chip saveMemory"
        aria-pressed={saved}
        onClick={() => {
          const all = ids();
          if (!saved && all.length >= 40) {
            note("Your 40 bookmarks are full. Remove one in Fan Passport.");
            return;
          }
          const ok = writeLocal(
            bookmarks,
            saved
              ? all.filter((i) => i !== id)
              : [id, ...all.filter((i) => i !== id)],
          );
          note(ok ? "" : "Storage unavailable. Check your browser settings.");
        }}
      >
        <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
        {saved ? "Saved" : "Save memory"}
      </button>
      {message && <small role="status">{message}</small>}
    </>
  );
}
function SavedRow({ id }: { id: string }) {
  const [row, set] = useState<Entry | null>();
  const [attempt, retry] = useState(0);
  const [error, fail] = useState(false);
  useEffect(() => {
    let active = true;
    fail(false);
    api("wall&id=" + id)
      .then((items) => {
        if (active) set(items[0] ?? null);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [id, attempt]);
  return (
    <div className="savedEntry">
      {error ? (
        <button className="textLink" onClick={() => retry((n) => n + 1)}>
          Couldn’t load this memory. Retry
        </button>
      ) : row ? (
        <Link href={publicPath(row)}>
          <span className="kicker">
            {row.kind} · #{row.position}
          </span>
          <b>
            {row.name} · {country(row.country)}
          </b>
          <ArrowUpRight size={16} />
        </Link>
      ) : (
        <small>
          {row === null
            ? "This memory is no longer public."
            : "Looking up memory…"}
        </small>
      )}
      <button
        className="round"
        aria-label="Remove bookmark"
        onClick={() =>
          writeLocal(
            bookmarks,
            ids().filter((i) => i !== id),
          )
        }
      >
        <Bookmark size={15} fill="currentColor" />
      </button>
    </div>
  );
}
export function Keepsakes() {
  const saved = useLocal(ids, []);
  const letter = useLocal(letterDraft, null),
    capsule = useLocal(capsuleDraft, null);
  const [limit, more] = useState(5);
  return (
    <section className="keepsakes" id="saved">
      <div className="eyebrow">
        <i />
        This browser only
      </div>
      <h3>
        Saved memories<span>.</span>
      </h3>
      {letter && (
        <Link className="draftLink" href="/write#resume">
          <FilePenLine size={17} />
          Continue your letter <ArrowRight size={16} />
        </Link>
      )}
      {capsule && (
        <Link className="draftLink" href="/final-letter#resume">
          <FilePenLine size={17} />
          Continue your sealed message <ArrowRight size={16} />
        </Link>
      )}
      {saved.length ? (
        saved.slice(0, limit).map((id) => <SavedRow id={id} key={id} />)
      ) : (
        <p>
          Open a public contribution and select “Save memory” to find it here.
        </p>
      )}
      {saved.length > limit && (
        <button className="textLink" onClick={() => more((n) => n + 5)}>
          Show more bookmarks
        </button>
      )}
      {saved.length > 0 && (
        <small>
          Only the links are stored. Each memory must still be public to appear
          here.
        </small>
      )}
    </section>
  );
}
export function resumeDraft(kind: string) {
  return location.hash === "#resume" ? draft(kind) : null;
}

export function FanSpotlight() {
  const [items, set] = useState<Entry[]>([]);
  const [index, select] = useState(0);
  useEffect(() => {
    let active = true;
    api("wall&limit=7")
      .then((rows) => {
        if (active) set(rows);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const row = items[index];
  if (!row) return null;
  const photo = row.media === "webp";
  return (
    <section className="spotlight" aria-label="Latest fan memories">
      <div className="spotlightCopy">
        <div className="eyebrow">
          <i />
          From the fans
        </div>
        <h3>
          In their own words<span>.</span>
        </h3>
        <p>Meet the people behind the letters, photographs and signatures.</p>
        <Link href="/fan-earth" className="textLink">
          Explore Fan Earth <ArrowRight size={17} />
        </Link>
        {items.length > 1 && (
          <div className="spotControls">
            <button
              className="round"
              aria-label="Previous memory"
              onClick={() => select((index + items.length - 1) % items.length)}
            >
              <ChevronLeft size={18} />
            </button>
            <span>
              0{index + 1} / 0{items.length}
            </span>
            <button
              className="round"
              aria-label="Next memory"
              onClick={() => select((index + 1) % items.length)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
      <div className="spotFrame" aria-live="polite">
        <Link
          href={publicPath(row)}
          key={row.id}
          className={"spotCard" + (photo ? " withPhoto" : "")}
        >
          {photo && (
            <img src={"/api?mode=media&id=" + row.id} alt="" loading="lazy" />
          )}
          <div>
            <div className="lineup">
              <small className="kicker">
                {row.kind} · #{row.position}
              </small>
              <ArrowUpRight size={20} />
            </div>
            {row.body ? (
              <blockquote>“{row.body}”</blockquote>
            ) : (
              <small>
                {row.kind === "Video"
                  ? "Watch seven seconds"
                  : row.kind === "Signature"
                    ? "Signed on the global jersey"
                    : "A photograph from the stands"}
              </small>
            )}
            <span className="hand">{row.name}</span>
            <small>
              {country(row.country)} · {row.created.slice(0, 10)}
            </small>
          </div>
        </Link>
      </div>
    </section>
  );
}
