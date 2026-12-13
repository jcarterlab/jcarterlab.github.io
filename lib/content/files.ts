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
    // The mosaic shows a small copy (about a tenth of the full photo's
    // weight); the full photo is only loaded when it's opened large. A
    // photo without one still shows, just more slowly.
    const thumb = thumbFor(photo.src);
    const hasThumb = fs.existsSync(path.join(process.cwd(), "public", thumb));
    return { ...photo, thumb: hasThumb ? thumb : photo.src, ...jpegSize(fs.readFileSync(onDisk)) };
  });
  return { ...travel, photos };
}

// The width and height of an image in public/ (a "/media/…" path), or
// undefined if it's missing or not a JPEG. A case study's page image
// needs them to size itself to the screen (see .fills-screen in
// globals.css).
export function mediaSize(src: string): { width: number; height: number } | undefined {
  const onDisk = path.join(process.cwd(), "public", src);
  if (!fs.existsSync(onDisk)) return undefined;
  return jpegSize(fs.readFileSync(onDisk));
}

// Where a travel photo's small copy for the mosaic lives: the same
// name in a thumbs folder beside it (600px wide, made when the photo is
// added).
export function thumbFor(src: string): string {
  const slash = src.lastIndexOf("/");
  return `${src.slice(0, slash)}/thumbs${src.slice(slash)}`;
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
