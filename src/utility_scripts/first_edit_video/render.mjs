// Renders the video on the "Your first edit" page and the edit button image on the contributing page, each in
// a dark and light version to match the site's themes.
// Needs Google Chrome, FFmpeg, and the dev server running (npm run dev). From the project root:
//
//   npm install --no-save playwright-core
//   node src/utility_scripts/first_edit_video/render.mjs
//
// The captions, timing, and mock GitHub screens are all in scene.html. To check single frames without rendering
// the whole video, pass times in seconds and images are saved to a temporary folder: render.mjs 5 12.5 30
// The edit button image is always updated.
import {chromium} from "playwright-core";
import {execFile} from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import {promisify} from "util";
import {pathToFileURL, fileURLToPath} from "url";

const FPS = 30;
const WORKERS = 5; // per theme
const SERVER = `http://localhost:${process.env.C20_PORT ?? 8080}`;
const outDir = fileURLToPath(new URL("../../content/contributing/", import.meta.url));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "c20-video-"));
const times = process.argv.slice(2).map(Number);

const browser = await chromium.launch({channel: "chrome", args: ["--allow-file-access-from-files"]});

// Take screenshots of a real page, with and without a typo
async function capture(theme) {
  const page = await browser.newPage({viewport: {width: 1450, height: 663}, deviceScaleFactor: 2, colorScheme: "dark"});
  await page.addInitScript(theme => localStorage.setItem("theme", theme), theme);
  await page.goto(`${SERVER}/h1/guides/vehicles/`, {waitUntil: "networkidle"});
  await page.screenshot({path: path.join(tmp, `fixed-${theme}.png`)});
  const boxes = await page.evaluate(() => {
    const rect = r => [r.x, r.y, r.width, r.height];
    const walker = document.createTreeWalker(document.querySelector(".article-body"), NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode()) && !node.textContent.includes("steep walls"));
    if (!node) throw new Error("The vehicles page no longer says 'steep walls', pick another word to use for the typo");
    const start = node.textContent.indexOf("steep walls") + "steep ".length;
    const wordBox = length => {
      const range = document.createRange();
      range.setStart(node, start);
      range.setEnd(node, start + length);
      return rect(range.getBoundingClientRect());
    };
    const good = wordBox("walls".length);
    node.textContent = node.textContent.replace("steep walls", "steep wals");
    const bad = wordBox("wals".length);
    return {good, bad, edit: rect(document.querySelector(".title-extra a svg").getBoundingClientRect())};
  });
  await page.screenshot({path: path.join(tmp, `typo-${theme}.png`)});

  await page.close();
  return {...boxes, theme, dir: pathToFileURL(tmp).href};
}

async function openScene(setup) {
  const page = await browser.newPage({viewport: {width: 1280, height: 720}, deviceScaleFactor: 1.5});
  await page.goto(new URL("scene.html", import.meta.url).href);
  await page.evaluate(s => window.setup(s), setup);
  return page;
}

async function renderStill(setup, outPath) {
  const page = await openScene(setup);
  const height = await page.evaluate(() => window.still());
  const cdp = await page.context().newCDPSession(page); // Playwright can't save WebP itself
  const {data} = await cdp.send("Page.captureScreenshot", {format: "webp", quality: 90, clip: {x: 0, y: 0, width: 1280, height, scale: 1}});
  fs.writeFileSync(outPath, Buffer.from(data, "base64"));
}

async function renderVideo(setup, outPath) {
  const pages = await Promise.all(Array.from({length: WORKERS}, () => openScene(setup)));
  const total = await pages[0].evaluate(() => window.DUR) * FPS;
  let next = 0;
  await Promise.all(pages.map(async page => {
    while (next < total) {
      const frame = next++;
      await page.evaluate(t => window.seek(t), frame / FPS);
      await page.screenshot({path: path.join(tmp, `${setup.theme}-${String(frame).padStart(5, "0")}.jpg`), type: "jpeg", quality: 95});
    }
  }));
  await promisify(execFile)("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(tmp, `${setup.theme}-%05d.jpg`), "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart", outPath]);
}

await Promise.all([["dark", ""], ["light", "-light"]].map(async ([theme, suffix]) => {
  const setup = await capture(theme);
  await renderStill(setup, path.join(outDir, `edit-button${suffix}.webp`));
  if (times.length) {
    const page = await openScene(setup);
    for (const t of times) {
      await page.evaluate(t => window.seek(t), t);
      await page.screenshot({path: path.join(tmp, `${theme}-${t}.png`)});
    }
  } else {
    await renderVideo(setup, path.join(outDir, "first-edit", `first-edit${suffix}.mp4`));
  }
}));
await browser.close();

if (times.length) {
  console.log(`Saved frames to ${tmp}`);
} else {
  fs.rmSync(tmp, {recursive: true});
  console.log(`Rendered videos and images to ${outDir}`);
}
