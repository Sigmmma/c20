//renders the video for the "Your first edit" page and the edit button image for the contributing page.
//the captions, timing, and mock GitHub screens are all in scene.html.

//needs Chrome, FFmpeg, and the dev server running (`npm run dev`). Run it from the project root:
//  node src/utility_scripts/first_edit_video/render.mts
import {execFileSync} from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import {pathToFileURL} from "url";
import {chromium, type Browser} from "playwright-core";

const EXAMPLE_PAGE = `http://localhost:${process.env.C20_PORT ?? 8080}/h1/guides/vehicles/`;
const SCENE = pathToFileURL("src/utility_scripts/first_edit_video/scene.html").href;
const OUTPUT = "src/content/contributing";
const FPS = 30;
const TABS = 5; //how many frames to render at once

type Box = {x: number, y: number, width: number, height: number} | null;
type Setup = {theme: string, dir: string, good: Box, bad: Box, edit: Box};

//these are defined by scene.html
declare global {
  interface Window {
    DUR: number;
    setup(setup: Setup): Promise<void>;
    seek(seconds: number): void;
    still(): Promise<number>;
  }
}

//takes screenshots of the example page with and without a typo
async function captureExample(browser: Browser, theme: string, dir: string): Promise<Setup> {
  const page = await browser.newPage({viewport: {width: 1450, height: 663}, deviceScaleFactor: 2});
  await page.addInitScript(theme => localStorage.setItem("theme", theme), theme);
  await page.goto(EXAMPLE_PAGE, {waitUntil: "networkidle"});

  await page.locator("p", {hasText: "steep walls"}).evaluate(p => {
    p.innerHTML = p.innerHTML.replace("walls", "<span id='word'>walls</span>");
  });
  const word = page.locator("#word");
  const edit = await page.locator(".title-extra a svg").first().boundingBox();

  const good = await word.boundingBox();
  await page.screenshot({path: `${dir}/fixed-${theme}.png`});

  await word.evaluate(span => span.textContent = "wals");
  const bad = await word.boundingBox();
  await page.screenshot({path: `${dir}/typo-${theme}.png`});

  return {theme, dir: pathToFileURL(dir).href, good, bad, edit};
}

async function openScene(browser: Browser, setup: Setup) {
  const page = await browser.newPage({viewport: {width: 1280, height: 720}, deviceScaleFactor: 1.5});
  await page.goto(SCENE);
  await page.evaluate(setup => window.setup(setup), setup);
  return page;
}

async function renderImage(browser: Browser, setup: Setup, output: string) {
  const page = await openScene(browser, setup);
  const height = await page.evaluate(() => window.still());
  //Playwright can't save WebP, so ask Chrome directly
  const chrome = await page.context().newCDPSession(page);
  const {data} = await chrome.send("Page.captureScreenshot", {
    format: "webp",
    quality: 90,
    clip: {x: 0, y: 0, width: 1280, height, scale: 1},
  });
  fs.writeFileSync(output, data, "base64");
}

async function renderVideo(browser: Browser, setup: Setup, output: string) {
  const frames = fs.mkdtempSync(path.join(os.tmpdir(), "c20-frames-"));

  //each tab renders every nth frame
  await Promise.all(Array.from({length: TABS}, async (_, tab) => {
    const page = await openScene(browser, setup);
    const frameCount = await page.evaluate(() => window.DUR) * FPS;
    for (let frame = tab; frame < frameCount; frame += TABS) {
      await page.evaluate(seconds => window.seek(seconds), frame / FPS);
      await page.screenshot({path: `${frames}/${frame}.jpg`, quality: 95});
    }
  }));

  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error",
    "-framerate", `${FPS}`, "-i", `${frames}/%d.jpg`,
    "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    output,
  ]);
  fs.rmSync(frames, {recursive: true});
}

async function main() {
  const browser = await chromium.launch({channel: "chrome", args: ["--allow-file-access-from-files"]});
  const screenshots = fs.mkdtempSync(path.join(os.tmpdir(), "c20-screenshots-"));

  for (const [theme, suffix] of [["dark", ""], ["light", "-light"]]) {
    const setup = await captureExample(browser, theme, screenshots);
    await renderImage(browser, setup, `${OUTPUT}/edit-button${suffix}.webp`);
    await renderVideo(browser, setup, `${OUTPUT}/first-edit/first-edit${suffix}.mp4`);
  }

  fs.rmSync(screenshots, {recursive: true});
  await browser.close();
}

main();
