/* Checks pages against the rules from https://c20.reclaimers.net/contributing/writing-pages.
 * Run with `npm run check`. It's also run for every pull request by .github/workflows/check.yml.
 *
 * Errors fail the check and cover the whole site. Warnings don't, since plenty of older pages have them. Pass
 * `--since <git ref>` to only show warnings for files changed since then.
 */
import fs from "fs";
import path from "path";
import {execFileSync} from "child_process";
import Markdoc, {type Node} from "@markdoc/markdoc";
import yaml from "js-yaml";

const CONTENT_DIR = "src/content";
const PAGE_FILE = "readme.md";
const FILE_TYPES = [".dot", ".jpg", ".jpeg", ".png", ".webp", ".gif", ".ms", ".mp4", ".blend", ".zip", ".yml"];
const FOLDER_NAME = /^[a-z0-9]+([-_][a-z0-9]+)*$/;
const MAX_PNG_BYTES = 1024 * 1024;
//these predate the rules, and renaming them would break links from other sites
const EXEMPT = ["src/content/h2/sources", "src/content/hr/API"];

type Problem = {level: "error" | "warning", file: string, line?: number, message: string};
const problems: Problem[] = [];

const git = (...args: string[]) => execFileSync("git", args, {encoding: "utf8", maxBuffer: 1 << 26}).split("\0").filter(Boolean);
const isExempt = (file: string) => EXEMPT.some(dir => file.startsWith(`${dir}/`));

function checkFile(file: string, pageDirs: Set<string>) {
  const error = (message: string) => problems.push({level: "error", file, message});
  const dir = path.posix.dirname(file);
  const ext = path.posix.extname(file);

  const badName = path.posix.relative(CONTENT_DIR, dir).split("/").find(name => name && !FOLDER_NAME.test(name));
  if (badName) {
    error(`The folder name '${badName}' should be lowercase, with words separated by '-' or '_'`);
  }
  if (path.posix.basename(file) == PAGE_FILE) return;
  if (!FILE_TYPES.includes(ext)) {
    error(`'${ext || path.posix.basename(file)}' files aren't supported here. Use one of: ${FILE_TYPES.join(", ")}`);
  }
  if (!pageDirs.has(dir)) {
    error(`Subfolders are only for child pages. Move this file next to the ${PAGE_FILE} of the page which uses it`);
  }
  if (ext == ".png" && fs.statSync(file).size > MAX_PNG_BYTES) {
    problems.push({level: "warning", file, message: "This PNG is over 1 MB. Please use a JPG with 80-90% quality unless it needs to be lossless"});
  }
}

//examples within code blocks aren't part of the page, but Markdoc still parses any tags they contain
function* walkContent(node: Node): Generator<Node> {
  for (const child of node.children) {
    if (child.type == "fence") continue;
    yield child;
    yield* walkContent(child);
  }
}

function checkPage(file: string) {
  const ast = Markdoc.parse(fs.readFileSync(file, "utf8"), file);
  const add = (level: Problem["level"], message: string, node?: Node) =>
    problems.push({level, file, line: node?.lines[0] === undefined ? undefined : node.lines[0] + 1, message});

  const checkMedia = (src: unknown, node?: Node) => {
    if (typeof src != "string" || src == "") return;
    if (/^https?:/.test(src)) {
      add("warning", `Please add '${src}' to the page's folder rather than linking to it on another site`, node);
      return;
    }
    const mediaPath = src.startsWith("/") ? path.posix.join(CONTENT_DIR, src) : path.posix.join(path.posix.dirname(file), src);
    //diagrams are written as .dot files but used as .svg
    const candidates = [mediaPath, mediaPath.replace(/\.svg$/, ".dot")];
    if (!candidates.some(candidate => fs.existsSync(candidate))) {
      add("error", `The file '${src}' doesn't exist`, node);
    }
  };

  let front: any;
  try {
    front = yaml.load(ast.attributes.frontmatter ?? "");
  } catch (err) {
    add("error", `The metadata isn't valid YAML: ${(err as Error).message.split("\n")[0]}`);
    return;
  }
  if (!front?.title) add("error", "The page needs a 'title' in its metadata");
  checkMedia(front?.img);
  checkMedia(front?.cover);
  checkMedia(front?.banner);

  let lastHeading = 0;
  for (const node of walkContent(ast)) {
    if (node.type == "heading") {
      const level = node.attributes.level;
      if (level > lastHeading + 1) {
        add("warning", lastHeading == 0 ? "The first heading of a page should be an H1 (#)" : `This skips a heading level, from H${lastHeading} to H${level}`, node);
      }
      lastHeading = level;
    } else if (node.type == "image" || node.tag == "figure") {
      checkMedia(node.attributes.src, node);
      checkMedia(node.attributes.srcLight, node);
    } else if (node.type == "text" && /<\/?(a|b|br|div|i|img|p|span|table|video)\b[^>]*>/i.test(node.attributes.content)) {
      add("warning", "HTML isn't supported in pages and will show up as text", node);
    }
  }
}

function report(changed: Set<string> | undefined) {
  const shown = problems.filter(p => p.level == "error" || !changed || changed.has(p.file));
  for (const {level, file, line, message} of shown) {
    if (process.env.GITHUB_ACTIONS) {
      //shows the message next to the line in the pull request
      const escaped = message.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
      console.log(`::${level} file=${file}${line ? `,line=${line}` : ""}::${escaped}`);
    } else {
      console.log(`${level}: ${file}${line ? `:${line}` : ""}: ${message}`);
    }
  }
  const count = (level: string) => shown.filter(p => p.level == level).length;
  console.log(`Found ${count("error")} errors and ${count("warning")} warnings`);
  if (count("error") > 0) process.exitCode = 1;
}

const sinceIndex = process.argv.indexOf("--since");
const changed = sinceIndex < 0 ? undefined : new Set(git("diff", "--name-only", "-z", process.argv[sinceIndex + 1], "--", CONTENT_DIR));
//includes files which are new but not committed yet, and skips any which are git-ignored like todo.md
const files = git("ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", CONTENT_DIR)
  .filter(file => fs.existsSync(file) && !isExempt(file));
const pages = files.filter(file => path.posix.basename(file) == PAGE_FILE);
const pageDirs = new Set(pages.map(file => path.posix.dirname(file)));

files.forEach(file => checkFile(file, pageDirs));
pages.forEach(checkPage);
report(changed);
