import { useState } from "react";
import { age } from "./data";
import { events } from "./legacy/events";
import Link from "next/link";
import { chapters } from "./legacy/chapters";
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
  ctx.font = story ? '37px "Manrope Variable"' : '44px "Manrope Variable"';
  ctx.fillStyle = "#fff";
  let y = 470;
  for (const line of lines) {
    let part = "";
    for (const word of line.split(/\s+/)) {
      if (ctx.measureText(part + " " + word).width > 880 && part) {
        ctx.fillText(part, 90, y, 890);
        part = "";
        y += story ? 46 : 61;
      }
      part += (part ? " " : "") + word;
    }
    ctx.fillText(part, 90, y, 890);
    y += 100;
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
export function downloadEra(birth: string) {
  const list = events.filter(([day]) => day >= birth);
  const count = Math.min(8, list.length);
  const lines = Array.from({ length: count }, (_, i) => {
    const [d, t] =
      list[Math.round((i * (list.length - 1)) / Math.max(1, count - 1))];
    return d.slice(0, 4) + "   /   Age " + age(birth, d) + "   ·   " + t;
  });
  if (lines.length) download("My Ronaldo Era", lines, true);
}
export function Timeline() {
  const [birth, set] = useState(""),
    [index, choose] = useState(0);
  const max = new Date().toISOString().slice(0, 10);
  const valid = birth >= "1900-01-01" && birth <= max;
  const list = valid ? events.filter(([d]) => d >= birth) : [];
  const [date, title, story, art] =
    list[index] || events.find((e) => e[0] === "2016-07-10")!;
  const milestone = chapters[art];
  return (
    <>
      <div className="eraControls">
        <label>
          Your date of birth
          <input
            type="date"
            required
            value={birth}
            min="1900-01-01"
            max={max}
            onChange={(e) => {
              set(e.target.value);
              choose(0);
            }}
          />
        </label>
        {list.length > 0 ? (
          <button className="primary" onClick={() => downloadEra(birth)}>
            <Download size={16} />
            Download Instagram Story
          </button>
        ) : (
          <p>
            {birth && !valid
              ? "Choose a valid date in the past."
              : birth
                ? "Your story begins after our latest milestone."
                : "Your timeline will appear here."}
          </p>
        )}
      </div>
      <div className="eraGrid">
        <div className="eraFrame">
          <div
            className="eraPhoto"
            style={{
              backgroundImage:
                "url(/legacy/" + (art < 4 ? "early" : "late") + ".webp)",
              backgroundPosition:
                (art % 2 ? "100%" : "0%") + " " + (art % 4 > 1 ? "100%" : "0%"),
            }}
          >
            <span>{date.slice(0, 4)}</span>
          </div>
          <div className="eraCopy" key={date} aria-live="polite">
            <small className="kicker">
              {list.length
                ? "Age " + age(birth, date)
                : "A moment from the archive"}{" "}
              · {milestone.club}
            </small>
            <h3>{title}</h3>
            <p>{story}</p>
            <Link className="textLink" href={"/write#write-" + date}>
              Write about this moment ↗
            </Link>
          </div>
        </div>
        {list.length ? (
          <div className="eraChoices">
            <h3>Your {list.length} moments</h3>
            <div>
              {list.map(([d, t], i) => (
                <button
                  aria-pressed={index === i}
                  key={d}
                  onClick={() => {
                    choose(i);
                    if (innerWidth < 800)
                      document.querySelector(".eraFrame")?.scrollIntoView();
                  }}
                >
                  <small>{d}</small>
                  <span>{t}</span>
                  <b>Age {age(birth, d)}</b>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="eraIdeas">
            <div className="eyebrow">
              <i />A lifetime of memories
            </div>
            <h3>Who watched with you?</h3>
            <p>
              Think back to the living room, the café or the little screen under
              your blanket. One date is enough to trace your own path through
              the years.
            </p>
            <Link className="textLink" href="/legacy">
              Explore the Legacy ↗
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
