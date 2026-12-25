import Link from "next/link";
import { api } from "./client";
import { useState } from "react";
import { Entry, country } from "./data";
import { Plus, Minus, ArrowUpRight } from "lucide-react";
export function Gallery({
  rows,
  jersey,
  read,
}: {
  rows: Entry[];
  jersey: boolean;
  read: (r: Entry) => void;
}) {
  const [zoom, scale] = useState(1),
    [search, find] = useState("");
  const [message, notify] = useState("");
  const n = Math.max(9, Math.ceil(Math.sqrt(rows.length * 1.9)));
  const tiles: number[][] = [];
  for (let y = 0; y < n * 1.4; y++)
    for (let x = 0; x < n; x++)
      if (
        y < n * 0.23 ||
        (Math.abs(x - (n * 0.89 - y * 0.43)) < n * 0.16 && x < n * 0.97)
      )
        tiles.push([x, y]);
  const found = rows.filter((r) =>
    (r.name + " " + r.position).toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div className="galleryStage">
      <div className="galleryTools">
        <div className="eyebrow">
          <i />
          {rows.length.toLocaleString()} {jersey ? "signature" : "photograph"}
          {rows.length === 1 ? "" : "s"} in view
        </div>
        <h3>Find your place</h3>
        <p>
          Search the names in view or enter a position from your Fan Passport to
          look across the entire {jersey ? "jersey" : "mosaic"}.
        </p>
        <div className="scaleTools">
          <button
            className="chip"
            aria-label="Zoom out"
            disabled={zoom === 1}
            onClick={() => scale(Math.max(1, zoom - 1))}
          >
            <Minus size={18} />
          </button>
          {zoom}×
          <button
            className="chip"
            aria-label="Zoom in"
            disabled={zoom === 6}
            onClick={() => scale(Math.min(6, zoom + 1))}
          >
            <Plus size={18} />
          </button>
          <button
            className="textLink"
            onClick={() => {
              scale(1);
              document.querySelector(".viewer")?.scrollTo(0, 0);
            }}
          >
            Reset view
          </button>
        </div>
        <input
          type="search"
          placeholder="Find by name or position"
          aria-label="Find contribution"
          value={search}
          onChange={(e) => {
            find(e.target.value);
            notify("");
          }}
        />
        {/^[0-9]{1,9}$/.test(search) && (
          <button
            className="chip"
            onClick={async () => {
              try {
                const result = await api(
                  "wall&kind=" +
                    (jersey ? "Signature" : "Photo") +
                    "&before=" +
                    (Number(search) + 1),
                );
                if (result[0]?.position === Number(search)) read(result[0]);
                else notify("No public contribution at that position.");
              } catch {
                notify("Unable to search right now.");
              }
            }}
          >
            Look up position #{search} across all pages
          </button>
        )}
        {message && <small>{message}</small>}
        {search && (
          <div className="rows">
            {!found.length && <small>No matches in view.</small>}
            {found.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  document
                    .getElementById("tile" + r.position)
                    ?.scrollIntoView({ block: "center", inline: "center" });
                  read(r);
                }}
              >
                #{r.position} {r.name} · {country(r.country)}
              </button>
            ))}
          </div>
        )}
        <Link className="textLink" href="/fan-passport">
          My Fan Passport <ArrowUpRight size={16} />
        </Link>
      </div>
      <div>
        <div
          className="viewer"
          tabIndex={0}
          aria-label={jersey ? "Jersey" : "Mosaic"}
        >
          <div
            style={{
              width:
                "min(" +
                zoom * 100 +
                "%, " +
                zoom * (jersey ? 560 : 340) +
                "px)",
              margin: "auto",
            }}
          >
            {jersey ? (
              <div className="shirt">
                <strong>7</strong>
                <div>
                  {rows.map((r) => (
                    <button
                      key={r.id}
                      id={"tile" + r.position}
                      onClick={() => read(r)}
                      title={"#" + r.position}
                    >
                      {r.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div
                className="seven"
                style={{ aspectRatio: n + "/" + Math.ceil(n * 1.4) }}
              >
                {tiles.map(([x, y], i) => {
                  const r = rows[i];
                  const style = {
                    top: (y / Math.ceil(n * 1.4)) * 100 + "%",
                    left: (x / n) * 100 + "%",
                    width: 100 / n + "%",
                  };
                  return r ? (
                    <button
                      key={i}
                      id={"tile" + r.position}
                      style={style}
                      onClick={() => read(r)}
                    >
                      <img
                        src={"/api?mode=media&id=" + r.id}
                        loading="lazy"
                        alt={r.name}
                      />
                    </button>
                  ) : (
                    <i key={i} style={style} />
                  );
                })}
              </div>
            )}
          </div>
        </div>
        <small>
          {rows.length
            ? "Select a contribution to explore it."
            : "Be the first to add your " + (jersey ? "signature." : "photo.")}
        </small>
      </div>
    </div>
  );
}
