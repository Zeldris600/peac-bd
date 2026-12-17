"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { SlideProps } from "@/content/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSlideTimeline } from "@/hooks/useSlideTimeline";

const HOLD_MS = 4600;

function hostLabel(href: string) {
  try {
    return new URL(href).host.replace(/^www\./, "");
  } catch {
    return "Open";
  }
}

export function Achievements({ active, paused, content }: SlideProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const items = content.achievements.filter((item) => item.title.trim()).slice(0, 5);
  const illustrated = items.map((item, index) => ({ item, index })).filter((entry) => entry.item.image);
  const [spot, setSpot] = useState(0);
  const current = illustrated[spot] ?? illustrated[0];

  useEffect(() => {
    if (!active || paused || reduced || illustrated.length < 2) return;
    const id = window.setInterval(() => {
      setSpot((value) => (value + 1) % illustrated.length);
    }, HOLD_MS);
    return () => window.clearInterval(id);
  }, [active, paused, reduced, illustrated.length]);

  useSlideTimeline(active, paused, (timeline, motionReduced) => {
    const cards = listRef.current?.querySelectorAll("[data-achieve]") ?? [];
    if (!cards.length || motionReduced) return;
    timeline.from(cards, { y: 28, opacity: 0, duration: 0.7, stagger: 0.12, ease: "power3.out" });
  });

  if (!items.length) return null;

  return (
    <div className="slide-body">
      <p className="award-setup">Her top achievements.</p>
      {current?.item.image ? (
        <div className="achieve-preview">
          <Image
            key={current.item.image}
            src={current.item.image}
            alt=""
            fill
            sizes="360px"
            className={current.item.image.includes("day-she-published") ? "achieve-shot is-banner" : "achieve-shot"}
            priority={spot === 0}
          />
        </div>
      ) : null}
      <div ref={listRef} className="achieve-list">
        {items.map((item, index) => {
          const on = current?.index === index;
          return (
            <article key={item.title} data-achieve="true" className={on ? "achieve-card is-on" : "achieve-card"}>
              <span className="achieve-rank">{index + 1}</span>
              <span className="achieve-copy">
                <span className="achieve-title">{item.icon ? `${item.icon} ` : ""}{item.title}</span>
                {item.caption || item.date ? (
                  <span className="quiet">{[item.caption, item.date].filter(Boolean).join(" · ")}</span>
                ) : null}
                {item.href ? (
                  <a
                    className="achieve-link"
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    data-stop-nav="true"
                  >
                    {hostLabel(item.href)}
                  </a>
                ) : null}
              </span>
            </article>
          );
        })}
      </div>
    </div>
  );
}
