import Link from "next/link";
import EntryCard from "./EntryCard";
import SectionIcon from "./SectionIcon";
import type { BlogEntry } from "@/lib/content/entries";
import { tagCounts, tagSlug, withTag } from "@/lib/content/entries";

// The blog's list, all posts or those with one tag. Each tag is its own
// pre-built page (/blog/tag/<tag>/) rather than a filter in the browser,
// so a filtered list can be linked to and works without JavaScript.
export default function BlogIndex({ posts, activeTag }: { posts: BlogEntry[]; activeTag?: string }) {
  const shown = activeTag ? withTag(posts, activeTag) : posts;
  const tags = tagCounts(posts);

  return (
    <div className="wrap">
      <header className="page-head">
        <p className="eyebrow blog">
          <SectionIcon name="blog" />
          Blog
        </p>
        {/* As on Case studies: the label names the section, the heading
            says what's in it, and there's no lead line. */}
        <h1>{activeTag ? `Posts tagged “${activeTag}”` : "Thinking out loud"}</h1>
      </header>

      {tags.length > 0 && (
        <nav aria-label="Filter by tag">
          <ul className="tag-filter">
            <li>
              <Link href="/blog/" aria-current={activeTag ? undefined : "true"}>
                All
              </Link>
            </li>
            {tags.map(({ tag, count }) => (
              <li key={tag}>
                <Link href={`/blog/tag/${tagSlug(tag)}/`} aria-current={tag === activeTag ? "true" : undefined}>
                  {tag} <span aria-label={`${count} posts`}>({count})</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {shown.length > 0 ? (
        <ul className="entry-list">
          {shown.map((post) => (
            <li key={post.slug}>
              <EntryCard entry={post} headingLevel={2} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">No posts yet: write one in the editor, or add a Markdown file to content/blog/.</p>
      )}
    </div>
  );
}
