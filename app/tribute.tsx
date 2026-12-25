"use client";
import { useEffect, useState } from "react";
import {
  Globe,
  ChevronDown,
  BookUser,
  Feather,
  Menu,
  X,
  Play,
} from "lucide-react";
import { features } from "./data";
import { useRouter } from "next/navigation";
import { End, HomeIndex, useStats } from "./site";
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
export default function Tribute() {
  const [lang, setLang] = useState<keyof typeof languages>("EN"),
    t = languages[lang];
  const [menu, toggle] = useState("");
  const stats = useStats();
  const tally = useTally();
  const router = useRouter();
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
  const nav = (i: number) => (
    <Link key={i} href={pathFor(features[i])} onClick={() => toggle("")}>
      {i < 3 ? t[i + 1] : features[i]}
    </Link>
  );
  return (
    <main onClick={() => toggle("")}>
      <div className="pageProgress" aria-hidden />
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
            <Link className="passport" href="/fan-passport">
              <BookUser size={17} />
              {t[5]}
            </Link>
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
            <Link className="primary" href="/write">
              <Feather size={19} />
              {t[11]}
            </Link>
            <Link href="/legacy" className="secondary">
              <Play size={15} fill="currentColor" />
              {t[12]}
            </Link>
          </div>
        </div>
        <GoalJump lang={lang} goals={tally.score.goals} />
        <div className="base">
          <Link className="live" href="/statistics">
            <i />
            {stats ? (
              <>
                <b>{stats.letters.toLocaleString()}</b>{" "}
                {stats.letters === 1
                  ? lang === "EN"
                    ? "letter"
                    : "carta"
                  : t[15]}
                <em />
                <b>{stats.countries}</b>{" "}
                {stats.countries === 1
                  ? lang === "EN"
                    ? "country"
                    : "país"
                  : t[16]}
              </>
            ) : (
              "Global statistics"
            )}
          </Link>
          <SoundButton label={t[14]} />
        </div>
      </section>
      <GoalCounter lang={lang} {...tally} />
      <HomeIndex stats={stats} quote={t[17]} from={t[18]} />
      <End />
    </main>
  );
}
