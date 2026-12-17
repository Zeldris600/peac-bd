"use client";

import { DotLottieReact, type DotLottie } from "@lottiefiles/dotlottie-react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

function useIsBrowser() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function UnicornWalk({ active, paused }: { active: boolean; paused: boolean }) {
  const ready = useIsBrowser();
  const reduced = useReducedMotion();
  const playerRef = useRef<DotLottie | null>(null);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    const sync = () => {
      if (paused) player.pause();
      else player.play();
    };
    sync();
    player.addEventListener("load", sync);
    return () => player.removeEventListener("load", sync);
  }, [paused, active]);

  if (!ready || !active || reduced) return null;

  return (
    <div className="unicorn-walk" aria-hidden="true">
      <DotLottieReact
        src="/lottie/opening-unicorn.lottie"
        loop
        autoplay={!paused}
        backgroundColor="transparent"
        className="unicorn-canvas"
        dotLottieRefCallback={(player) => {
          playerRef.current = player;
        }}
      />
    </div>
  );
}
