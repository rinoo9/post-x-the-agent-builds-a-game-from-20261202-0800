/**
 * Entry program for the make.fun bounty
 * "The agent builds a game from one prompt" (2026-12-02 edition).
 *
 * It copies POST.json from the repository to /output, nothing else.
 * The house reads the X post itself and writes post.counts.json there.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)));
const outDir =
  process.env.MAKEFUN_OUTPUT_DIR || join(repoRoot, "out");

const postPath = join(repoRoot, "POST.json");
if (!existsSync(postPath)) {
  throw new Error("POST.json is missing from the repository root");
}

// The house reads POST.json as an object of at most 16384 bytes.
const postBytes = readFileSync(postPath);
if (postBytes.length > 16384) {
  throw new Error("POST.json exceeds the 16384-byte limit");
}

// Validate the shape the house expects before copying.
const post = JSON.parse(readFileSync(postPath, "utf8"));
if (typeof post !== "object" || post === null || Array.isArray(post)) {
  throw new Error("POST.json must be a JSON object");
}
if (typeof post.url !== "string" || post.url.length === 0) {
  throw new Error("POST.json must carry a url string");
}
const urlPattern =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
const webPattern =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/i\/web\/status\/\d+$/;
if (!urlPattern.test(post.url) && !webPattern.test(post.url)) {
  throw new Error("POST.json url is not an X post address");
}

mkdirSync(outDir, { recursive: true });
copyFileSync(postPath, join(outDir, "POST.json"));
console.log(`copied POST.json to ${join(outDir, "POST.json")}`);
