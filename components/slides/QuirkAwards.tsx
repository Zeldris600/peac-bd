"use client";

import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import type { SlideProps } from "@/content/types";
import { OutsidePlay, type OutsideKind } from "@/components/fx/OutsidePlay";
import { Award } from "@/components/slides/Award";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSlideTimeline } from "@/hooks/useSlideTimeline";

function longMonth(key: string) {
  const [year, month] = key.split("-");
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, 1));
  if (Number.isNaN(date.getTime())) return key;
  return new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" }).format(date);
}

function withPlay(kind: OutsideKind, award: ReactNode, active: boolean, paused: boolean) {
  return (
    <>
      <OutsidePlay active={active} paused={paused} kind={kind} />
      {award}
    </>
  );
}

export function Catchphrase({ active, paused, content }: SlideProps) {
  return withPlay("stars", <Award active={active} paused={paused} setup="The word she means." value={content.quirks.catchphrase} emphasize="word" />, active, paused);
}

export function Snack({ active, paused, content }: SlideProps) {
  return withPlay("crumbs", <Award active={active} paused={paused} setup="What she reaches for." value={content.quirks.snackOrder} emphasize="word" />, active, paused);
}

export function Obsession({ active, paused, content }: SlideProps) {
  return withPlay("laugh", <Award active={active} paused={paused} mood="laugh" setup="What this year did to her." value={content.quirks.obsession2026} emphasize="line" />, active, paused);
}

export function Biography({ active, paused, content }: SlideProps) {
  return withPlay("ribbon", <Award active={active} paused={paused} setup="If this year had a title." value={content.quirks.biographyTitle} emphasize="line" />, active, paused);
}

export function Stressed({ active, paused, content }: SlideProps) {
  return withPlay("drizzle", <Award active={active} paused={paused} setup="When the day is heavy." value={content.quirks.stressedWhen} emphasize="line" />, active, paused);
}

export function Happy({ active, paused, content }: SlideProps) {
  return withPlay("glad", <Award active={active} paused={paused} mood="glad" setup="When she is glad." value={content.quirks.happyWhen} emphasize="line" />, active, paused);
}

export function Childhood({ active, paused, content }: SlideProps) {
  return withPlay("plane", (
    <Award
      active={active}
      paused={paused}
      setup="Her brother remembers."
      value={content.childhood.story}
      emphasize="line"
      caption={content.childhood.from}
    />
  ), active, paused);
}

function leaderSlide(index: number): ComponentType<SlideProps> {
  function Leader({ active, paused, content }: SlideProps) {
    const row = content.quirks.leaderboard[index];
    if (!row?.value?.trim() || /^todo\b/i.test(row.value.trim())) return null;
    const amount = Number(row.value);
    const isCount = Number.isFinite(amount);
    const kinds: OutsideKind[] = ["kind", "notes", "sparks", "ribbon"];
    return withPlay(kinds[index] ?? "tick", (
      <Award
        active={active}
        paused={paused}
        mood={index === 0 ? "kind" : undefined}
        setup={row.label}
        count={isCount ? amount : undefined}
        value={isCount ? undefined : row.value}
        emphasize={isCount ? "number" : "word"}
      />
    ), active, paused);
  }
  Leader.displayName = `Leader${index}`;
  return Leader;
}

const SPARKS = ["✦", "✦", "✦", "✦", "✦"];
const HOLD_MS = 2400;

export function Highlights({ active, paused, content }: SlideProps) {
  const reduced = useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  const [index, setIndex] = useState(0);
  const items = content.highlights2026.filter((item) => item.title?.trim());

  useEffect(() => {
    if (!active) {
      setIndex(0);
      return;
    }
    if (paused || reduced || items.length < 2) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % items.length);
    }, HOLD_MS);
    return () => window.clearInterval(id);
  }, [active, paused, reduced, items.length]);

  useSlideTimeline(active, paused, (timeline, motionReduced) => {
    const rows = listRef.current?.querySelectorAll("li");
    if (!rows?.length || motionReduced) return;
    timeline.from(rows, { y: 28, opacity: 0, stagger: 0.16, duration: 0.75, ease: "power3.out" });
  });

  if (!items.length) return null;

  return (
    <div className={paused ? "slide-body highlight-slide is-paused" : "slide-body highlight-slide"}>
      <div className="big3-sparks" aria-hidden="true">
        {SPARKS.map((spark, sparkIndex) => (
          <span key={sparkIndex} className="big3-spark" style={{ ["--i" as string]: sparkIndex }}>{spark}</span>
        ))}
      </div>
      <p className="award-setup big3-title">The big <span>3</span></p>
      <ol ref={listRef} className="highlight-list">
        {items.map((item, itemIndex) => (
          <li key={`${item.month}-${item.title}`} className={itemIndex === index ? "is-on" : undefined}>
            <span className="highlight-num">{String(itemIndex + 1).padStart(2, "0")}</span>
            <div>
              <span className="highlight-when">{longMonth(item.month)}</span>
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export const leaderSlides = Array.from({ length: 8 }, (_, index) => leaderSlide(index));
