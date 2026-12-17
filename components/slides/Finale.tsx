"use client";

import { useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import Image from "next/image";
import type { SlideProps } from "@/content/types";
import { useAudio } from "@/hooks/useAudio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSlideTimeline } from "@/hooks/useSlideTimeline";
import { gsap } from "@/lib/gsap";

const MARKS = ["♥", "✦", "♥", "✦", "♥", "✦", "♥"];
const COLORS = ["#F8E1E4", "#C9A24B", "#CDBFE6", "#D98E9B", "#FFF6EC"];

export function Finale({ active, paused, content, media, onReplay }: SlideProps) {
  const audio = useAudio();
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const heartRef = useRef<SVGPathElement>(null);
  const fillRef = useRef<SVGPathElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef(audio);
  const pausedRef = useRef(paused);

  useEffect(() => {
    audioRef.current = audio;
  }, [audio]);

  pausedRef.current = paused;

  useEffect(() => {
    if (!active) return;
    audioRef.current.swell(0.5);
    const canvas = canvasRef.current;
    if (reduced || !canvas) return () => audioRef.current.swell(0.25);

    const fire = confetti.create(canvas, { resize: true, useWorker: false });
    const burst = () => {
      if (pausedRef.current) return;
      fire({ particleCount: 110, angle: 60, spread: 75, startVelocity: 48, origin: { x: 0, y: 0.72 }, colors: COLORS, scalar: 1.05 });
      fire({ particleCount: 110, angle: 120, spread: 75, startVelocity: 48, origin: { x: 1, y: 0.72 }, colors: COLORS, scalar: 1.05 });
      fire({ particleCount: 70, spread: 120, startVelocity: 36, origin: { x: 0.5, y: 0.38 }, colors: COLORS, scalar: 0.95 });
    };
    const bursts = [0, 700, 1500].map((delay) => window.setTimeout(burst, delay));
    const rain = window.setInterval(() => {
      if (pausedRef.current) return;
      fire({
        particleCount: 7,
        spread: 80,
        startVelocity: 18,
        ticks: 240,
        gravity: 0.62,
        scalar: 0.8,
        origin: { x: Math.random() * 0.84 + 0.08, y: -0.04 },
        colors: COLORS,
      });
    }, 220);
    const sides = window.setInterval(() => {
      if (pausedRef.current) return;
      fire({ particleCount: 26, angle: 62, spread: 50, origin: { x: 0, y: 0.7 }, colors: COLORS });
      fire({ particleCount: 26, angle: 118, spread: 50, origin: { x: 1, y: 0.7 }, colors: COLORS });
    }, 2400);

    return () => {
      bursts.forEach((id) => window.clearTimeout(id));
      window.clearInterval(rain);
      window.clearInterval(sides);
      fire.reset();
      audioRef.current.swell(0.25);
    };
  }, [active, reduced]);

  useSlideTimeline(active, paused, (timeline, motionReduced) => {
    const root = rootRef.current;
    const heart = heartRef.current;
    const fill = fillRef.current;
    const kicker = root?.querySelector(".finale-kicker");
    const greeting = root?.querySelector(".finale-greeting");
    const close = root?.querySelector(".finale-close");
    if (!heart || !fill || !kicker || !greeting || !close) return;
    if (motionReduced) {
      timeline.set(heart, { drawSVG: "100%" });
      timeline.set(fill, { opacity: 1 });
      timeline.set([kicker, greeting, close], { opacity: 1, y: 0 });
      return;
    }
    timeline.fromTo(heart, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.4, ease: "power3.out" });
    timeline.to(fill, { opacity: 1, duration: 0.55 }, "-=0.35");
    timeline.fromTo(kicker, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, "-=0.4");
    timeline.fromTo(
      greeting,
      { y: 26, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.75, onComplete: () => gsap.set(greeting, { clearProps: "transform" }) },
      "-=0.28",
    );
    timeline.fromTo(close, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, "-=0.25");
  });

  const live = !reduced;

  return (
    <div ref={rootRef} className={["slide-body finale", live ? "is-live" : "", paused ? "is-paused" : ""].filter(Boolean).join(" ")}>
      {media.photos.hero ? (
        <Image src={media.photos.hero} alt="" fill sizes="480px" priority className="finale-photo" />
      ) : null}
      <div className="finale-shade" aria-hidden="true" />
      <div className="finale-petals" aria-hidden="true">
        {MARKS.map((mark, index) => (
          <span key={index} className="finale-petal" style={{ ["--i" as string]: index }}>{mark}</span>
        ))}
      </div>
      <canvas ref={canvasRef} className="finale-burst" aria-hidden="true" />
      <div className="finale-copy">
        <svg className="heart" viewBox="0 0 100 90" aria-hidden="true">
          <defs>
            <linearGradient id="heart-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#C9A24B" />
              <stop offset="100%" stopColor="#D98E9B" />
            </linearGradient>
          </defs>
          <path ref={fillRef} d="M50 78 C18 52 6 36 16 22 C26 8 44 12 50 28 C56 12 74 8 84 22 C94 36 82 52 50 78 Z" fill="url(#heart-fill)" opacity="0" />
          <path ref={heartRef} d="M50 78 C18 52 6 36 16 22 C26 8 44 12 50 28 C56 12 74 8 84 22 C94 36 82 52 50 78 Z" fill="none" stroke="#C9A24B" strokeWidth="2.5" />
        </svg>
        <p className="finale-kicker">{content.slides.closing.greeting}</p>
        <h2 className="finale-greeting">Tilia</h2>
      </div>
      <div className="finale-close">
        <p className="finale-sign">{content.slides.closing.line}</p>
        <p className="finale-hint">{content.slides.screenshot}</p>
        <button type="button" className="finale-replay" data-stop-nav="true" onClick={onReplay}>
          {content.slides.replay}
        </button>
      </div>
    </div>
  );
}
