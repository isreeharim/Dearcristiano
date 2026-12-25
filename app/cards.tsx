import { useState } from "react";
import { age, events } from "./data";
import { Download } from "lucide-react";
export function download(title: string, lines: string[], story = false) {
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = story ? 1920 : 1350;
  const ctx = c.getContext("2d")!;
  const gradient = ctx.createLinearGradient(0, 0, 1080, c.height);
  gradient.addColorStop(0, "#400b11");
  gradient.addColorStop(0.5, "#101010");
  gradient.addColorStop(1, "#050505");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = "#e21b2c";
  ctx.font = "120px Anton";
  ctx.fillText("7", 85, 205);
  ctx.fillStyle = "#fff";
  ctx.font = "80px Anton";
  ctx.fillText("DEAR CRISTIANO", 180, 200);
  ctx.font = "54px Anton";
  ctx.fillStyle = "#c9a96e";
  ctx.fillText(title.toUpperCase(), 90, 355, 890);
  ctx.font = '44px "Manrope Variable"';
  ctx.fillStyle = "#fff";
  let y = 490;
  for (const line of lines) {
    let part = "";
    for (const word of line.split(/\s+/)) {
      if (ctx.measureText(part + " " + word).width > 880 && part) {
        ctx.fillText(part, 90, y, 890);
        part = "";
        y += 61;
      }
      part += (part ? " " : "") + word;
    }
    ctx.fillText(part, 90, y, 890);
    y += story ? 138 : 100;
  }
  ctx.font = '64px "Oooh Baby"';
  ctx.fillText("With love, The World.", 90, c.height - 160);
  ctx.font = '28px "Manrope Variable"';
  ctx.fillText(
    "DEARCRISTIANO.COM    /    INDEPENDENT FAN TRIBUTE",
    90,
    c.height - 80,
  );
  const link = document.createElement("a");
  link.download = "Dear-Cristiano.png";
  link.href = c.toDataURL();
  link.click();
}
export function Timeline({ era }: { era: boolean }) {
  const [birth, date] = useState(""),
    [index, choose] = useState(0);
  const list = events.filter(([day]) => !era || (birth && day >= birth));
  return (
    <>
      {era && (
        <label>
          Your date of birth · stays on this device
          <input
            type="date"
            value={birth}
            min="1900-01-01"
            max={new Date().toISOString().slice(0, 10)}
            onChange={(e) => {
              date(e.target.value);
              choose(0);
            }}
          />
        </label>
      )}
      {era && birth && !list.length && (
        <p>
          Your story begins after our latest milestone. The next chapter is
          yours.
        </p>
      )}
      {list.length > 0 && (
        <>
          {era && (
            <button
              className="primary"
              onClick={() =>
                download(
                  "My Ronaldo Era",
                  list
                    .filter(
                      (_, i) =>
                        i % Math.ceil(list.length / 8) === 0 ||
                        i === list.length - 1,
                    )
                    .slice(-8)
                    .map(
                      ([d, t]) =>
                        d.slice(0, 4) +
                        "   /   Age " +
                        age(birth, d) +
                        "   ·   " +
                        t,
                    ),
                  true,
                )
              }
            >
              <Download size={17} /> Download Instagram Story
            </button>
          )}
          <div className="moment">
            <strong>{list[index][0].slice(0, 4)}</strong>
            <h4>{list[index][1]}</h4>
            <p>{list[index][2]}</p>
          </div>
          <div className="rows">
            {list.map(([d, title], i) => (
              <button
                className={index === i ? "chosen" : ""}
                key={d}
                onClick={(e) => {
                  choose(i);
                  e.currentTarget
                    .closest(".sheet")
                    ?.querySelector(".moment")
                    ?.scrollIntoView({ block: "center" });
                }}
              >
                <small>{d}</small>
                {title}
                {era && <b className="ml-auto">Age {age(birth, d)}</b>}
              </button>
            ))}
          </div>
          <small>
            Career references ·{" "}
            <a
              href="https://www.realmadrid.com/en-US/the-club/history/football-legends/cristiano-ronaldo-dos-santos-aveiro"
              target="_blank"
            >
              Real Madrid
            </a>{" "}
            ·{" "}
            <a
              href="https://www.manutd.com/en/players-and-staff/detail/cristiano-ronaldo"
              target="_blank"
            >
              Manchester United
            </a>{" "}
            ·{" "}
            <a
              href="https://www.uefa.com/uefachampionsleague/history/players/63706--cristiano-ronaldo/"
              target="_blank"
            >
              UEFA
            </a>
          </small>
        </>
      )}
    </>
  );
}
