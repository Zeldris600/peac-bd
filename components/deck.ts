import type { ComponentType } from "react";
import { mergeWishes } from "@/content/load";
import type { Content, MediaManifest, SlideProps, Stats } from "@/content/types";
import { Achievements } from "@/components/slides/Achievements";
import { Leticia } from "@/components/slides/Leticia";
import { Compiling } from "@/components/slides/Compiling";
import { Finale } from "@/components/slides/Finale";
import { Food } from "@/components/slides/Food";
import { Friends } from "@/components/slides/Friends";
import { Hair } from "@/components/slides/Hair";
import { Intro } from "@/components/slides/Intro";
import { Moments } from "@/components/slides/Moments";
import { Skills } from "@/components/slides/Skills";
import {
  Biography,
  Catchphrase,
  Happy,
  Highlights,
  leaderSlides,
  Obsession,
  Snack,
} from "@/components/slides/QuirkAwards";
import { Wishes } from "@/components/slides/Wishes";

export type DeckSlide = {
  id: string;
  manual: boolean;
  durationMs: number;
  preload: string[];
  Component: ComponentType<SlideProps>;
};

const CARD_MS = 30_000;

function text(value: string | undefined) {
  return Boolean(value?.trim());
}

export function buildDeck(content: Content, _stats: Stats, media: MediaManifest): DeckSlide[] {
  const slides: DeckSlide[] = [
    { id: "intro", manual: false, durationMs: CARD_MS, preload: [], Component: Intro },
    { id: "compiling", manual: false, durationMs: CARD_MS, preload: media.photos.hero ? [media.photos.hero] : [], Component: Compiling },
  ];

  const achievements = (content.achievements ?? []).filter((item) => item.title?.trim()).slice(0, 5);
  if (achievements.length) {
    slides.push({
      id: "achievements",
      manual: false,
      durationMs: CARD_MS,
      preload: achievements.flatMap((item) => (item.image ? [item.image] : [])),
      Component: Achievements,
    });
  }

  const skills = (content.skills ?? []).filter((item) => item.name?.trim());
  if (skills.length) {
    slides.push({ id: "skills", manual: false, durationMs: CARD_MS, preload: [], Component: Skills });
  }

  const leticia = [
    ...(media.photos.leticia ?? []),
    ...media.photos.moments.filter((photo) => /leticia/i.test(photo.src)),
  ];
  if (leticia.length) {
    slides.push({
      id: "leticia",
      manual: false,
      durationMs: CARD_MS,
      preload: leticia.map((photo) => photo.src),
      Component: Leticia,
    });
  }

  if (media.photos.top5.length || media.photos.moments.length) {
    slides.push({
      id: "moments",
      manual: true,
      durationMs: 0,
      preload: media.photos.moments.filter((photo) => !/leticia/i.test(photo.src)).slice(0, 3).map((photo) => photo.src),
      Component: Moments,
    });
  }

  const hair = media.photos.hair ?? [];
  if (hair.length) {
    slides.push({
      id: "hair",
      manual: false,
      durationMs: 38_000,
      preload: hair.map((clip) => clip.src),
      Component: Hair,
    });
  }

  const food = media.photos.food ?? [];
  if (food.length) {
    slides.push({
      id: "food",
      manual: false,
      durationMs: 36_000,
      preload: food.map((plate) => plate.src),
      Component: Food,
    });
  }

  const portraits = media.photos.her ?? [];
  if (portraits.length) {
    slides.push({
      id: "friends",
      manual: false,
      durationMs: 66_000,
      preload: portraits.slice(0, 3).map((photo) => photo.src),
      Component: Friends,
    });
  }

  const quirks = content.quirks;
  const quirkCards = [
    text(quirks.catchphrase) ? { id: "catchphrase", Component: Catchphrase } : null,
    text(quirks.snackOrder) ? { id: "snack", Component: Snack } : null,
    text(quirks.obsession2026) ? { id: "obsession", Component: Obsession } : null,
    text(quirks.biographyTitle) ? { id: "biography", Component: Biography } : null,
    text(quirks.happyWhen) ? { id: "happy", Component: Happy } : null,
    ...quirks.leaderboard.flatMap((row, index) => {
      if (!text(row?.value) || /^todo\b/i.test(row.value.trim())) return [];
      return leaderSlides[index] ? [{ id: `leader-${index}`, Component: leaderSlides[index] }] : [];
    }),
  ].filter((slide): slide is { id: string; Component: DeckSlide["Component"] } => Boolean(slide));
  for (const card of quirkCards) {
    slides.push({ id: card.id, manual: false, durationMs: CARD_MS, preload: [], Component: card.Component });
  }

  const highlights = (content.highlights2026 ?? []).filter((item) => item.title?.trim());
  if (highlights.length) {
    slides.push({ id: "highlights", manual: false, durationMs: CARD_MS, preload: [], Component: Highlights });
  }

  if (mergeWishes(content, media).length) {
    slides.push({ id: "wishes", manual: true, durationMs: 0, preload: [], Component: Wishes });
  }

  slides.push({ id: "finale", manual: false, durationMs: CARD_MS, preload: media.photos.hero ? [media.photos.hero] : [], Component: Finale });
  return slides;
}
