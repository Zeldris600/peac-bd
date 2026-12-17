"use client";

import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type OutsideKind =
  | "motes"
  | "bubbles"
  | "rings"
  | "emoji"
  | "letters"
  | "sparks"
  | "petals"
  | "notes"
  | "gleam"
  | "stars"
  | "crumbs"
  | "orbit"
  | "sun"
  | "drizzle"
  | "plane"
  | "ribbon"
  | "pills"
  | "shutter"
  | "twinkle"
  | "tick"
  | "laugh"
  | "glad"
  | "kind";

function useIsBrowser() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function glyphs(value: string | undefined, fallback: string[]) {
  const chars = value ? [...value] : [];
  return chars.length ? chars : fallback;
}

export function OutsidePlay({
  active,
  paused,
  kind,
  text,
}: {
  active: boolean;
  paused: boolean;
  kind: OutsideKind;
  text?: string;
}) {
  const ready = useIsBrowser();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!active || reduced || !ready) return;
    const node = ref.current;
    const phone = document.querySelector(".phone");
    if (!node || !phone) return;
    const place = () => {
      const rect = phone.getBoundingClientRect();
      const pad = rect.left > 40 ? 22 : 0;
      node.style.setProperty("--out-left", `${rect.left}px`);
      node.style.setProperty("--out-right", `${rect.right}px`);
      node.style.setProperty("--out-top", `${rect.top}px`);
      node.style.setProperty("--out-width", `${rect.width}px`);
      node.style.setProperty("--out-height", `${rect.height}px`);
      node.style.setProperty("--out-pad", `${pad}px`);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active, reduced, ready]);

  if (!ready || !active || reduced) return null;

  return createPortal(
    <div ref={ref} className={paused ? `outside is-${kind} is-paused` : `outside is-${kind}`} aria-hidden="true">
      <Scene kind={kind} text={text} />
    </div>,
    document.body,
  );
}

function Scene({ kind, text }: { kind: OutsideKind; text?: string }) {
  if (kind === "motes") {
    return (
      <>
        {Array.from({ length: 7 }, (_, index) => <i key={index} className="bit mote" style={{ ["--i" as string]: index }} />)}
      </>
    );
  }
  if (kind === "bubbles") {
    return (
      <>
        {Array.from({ length: 4 }, (_, index) => <i key={index} className="bit bubble-bit" style={{ ["--i" as string]: index }} />)}
      </>
    );
  }
  if (kind === "rings") {
    return (
      <>
        <i className="bit ring-bit" />
        <i className="bit ring-bit" />
        <i className="bit ring-bit" />
      </>
    );
  }
  if (kind === "emoji" || kind === "letters" || kind === "notes") {
    const items = kind === "notes" ? ["♪", "♫", "♩", "♬"] : glyphs(text, kind === "emoji" ? ["😅"] : ["b", "a", "b", "y"]);
    return (
      <>
        {items.map((item, index) => (
          <span key={`${item}-${index}`} className="bit glyph" style={{ ["--i" as string]: index }}>{item}</span>
        ))}
      </>
    );
  }
  if (kind === "sparks") {
    return (
      <>
        {Array.from({ length: 6 }, (_, index) => <i key={index} className="bit spark" style={{ ["--i" as string]: index }} />)}
      </>
    );
  }
  if (kind === "petals" || kind === "drizzle") {
    return (
      <>
        {Array.from({ length: 8 }, (_, index) => <i key={index} className="bit fall" style={{ ["--i" as string]: index }} />)}
      </>
    );
  }
  if (kind === "gleam") {
    return (
      <>
        <i className="bit gleam-bit" />
        <i className="bit gleam-bit" />
      </>
    );
  }
  if (kind === "stars" || kind === "twinkle") {
    return (
      <>
        {Array.from({ length: kind === "twinkle" ? 3 : 5 }, (_, index) => (
          <span key={index} className="bit star-bit" style={{ ["--i" as string]: index }}>✦</span>
        ))}
      </>
    );
  }
  if (kind === "crumbs") {
    return (
      <>
        {Array.from({ length: 6 }, (_, index) => <i key={index} className="bit crumb" style={{ ["--i" as string]: index }} />)}
      </>
    );
  }
  if (kind === "laugh") {
    const laughs = ["😂", "😅", "🤣", "😂", "😅", "🤣"];
    return (
      <>
        {laughs.map((item, index) => (
          <span key={`${item}-${index}`} className="bit laugh-bit" style={{ ["--i" as string]: index }}>{item}</span>
        ))}
        <i className="bit orbit-bit" />
        <i className="bit orbit-bit is-far" />
      </>
    );
  }
  if (kind === "glad") {
    return (
      <>
        <span className="bit sun-bit is-big"><i /></span>
        <i className="bit gleam-bit is-warm" />
        {Array.from({ length: 6 }, (_, index) => (
          <span key={index} className="bit star-bit glad-spark" style={{ ["--i" as string]: index }}>✦</span>
        ))}
      </>
    );
  }
  if (kind === "kind") {
    const hearts = ["♥", "♡", "♥", "♡", "♥", "♡"];
    return (
      <>
        {hearts.map((item, index) => (
          <span key={`${item}-${index}`} className="bit kind-heart" style={{ ["--i" as string]: index }}>{item}</span>
        ))}
        <i className="bit gleam-bit is-warm" />
      </>
    );
  }
  if (kind === "orbit") return <i className="bit orbit-bit" />;
  if (kind === "sun") {
    return (
      <span className="bit sun-bit">
        <i />
      </span>
    );
  }
  if (kind === "plane") {
    return (
      <svg className="bit plane-bit" viewBox="0 0 64 40">
        <path d="M2 22 L62 4 L40 36 L30 24 Z" />
      </svg>
    );
  }
  if (kind === "ribbon") return <i className="bit ribbon-bit" />;
  if (kind === "pills") {
    return (
      <>
        <i className="bit pill-bit" />
        <i className="bit pill-bit" />
      </>
    );
  }
  if (kind === "shutter") {
    return (
      <span className="bit shutter-bit">
        <i /><i /><i /><i />
      </span>
    );
  }
  return (
    <>
      <i className="bit tick" />
      <i className="bit tick" />
      <i className="bit tick" />
    </>
  );
}
