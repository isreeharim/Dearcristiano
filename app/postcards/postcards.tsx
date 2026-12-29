"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Download, Play, Pause, RotateCcw } from "lucide-react";
import { End, SiteBar } from "../site";
import { scenes } from "./scenes";
import { printCard } from "./print";

export function Postcards() {
  const [index, select] = useState(0);
  const [messages, setMessages] = useState(() => scenes.map((s) => s.note));
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  const [seeking, setSeeking] = useState(false);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, report] = useState("");
  const [ready, init] = useState(false);
  const [autoplay, allow] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const scene = scenes[index];
  const note = messages[index];

  function choose(i: number) {
    select(i);
    setFailed(false);
    setPlaying(false);
    setSeeking(false);
    setDuration(0);
    setTime(0);
    report("");
  }

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function preference() {
      const connection = (
        navigator as Navigator & { connection?: { saveData?: boolean } }
      ).connection;
      allow(!motion.matches && !connection?.saveData);
      if (motion.matches) video.current?.pause();
    }
    function readHash() {
      choose(
        Math.max(
          0,
          scenes.findIndex((s) => "#" + s.id === location.hash),
        ),
      );
    }
    readHash();
    preference();
    init(true);
    window.addEventListener("hashchange", readHash);
    motion.addEventListener("change", preference);
    return () => {
      window.removeEventListener("hashchange", readHash);
      motion.removeEventListener("change", preference);
    };
  }, []);

  const pausedByUser = useRef(false);
  useEffect(() => {
    const el = video.current;
    if (!el || !ready) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && autoplay && !pausedByUser.current) {
          el.play().catch(() => {});
        } else if (!entry.isIntersecting) el.pause();
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [index, ready, autoplay]);

  function change(value: string) {
    setMessages((prev) => prev.map((m, i) => (i === index ? value : m)));
    report("");
  }

  function toggle() {
    const el = video.current;
    if (!el) return;
    if (el.paused) {
      pausedByUser.current = false;
      el.play().catch(() => {
        if (el.error) setFailed(true);
      });
    } else {
      pausedByUser.current = true;
      el.pause();
    }
  }

  async function save() {
    setSaving(true);
    report("");
    try {
      await printCard(scene, note, video.current);
      report("Postcard saved as a PNG.");
    } catch {
      report("Couldn’t save this frame. Try another scene.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="postcards">
      <SiteBar active="Postcards" />
      <section className="studio" aria-labelledby="studioTitle">
        <div className="studioTitle">
          <h1 id="studioTitle">
            Postcards <em>in light</em>
          </h1>
          <p>
            Choose a film, pause on a moment and leave a few words for
            Cristiano.
          </p>
        </div>
        <figure className="projection" aria-label={scene.description}>
          <div className="projectionScreen">
            {failed ? (
              <img
                src={"/postcards/" + scene.id + ".webp"}
                alt={scene.description}
              />
            ) : (
              <video
                ref={video}
                key={scene.id}
                src={ready ? "/postcards/" + scene.id + ".mp4" : undefined}
                poster={"/postcards/" + scene.id + ".webp"}
                width={600}
                height={726}
                muted
                loop
                playsInline
                preload="none"
                aria-label={scene.description}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
                onSeeking={() => setSeeking(true)}
                onSeeked={() => setSeeking(false)}
                onPlaying={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onError={() => setFailed(true)}
              />
            )}
            {!failed && (
              <div className="playback">
                <button
                  className="filmToggle"
                  onClick={toggle}
                  aria-label={playing ? "Pause film" : "Play film"}
                >
                  {playing ? (
                    <Pause size={18} fill="currentColor" />
                  ) : (
                    <Play size={18} fill="currentColor" />
                  )}
                </button>
                {duration > 0 && (
                  <input
                    type="range"
                    min={0}
                    max={duration}
                    step={0.01}
                    value={time}
                    aria-label="Choose a frame"
                    aria-valuetext={time.toFixed(2) + " seconds"}
                    onChange={(e) => {
                      const el = video.current;
                      if (!el) return;
                      pausedByUser.current = true;
                      el.pause();
                      setTime(e.target.valueAsNumber);
                      el.currentTime = e.target.valueAsNumber;
                    }}
                  />
                )}
              </div>
            )}
          </div>
          <figcaption aria-live="polite">
            <em>{scene.title}</em>
            <span>0{index + 1} / 04</span>
          </figcaption>
        </figure>
        <div className="studioEditor">
          <div className="filmChoices" role="group" aria-label="Choose a film">
            {scenes.map((s, i) => (
              <button
                key={s.id}
                aria-pressed={i === index}
                disabled={saving}
                onClick={() => {
                  if (i === index) return;
                  history.replaceState(history.state, "", "#" + s.id);
                  choose(i);
                }}
              >
                <img
                  alt=""
                  width={120}
                  height={145}
                  src={"/postcards/" + s.id + "-thumb.webp"}
                />
                {s.name}
              </button>
            ))}
          </div>
          {failed && (
            <p role="status">
              The film couldn’t play. You can still save the cover image.
            </p>
          )}
          <div className="noteHeading">
            <label htmlFor="postcardNote">Dear Cristiano,</label>
            <button
              aria-label="Restore original note"
              title="Restore original note"
              disabled={note === scene.note}
              onClick={() => change(scene.note)}
            >
              <RotateCcw size={16} />
            </button>
          </div>
          <textarea
            id="postcardNote"
            rows={3}
            maxLength={90}
            placeholder="The moment I still remember…"
            value={note}
            onChange={(e) => change(e.target.value)}
          />
          <div className="noteInfo">
            <small>Only on this device</small>
            <small>{note.length} / 90</small>
          </div>
          <div className="postcardActions">
            <button
              className="primary"
              disabled={saving || seeking || !note.trim()}
              onClick={save}
            >
              <Download size={17} />
              {saving ? "Saving…" : "Save postcard"}
            </button>
            <Link href={"/write#write-" + scene.date}>
              Write a letter <ArrowUpRight size={16} />
            </Link>
          </div>
          <small role="status">
            {feedback ||
              "Saves a still image of the current frame and your note."}
          </small>
          <Link className="filmCredit" href="/privacy#postcards">
            Film credits · CC BY-NC 4.0
          </Link>
        </div>
      </section>
      <End />
    </main>
  );
}
