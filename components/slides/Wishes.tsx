"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { mergeWishes } from "@/content/load";
import type { SlideProps, WishCard } from "@/content/types";
import { useAudio } from "@/hooks/useAudio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSlideTimeline } from "@/hooks/useSlideTimeline";
import { Flip } from "@/lib/gsap";

const INTRO_MS = 2800;

export function Wishes(props: SlideProps) {
  const wishes = mergeWishes(props.content, props.media);
  const solo = wishes.length === 1 && wishes[0]?.type === "video" && wishes[0].src ? wishes[0] : null;
  if (solo) return <SoloWish {...props} wish={solo} />;
  return <WishList {...props} />;
}

function SoloWish({ active, paused, wish, onAdvance }: SlideProps & { wish: WishCard }) {
  const audio = useAudio();
  const reduced = useReducedMotion();
  const introRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef(audio);
  const advanceRef = useRef(onAdvance);
  const moved = useRef(false);
  const [film, setFilm] = useState(false);
  const [blocked, setBlocked] = useState(false);

  advanceRef.current = onAdvance;

  useEffect(() => {
    audioRef.current = audio;
  }, [audio]);

  useEffect(() => {
    if (!active) setFilm(false);
  }, [active]);

  useEffect(() => {
    if (!active || film) return;
    const id = window.setTimeout(() => setFilm(true), reduced ? 400 : INTRO_MS);
    return () => window.clearTimeout(id);
  }, [active, film, reduced]);

  const holdBed = Boolean(film && active);

  useEffect(() => {
    audioRef.current.setBedPaused(holdBed);
    return () => {
      if (holdBed) audioRef.current.setBedPaused(false);
    };
  }, [holdBed]);

  useEffect(() => {
    if (!active) moved.current = false;
  }, [active]);

  useEffect(() => {
    const video = videoRef.current;
    if (!holdBed || !video) return;
    if (paused) {
      video.pause();
      return;
    }
    void video.play().then(() => setBlocked(false)).catch(() => setBlocked(true));
    return () => {
      video.pause();
    };
  }, [holdBed, paused]);

  useEffect(() => {
    const video = videoRef.current;
    if (!holdBed || !video) return;
    const done = () => {
      if (moved.current) return;
      moved.current = true;
      advanceRef.current?.();
    };
    video.addEventListener("ended", done);
    if (video.ended) done();
    return () => video.removeEventListener("ended", done);
  }, [holdBed]);

  useSlideTimeline(active, paused, (timeline, motionReduced) => {
    const intro = introRef.current;
    if (!intro || motionReduced) return;
    timeline.from(intro, { y: 18, opacity: 0, duration: 0.7, ease: "power3.out" });
  });

  return (
    <div className="slide-body wish-solo">
      {film && wish.src ? (
        <div className="wish-solo-film">
          <video ref={videoRef} src={wish.src} playsInline />
          {blocked ? (
            <button
              type="button"
              className="wish-film-mark"
              data-stop-nav="true"
              aria-label="Play wish"
              onClick={() => {
                setBlocked(false);
                audioRef.current.setBedPaused(true);
                void videoRef.current?.play().catch(() => setBlocked(true));
              }}
            >
              <svg width="22" height="22" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M5 3.5v9l8-4.5-8-4.5z" fill="currentColor" />
              </svg>
            </button>
          ) : null}
        </div>
      ) : (
        <div ref={introRef} className="wish-solo-copy">
          <h2>{wish.name}</h2>
          <p>Her wish.</p>
        </div>
      )}
    </div>
  );
}

const WAVE = [22, 34, 58, 40, 86, 62, 44, 96, 70, 36, 80, 54, 28, 74, 92, 48, 66, 38, 88, 52, 30, 78, 60, 42, 100, 56, 34, 84, 46, 68, 32, 90, 50, 26, 72, 44];

type ClipPhase = "idle" | "playing" | "paused" | "ended";

function WishList({ active, paused, content, media }: SlideProps) {
  const audio = useAudio();
  const wishes = mergeWishes(content, media);
  const [open, setOpen] = useState<WishCard | null>(null);
  const [phase, setPhase] = useState<ClipPhase>("idle");
  const [filmPaused, setFilmPaused] = useState(false);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const fullRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  useSlideTimeline(active, paused, (timeline, reduced) => {
    const cards = cardRefs.current.filter((node): node is HTMLButtonElement => Boolean(node));
    if (!cards.length || reduced) return;
    timeline.from(cards, { y: 24, opacity: 0, stagger: 0.08, duration: 0.8, ease: "power3.out" });
  });

  useEffect(() => {
    const video = videoRef.current;
    if (!video || open?.type !== "video") return;
    if (paused) {
      video.pause();
      return;
    }
    if (!video.ended) void video.play();
  }, [paused, open]);

  function expand(wish: WishCard, index: number) {
    const card = cardRefs.current[index];
    if (card) flipState.current = Flip.getState(card);
    flushSync(() => {
      setOpen(wish);
      setFilmPaused(false);
      setPhase(wish.type === "audio" && wish.src ? "playing" : "idle");
    });
    if (fullRef.current && flipState.current) {
      Flip.from(flipState.current, { targets: fullRef.current, duration: 0.7, ease: "power3.out", absolute: true });
    }
    if (wish.type === "audio" && wish.src) audio.playClip(wish.src, () => setPhase("ended"));
    if (wish.type === "video" && wish.src) {
      audio.duckBed(true);
      void videoRef.current?.play();
    }
  }

  function close() {
    const card = cardRefs.current.find((node) => node?.dataset.name === open?.name);
    if (fullRef.current && card) {
      const state = Flip.getState(fullRef.current);
      setOpen(null);
      Flip.from(state, { targets: card, duration: 0.55, ease: "power3.out", absolute: true });
    } else {
      setOpen(null);
    }
    setPhase("idle");
    setFilmPaused(false);
    audio.stopClip();
    audio.duckBed(false);
  }

  function toggleClip() {
    if (!open?.src) return;
    if (phase === "playing") {
      audio.pauseClip();
      setPhase("paused");
      return;
    }
    if (phase === "paused") {
      audio.resumeClip();
      setPhase("playing");
      return;
    }
    setPhase("playing");
    audio.playClip(open.src, () => setPhase("ended"));
  }

  function toggleFilm() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused && !video.ended) {
      video.pause();
      audio.duckBed(false);
      return;
    }
    if (video.ended) video.currentTime = 0;
    void video.play();
    audio.duckBed(true);
  }

  return (
    <div className="slide-body">
      <h2 className="display wish-title">Birthday wishes</h2>
      <div className="wish-list">
        {wishes.map((wish, index) => (
          <button
            key={`${wish.name}-${index}`}
            type="button"
            className="wish-card"
            data-stop-nav="true"
            data-name={wish.name}
            ref={(node) => { cardRefs.current[index] = node; }}
            onClick={() => expand(wish, index)}
          >
            <span className="wish-who">
              <span className="wish-person">{wish.name}</span>
              {wish.relation ? <span className="quiet">{wish.relation}</span> : null}
            </span>
            {wish.type === "video" || wish.type === "audio" ? (
              <span className="wish-mark" aria-hidden="true">
                {wish.type === "video" ? (
                  <svg width="14" height="14" viewBox="0 0 16 16">
                    <path d="M5.5 3.5v9l7.5-4.5-7.5-4.5z" fill="currentColor" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 16 16">
                    <path d="M3 7h2v2H3zM7 4h2v8H7zM11 6h2v4h-2z" fill="currentColor" />
                  </svg>
                )}
              </span>
            ) : null}
          </button>
        ))}
      </div>
      {open ? (
        <div ref={fullRef} className={open.type === "video" ? "wish-open is-film" : "wish-open"} data-stop-nav="true">
          <button type="button" className="wish-back" onClick={close}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M11 4L6 9l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Back
          </button>
          {open.type === "video" && open.src ? (
            <div className="wish-film" onClick={toggleFilm}>
              <video
                ref={videoRef}
                src={open.src}
                playsInline
                onPlay={() => setFilmPaused(false)}
                onPause={() => setFilmPaused(true)}
              />
              {filmPaused ? (
                <span className="wish-film-mark" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 16 16">
                    <path d="M5 3.5v9l8-4.5-8-4.5z" fill="currentColor" />
                  </svg>
                </span>
              ) : null}
              <div className="wish-caption">
                <p className="wish-name">{open.name}</p>
                {open.relation ? <p className="quiet">{open.relation}</p> : null}
                {open.caption ? <p className="wish-line">{open.caption}</p> : null}
              </div>
            </div>
          ) : (
            <div className="wish-voice">
              <div>
                <p className="wish-name">{open.name}</p>
                {open.relation ? <p className="quiet">{open.relation}</p> : null}
                {open.caption ? <p className="wish-line">{open.caption}</p> : null}
              </div>
              {open.type === "audio" && open.src ? (
                <>
                  <div className={phase === "playing" && !paused ? "wish-wave is-on" : "wish-wave"} aria-hidden="true">
                    {WAVE.map((height, index) => (
                      <span
                        key={index}
                        style={{ ["--h" as string]: `${height}%`, animationDelay: `${(index % 7) * 0.08}s` }}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    className="wish-play"
                    aria-label={phase === "playing" ? "Pause" : "Play"}
                    onClick={toggleClip}
                  >
                    {phase === "playing" ? (
                      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M4 3h3v10H4zM9 3h3v10H9z" fill="currentColor" />
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M5 3.5v9l8-4.5-8-4.5z" fill="currentColor" />
                      </svg>
                    )}
                  </button>
                </>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
