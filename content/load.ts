import captionsJson from "./captions.json";
import contentJson from "./content.json";
import statsJson from "./stats.json";
import { getMedia } from "./media";
import type { Content, MediaManifest, SongCard, Stats, WishCard } from "./types";

export function loadContent(): Content {
  return contentJson as Content;
}

export function loadStats(): Stats {
  return statsJson as unknown as Stats;
}

export function loadMedia(): MediaManifest {
  return getMedia();
}

export function fill(template: string) {
  return template;
}

export function captions(): Record<string, string> {
  return captionsJson as Record<string, string>;
}

export function captionFor(src: string) {
  const path = src.replace(/^\//, "");
  const key = path.replace(/^photos\//, "");
  const map = captions();
  const line = (map[key] || map[path] || "").trim();
  if (/^todo\b/i.test(line)) return "";
  return line;
}

export function daysBetween(firstDate: string, releaseAt: string) {
  const start = new Date(`${firstDate}T00:00:00+01:00`).getTime();
  const end = new Date(releaseAt).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 0;
  return Math.max(0, Math.round((end - start) / 86_400_000));
}

export function shortDate(iso: string) {
  if (!iso) return "";
  const date = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function monthLabel(key: string) {
  const [year, month] = key.split("-");
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, 1));
  if (Number.isNaN(date.getTime())) return key;
  return new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(date);
}

function firstToken(value: string) {
  return value.trim().split(/\s+/)[0]?.toLowerCase() ?? "";
}

export function songCards(content: Content, media: MediaManifest): { top: SongCard[] } {
  const top = (content.songs?.top5 ?? []).map((meta, index) => {
    const clip = media.audio.songs.top[index]?.src ?? null;
    if (!meta?.title && !clip) return null;
    return {
      rank: meta?.rank ?? index + 1,
      title: meta?.title || "Song",
      artist: meta?.artist || "",
      link: meta?.link || "",
      art: meta?.art || "",
      clip,
    };
  }).filter((song): song is SongCard => song !== null);

  return { top };
}

export function featureSong(content: Content) {
  const real = content.songs?.top5?.find((song) => song.title && !song.title.startsWith("TODO"));
  if (!real?.title) return "";
  return real.artist ? `${real.title} · ${real.artist}` : real.title;
}

export function mergeWishes(content: Content, media: MediaManifest): WishCard[] {
  const used = new Set<string>();
  const cards: WishCard[] = [];

  for (const wish of content.wishes ?? []) {
    const key = firstToken(wish.from ?? "");
    const full = (wish.from ?? "").trim().toLowerCase();
    const file = media.wishes.find(
      (item) => !used.has(item.src) && (item.nameKey === key || item.nameKey === full),
    );
    if (file) used.add(file.src);
    if (!file && !wish.caption) continue;
    cards.push({
      name: wish.from || file?.name || "Wish",
      relation: wish.relation ?? "",
      type: file?.type ?? "text",
      src: file?.src ?? null,
      caption: /^todo\b/i.test((wish.caption ?? "").trim()) ? "" : (wish.caption ?? ""),
    });
  }

  for (const file of media.wishes) {
    if (used.has(file.src)) continue;
    cards.push({
      name: file.name,
      relation: "",
      type: file.type,
      src: file.src,
      caption: "",
    });
  }

  return cards;
}

export function avatarFor(name: string, media: MediaManifest) {
  const key = firstToken(name);
  const full = name.trim().toLowerCase();
  return media.avatars.find((avatar) => avatar.nameKey === key || avatar.nameKey === full)?.src ?? null;
}
