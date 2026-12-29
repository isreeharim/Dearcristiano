"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Feather,
  Film,
  Lock,
  Shirt,
} from "lucide-react";
import Link from "next/link";
import { countries, country, Kind, Profile } from "./data";
import { events } from "./legacy/events";
import { destination } from "./destinations";
import { Photo } from "./site";
import { DraftTools, onSubmitted, resumeDraft } from "./keepsakes";
import { api } from "./client";

const formMeta = {
  Letter: [
    "Write your letter",
    "Start with the place you were watching, the people beside you, or the moment you jumped up.",
    "Submit for review",
  ],
  Photo: [
    "Add your photo",
    "Pick a photograph that tells your story. It can be a place, a shirt, or the people you watched with.",
    "Send my photo",
  ],
  Video: [
    "Seven seconds",
    "Record a short message on your phone, then choose it below. Your own words, in your own language.",
    "Send my video",
  ],
  Signature: [
    "Sign the jersey",
    "Use your name or a nickname. This is how it will appear on the shirt after approval.",
    "Sign the jersey",
  ],
  Capsule: [
    "Seal your message",
    "Your words stay private to you and the moderators until an official retirement announcement and a manual release.",
    "Seal message",
  ],
};
const prompts = [
  "Who was beside you when the ball went in?",
  "When did you first wear a seven on your back?",
  "When did watching him make you try again?",
  "What would you say if you had a minute with him?",
];
export function Prompt({ short = false }: { short?: boolean }) {
  const [n, set] = useState(0);
  return (
    <div className="prompt">
      <div className="lineup">
        <small className="kicker">
          {short ? "Try saying" : "A place to start"} · 0{n + 1} / 04
        </small>
        <span>
          <button
            type="button"
            aria-label="Previous prompt"
            onClick={() => set((n + 3) % 4)}
          >
            <ChevronLeft size={19} />
          </button>
          <button
            type="button"
            aria-label="Next prompt"
            onClick={() => set((n + 1) % 4)}
          >
            <ChevronRight size={19} />
          </button>
        </span>
      </div>
      <p aria-live="polite">
        {short
          ? [
              "“Cristiano, I still remember the night…”",
              "“I wore your number because…”",
              "“You taught me to…”",
              "“From my family to yours, thank you for…”",
            ][n]
          : prompts[n]}
      </p>
    </div>
  );
}
function Attachment({ kind }: { kind: Kind }) {
  const [url, setUrl] = useState(""),
    [warning, warn] = useState("");
  const video = kind === "Video";
  const input = useRef<HTMLInputElement>(null);
  function validate(error: string) {
    warn(error);
    input.current?.setCustomValidity(error);
  }
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  return (
    <div className="upload">
      <label>
        {video ? <Film size={21} /> : <Camera size={21} />}
        {video
          ? "Choose a 7-second video"
          : kind === "Letter"
            ? "Attach a photo (optional)"
            : "Choose a photograph"}
        <small>
          {video ? "MP4 · H.264 · 7 seconds" : "JPG, PNG or WebP"} · up to 4 MB
        </small>
        <input
          ref={input}
          name="file"
          type="file"
          required={kind !== "Letter"}
          accept={video ? "video/mp4" : "image/jpeg,image/png,image/webp"}
          onChange={(e) => {
            const f = e.target.files?.[0];
            validate(
              f && f.size > 4000000 ? "Choose a file smaller than 4 MB." : "",
            );
            setUrl(f && f.size <= 4000000 ? URL.createObjectURL(f) : "");
          }}
        />
      </label>
      {url &&
        (video ? (
          <video
            key={url}
            playsInline
            muted
            controls
            src={url}
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              validate(
                d >= 6.5 && d <= 7.1
                  ? ""
                  : "This clip is " +
                      d.toFixed(1) +
                      " seconds. Trim it to seven seconds before uploading.",
              );
            }}
          />
        ) : (
          <img src={url} alt="Your photo preview" />
        ))}
      {warning && <p role="alert">{warning}</p>}
      {(warning || url) && (
        <button
          className="textLink"
          type="button"
          onClick={() => {
            input.current!.value = "";
            validate("");
            setUrl("");
          }}
        >
          Remove file
        </button>
      )}
    </div>
  );
}
export function Identity({
  fan,
  onName,
}: {
  fan?: Profile;
  onName?: (name: string) => void;
}) {
  return fan ? (
    <p className="byline">
      From <b>{fan.name}</b> · {country(fan.country)}
    </p>
  ) : (
    <div className="identity">
      <label>
        Display name
        <input
          name="name"
          required
          maxLength={45}
          placeholder="Your name"
          onChange={(e) => onName?.(e.target.value)}
        />
      </label>
      <label>
        Country
        <select required name="country" defaultValue="">
          <option value="" disabled>
            Select country
          </option>
          {countries.map((c) => (
            <option key={c} value={c}>
              {country(c)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
export function Consent() {
  return (
    <>
      <small>
        Use a nickname for privacy. Your passport and deletion controls are tied
        to this browser. Keep its site data. Leave out private details and
        location metadata.{" "}
        <Link
          className="textLink"
          href="/privacy"
          target="_blank"
          rel="noopener"
        >
          Privacy &amp; controls
        </Link>
      </small>
      <label className="check">
        <input type="checkbox" name="consent" required />I consent to storage
        and public display of my name, country and approved contributions. I
        have permission to share any media.
      </label>
    </>
  );
}
export function Compose({
  view,
  kind,
  fan,
  close,
  done,
}: {
  view: string;
  kind: Kind;
  fan?: Profile;
  close?: () => void;
  done: () => void;
}) {
  const [name, setName] = useState(fan?.name || ""),
    [body, setBody] = useState(""),
    [memory, remember] = useState(""),
    [busy, send] = useState(false),
    [error, fail] = useState("");
  const info = destination(view),
    [title, lead, label] = formMeta[kind];
  const letter = kind === "Letter",
    capsule = kind === "Capsule";
  useEffect(() => {
    const saved = resumeDraft(kind);
    if (saved) {
      setBody(saved.body);
      remember(saved.memory);
      return;
    }
    if (letter)
      remember(
        events.find((e) => "#write-" + e[0] === location.hash)?.[1] || "",
      );
  }, [kind, letter]);
  return (
    <section className="compose">
      <div className="desk">
        {close ? (
          <button className="textLink" onClick={close}>
            <ArrowLeft size={16} /> Back to {view}
          </button>
        ) : (
          <Link className="textLink" href="/letters">
            <ArrowLeft size={16} /> All letters
          </Link>
        )}
        <h1>{title}</h1>
        <p>{lead}</p>
        <div className="deskArt">
          <Photo art={info.art} />
        </div>
        {(letter || capsule || kind === "Video") && (
          <Prompt short={kind === "Video"} />
        )}
      </div>
      <form
        method="post"
        className="paper"
        onSubmit={async (e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          send(true);
          fail("");
          try {
            await api("user", data);
            if (letter || capsule) onSubmitted(kind, body, memory);
            done();
          } catch (err) {
            fail((err as Error).message);
          } finally {
            send(false);
          }
        }}
      >
        <div className="lineup">
          <small className="kicker">
            Dear Cristiano · {capsule ? "Time capsule" : kind}
          </small>
          {capsule ? <Lock /> : kind === "Signature" ? <Shirt /> : <Feather />}
        </div>
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="action" value="submit" />
        <Identity fan={fan} onName={setName} />
        {letter && (
          <label>
            Favourite memory
            <input
              name="memory"
              value={memory}
              onChange={(e) => remember(e.target.value)}
              maxLength={300}
              required
              placeholder="The moment you’ll never forget"
              list="memories"
            />
            <datalist id="memories">
              {events.map(([d, t]) => (
                <option key={d} value={t}>
                  {d}
                </option>
              ))}
            </datalist>
          </label>
        )}
        {(letter || capsule) && (
          <label>
            <span className="hand">Dear Cristiano,</span>
            <textarea
              rows={6}
              required
              name="body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={3000}
              placeholder={
                capsule
                  ? "When you finally hang up your boots…"
                  : "I still remember…"
              }
            />
            <small className="text-right">
              {body.length.toLocaleString()} / 3,000
            </small>
          </label>
        )}
        {(letter || capsule) && (
          <DraftTools
            kind={kind}
            body={body}
            memory={memory}
            restore={(d) => {
              setBody(d.body);
              remember(d.memory);
            }}
          />
        )}
        {(letter || kind === "Photo" || kind === "Video") && (
          <Attachment kind={kind} />
        )}
        {kind === "Signature" && (
          <div className="signaturePreview">
            <small>Signature preview</small>
            <span className="hand">{name || "Your name"}</span>
          </div>
        )}
        <Consent />
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {busy ? "Sending…" : label}
          <ArrowRight size={17} />
        </button>
        <small>Every contribution is reviewed before publication.</small>
      </form>
    </section>
  );
}
export function Sent({ kind }: { kind: Kind }) {
  return (
    <section className="sent">
      <div className="seal">
        <Check size={34} />
      </div>
      <div className="eyebrow justify-center">Received · awaiting review</div>
      <h1>
        {kind === "Capsule" ? "Sealed with love" : "Thank you"}
        <span>.</span>
      </h1>
      <p>
        {kind === "Capsule"
          ? "Your words will stay sealed until the capsule opens."
          : "Your contribution is waiting for moderation."}{" "}
        View its status and manage it in your Fan Passport.
      </p>
      <Link className="primary" href="/fan-passport">
        View Fan Passport <ArrowRight size={17} />
      </Link>
      <Link href="/" className="textLink">
        Return home
      </Link>
    </section>
  );
}
