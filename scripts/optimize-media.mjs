import { spawnSync } from "node:child_process";
import { readdir, unlink, rename } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");
const roots = ["photos", "wishes", "video-wishes", "friends"].map((folder) => path.join(publicDir, folder));

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".tif", ".tiff", ".avif"]);
const VIDEO_EXT = new Set([".mp4", ".mov", ".webm", ".mkv", ".m4v"]);
const VOICE_EXT = new Set([".opus", ".ogg", ".oga"]);

function toolOk(bin) {
  const result = spawnSync(bin, ["-version"], { stdio: "ignore" });
  return result.status === 0;
}

const ffmpegOk = toolOk("ffmpeg");
const ffprobeOk = toolOk("ffprobe");
if (!ffmpegOk) {
  console.warn("warning: ffmpeg not found. Videos and .opus/.ogg files were left unchanged.");
}

async function walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error && error.code === "ENOENT") return [];
    throw error;
  }
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (entry.isFile() && !entry.name.includes(".tmp")) files.push(full);
  }
  return files;
}

function rel(file) {
  return path.relative(publicDir, file);
}

async function optimizeImage(file) {
  const ext = path.extname(file).toLowerCase();
  if (!IMAGE_EXT.has(ext)) return;
  try {
    const meta = await sharp(file, { failOn: "none" }).metadata();
    const clean = meta.format === "webp" && (meta.width ?? 0) <= 1200 && !meta.exif && !meta.xmp;
    if (clean) return;
    const dest = ext === ".webp" ? file : file.slice(0, -ext.length) + ".webp";
    const tmp = `${dest}.tmp.webp`;
    await sharp(file, { failOn: "none" })
      .rotate()
      .resize({ width: 1200, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(tmp);
    await rename(tmp, dest);
    if (dest !== file) await unlink(file);
    console.log(`image ${rel(dest)}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`warning: could not optimize ${rel(file)}: ${message}`);
  }
}

function probe(file) {
  if (!ffprobeOk) return null;
  const result = spawnSync(
    "ffprobe",
    ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=height,codec_name", "-of", "json", file],
    { encoding: "utf8" },
  );
  if (result.status !== 0) return null;
  try {
    const json = JSON.parse(result.stdout);
    return json.streams?.[0] ?? null;
  } catch {
    return null;
  }
}

function runFfmpeg(args) {
  const result = spawnSync("ffmpeg", args, { stdio: "inherit" });
  return result.status === 0;
}

async function optimizeVideo(file) {
  const ext = path.extname(file).toLowerCase();
  if (!VIDEO_EXT.has(ext)) return;
  if (!ffmpegOk) {
    console.warn(`warning: left video ${rel(file)}`);
    return;
  }
  const info = probe(file);
  if (info && info.codec_name === "h264" && (info.height ?? 9999) <= 720 && ext === ".mp4") return;
  const dest = ext === ".mp4" ? file : file.slice(0, -ext.length) + ".mp4";
  const tmp = `${dest}.tmp.mp4`;
  const ok = runFfmpeg([
    "-y",
    "-i",
    file,
    "-vf",
    "scale=-2:min(720\\,ih)",
    "-c:v",
    "libx264",
    "-crf",
    "28",
    "-preset",
    "veryfast",
    "-movflags",
    "+faststart",
    "-c:a",
    "aac",
    "-b:a",
    "128k",
    tmp,
  ]);
  if (!ok) {
    console.warn(`warning: ffmpeg failed for ${rel(file)}`);
    return;
  }
  await rename(tmp, dest);
  if (dest !== file) await unlink(file);
  console.log(`video ${rel(dest)}`);
}

async function optimizeVoice(file) {
  const ext = path.extname(file).toLowerCase();
  if (!VOICE_EXT.has(ext)) return;
  if (!ffmpegOk) {
    console.warn(`warning: left ${rel(file)}`);
    return;
  }
  const dest = file.slice(0, -ext.length) + ".m4a";
  const tmp = `${dest}.tmp.m4a`;
  const ok = runFfmpeg(["-y", "-i", file, "-c:a", "aac", "-b:a", "96k", tmp]);
  if (!ok) {
    console.warn(`warning: ffmpeg failed for ${rel(file)}`);
    return;
  }
  await rename(tmp, dest);
  await unlink(file);
  console.log(`audio ${rel(dest)}`);
}

const files = (await Promise.all(roots.map((dir) => walk(dir)))).flat();
for (const file of files) {
  const ext = path.extname(file).toLowerCase();
  if (IMAGE_EXT.has(ext)) await optimizeImage(file);
  else if (VIDEO_EXT.has(ext)) await optimizeVideo(file);
  else if (VOICE_EXT.has(ext)) await optimizeVoice(file);
}

if (files.length === 0) console.log("optimize: no media files yet");
