import { readdir, stat, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");
const contentDir = path.join(root, "content");

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);
const AUDIO_EXT = new Set([".mp3", ".m4a", ".aac", ".wav"]);
const VIDEO_EXT = new Set([".mp4", ".webm", ".mov"]);

async function list(dir) {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile() && !entry.name.startsWith(".") && !entry.name.includes(".tmp"))
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  } catch (error) {
    if (error && error.code === "ENOENT") return [];
    throw error;
  }
}

function titleFrom(file) {
  const base = file.replace(/\.[^.]+$/, "");
  const stripped = base.replace(/^\d+[-_\s]+/, "").replace(/[-_]+/g, " ").trim();
  return stripped || base;
}

function publicSrc(parts) {
  return `/${parts.join("/")}`;
}

async function playlist(folder) {
  const names = await list(path.join(publicDir, folder));
  return names
    .filter((name) => AUDIO_EXT.has(path.extname(name).toLowerCase()))
    .map((name) => ({
      src: publicSrc([folder, name]),
      title: titleFrom(name),
    }));
}

const MEDIA_EXT = new Set([...IMAGE_EXT, ...VIDEO_EXT]);

function mediaKind(name) {
  return VIDEO_EXT.has(path.extname(name).toLowerCase()) ? "video" : "image";
}

async function images(folder) {
  const names = await list(path.join(publicDir, folder));
  return names
    .filter((name) => IMAGE_EXT.has(path.extname(name).toLowerCase()))
    .map((name) => ({
      src: publicSrc([folder, name]),
      alt: titleFrom(name),
      kind: "image",
    }));
}

async function mediaItems(folder) {
  const names = await list(path.join(publicDir, folder));
  return names
    .filter((name) => MEDIA_EXT.has(path.extname(name).toLowerCase()))
    .map((name) => ({
      src: publicSrc([folder, name]),
      alt: titleFrom(name),
      kind: mediaKind(name),
    }));
}

function topPhotos(items) {
  const ranked = [];
  for (const item of items) {
    const base = item.src.split("/").pop() ?? "";
    const match = base.match(/^0*([1-5])\.[^.]+$/i);
    if (!match) continue;
    ranked.push({ ...item, order: Number(match[1]) });
  }
  ranked.sort((a, b) => a.order - b.order);
  return ranked;
}

async function countdownVideo() {
  const names = await list(path.join(publicDir, "video/countdown"));
  const found = names.find((name) => VIDEO_EXT.has(path.extname(name).toLowerCase()));
  return found ? publicSrc(["video/countdown", found]) : null;
}

async function hero() {
  const names = await list(path.join(publicDir, "photos/cover"));
  const found = names.find(
    (name) => /^hero\./i.test(name) && IMAGE_EXT.has(path.extname(name).toLowerCase()),
  );
  return found ? publicSrc(["photos/cover", found]) : null;
}

async function songClips() {
  const names = await list(path.join(publicDir, "audio/songs"));
  const top = [null, null, null, null, null];
  let ours = null;
  for (const name of names) {
    if (!AUDIO_EXT.has(path.extname(name).toLowerCase())) continue;
    const src = publicSrc(["audio/songs", name]);
    const match = name.match(/^top([1-5])\./i);
    if (match) {
      const index = Number(match[1]);
      top[index - 1] = { index, src };
    }
    if (/^ours\./i.test(name)) ours = src;
  }
  return { top, ours };
}

function displayName(nameKey) {
  return nameKey
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

const WISH_AUDIO = new Set([...AUDIO_EXT, ".opus", ".ogg"]);
const WISH_VIDEO = new Set([".mp4", ".mov", ".m4v", ".webm"]);

async function wishFolder(folder) {
  const names = await list(path.join(publicDir, folder));
  const wishes = [];
  for (const name of names) {
    const ext = path.extname(name).toLowerCase();
    const type = WISH_VIDEO.has(ext) ? "video" : WISH_AUDIO.has(ext) ? "audio" : null;
    if (!type) continue;
    const nameKey = path.basename(name, path.extname(name)).toLowerCase();
    wishes.push({
      nameKey,
      name: displayName(nameKey),
      type,
      src: publicSrc([folder, name]),
    });
  }
  return wishes;
}

async function wishFiles() {
  const primary = await wishFolder("video-wishes/from-friends");
  const fallback = await wishFolder("wishes");
  const seen = new Set(primary.map((item) => item.nameKey));
  return [...primary, ...fallback.filter((item) => !seen.has(item.nameKey))];
}

async function avatars() {
  const names = await list(path.join(publicDir, "friends"));
  return names
    .filter((name) => IMAGE_EXT.has(path.extname(name).toLowerCase()))
    .map((name) => ({
      nameKey: path.basename(name, path.extname(name)).toLowerCase(),
      src: publicSrc(["friends", name]),
    }));
}

async function publicBytes(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error && error.code === "ENOENT") return 0;
    throw error;
  }
  let total = 0;
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += await publicBytes(full);
    else if (entry.isFile()) total += (await stat(full)).size;
  }
  return total;
}

const manifest = {
  audio: {
    countdown: await playlist("audio/countdown"),
    story: await playlist("audio/story"),
    songs: await songClips(),
  },
  photos: {
    top5: topPhotos(await images("photos/top5")),
    moments: (await mediaItems("photos/moments")).slice(0, 30),
    leticia: await mediaItems("photos/leticia"),
    hair: await mediaItems("photos/hair"),
    food: await mediaItems("photos/food"),
    her: await mediaItems("photos/her"),
    fromFriends: await mediaItems("photos/from-friends"),
    hero: await hero(),
  },
  wishes: await wishFiles(),
  avatars: await avatars(),
  video: {
    countdown: await countdownVideo(),
  },
};

await mkdir(contentDir, { recursive: true });
await writeFile(path.join(contentDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

const folders = [
  "audio/countdown",
  "audio/story",
  "audio/songs",
  "photos/top5",
  "photos/moments",
  "photos/leticia",
  "photos/hair",
  "photos/food",
  "photos/her",
  "photos/from-friends",
  "photos/cover",
  "video-wishes/from-friends",
  "wishes",
  "friends",
  "video/countdown",
];

console.log("media folders");
for (const folder of folders) {
  console.log(`  ${folder}: ${(await list(path.join(publicDir, folder))).length}`);
}

const bytes = await publicBytes(publicDir);
const mb = bytes / (1024 * 1024);
console.log(`public/: ${mb.toFixed(1)} MB`);
if (bytes > 50 * 1024 * 1024) {
  console.warn(`warning: public/ is ${mb.toFixed(1)} MB, above 50 MB`);
}
