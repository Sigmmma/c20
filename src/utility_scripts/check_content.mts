//checks that pages follow the rules on https://c20.reclaimers.net/contributing
//run it with `npm run check`
import fs from "fs";
import path from "path";
import Markdoc from "@markdoc/markdoc";
import yaml from "js-yaml";
import type {PageFrontMatter} from "../lib/content/pages";

const CONTENT = "src/content";
const FILE_TYPES = [".md", ".yml", ".jpg", ".jpeg", ".png", ".webp", ".gif", ".mp4", ".dot", ".ms", ".blend", ".zip"];
const IGNORED = ["src/content/h2/sources", "src/content/hr/API"]; //older than the rules

function fail(file: string, message: string) {
  console.log(process.env.CI ? `::error file=${file}::${message}` : `${file}: ${message}`);
  process.exitCode = 1;
}

function checkFolder(folder: string) {
  if (IGNORED.includes(folder)) return;

  if (!/^[a-z0-9_-]+$/.test(path.basename(folder))) {
    fail(folder, "Folder names should be lowercase, with words separated by - or _");
  }

  const entries = fs.readdirSync(folder, {withFileTypes: true}).filter(entry => !/^(todo|\.)/.test(entry.name));
  const files = entries.filter(entry => entry.isFile()).map(entry => entry.name);
  const subfolders = entries.filter(entry => entry.isDirectory()).map(entry => entry.name);

  for (const file of files) {
    if (!FILE_TYPES.includes(path.extname(file))) {
      fail(`${folder}/${file}`, `This file type isn't supported, use one of ${FILE_TYPES.join(" ")}`);
    }
  }

  if (files.includes("readme.md")) {
    checkPage(folder);
  } else if (files.length > 0) {
    fail(`${folder}/${files[0]}`, "Subfolders are only for child pages, put files next to the readme.md that uses them");
  }

  for (const subfolder of subfolders) {
    checkFolder(`${folder}/${subfolder}`);
  }
}

function checkPage(folder: string) {
  const file = `${folder}/readme.md`;
  const markdown = fs.readFileSync(file, "utf8").replace(/^(```+)[^]*?^\1/gm, ""); //ignore code examples
  const page = Markdoc.parse(markdown);
  const metadata = (yaml.load(page.attributes.frontmatter ?? "") ?? {}) as PageFrontMatter;

  if (!metadata.title) fail(file, "The page needs a title");

  const figures = [...page.walk()].filter(node => node.type == "image" || node.tag == "figure");
  const images = [metadata.img, ...figures.flatMap(({attributes}) => [attributes.src, attributes.srcLight])];

  for (const image of images) {
    if (!image || image.startsWith("http")) continue;
    const imagePath = path.join(image.startsWith("/") ? CONTENT : folder, image);
    //diagrams are written as .dot but used as .svg
    if (!fs.existsSync(imagePath) && !fs.existsSync(imagePath.replace(".svg", ".dot"))) {
      fail(file, `${image} doesn't exist`);
    }
  }
}

checkFolder(CONTENT);
