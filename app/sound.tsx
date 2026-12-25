"use client";
import { createContext, useContext, useRef, useState } from "react";
import { AudioLines } from "lucide-react";
const SoundContext = createContext({ playing: false, toggle: () => {} });
export function SoundProvider({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, set] = useState(false);
  function toggle() {
    const el = ref.current!;
    if (el.paused) void el.play().catch(() => set(false));
    else el.pause();
  }
  return (
    <SoundContext.Provider value={{ playing, toggle }}>
      <audio
        preload="none"
        loop
        ref={ref}
        src="/believe.mp3"
        aria-label="Cristiano Ronaldo on belief and hard work"
        onPlay={() => set(true)}
        onPause={() => set(false)}
      />
      {children}
    </SoundContext.Provider>
  );
}
export function SoundButton({ label = "Sound" }: { label?: string }) {
  const { playing, toggle } = useContext(SoundContext);
  return (
    <button className="sound" aria-pressed={playing} onClick={toggle}>
      <AudioLines size={21} color={playing ? "#e21b2c" : "currentColor"} />
      {label} {playing ? "On" : "Off"}
    </button>
  );
}
