"use client";

import { useEffect, useRef, useState } from "react";
import type { SlideProps } from "@/content/types";

export function Letter(props: SlideProps) {
  if (!props.active) return <div className="slide-body" />;
  return <LetterTyping {...props} />;
}

function LetterTyping({ paused, content }: SlideProps) {
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const washRef = useRef<HTMLDivElement>(null);
  const trap = useRef(true);
  const pausedRef = useRef(paused);
  const [done, setDone] = useState(false);
  const text = content.slides.letter;

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    let index = 0;
    let timer = 0;
    const step = () => {
      if (!trap.current) return;
      if (pausedRef.current) {
        timer = window.setTimeout(step, 80);
        return;
      }
      if (index >= text.length) {
        trap.current = false;
        setDone(true);
        return;
      }
      index += 1;
      if (bodyRef.current) bodyRef.current.textContent = text.slice(0, index);
      if (washRef.current) washRef.current.style.opacity = String(index / text.length);
      const previous = text[index - 1];
      const delay = previous === "\n" && text[index - 2] === "\n" ? 800 : 1000 / 35;
      timer = window.setTimeout(step, delay);
    };
    timer = window.setTimeout(step, 280);
    return () => window.clearTimeout(timer);
  }, [text]);

  return (
    <div
      className="slide-body"
      style={{ alignItems: "stretch" }}
      data-stop-nav={done ? undefined : "true"}
      onPointerDown={(event) => {
        if (done) return;
        event.stopPropagation();
      }}
      onPointerUp={(event) => {
        if (done || !trap.current) return;
        event.stopPropagation();
        trap.current = false;
        if (bodyRef.current) bodyRef.current.textContent = text;
        if (washRef.current) washRef.current.style.opacity = "1";
        setDone(true);
      }}
    >
      <div ref={washRef} className="flash" style={{ background: "var(--blush)", opacity: 0, zIndex: 0 }} />
      <p className="tilia letter-name">{content.meta.nickname},</p>
      <p className="letter" ref={bodyRef} style={{ position: "relative", zIndex: 1 }} />
      {done ? null : <span className="cursor" aria-hidden="true"> </span>}
      {done && content.slides.nextHint ? <p className="quiet">{content.slides.nextHint}</p> : null}
    </div>
  );
}
