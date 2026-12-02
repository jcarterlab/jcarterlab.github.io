import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import {
  parseEntry,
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
