import { useState } from "react";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { api, fields } from "./client";
import { country, Entry } from "./data";
import { Media } from "./contributions";
type Review = Entry & { banned: number };
export function Moderation() {
  const [key, save] = useState(""),
    [rows, update] = useState<Review[]>([]),
    [counts, tally] = useState<{ status: string; total: number }[]>([]),
    [filter, choose] = useState("pending"),
    [busy, set] = useState(false),
    [msg, note] = useState(""),
    [more, next] = useState(false),
    [released, mark] = useState(false);
  async function run(fn: () => Promise<void>) {
    set(true);
    note("");
    try {
      await fn();
    } catch (e) {
      note((e as Error).message);
    } finally {
      set(false);
    }
  }
  async function load(secret = key, status = filter, before = 0) {
    const data = await api(
      "admin&status=" + status + (before ? "&before=" + before : ""),
      undefined,
      secret,
    );
    save(secret);
    choose(status);
    update(before ? [...rows, ...data.rows] : data.rows);
    next(data.rows.length === 50);
    tally(data.analytics);
  }
  return (
    <section className="moderator">
      <div className="eyebrow">
        <ShieldCheck size={18} /> Restricted access
      </div>
      <div className="lineup">
        <h1>
          Moderation<span>.</span>
        </h1>
        {key && (
          <button
            className="chip"
            disabled={busy}
            onClick={() => {
              save("");
              update([]);
              tally([]);
              note("");
              next(false);
            }}
          >
            Sign out
          </button>
        )}
      </div>
      {msg && <p role="status">{msg}</p>}
      {!key ? (
        <form
          method="post"
          className="keyForm"
          onSubmit={(e) => {
            e.preventDefault();
            const input = String(new FormData(e.currentTarget).get("key"));
            run(async () => {
              mark(!!(await api("release"))?.announcement);
              await load(input, "pending");
            });
          }}
        >
          <label>
            Administrator key
            <input
              type="password"
              autoComplete="current-password"
              placeholder="Administrator key"
              name="key"
              required
            />
          </label>
          <button className="primary" disabled={busy}>
            <LockKeyhole size={17} /> Sign in
          </button>
        </form>
      ) : (
        <>
          <div className="reviewTabs">
            {["pending", "approved", "reported", "rejected"].map((s) => (
              <button
                key={s}
                disabled={busy}
                aria-pressed={filter === s}
                onClick={() => run(() => load(key, s))}
              >
                {s}
                {s !== "reported" && (
                  <strong>
                    {counts.find((c) => c.status === s)?.total || 0}
                  </strong>
                )}
              </button>
            ))}
          </div>
          {busy && <small role="status">Updating…</small>}
          {!rows.length && <p>No {filter} contributions.</p>}
          <div className="reviewList">
            {rows.map((r) => (
              <article key={r.id}>
                <div className="lineup">
                  <small className="kicker">
                    {r.kind} #{r.position}
                  </small>
                  <small>
                    {r.reports} reports · {r.status}
                  </small>
                </div>
                <h4>
                  {r.name} · {country(r.country)}
                </h4>
                <Media row={r} secret={key} />
                {r.memory && <b>{r.memory}</b>}
                {r.body && <p>{r.body}</p>}
                <div className="readerActions">
                  {["approved", "rejected", r.banned ? "restore" : "ban"].map(
                    (a, i) => (
                      <button
                        key={a}
                        disabled={busy}
                        className="chip"
                        onClick={() => {
                          if (
                            i === 2 &&
                            !confirm(
                              a +
                                " this supporter and change visibility of all their contributions?",
                            )
                          )
                            return;
                          run(async () => {
                            await api(
                              "admin&id=" + r.id,
                              fields({ action: a }),
                              key,
                            );
                            await load();
                            note("Updated.");
                          });
                        }}
                      >
                        {
                          [
                            "Approve",
                            "Reject",
                            r.banned ? "Restore fan" : "Ban fan",
                          ][i]
                        }
                      </button>
                    ),
                  )}
                </div>
              </article>
            ))}
          </div>
          {more && (
            <button
              className="chip"
              disabled={busy}
              onClick={() =>
                run(() => load(key, filter, rows.at(-1)!.position))
              }
            >
              Load more
            </button>
          )}
          {released ? (
            <p>Retirement capsule released.</p>
          ) : (
            <details>
              <summary>Release retirement capsule</summary>
              <form
                method="post"
                onSubmit={(e) => {
                  e.preventDefault();
                  const body = new FormData(e.currentTarget);
                  if (
                    confirm(
                      "Publish all approved capsule messages permanently?",
                    )
                  )
                    run(async () => {
                      await api("admin", body, key);
                      mark(true);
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
                  aria-label="Confirmation"
                  placeholder="Type RELEASE"
                  required
                  name="confirm"
                />
                <button className="primary" disabled={busy}>
                  Release permanently
                </button>
              </form>
            </details>
          )}
        </>
      )}
    </section>
  );
}
