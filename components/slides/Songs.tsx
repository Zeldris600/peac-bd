"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { songCards } from "@/content/load";
import type { SlideProps, SongCard } from "@/content/types";
import { useAudio } from "@/hooks/useAudio";
import { OutsidePlay } from "@/components/fx/OutsidePlay";
import { useSlideTimeline } from "@/hooks/useSlideTimeline";

export function Songs({ active, paused, content, media }: SlideProps) {
  const audio = useAudio();
  const { top } = songCards(content, media);
  const [playing, setPlaying] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useSlideTimeline(active, paused, (timeline, reduced) => {
    const cards = listRef.current?.querySelectorAll("[data-song-card]") ?? [];
    if (!cards.length || reduced) return;
    timeline.from(cards, {
      y: 36,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      stagger: { each: 0.25, from: "end" },
    }, "+=1.5");
  });

  function toggle(song: SongCard) {
    if (!song.clip) return;
    if (playing === song.clip) {
      audio.stopClip();
      setPlaying(null);
      return;
    }
    audio.playClip(song.clip);
    setPlaying(song.clip);
  }

  return (
    <div ref={listRef} className="slide-body" style={{ gap: "0.45rem" }}>
      <OutsidePlay active={active} paused={paused} kind="notes" />
      <p className="award-setup">The songs she kept on repeat.</p>
      {top.map((song) => (
        <SongRow key={song.rank} song={song} live={playing === song.clip} listen={content.slides.listen} onToggle={() => toggle(song)} />
      ))}
    </div>
  );
}

function SongRow({ song, live, listen, onToggle }: { song: SongCard; live: boolean; listen: string; onToggle: () => void }) {
  return (
    <div data-song-card="true">
      <button type="button" className="song-card" data-stop-nav="true" onClick={onToggle} disabled={!song.clip}>
        <span className={`vinyl ${song.rank === 1 ? "is-first is-on" : ""} ${live ? "is-on is-live" : ""}`}>
          <span className="vinyl-label">
            {song.art ? <Image src={song.art} alt="" fill sizes="64px" /> : null}
          </span>
        </span>
        <span>
          <span className="kicker">{song.rank > 0 ? song.rank : ""}</span>
          <span style={{ display: "block" }}>{song.title}</span>
          <span className="quiet">{song.artist}</span>
        </span>
      </button>
      {song.link ? (
        <a className="quiet" data-stop-nav="true" href={song.link} target="_blank" rel="noreferrer">
          {listen}
        </a>
      ) : null}
    </div>
  );
}
