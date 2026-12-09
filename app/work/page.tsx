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
            rather than repeating it; the heading sets a tone, so the lead
            says plainly what a case study holds, and that these go deeper
            than the blog's short notes. */}
        <h1>Behind the build</h1>
        <p className="lead">Deep dives into real projects, from the problem to the solution.</p>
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
