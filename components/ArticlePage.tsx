import type { Entry } from "@/lib/content/entries";
import { SECTIONS, formatDate } from "@/lib/content/entries";
import { markdownToHtml } from "@/lib/markdown";
import { SITE, absoluteUrl } from "@/lib/site";
import Breadcrumb from "./Breadcrumb";
import JsonLd from "./JsonLd";

// The page for one case study or post. Rendered at build time, so the
// Markdown becomes plain HTML with no client code.
export default function ArticlePage({ entry }: { entry: Entry }) {
  const section = SECTIONS[entry.section];
  const html = markdownToHtml(entry.body);
  const url = absoluteUrl(`${section.path}${entry.slug}/`);

  return (
    <article className="wrap">
      <JsonLd
        data={{
          "@type": entry.section === "blog" ? "BlogPosting" : "Article",
          headline: entry.title,
          description: entry.summary,
          datePublished: entry.date,
          dateModified: entry.updated ?? entry.date,
          url,
          ...(entry.section === "work" && entry.cover ? { image: absoluteUrl(entry.cover) } : {}),
          author: { "@type": "Person", name: SITE.name, url: SITE.url },
        }}
      />

      <header className="article-head">
        <Breadcrumb trail={[{ label: section.label, href: section.path }, { label: entry.title }]} />
        <h1>{entry.title}</h1>
        <p className="lead">{entry.summary}</p>
        <p className="meta">
          <span>
            <time dateTime={entry.date}>{formatDate(entry.date)}</time>
          </span>
          {entry.updated && (
            <span>
              Updated <time dateTime={entry.updated}>{formatDate(entry.updated)}</time>
            </span>
          )}
          <span>{entry.readingMinutes} min read</span>
          {entry.draft && <span>Draft: only visible locally</span>}
        </p>

        {entry.section === "work" && (entry.client || entry.role || entry.year || entry.outcome) && (
          <dl className="facts">
            {entry.client && (
              <div>
                <dt>Client</dt>
                <dd>{entry.client}</dd>
              </div>
            )}
            {entry.role && (
              <div>
                <dt>Role</dt>
                <dd>{entry.role}</dd>
              </div>
            )}
            {entry.year && (
              <div>
                <dt>Year</dt>
                <dd>{entry.year}</dd>
              </div>
            )}
            {entry.outcome && (
              <div>
                <dt>Outcome</dt>
                <dd>{entry.outcome}</dd>
              </div>
            )}
          </dl>
        )}
      </header>

      {entry.section === "work" && entry.cover && (
        <figure className="cover">
          {/* Decorative: the title above already says what it is. */}
          <img src={entry.cover} alt="" />
        </figure>
      )}

      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  );
}
