import type { Metadata } from "next";
import type { Entry } from "./entries";
import { SECTIONS } from "./entries";
import { alternatesFor } from "../site";

// The <title>, description, canonical address and Open Graph tags for
// one case study or post, so both sections describe themselves the same
// way to search engines and link previews.
export function entryMetadata(entry: Entry): Metadata {
  const path = `${SECTIONS[entry.section].path}${entry.slug}/`;
  const cover = entry.section === "work" ? entry.cover : undefined;
  return {
    title: entry.title,
    description: entry.summary,
    alternates: alternatesFor(path),
    openGraph: {
      type: "article",
      title: entry.title,
      description: entry.summary,
      url: path,
      publishedTime: entry.date,
      modifiedTime: entry.updated ?? entry.date,
      tags: entry.tags,
      ...(cover ? { images: [cover] } : {}),
    },
    // Belt and braces: drafts are never built for the public site, but
    // if one ever were, keep it out of search results.
    ...(entry.draft ? { robots: { index: false, follow: false } } : {}),
  };
}
