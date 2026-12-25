"use client";
import { useEffect, useState, useRef } from "react";
import {
  Globe,
  ChevronDown,
  BookUser,
  Feather,
  ArrowDown,
  Menu,
  X,
  ArrowUpRight,
  Play,
  Heart,
  AudioLines,
  Mail,
  Earth,
  Shirt,
  Camera,
  Calendar,
  Video,
  Lock,
  History,
} from "lucide-react";
import { features, Stats } from "./data";
import dynamic from "next/dynamic";
import Image from "next/image";
const Panel = dynamic(() => import("./panel"), {
  loading: () => <p>Loading…</p>,
});
const icons = [
  Mail,
  Earth,
  History,
  Camera,
  Calendar,
  Video,
  Shirt,
  Lock,
  BookUser,
];
const languages = {
  EN: [
    "Home",
    "Letters",
    "Fan Earth",
    "The Legacy",
    "More",
    "Fan Passport",
    "A global fan tribute",
    "Dear",
    "You gave us a lifetime of memories.",
    "Now it’s our turn to give you something back.",
    "With love, The World.",
    "Write Your Letter",
    "Explore the Legacy",
    "Scroll to explore",
    "Sound",
    "letters",
    "countries",
    "While you were creating history, you were creating our childhood.",
    "From the world to Madeira",
  ],
  PT: [
    "Início",
    "Cartas",
    "Planeta",
    "O Legado",
    "Mais",
    "Passaporte",
    "Uma homenagem mundial",
    "Querido",
    "Deste-nos uma vida de memórias.",
    "Agora é a nossa vez de retribuir.",
    "Com amor, O Mundo.",
    "Escreve a tua carta",
    "Explora o legado",
    "Desliza para explorar",
    "Som",
    "cartas",
    "países",
    "Enquanto fazias história, criavas a nossa infância.",
    "Do mundo para a Madeira",
  ],
  ES: [
    "Inicio",
    "Cartas",
    "Planeta",
    "El legado",
    "Más",
    "Pasaporte",
    "Un homenaje mundial",
    "Querido",
    "Nos diste toda una vida de recuerdos.",
    "Ahora nos toca devolverte algo.",
    "Con amor, El Mundo.",
    "Escribe tu carta",
    "Explora el legado",
    "Desliza para explorar",
    "Sonido",
    "cartas",
    "países",
    "Mientras hacías historia, creabas nuestra infancia.",
    "Del mundo a Madeira",
  ],
};
export default function Tribute({ letter = "" }: { letter?: string }) {
  const [lang, setLang] = useState<keyof typeof languages>("EN"),
    t = languages[lang];
  const [view, set] = useState(letter ? "Read" : ""),
    [menu, toggle] = useState(""),
    [sound, play] = useState(false),
    [stats, update] = useState<Stats>();
  const audio = useRef<HTMLAudioElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  function open(v: string) {
    toggle("");
    set(v);
    if (!v && letter) history.replaceState({}, "", "/");
  }
  useEffect(() => {
    const d = dialog.current!;
    if (view) {
      if (!d.open) d.showModal();
      d.scrollTop = 0;
      document.body.style.overflow = "hidden";
    } else {
      d.close();
      document.body.style.overflow = "";
    }
  }, [view]);
  useEffect(() => {
    document.documentElement.lang = lang.toLowerCase();
  }, [lang]);
  useEffect(() => {
    const load = () =>
      fetch("/api?mode=stats")
        .then((r) => r.ok && r.json())
        .then((s) => s && update(s))
        .catch(() => {});
    load();
    const timer = setInterval(load, 20000);
    return () => clearInterval(timer);
  }, [view]);
  useEffect(() => {
    if (location.hash === "#admin") set("Admin");
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle("");
    };
    window.addEventListener("keydown", key);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      import("gsap").then(({ gsap }) =>
        gsap.fromTo(
          ".intro>*",
          { y: 14 },
          { y: 0, duration: 0.85, stagger: 0.055, ease: "power3.out" },
        ),
      );
    return () => window.removeEventListener("keydown", key);
  }, []);
  const nav = (i: number) => (
    <button key={i} onClick={() => open(features[i])}>
      {i < 3 ? t[i + 1] : features[i]}
    </button>
  );
  return (
    <main onClick={() => toggle("")}>
      <section className="hero">
        <div className="art">
          <Image
            src="/hero.webp"
            alt="Illustration of Cristiano Ronaldo in Portugal’s number 7 shirt under stadium lights"
            fill
            priority
            unoptimized
          />
        </div>
        <header onClick={(e) => e.stopPropagation()}>
          <a className="brand" href="/">
            <img width="36" height="43" src="/icon.svg" alt="" />
            Dear Cristiano
          </a>
          <nav>
            <a href="/" className="active">
              {t[0]}
            </a>
            {[0, 1, 2].map(nav)}
            <div className="relative">
              <button onClick={() => toggle(menu === "more" ? "" : "more")}>
                {t[4]} <ChevronDown size={14} />
              </button>
              {menu === "more" && <aside>{[3, 4, 5, 6, 7].map(nav)}</aside>}
            </div>
          </nav>
          <div className="tools">
            <div className="relative">
              <button onClick={() => toggle(menu === "lang" ? "" : "lang")}>
                <Globe size={17} />
                {lang}
                <ChevronDown size={13} />
              </button>
              {menu === "lang" && (
                <aside>
                  {Object.keys(languages).map((l, i) => (
                    <button
                      key={l}
                      onClick={() => {
                        setLang(l as keyof typeof languages);
                        toggle("");
                      }}
                    >
                      {["English", "Português", "Español"][i]}
                    </button>
                  ))}
                </aside>
              )}
            </div>
            <button className="passport" onClick={() => open("Fan Passport")}>
              <BookUser size={17} />
              {t[5]}
            </button>
            <button
              aria-label="Navigation"
              className="mobile"
              onClick={() => toggle(menu === "mobile" ? "" : "mobile")}
            >
              {menu === "mobile" ? <X /> : <Menu />}
            </button>
            {menu === "mobile" && (
              <aside>{features.map((_, i) => nav(i))}</aside>
            )}
          </div>
        </header>
        <div className="intro">
          <div className="eyebrow">
            <i />
            {t[6]}
          </div>
          <h1>
            {t[7]}
            <br />
            Cristiano<span>,</span>
          </h1>
          <p>
            {t[8]}
            <br />
            {t[9]}
          </p>
          <div className="sign">
            {t[10]}{" "}
            <svg
              width="39"
              height="38"
              viewBox="0 0 52 50"
              fill="none"
              aria-hidden
            >
              <path
                d="M19 44C9 29 0 13 9 10Q16 6 23 23C32 5 50 -4 46 10C44 20 21 38 17 46Q25 37 36 28"
                stroke="#ed2030"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="actions">
            <button className="primary" onClick={() => open("Write")}>
              <Feather size={19} />
              {t[11]}
            </button>
            <button className="secondary" onClick={() => open("The Legacy")}>
              <Play size={15} fill="currentColor" />
              {t[12]}
            </button>
          </div>
        </div>
        <div className="base">
          <button className="live" onClick={() => open("Statistics")}>
            <i />
            {stats ? (
              <>
                <b>{stats.letters.toLocaleString()}</b> {t[15]}
                <em />
                <b>{stats.countries}</b> {t[16]}
              </>
            ) : (
              "Global statistics"
            )}
          </button>
          <a className="scroll" href="#world">
            <ArrowDown size={17} />
            {t[13]}
          </a>
          <audio
            preload="none"
            loop
            ref={audio}
            src="/believe.mp3"
            aria-label="Cristiano Ronaldo on belief and hard work"
            onPlay={() => play(true)}
            onPause={() => play(false)}
          />
          <button
            className="sound"
            aria-pressed={sound}
            onClick={() =>
              sound ? audio.current?.pause() : audio.current?.play()
            }
          >
            <AudioLines size={21} color={sound ? "#e21b2c" : "currentColor"} />
            {t[14]} {sound ? "On" : "Off"}
          </button>
        </div>
      </section>
      <section id="world">
        <div className="eyebrow justify-center">
          <Heart size={16} color="#e21b2c" /> {t[18]}
        </div>
        <h2>“{t[17]}”</h2>
        <div className="grid md:grid-cols-3 gap-3">
          {features.map((f, i) => {
            const Icon = icons[i];
            return (
              <button key={f} onClick={() => open(f)}>
                <Icon />
                {f}
                <ArrowUpRight className="ml-auto" />
              </button>
            );
          })}
        </div>
        <button
          className="primary mx-auto mt-9"
          onClick={() => open("Statistics")}
        >
          Global statistics <ArrowUpRight size={16} />
        </button>
      </section>
      <footer>
        Independent fan-made tribute. No official affiliation with Cristiano
        Ronaldo.{" "}
        <button onClick={() => open("Privacy")}>Privacy & credits</button>
      </footer>
      <dialog
        ref={dialog}
        aria-label={view}
        onCancel={() => open("")}
        onClick={(e) => {
          if (e.target === dialog.current) open("");
        }}
      >
        <div className="sheet">
          <button aria-label="Close" className="close" onClick={() => open("")}>
            <X size={20} />
          </button>
          {view && (
            <Panel
              key={view}
              view={view}
              open={open}
              stats={stats}
              letter={letter}
            />
          )}
        </div>
      </dialog>
    </main>
  );
}
