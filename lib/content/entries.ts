import matter from "gray-matter";
import type { ZodError } from "zod";
import {
  blogSchema,
  travelSchema,
  workSchema,
  type BlogFrontmatter,
  type TravelFrontmatter,
  type WorkFrontmatter,
} from "./schema";

// The parsing, sorting and filtering behind both sections, kept free of
// the file system so it can be tested on strings (files.ts reads disk).
// Case studies and posts share all of it, configured per section.

export type SectionKey = "work" | "blog";

type Base = {
  section: SectionKey;
  slug: string;
  body: string;
  readingMinutes: number;
};

export type BlogEntry = Base & BlogFrontmatter & { section: "blog" };
export type WorkEntry = Base & WorkFrontmatter & { section: "work" };
export type Entry = BlogEntry | WorkEntry;

export const SECTIONS = {
  work: { label: "Case studies", path: "/work/", schema: workSchema },
  blog: { label: "Blog", path: "/blog/", schema: blogSchema },
} as const;

// The slug is the file name, and becomes the address (/blog/<slug>/),
// so it has to be something that reads well and never needs escaping.
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugFromFileName(fileName: string): string {
  const slug = fileName.replace(/\.md$/i, "");
  if (!SLUG.test(slug)) {
    throw new Error(
      `${fileName}: file names must be lower case words joined by hyphens, e.g. "my-first-post.md".`,
    );
  }
  return slug;
}

// About 230 words a minute, a common figure for reading on screen.
// Never less than a minute: "0 min read" looks broken.
const WORDS_PER_MINUTE = 230;

export function readingMinutes(markdown: string): number {
  const text = markdown
    .replace(/```[\s\S]*?```/g, " ") // code blocks are skimmed, not read
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // images
    .replace(/\]\([^)]*\)/g, "]"); // keep a link's words, not its address
  const words = text.match(/[\p{L}\p{N}'’-]+/gu)?.length ?? 0;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

function describeIssues(fileName: string, error: ZodError, data: Record<string, unknown>): string {
  const lines = error.issues.map((issue) => {
    const field = issue.path.join(".") || "frontmatter";
    if (issue.code === "unrecognized_keys") {
      return `  - unknown field${issue.keys.length > 1 ? "s" : ""}: ${issue.keys.join(", ")}`;
    }
    // Checked against the data rather than the issue's code: a field
    // that accepts several types (the dates) reports a missing value as
    // "Invalid input", which doesn't tell me what to fix.
    if (issue.path.length === 1 && data[String(issue.path[0])] === undefined) {
      return `  - ${field}: missing`;
    }
    return `  - ${field}: ${issue.message}`;
  });
  return `${fileName} has a problem in its frontmatter:\n${lines.join("\n")}`;
}

export function parseEntry(section: "blog", fileName: string, source: string): BlogEntry;
export function parseEntry(section: "work", fileName: string, source: string): WorkEntry;
export function parseEntry(section: SectionKey, fileName: string, source: string): Entry;
export function parseEntry(section: SectionKey, fileName: string, source: string): Entry {
  const slug = slugFromFileName(fileName);
  const { data, content } = matter(source);
  const result = SECTIONS[section].schema.safeParse(data);
  if (!result.success) throw new Error(describeIssues(`content/${section}/${fileName}`, result.error, data));

  const body = content.trim();
  return {
    ...result.data,
    section,
    slug,
    body,
    readingMinutes: readingMinutes(body),
  } as Entry;
}

// The travel section (content/travel.md), checked like everything else
// so a missing caption or a mistyped photo path fails the build.
export function parseTravel(source: string): TravelFrontmatter & { body: string } {
  const { data, content } = matter(source);
  const result = travelSchema.safeParse(data);
  if (!result.success) throw new Error(describeIssues("content/travel.md", result.error, data));
  return { ...result.data, body: content.trim() };
}

// Newest first; on the same day, by title, so the order never shuffles
// between builds.
export function sortNewestFirst<T extends { date: string; title: string }>(entries: T[]): T[] {
  return [...entries].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

// Drafts appear while I'm working locally (`npm run dev`) so I can see
// them in place, and never in the published site, its feed or sitemap.
export function visible<T extends { draft: boolean }>(entries: T[], includeDrafts: boolean): T[] {
  return includeDrafts ? entries : entries.filter((entry) => !entry.draft);
}

export function withTag<T extends { tags: string[] }>(entries: T[], tag: string): T[] {
  const wanted = tag.toLowerCase();
  return entries.filter((entry) => entry.tags.includes(wanted));
}

// Every tag used, most used first, then alphabetically.
export function tagCounts(entries: { tags: string[] }[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    for (const tag of entry.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

// A tag as it appears in an address: /blog/tag/<slug>/.
export function tagSlug(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// "2 December 2026", British style, with no time zone shift.
export function formatDate(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
