import { useEffect, useRef, useState } from "react";
import { Download, Check, X, SlidersHorizontal } from "lucide-react";
import { age } from "./data";
import { events } from "./legacy/events";
import { chapters } from "./legacy/chapters";

type Moment = (typeof events)[number];
function highlights(list: Moment[]) {
  const picks = new Set<string>();
  for (const date of [
    ...chapters.map((ch) => ch.date),
    "2018-04-03",
    "2022-11-24",
    "2024-09-05",
    "2017-06-03",
    ...list.map((e) => e[0]).reverse(),
  ]) {
    if (list.some((e) => e[0] === date)) picks.add(date);
    if (picks.size === 7) break;
  }
  return Array.from(picks);
}
async function paint(
  canvas: HTMLCanvasElement,
  birth: string,
  list: Moment[],
  active: () => boolean,
) {
  const photo = new Image();
  photo.src = "/hero.webp";
  await Promise.allSettled([
    photo.decode(),
    document.fonts.load("100px Anton"),
    document.fonts.load('42px "Manrope Variable"'),
    document.fonts.load('64px "Oooh Baby"'),
  ]);
  if (!active()) return;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#0a0909";
  c.fillRect(0, 0, 1080, 1920);
  if (photo.naturalWidth) {
    const scale = Math.max(
      1080 / photo.naturalWidth,
      835 / photo.naturalHeight,
    );
    c.drawImage(
      photo,
      1080 - photo.naturalWidth * scale,
      0,
      photo.naturalWidth * scale,
      photo.naturalHeight * scale,
    );
  }
  const shade = c.createLinearGradient(0, 0, 0, 850);
  shade.addColorStop(0, "#0a090952");
  shade.addColorStop(0.36, "#0a09091a");
  shade.addColorStop(0.53, "#0a09098f");
  shade.addColorStop(0.99, "#0a0909");
  c.fillStyle = shade;
  c.fillRect(0, 0, 1080, 1920);
  const white = "#faf6ee",
    gold = "#d7b678",
    red = "#ee2738";
  function text(
    font: string,
    color: string,
    x: number,
    y: number,
    str: string,
    width = 930,
  ) {
    c.font = font;
    c.fillStyle = color;
    c.fillText(str, x, y, width);
  }
  const label = '700 29px "Manrope Variable"';
  text("67px Anton", red, 74, 132, "7");
  text("42px Anton", white, 127, 128, "DEAR CRISTIANO");
  text("126px Anton", white, 70, 490, "MY RONALDO");
  text("126px Anton", white, 70, 634, "ERA");
  text("126px Anton", red, 73 + c.measureText("ERA").width, 634, ".");
  text(
    label,
    gold,
    76,
    732,
    list.length === 1 ? "THE MOMENT I REMEMBER" : "THE MOMENTS I REMEMBER",
  );
  const roomy = list.length <= 3;
  const stride = 840 / Math.max(1, list.length);
  let y = list.length === 1 ? 890 : 842;
  for (const [d, title, story, chapter] of list) {
    c.fillStyle = "#ffffff35";
    c.fillRect(76, y - (list.length === 1 ? 115 : 74), 928, 2);
    if (roomy) {
      const single = list.length === 1;
      text(single ? "104px Anton" : "55px Anton", gold, 76, y, d.slice(0, 4));
      text(
        single ? "66px Anton" : "48px Anton",
        white,
        single ? 76 : 214,
        single ? y + 112 : y,
        title,
        single ? 925 : 595,
      );
      c.textAlign = "right";
      text(label, white, 1004, y, "AGE " + age(birth, d));
      c.textAlign = "left";
      if (single)
        text(label, gold, 76, y + 184, chapters[chapter].club.toUpperCase());
      const lineLimit = single ? 6 : list.length === 2 ? 6 : 4;
      const size = single ? 45 : list.length === 2 ? 36 : 31;
      const font = "italic " + size + "px Georgia";
      c.font = font;
      let lines: string[] = [];
      for (const word of story.split(" ")) {
        const last = lines.length - 1;
        if (last < 0 || c.measureText(lines[last] + " " + word).width > 924)
          lines.push(word);
        else lines[last] += " " + word;
      }
      lines
        .slice(0, lineLimit)
        .forEach((line, i) =>
          text(
            font,
            white,
            76,
            y + (single ? 284 : 64) + i * size * 1.36,
            line + (i === lineLimit - 1 && lines.length > lineLimit ? "…" : ""),
          ),
        );
    } else {
      text("45px Anton", gold, 76, y, d.slice(0, 4));
      text('600 38px "Manrope Variable"', white, 217, y, title, 590);
      c.textAlign = "right";
      text(label, white, 1004, y, "AGE " + age(birth, d));
      c.textAlign = "left";
      if (list.length <= 5)
        text(
          '28px "Manrope Variable"',
          gold,
          217,
          y + 49,
          chapters[chapter].club,
        );
    }
    y += stride;
  }
  text('74px "Oooh Baby"', gold, 76, 1698, "With love, The World.");
  text(
    '600 25px "Manrope Variable"',
    white,
    76,
    1794,
    "DEARCRISTIANO.COM     /     INDEPENDENT FAN TRIBUTE",
  );
}
function save(canvas: HTMLCanvasElement) {
  const link = document.createElement("a");
  link.download = "Dear-Cristiano.png";
  link.href = canvas.toDataURL();
  link.click();
}
export async function downloadEra(birth: string) {
  const list = events.filter(([date]) => date >= birth);
  if (!list.length) return;
  const dates = highlights(list);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  await paint(
    canvas,
    birth,
    list.filter((e) => dates.includes(e[0])),
    () => true,
  );
  save(canvas);
}
export function StoryDesigner({
  birth,
  list,
}: {
  birth: string;
  list: Moment[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const [selected, set] = useState(() => highlights(list));
  const [search, filter] = useState("");
  const [picked, review] = useState(false);
  const [open, show] = useState(false);
  const [ready, rendered] = useState(false);
  const moments = list.filter(([d]) => selected.includes(d));
  useEffect(() => {
    if (!open) return;
    let active = true;
    rendered(false);
    paint(
      preview.current!,
      birth,
      list.filter((e) => selected.includes(e[0])),
      () => active,
    ).then(() => {
      if (active) rendered(true);
    });
    return () => {
      active = false;
    };
  }, [selected, open, birth, list]);
  const choices = (picked ? moments : list).filter(([day, title, , i]) =>
    (day + " " + title + " " + chapters[i].club)
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  return (
    <>
      <button
        className="primary"
        onClick={() => {
          show(true);
          dialog.current?.showModal();
        }}
      >
        <SlidersHorizontal size={17} />
        Create Instagram Story
      </button>
      <dialog
        aria-labelledby="storyTitle"
        className="storyEditor"
        ref={dialog}
        onClose={() => show(false)}
      >
        <div className="lineup">
          <h3 id="storyTitle">
            My Ronaldo Era<span>.</span>
          </h3>
          <button
            aria-label="Close Story editor"
            className="round"
            onClick={() => dialog.current?.close()}
          >
            <X size={18} />
          </button>
        </div>
        <div className="storyBody">
          <canvas
            ref={preview}
            width={1080}
            height={1920}
            role="img"
            aria-label={
              "Your story. " +
              moments
                .map(([day, t]) => t + ", age " + age(birth, day))
                .join(". ")
            }
          />
          <div className="storyOptions">
            <div className="lineup">
              <small className="kicker" aria-live="polite">
                {selected.length} / 7 moments
              </small>
              <button
                className="textLink"
                onClick={() => {
                  set(selected.length ? [] : highlights(list));
                  review(false);
                  filter("");
                }}
              >
                {selected.length ? "Clear all" : "Choose highlights"}
              </button>
            </div>
            <p>
              {selected.length === 7
                ? "Remove a moment to make room for another."
                : "Choose up to seven moments. Your Story shows your age at each one."}
            </p>
            <div className="storySearch">
              <input
                type="search"
                aria-label="Search career moments"
                placeholder="Year, club or memory"
                value={search}
                onChange={(e) => filter(e.target.value)}
              />
              <button
                className="chip"
                aria-pressed={picked}
                disabled={!selected.length}
                onClick={() => {
                  review(!picked);
                  filter("");
                }}
              >
                {picked ? "Show all" : "Selected"}
              </button>
            </div>
            <div className="storyList">
              {choices.length ? (
                choices.map(([date, title]) => {
                  const on = selected.includes(date);
                  return (
                    <button
                      key={date}
                      aria-pressed={on}
                      disabled={!on && selected.length === 7}
                      onClick={() => {
                        if (on && selected.length === 1) review(false);
                        set(
                          on
                            ? selected.filter((d) => d !== date)
                            : [...selected, date],
                        );
                      }}
                    >
                      <span>{on && <Check size={15} />}</span>
                      <span>
                        {title}
                        <small>
                          {date} · Age {age(birth, date)}
                        </small>
                      </span>
                    </button>
                  );
                })
              ) : (
                <small>No matching moments.</small>
              )}
            </div>
            <button
              className="primary"
              disabled={!selected.length || !ready}
              onClick={() => save(preview.current!)}
            >
              <Download size={16} /> Download Story
            </button>
            <small>1080 × 1920 PNG · Your birth date stays private.</small>
          </div>
        </div>
      </dialog>
    </>
  );
}
