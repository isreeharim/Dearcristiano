import { api } from "./client";
import { useState } from "react";
import { Entry, country } from "./data";
import { Plus, Minus } from "lucide-react";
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
  return (
    <>
      <div className="flex items-center gap-3">
        <button
          className="chip"
          aria-label="Zoom out"
          onClick={() => scale(Math.max(1, zoom - 1))}
        >
          <Minus size={18} />
        </button>
        {zoom}×
        <button
          className="chip"
          aria-label="Zoom in"
          onClick={() => scale(Math.min(6, zoom + 1))}
        >
          <Plus size={18} />
        </button>
        <input
          placeholder="Find by name or position"
          aria-label="Find contribution"
          value={search}
          onChange={(e) => {
            find(e.target.value);
            notify("");
          }}
        />
      </div>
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
          {rows
            .filter((r) =>
              (r.name + " " + r.position)
                .toLowerCase()
                .includes(search.toLowerCase()),
            )
            .map((r) => (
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
      <div className="viewer">
        <div style={{ width: zoom * 100 + "%" }}>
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
            <div className="seven">
              {tiles.map(([x, y], i) => {
                const r = rows[i];
                const style = {
                  top: (y / (n * 1.4)) * 100 + "%",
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
    </>
  );
}
