import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const release = join(root, "release");
const singleDir = join(release, "single-file");
const preview = process.argv.includes("--preview");
const singleHtml = preview ? join(release, "first-jump-preview.html") : join(singleDir, "index.html");
const zipPath = join(release, "routine-drift-jam-single.zip");

if (!existsSync(join(dist, "index.html"))) {
  throw new Error("dist/index.html missing. Run npm run build first.");
}

const mimeTypes = new Map([
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".webp", "image/webp"],
  [".svg", "image/svg+xml"],
  [".wav", "audio/wav"],
  [".ogg", "audio/ogg"],
  [".mp3", "audio/mpeg"],
]);

const assetDataUrlCache = new Map();

async function assetDataUrl(url) {
  const clean = url.replace(/^\/+/, "");
  if (assetDataUrlCache.has(clean)) return assetDataUrlCache.get(clean);
  const filePath = join(root, "public", clean);
  const bytes = await readFile(filePath);
  const ext = clean.slice(clean.lastIndexOf(".")).toLowerCase();
  const mime = mimeTypes.get(ext) ?? "application/octet-stream";
  const dataUrl = `data:${mime};base64,${bytes.toString("base64")}`;
  assetDataUrlCache.set(clean, dataUrl);
  return dataUrl;
}

async function inlineAssetUrls(text) {
  const urls = [...new Set([...text.matchAll(/\/assets\/(?:graphics|audio)\/[^"'`),]+/g)].map((match) => match[0]))];
  let result = text;
  for (const url of urls) {
    const dataUrl = await assetDataUrl(url);
    result = result.split(url).join(dataUrl);
  }
  return result;
}

function scriptToClassic(js) {
  return js
    .replace(/<\/script/gi, "<\\/script")
    .replace(/\bimport\.meta\.url\b/g, "document.currentScript?.src || location.href");
}

let html = await readFile(join(dist, "index.html"), "utf8");

const cssLinks = [...html.matchAll(/<link rel="stylesheet" crossorigin href="([^"]+)">/g)];
for (const match of cssLinks) {
  const href = match[1].replace(/^\//, "");
  const css = await inlineAssetUrls(await readFile(join(dist, href), "utf8"));
  html = html.replace(match[0], () => `<style>\n${css}\n</style>`);
}

const moduleScripts = [...html.matchAll(/<script type="module" crossorigin src="([^"]+)"><\/script>/g)];
for (const match of moduleScripts) {
  const src = match[1].replace(/^\//, "");
  const js = scriptToClassic(await inlineAssetUrls(await readFile(join(dist, src), "utf8")));
  html = html.replace(match[0], () => `<script>\n${js}\n</script>`);
}

html = html
  .replace(/crossorigin/g, "")
  .replace(/^\s*<link rel="modulepreload"[^>]+>\s*$/gm, "")
  .replace(/^\s*\n/gm, "");

if (!preview) await rm(singleDir, { recursive: true, force: true });
await mkdir(dirname(singleHtml), { recursive: true });
await writeFile(singleHtml, html, "utf8");

console.log(`Single-file jam build: ${singleHtml}`);
if (preview) process.exit(0);

await rm(zipPath, { force: true });
execFileSync("powershell", [
  "-NoProfile",
  "-ExecutionPolicy",
  "Bypass",
  "-Command",
  `Compress-Archive -Path '${singleHtml.replaceAll("'", "''")}' -DestinationPath '${zipPath.replaceAll("'", "''")}' -CompressionLevel Optimal`,
], { stdio: "inherit" });

console.log(`Packaged ${zipPath}`);
