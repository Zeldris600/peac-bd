"use client";

import { Blobs } from "@/components/ui/Blobs";
import { Grain } from "@/components/ui/Grain";
import { useAudio } from "@/hooks/useAudio";

function MuteButton() {
  const { muted, toggleMute } = useAudio();
  return (
    <button
      type="button"
      className="mute"
      data-stop-nav="true"
      aria-pressed={muted}
      aria-label={muted ? "Unmute" : "Mute"}
      onPointerDown={(event) => event.stopPropagation()}
      onPointerUp={(event) => event.stopPropagation()}
      onClick={toggleMute}
    >
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <path d="M3 7h3l4-3v10L6 11H3z" fill="currentColor" />
        {muted ? <path d="M11 6l5 6M16 6l-5 6" stroke="currentColor" strokeWidth="1.6" /> : null}
      </svg>
    </button>
  );
}

export function Phone({ children }: { children: React.ReactNode }) {
  return (
    <div className="stage">
      <div className="stage-back" aria-hidden="true">
        <Blobs />
      </div>
      <div className="phone">
        <Blobs />
        {children}
        <Grain />
        <MuteButton />
      </div>
    </div>
  );
}
