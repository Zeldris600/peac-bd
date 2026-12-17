"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildDeck } from "@/components/deck";
import { loadContent, loadMedia, loadStats } from "@/content/load";
import { useAudio } from "@/hooks/useAudio";

export default function Story() {
  const content = loadContent();
  const stats = loadStats();
  const media = loadMedia();
  const slides = useMemo(() => buildDeck(content, stats, media), [content, stats, media]);
  const audio = useAudio();
  const audioRef = useRef(audio);
  useEffect(() => {
    audioRef.current = audio;
  }, [audio]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(0);
  const pinned = useRef(false);
  const hold = useRef(0);
  const startX = useRef(0);
  const startY = useRef(0);
  const ignore = useRef(false);
  const held = useRef(false);

  const go = useCallback((next: number) => {
    elapsedRef.current = 0;
    pinned.current = false;
    setIndex(Math.min(slides.length - 1, Math.max(0, next)));
    setElapsed(0);
    setPaused(false);
  }, [slides.length]);

  const togglePause = useCallback(() => {
    setPaused((value) => {
      pinned.current = !value;
      return !value;
    });
  }, []);

  useEffect(() => {
    audioRef.current.setHeld(paused);
  }, [paused]);

  useEffect(() => {
    const slide = slides[index];
    if (!slide || slide.manual || paused) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      elapsedRef.current += now - last;
      last = now;
      setElapsed(elapsedRef.current);
      if (elapsedRef.current >= slide.durationMs) {
        elapsedRef.current = 0;
        setElapsed(0);
        if (index < slides.length - 1) setIndex(index + 1);
        return;
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [index, paused, slides]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") go(index + 1);
      if (event.key === "ArrowLeft") go(index - 1);
      if (event.key === " ") {
        event.preventDefault();
        togglePause();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, togglePause]);

  useEffect(() => {
    const next = slides[index + 1];
    next?.preload.forEach((src) => {
      const image = new Image();
      image.src = src;
    });
  }, [index, slides]);

  const slide = slides[index];
  if (!slide) return null;

  return (
    <div
      className="phone-layer"
      onPointerDown={(event) => {
        if ((event.target as HTMLElement).closest("[data-stop-nav]")) {
          ignore.current = true;
          return;
        }
        ignore.current = false;
        held.current = false;
        startX.current = event.clientX;
        startY.current = event.clientY;
        hold.current = window.setTimeout(() => {
          held.current = true;
          setPaused(true);
        }, 280);
      }}
      onPointerUp={(event) => {
        window.clearTimeout(hold.current);
        if (held.current) {
          held.current = false;
          if (!pinned.current) setPaused(false);
          return;
        }
        if (ignore.current) return;
        const dx = event.clientX - startX.current;
        const dy = event.clientY - startY.current;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
          go(dx < 0 ? index + 1 : index - 1);
          return;
        }
        if (Math.abs(dx) > 12) return;
        const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect();
        go(event.clientX - bounds.left > bounds.width * 0.35 ? index + 1 : index - 1);
      }}
      onPointerCancel={() => {
        window.clearTimeout(hold.current);
        if (held.current && !pinned.current) setPaused(false);
      }}
    >
      <div className="progress" aria-hidden="true">
        {slides.map((item, itemIndex) => {
          const current = itemIndex === index;
          const fill = itemIndex < index ? 1 : current ? (item.manual ? 1 : Math.min(1, elapsed / item.durationMs)) : 0;
          return (
            <span key={item.id} className={current ? "progress-seg is-current" : "progress-seg"}>
              <span className="progress-fill" style={{ transform: `scaleX(${fill})` }} />
            </span>
          );
        })}
      </div>
      <p className="progress-count">{index + 1} / {slides.length}</p>
      <button
        type="button"
        className="pause-btn"
        data-stop-nav="true"
        aria-pressed={paused}
        aria-label={paused ? "Resume" : "Pause"}
        onPointerDown={(event) => event.stopPropagation()}
        onPointerUp={(event) => event.stopPropagation()}
        onClick={togglePause}
      >
        {paused ? (
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M5 3.5v9l8-4.5-8-4.5z" fill="currentColor" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 3h3v10H4zM9 3h3v10H9z" fill="currentColor" />
          </svg>
        )}
      </button>
      <button
        type="button"
        className="nav-btn nav-prev"
        data-stop-nav="true"
        aria-label="Previous"
        disabled={index === 0}
        onPointerDown={(event) => event.stopPropagation()}
        onPointerUp={(event) => event.stopPropagation()}
        onClick={() => go(index - 1)}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M11 4L6 9l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <button
        type="button"
        className="nav-btn nav-next"
        data-stop-nav="true"
        aria-label={index === slides.length - 1 ? "Last card" : "Next"}
        disabled={index === slides.length - 1}
        onPointerDown={(event) => event.stopPropagation()}
        onPointerUp={(event) => event.stopPropagation()}
        onClick={() => go(index + 1)}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M7 4l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {slides.map((item, itemIndex) => {
        if (itemIndex !== index && itemIndex !== index + 1) return null;
        const Component = item.Component;
        return (
          <div key={item.id} className={itemIndex === index ? "slide" : "slide is-next"} data-slide={itemIndex === index ? item.id : undefined} aria-hidden={itemIndex !== index}>
            <Component
              active={itemIndex === index}
              paused={paused && itemIndex === index}
              content={content}
              stats={stats}
              media={media}
              onReplay={() => go(0)}
              onAdvance={itemIndex === index ? () => go(index + 1) : undefined}
            />
          </div>
        );
      })}
    </div>
  );
}
