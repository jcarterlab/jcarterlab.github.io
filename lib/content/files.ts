import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { jpegSize } from "./image-size";
import {
  parseEntry,
  parseTravel,
  sortNewestFirst,
  visible,
  type BlogEntry,
  type SectionKey,
  type WorkEntry,
} from "./entries";

// Reads the Markdown files in content/. Pages call these functions and
// nothing else, so every page sees the same rules (drafts, order).
// Only ever runs at build time (and in `npm run dev`).

const CONTENT_DIR = path.join(process.cwd(), "content");

// Drafts show only while developing locally.
const INCLUDE_DRAFTS = process.env.NODE_ENV !== "production";

function readSection(section: SectionKey) {
  const dir = path.join(CONTENT_DIR, section);
  if (!fs.existsSync(dir)) return [];
  const fileNames = fs.readdirSync(dir).filter((name) => name.toLowerCase().endsWith(".md"));
  const entries = fileNames.map((fileName) =>
    parseEntry(section, fileName, fs.readFileSync(path.join(dir, fileName), "utf8")),
  );
  return sortNewestFirst(visible(entries, INCLUDE_DRAFTS));
}

export function getPosts(): BlogEntry[] {
  return readSection("blog") as BlogEntry[];
}

export function getCaseStudies(): WorkEntry[] {
  return readSection("work") as WorkEntry[];
}

export function getPost(slug: string): BlogEntry | undefined {
  return getPosts().find((post) => post.slug === slug);
}

export function getCaseStudy(slug: string): WorkEntry | undefined {
  return getCaseStudies().find((study) => study.slug === slug);
}

// The travel photos and story at the bottom of the About page, or
// undefined if content/travel.md has been removed.
export function getTravel() {
  const file = path.join(CONTENT_DIR, "travel.md");
  if (!fs.existsSync(file)) return undefined;
  const travel = parseTravel(fs.readFileSync(file, "utf8"));

  const photos = travel.photos.map((photo) => {
    const onDisk = path.join(process.cwd(), "public", photo.src);
    // A photo listed but not in public/media would show as broken on the
    // live site; better to stop the build and say which.
    if (!fs.existsSync(onDisk)) throw new Error(`content/travel.md lists ${photo.src}, but there's no such file in public/.`);
    return { ...photo, ...jpegSize(fs.readFileSync(onDisk)) };
  });
  return { ...travel, photos };
}

// The About page's body (content/about.md). Its frontmatter is optional
// and only used for the page's meta description.
export function getAbout(): { body: string; summary?: string } {
  const source = fs.readFileSync(path.join(CONTENT_DIR, "about.md"), "utf8");
  const { data, content } = matter(source);
  return {
    body: content.trim(),
    summary: typeof data.summary === "string" ? data.summary : undefined,
  };
}

// Splits the About body into its first section (up to the second `##`
// heading) and the rest. The home page gives the first one, "What I do",
// a screen of its own; the rest follows below. If there's only one
// section, everything is the first and the rest is empty.
export function splitFirstSection(body: string): { first: string; rest: string } {
  const headings = [...body.matchAll(/^## /gm)];
  if (headings.length < 2) return { first: body.trim(), rest: "" };
  const cut = headings[1].index ?? body.length;
  return { first: body.slice(0, cut).trim(), rest: body.slice(cut).trim() };
}
