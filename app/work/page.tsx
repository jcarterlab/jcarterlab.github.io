import EntryCard from "@/components/EntryCard";
import SectionIcon from "@/components/SectionIcon";
import { getCaseStudies } from "@/lib/content/files";
import { alternatesFor } from "@/lib/site";

export const metadata = {
  title: "Case studies",
  description: "Long-form write-ups of projects by Jack P. Carter: the problem, what I did and how it turned out.",
  alternates: alternatesFor("/work/"),
};

export default function WorkIndex() {
  const studies = getCaseStudies();

  return (
    <div className="wrap">
      <header className="page-head">
        <p className="eyebrow work">
          <SectionIcon name="work" />
          Case studies
        </p>
        {/* The label names the section, so the heading says something new
            rather than repeating it; no lead line under it, as every word
            has to earn its place. */}
        <h1>Behind the build</h1>
      </header>
      {studies.length > 0 ? (
        <ul className="entry-list">
          {studies.map((study) => (
            <li key={study.slug}>
              <EntryCard entry={study} headingLevel={2} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">No case studies yet: add one in the editor, or as a Markdown file in content/work/.</p>
      )}
    </div>
  );
}
