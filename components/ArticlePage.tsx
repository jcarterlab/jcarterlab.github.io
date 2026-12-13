import type { Entry } from "@/lib/content/entries";
import { SECTIONS, formatDate } from "@/lib/content/entries";
import { mediaSize } from "@/lib/content/files";
import { markdownToHtml } from "@/lib/markdown";
import { SITE, absoluteUrl } from "@/lib/site";
import Breadcrumb from "./Breadcrumb";
import JsonLd from "./JsonLd";
import SectionIcon from "./SectionIcon";

// The page for one case study or post. Rendered at build time, so the
// Markdown becomes plain HTML with no client code.
export default function ArticlePage({ entry }: { entry: Entry }) {
  const section = SECTIONS[entry.section];
  const html = markdownToHtml(entry.body);
  const url = absoluteUrl(`${section.path}${entry.slug}/`);
  const pageImage = entry.section === "work" ? entry.pageImage ?? entry.cover : undefined;
  const imageSize = pageImage ? mediaSize(pageImage) : undefined;
  // With its proportions known, the page image grows or shrinks so the
  // title, summary, details and image fill the first screen together.
  const topStyle = imageSize
    ? ({ "--ratio": imageSize.width / imageSize.height } as React.CSSProperties)
    : undefined;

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
          ...(pageImage ? { image: absoluteUrl(pageImage) } : {}),
          author: { "@type": "Person", name: SITE.name, url: SITE.url },
        }}
      />

      <div className={imageSize ? "article-top fills-screen" : "article-top"} style={topStyle}>
        <header className="article-head">
          <Breadcrumb trail={[{ label: section.label, href: section.path }, { label: entry.title }]} />
          <h1>{entry.title}</h1>
          <p className="lead">{entry.summary}</p>
          <p className="meta">
            <span>
              <SectionIcon name="calendar" />
              <time dateTime={entry.date}>{formatDate(entry.date)}</time>
            </span>
            {entry.updated && (
              <span>
                <SectionIcon name="calendar" />
                Updated <time dateTime={entry.updated}>{formatDate(entry.updated)}</time>
              </span>
            )}
            <span>
              <SectionIcon name="clock" />
              {entry.readingMinutes} min read
            </span>
            {entry.draft && <span>Draft: only visible locally</span>}
          </p>
          {/* No client / role / year row under the title (removed
              2026-12-13, not wanted): the card already says who and when. */}
        </header>

        {pageImage && (
          <div className="cover-fit">
            <figure className="cover">
              {/* Decorative: the title above already says what it is. */}
              <img src={pageImage} alt="" width={imageSize?.width} height={imageSize?.height} />
            </figure>
          </div>
        )}
      </div>

      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  );
}
