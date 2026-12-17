"use client";

import { useEffect, useRef, useState } from "react";
import { getMedia } from "@/content/media";
import { useAudio } from "@/hooks/useAudio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { PREVIEW_QUERY_ENABLED, releaseTime } from "@/lib/config";
import { PlayCue } from "@/components/ui/PlayCue";
import { gsap } from "@/lib/gsap";

function Digit({ value, reduced }: { value: string; reduced: boolean }) {
  return (
    <span className="roll-window">
      <span key={value} className={reduced ? "roll-digit" : "roll-digit is-rolling"}>{value}</span>
    </span>
  );
}

function Unit({ label, text, reduced, live }: { label: string; text: string; reduced: boolean; live?: boolean }) {
  return (
    <div className={live ? "unit is-live" : "unit"}>
      <div className="unit-face">
        {live && !reduced ? (
          <svg className="second-sweep" viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r="16" />
          </svg>
        ) : null}
        <div key={live ? text : label} className="unit-digits" aria-hidden="true">
          {text.split("").map((digit, index) => (
            <Digit key={`${label}-${index}`} value={digit} reduced={reduced} />
          ))}
        </div>
      </div>
      <div className="unit-label">{label}</div>
    </div>
  );
}

export function Countdown({ onDone }: { onDone: () => void }) {
  const audio = useAudio();
  const reduced = useReducedMotion();
  const [left, setLeft] = useState<number | null>(null);
  const [armed, setArmed] = useState(false);
  const groupRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const filmRef = useRef<HTMLVideoElement>(null);
  const started = useRef(false);
  const onDoneRef = useRef(onDone);
  const media = getMedia();
  const tracks = media.audio.countdown;
  const film = media.video.countdown;

  useEffect(() => {
    const node = filmRef.current;
    if (!node) return;
    if (reduced) {
      node.pause();
      return;
    }
    void node.play().catch(() => undefined);
  }, [reduced, film]);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    console.info("nice try, engineer");
    const startReveal = () => {
      if (started.current || !groupRef.current || !flashRef.current) return;
      started.current = true;
      const timeline = gsap.timeline({ onComplete: () => onDoneRef.current() });
      if (reduced) timeline.to(groupRef.current, { opacity: 0, duration: 0.3 });
      else timeline.to(groupRef.current, { scale: 0.86, opacity: 0, filter: "blur(10px)", duration: 0.9, ease: "power3.out" });
      timeline.to(flashRef.current, { opacity: 1, duration: 0.6, ease: "power3.out" }, "<0.15");
    };
    const tick = () => {
      const next = Math.max(0, releaseTime() - Date.now());
      setLeft(next);
      if (next <= 0) startReveal();
    };
    tick();
    const id = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [reduced]);

  const totalSeconds = Math.floor((left ?? 0) / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const dayText = left === null ? "--" : String(days).padStart(days > 99 ? 3 : 2, "0");
  const clock = (value: number) => (left === null ? "--" : String(value).padStart(2, "0"));

  return (
    <div
      className="slide countdown-slide"
      data-testid="countdown"
      onPointerDown={() => {
        if (armed || tracks.length === 0) return;
        setArmed(true);
        audio.startCountdown(tracks);
      }}
    >
      {film ? (
        <video
          ref={filmRef}
          className="countdown-film"
          src={film}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          aria-hidden="true"
        />
      ) : null}
      <div className="countdown-shade" />
      <div ref={groupRef} className="slide-body">
        <div className="countdown-card">
          <h1 className="display tilia">Something for you, Tilia</h1>
          <div className="units" aria-label="Time remaining">
            <Unit label="days" text={dayText} reduced={reduced} />
            <Unit label="hours" text={clock(hours)} reduced={reduced} />
            <Unit label="minutes" text={clock(minutes)} reduced={reduced} />
            <Unit label="seconds" text={clock(seconds)} reduced={reduced} live />
          </div>
          {armed ? (
            <p className="now-playing">{audio.nowPlaying}</p>
          ) : (
            <PlayCue
              onPlay={() => {
                setArmed(true);
                audio.startCountdown(tracks);
              }}
            />
          )}
          {PREVIEW_QUERY_ENABLED ? (
            <button
              type="button"
              className="countdown-skip"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => onDone()}
            >
              Preview
            </button>
          ) : null}
        </div>
      </div>
      <div ref={flashRef} className="flash" />
    </div>
  );
}
