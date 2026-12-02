import Link from "next/link";
import type { Entry } from "@/lib/content/entries";
import { SECTIONS, formatDate, tagSlug } from "@/lib/content/entries";

// One card for both case studies and posts, configured by the entry's
// section. A case study can have a cover image beside its text and a
// big headline figure ("80–90%" / "lower LLM costs"), falling back to
// its one-line outcome. A post shows its date, reading time and tags.
// Without a cover the card is text only.
export default function EntryCard({ entry, headingLevel = 3 }: { entry: Entry; headingLevel?: 2 | 3 }) {
  const href = `${SECTIONS[entry.section].path}${entry.slug}/`;
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const isWork = entry.section === "work";
  const cover = isWork ? entry.cover : undefined;

  // Case studies are introduced by who they were for and when; posts by
  // when and how long they take to read.
  const eyebrow = isWork
    ? [entry.client, entry.year ?? entry.date.slice(0, 4)].filter(Boolean).join(" · ")
    : undefined;

  return (
    <article className={`card entry-card reveal${cover ? " has-cover" : ""}`}>
      {cover && (
        <div className="entry-cover">
          {/* Decorative: the title says what the card is. */}
          <img src={cover} alt="" loading="lazy" />
        </div>
      )}

      <div className="entry-body">
        {eyebrow ? (
          <p className="eyebrow work">{eyebrow}</p>
        ) : (
          <p className="meta">
            <time dateTime={entry.date}>{formatDate(entry.date)}</time>
            {" · "}
            {entry.readingMinutes} min read
          </p>
        )}
        {entry.draft && <p className="draft-flag">Draft: only visible locally</p>}

        <Heading>
          <Link href={href}>{entry.title}</Link>
        </Heading>

        {isWork && entry.figure && entry.figureLabel ? (
          <p className="entry-figure">
            <span className="figure">{entry.figure}</span>
            <span className="figure-label">{entry.figureLabel}</span>
          </p>
        ) : isWork && entry.outcome ? (
          <p className="outcome">{entry.outcome}</p>
        ) : (
          <p className="summary">{entry.summary}</p>
        )}

        {!isWork && entry.tags.length > 0 && (
          <ul className="tags" aria-label="Tags">
            {entry.tags.map((tag) => (
              <li key={tag}>
                <Link className="tag blog" href={`/blog/tag/${tagSlug(tag)}/`}>
                  {tag}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
