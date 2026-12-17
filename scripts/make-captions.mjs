import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");
const captionPath = path.join(root, "content", "captions.json");
const folders = ["photos/top5", "photos/moments", "photos/from-friends"];
const media = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".mp4", ".mov", ".webm", ".m4v"]);

async function files(folder) {
  try {
    const entries = await readdir(path.join(publicDir, folder), { withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile() && media.has(path.extname(entry.name).toLowerCase()))
      .map((entry) => `${folder.replace(/^photos\//, "")}/${entry.name}`);
  } catch (error) {
    if (error && error.code === "ENOENT") return [];
    throw error;
  }
}

let current = {};
try {
  current = JSON.parse(await readFile(captionPath, "utf8"));
} catch {
  current = {};
}

const next = { ...current };
for (const folder of folders) {
  for (const key of await files(folder)) {
    if (!(key in next)) next[key] = "";
  }
}

await writeFile(captionPath, `${JSON.stringify(next, null, 2)}\n`);
console.log(`captions: ${Object.keys(next).length}`);
