"use client";
import { useEffect, useState } from "react";
import {
  Globe,
  ChevronDown,
  BookUser,
  Feather,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Play,
} from "lucide-react";
import { features } from "./data";
import { useRouter } from "next/navigation";
import { Tickets } from "./tickets";
import { Brand, End, HomeIndex, useStats } from "./site";
import { pathFor } from "./destinations";
import { GoalCounter, GoalJump, useTally } from "./goal-counter";
import { SoundButton } from "./sound";
import Link from "next/link";
import Image from "next/image";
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
    "Contributions",
    "Read the letters",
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
    "Contributos",
    "Ler as cartas",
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
    "Aportes",
    "Leer las cartas",
  ],
};
const frames = [
  { name: "Portugal · 7", src: "/hero.webp" },
  { name: "Manchester United", src: "/legacy/early.webp" },
  { name: "Real Madrid", src: "/legacy/early.webp" },
  { name: "Portugal · Euro 2016", src: "/legacy/cup.webp" },
];

function CoverPrints({
  frame,
  show,
}: {
  frame: number;
  show: (i: number) => void;
}) {
  return (
    <div className="prints" role="group" aria-label="Cover illustrations">
      <button
        aria-label="Previous cover"
        onClick={() => show((frame + frames.length - 1) % frames.length)}
      >
        <ChevronLeft size={19} />
      </button>
      {frames.map(({ name, src }, i) => (
        <button
          className={"print shot" + i}
          key={name}
          aria-label={name}
          title={name}
          aria-pressed={frame === i}
          onClick={() => show(i)}
        >
          <span style={{ backgroundImage: "url(" + src + ")" }} />
        </button>
      ))}
      <button
        aria-label="Next cover"
        onClick={() => show((frame + 1) % frames.length)}
      >
        <ChevronRight size={19} />
      </button>
    </div>
  );
}

export default function Tribute() {
  const [lang, setLang] = useState<keyof typeof languages>("EN"),
    t = languages[lang];
  const [menu, toggle] = useState("");
  const [frame, show] = useState(0);
  const stats = useStats();
  const tally = useTally();
  const router = useRouter();
  useEffect(() => {
    try {
      const pref = localStorage.getItem("dc:language");
      if (pref === "EN" || pref === "PT" || pref === "ES") setLang(pref);
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang.toLowerCase();
    return () => {
      document.documentElement.lang = "en";
    };
  }, [lang]);
  useEffect(() => {
    function redirect() {
      const hash = location.hash;
      if (hash === "#admin") router.replace("/admin");
      if (hash === "#era") router.replace("/my-ronaldo-era");
      if (hash.startsWith("#write")) router.replace("/write" + hash);
    }
    redirect();
    window.addEventListener("hashchange", redirect);
    return () => window.removeEventListener("hashchange", redirect);
  }, [router]);
  useEffect(() => {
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
  const postcards = (
    <Link href="/postcards" onClick={() => toggle("")}>
      {{ EN: "Postcards", PT: "Postais", ES: "Postales" }[lang]}
    </Link>
  );
  const nav = (i: number) => (
    <Link key={i} href={pathFor(features[i])} onClick={() => toggle("")}>
      {i < 3 ? t[i + 1] : features[i]}
    </Link>
  );
  return (
    <main onClick={() => toggle("")}>
      <a className="skip" href="#opening">
        Skip navigation
      </a>
      <div className="pageProgress" aria-hidden />
      <section className="hero">
        <div className={"art shot" + frame}>
          <Image
            src={frames[frame].src}
            alt={"Cristiano Ronaldo · " + frames[frame].name}
            fill
            fetchPriority="high"
            loading="eager"
            unoptimized
          />
        </div>
        <header onClick={(e) => e.stopPropagation()}>
          <Brand />
          <nav>
            <a href="/" className="active" aria-current="page">
              {t[0]}
            </a>
            {[0, 1, 2].map(nav)}
            {postcards}
            <div className="relative">
              <button
                aria-expanded={menu === "more"}
                onClick={() => toggle(menu === "more" ? "" : "more")}
              >
                {t[4]} <ChevronDown size={14} />
              </button>
              {menu === "more" && (
                <aside>
                  <a href="#tickets" onClick={() => toggle("")}>
                    {
                      { EN: "Match tickets", PT: "Bilhetes", ES: "Entradas" }[
                        lang
                      ]
                    }
                  </a>
                  {[3, 4, 5, 6, 7].map(nav)}
                </aside>
              )}
            </div>
          </nav>
          <div className="tools">
            <div className="relative">
              <button
                aria-expanded={menu === "lang"}
                onClick={() => toggle(menu === "lang" ? "" : "lang")}
              >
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
                        try {
                          localStorage.setItem("dc:language", l);
                        } catch {}
                        toggle("");
                      }}
                    >
                      {["English", "Português", "Español"][i]}
                    </button>
                  ))}
                </aside>
              )}
            </div>
            <Link className="passport" href="/fan-passport">
              <BookUser size={17} />
              {t[5]}
            </Link>
            <button
              aria-label="Navigation"
              aria-expanded={menu === "mobile"}
              className="mobile"
              onClick={() => toggle(menu === "mobile" ? "" : "mobile")}
            >
              {menu === "mobile" ? <X /> : <Menu />}
            </button>
            {menu === "mobile" && (
              <aside>
                {postcards}
                <a href="#tickets" onClick={() => toggle("")}>
                  {
                    { EN: "Match tickets", PT: "Bilhetes", ES: "Entradas" }[
                      lang
                    ]
                  }
                </a>
                {features.map((_, i) => nav(i))}
              </aside>
            )}
          </div>
        </header>
        <div className="intro" id="opening" tabIndex={-1}>
          <h1>
            <em>{t[7]}</em> Cristiano<span>,</span>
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
            <Link className="primary" href="/write">
              <Feather size={19} />
              {t[11]}
            </Link>
            <Link href="/legacy" className="secondary">
              <span>
                <Play size={12} fill="currentColor" />
              </span>
              {t[12]}
            </Link>
          </div>
        </div>
        <div className="base">
          <div className="listening">
            <SoundButton label={t[14]} />
            <GoalJump lang={lang} goals={tally.score.goals} />
          </div>
          <a className="descend" href="#world" aria-label={t[13]}>
            <svg
              width="19"
              height="38"
              viewBox="0 0 19 38"
              fill="none"
              aria-hidden
            >
              <path
                d="M9.5 1v34m-7-8 7 8 7-8"
                stroke="currentColor"
                strokeWidth="1.4"
              />
            </svg>
          </a>
          <CoverPrints frame={frame} show={show} />
        </div>
      </section>
      <HomeIndex
        stats={stats}
        quote={t[17]}
        from={t[18]}
        label={t[6]}
        labels={[t[19], t[16], t[15]]}
        read={t[20]}
      >
        <GoalCounter lang={lang} {...tally} />
        <Tickets lang={lang} />
      </HomeIndex>
      <End />
    </main>
  );
}
