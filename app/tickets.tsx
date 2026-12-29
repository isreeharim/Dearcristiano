"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Download,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { matches } from "./matches";

const labels = {
  EN: [
    "Seven matches",
    "Where were",
    "you?",
    "Who was beside you?",
    "Dad and me, on the sofa",
    "Save ticket",
    "Write about this match",
    "Your words stay on this device.",
  ],
  PT: [
    "Sete jogos",
    "Onde",
    "estavas?",
    "Quem estava ao teu lado?",
    "Eu e o meu pai, no sofá",
    "Guardar bilhete",
    "Escrever sobre o jogo",
    "As tuas palavras ficam neste dispositivo.",
  ],
  ES: [
    "Siete partidos",
    "¿Dónde",
    "estabas?",
    "¿Quién estaba a tu lado?",
    "Mi padre y yo, en el sofá",
    "Guardar entrada",
    "Escribir sobre el partido",
    "Tus palabras se quedan en este dispositivo.",
  ],
};

function paint(canvas: HTMLCanvasElement, i: number, note: string) {
  const [date, city, venue, a, b, result, detail, competition, color] =
    matches[i];
  const c = canvas.getContext("2d")!;
  const ink = "#1c2022",
    paper = "#f0e7d3";
  const stamp = date.split("-").reverse().join(".");
  const strong = "Anton, sans-serif",
    copy = '"Manrope Variable",sans-serif',
    script = '"Caveat",cursive';
  function rect(x: number, y: number, w: number, h: number, fill: string) {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
  }
  function type(
    text: string,
    x: number,
    y: number,
    font: string,
    fill = ink,
    align: CanvasTextAlign = "left",
    max = 1400,
  ) {
    c.font = font;
    c.fillStyle = fill;
    c.textAlign = align;
    c.fillText(text, x, y, max);
  }
  c.clearRect(0, 0, 1680, 860);
  c.save();
  // The perforations and torn edge are transparent in the download too.
  c.beginPath();
  c.rect(0, 0, 1680, 860);
  for (const x of [0, 1680])
    for (let y = 20; y < 860; y += 40) {
      c.moveTo(x + 10, y);
      c.arc(x, y, 10, 0, Math.PI * 2);
    }
  for (const y of [0, 860]) {
    c.moveTo(1412, y);
    c.arc(1374, y, 38, 0, Math.PI * 2);
  }
  c.clip("evenodd");
  rect(0, 0, 1680, 860, paper);
  rect(0, 0, 1680, 128, color);
  rect(0, 748, 1680, 112, color);
  for (let k = 0; k < 45; k++) {
    c.strokeStyle = color + "12";
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(695, 410, 220 + k * 15, 85 + k * 6, 0.11, 0, Math.PI * 2);
    c.stroke();
  }
  type(competition.toUpperCase(), 66, 84, "800 46px " + copy, paper);
  type(
    "0" + (i + 1) + " / 07",
    1306,
    84,
    "bold 43px monospace",
    paper,
    "right",
  );
  type(city.toUpperCase(), 62, 278, "131px " + strong, color, "left", 750);
  type(stamp, 1306, 260, "bold 76px monospace", ink, "right", 480);
  rect(65, 318, 1240, 3, ink);
  type(a.toUpperCase(), 66, 461, "94px " + strong, ink, "left", 482);
  type(b.toUpperCase(), 1304, 461, "94px " + strong, ink, "right", 482);
  type(result, 685, 462, "116px " + strong, color, "center", 227);
  type(
    detail.toUpperCase(),
    685,
    548,
    "bold 37px monospace",
    ink,
    "center",
    1220,
  );
  rect(65, 589, 1240, 3, ink);
  type(
    note.trim() || "Dear Cristiano,",
    68,
    698,
    "500 95px " + script,
    "#263b65",
    "left",
    1210,
  );
  type(venue.toUpperCase(), 65, 823, "800 43px " + copy, paper, "left", 730);
  type("DEARCRISTIANO.COM", 1308, 823, "bold 39px monospace", paper, "right");
  type("SEAT", 1515, 84, "bold 46px monospace", paper, "center");
  type("7", 1515, 469, "335px " + strong, color, "center");
  // Decorative stub, never a real admission barcode.
  let x = 1415;
  const serial = date.replaceAll("-", "");
  for (let n = 0; x < 1610; n++) {
    const w = 3 + ((Number(serial[n % 8]) + n) % 8);
    rect(x, 533, w, 115, ink);
    x += w + 4 + (n % 4);
  }
  type(serial, 1515, 701, "bold 36px monospace", ink, "center");
  type("SOUVENIR", 1515, 819, "bold 37px monospace", paper, "center");
  c.setLineDash([14, 14]);
  c.strokeStyle = "#0a0a0a75";
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(1374, 0);
  c.lineTo(1374, 860);
  c.stroke();
  c.restore();
}

export function Tickets({ lang }: { lang: keyof typeof labels }) {
  const [index, pick] = useState(2),
    [notes, set] = useState<string[]>(() => matches.map(() => ""));
  const [ready, loaded] = useState(false),
    [status, message] = useState("");
  const ticket = useRef<HTMLCanvasElement>(null);
  const note = notes[index],
    t = labels[lang];
  const [date, city, venue, a, b, score, detail, competition] = matches[index];
  useEffect(() => {
    function follow() {
      const n = matches.findIndex(
        ([date]) => location.hash === "#match-" + date,
      );
      if (n !== -1) {
        pick(n);
        message("");
        document
          .getElementById("tickets")
          ?.scrollIntoView({ behavior: "instant" });
      }
    }
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  useEffect(() => {
    const el = ticket.current!;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        Promise.allSettled(
          ["100px Anton", "500 90px Caveat", '800 40px "Manrope Variable"'].map(
            (font) => document.fonts.load(font),
          ),
        ).then(() => loaded(true));
      },
      { rootMargin: "400px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (ready && ticket.current) paint(ticket.current, index, note);
  }, [index, note, ready]);
  function change(n: number) {
    const next = (n + matches.length) % matches.length;
    pick(next);
    message("");
    history.replaceState(history.state, "", "#match-" + matches[next][0]);
  }
  function download() {
    ticket.current?.toBlob((blob) => {
      if (!blob) {
        message("Download unavailable. Please try again.");
        return;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "Dear-Cristiano-" + city + "-" + date + ".png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    });
  }
  return (
    <section id="tickets" className="ticketDesk" aria-labelledby="ticketTitle">
      <div className="ticketHeading">
        <span className="eyebrow">{t[0]} &nbsp; / &nbsp; 2008 — 2025</span>
        <h2 id="ticketTitle">
          {t[1]} <em>{t[2]}</em>
        </h2>
      </div>
      <div className="ticketDisplay">
        <div className="ticketPaper">
          <canvas width="1680" height="860" aria-hidden="true" ref={ticket} />
        </div>
        <p aria-live="polite" className="sr-only">
          {competition}, {date}, {venue}, {city}. {a} {score} {b}. {detail}.{" "}
          {note}
        </p>
        <div className="ticketPicker">
          <button
            className="round"
            aria-label="Previous match"
            onClick={() => change(index - 1)}
          >
            <ChevronLeft size={17} />
          </button>
          <div>
            {matches.map(([key, place], i) => (
              <button
                aria-pressed={index === i}
                aria-label={place + " " + key}
                key={key}
                onClick={() => change(i)}
              >
                {key.slice(0, 4)}
              </button>
            ))}
          </div>
          <button
            className="round"
            aria-label="Next match"
            onClick={() => change(index + 1)}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      <div className="ticketForm">
        <label htmlFor="ticketNote">{t[3]}</label>
        <input
          id="ticketNote"
          maxLength={38}
          autoComplete="off"
          value={note}
          placeholder={t[4]}
          onChange={(e) => {
            set(notes.map((v, i) => (i === index ? e.target.value : v)));
            message("");
          }}
        />
        <small role="status">{status || t[7]}</small>
        <div>
          <button className="primary" onClick={download} disabled={!ready}>
            <Download size={17} />
            {t[5]}
          </button>
          <Link href={"/write#write-" + date}>
            {t[6]} <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
